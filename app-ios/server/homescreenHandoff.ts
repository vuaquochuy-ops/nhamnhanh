import {initHandoffMeasure,measureCreated,measureRedeemed} from './handoffMeasure';
import {createHash,randomBytes} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import {cleanSnapshot,mergeSnapshot,type EscapeSnapshot} from '../src/engine/escapeFlow';
import {claimMastery} from './sprintMastery';
import {claimTraining} from './training';
import {claimGuestRuns} from './runStorage';

export const HOMESCREEN_TTL=30*24*60*60*1000;
const cleanupSchedulers=new WeakMap<DatabaseSync,()=>void>();
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
const valid=(code:unknown):code is string=>typeof code==='string'&&/^[\w-]{32}$/.test(code);
const fail=(reason:string):never=>{throw Object.assign(new Error(reason),{status:reason==='homescreen_busy'?503:410});};
type Capsule={id:string;owner:string;created:number;expires:number;redeemed:number|null};

/** Only hashes and canonical guest owners are durable. A fresh cookie is issued at redemption. */
export function initHomescreen(db:DatabaseSync){
  initHandoffMeasure(db);
  db.exec(`CREATE TABLE IF NOT EXISTS guest_aliases(alias TEXT PRIMARY KEY, owner TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS homescreen_handoffs(id TEXT PRIMARY KEY,owner TEXT NOT NULL,created INTEGER NOT NULL,expires INTEGER NOT NULL,redeemed INTEGER);
    CREATE TABLE IF NOT EXISTS homescreen_snapshots(owner TEXT PRIMARY KEY,snapshot TEXT NOT NULL,bytes INTEGER NOT NULL,account_name TEXT);
    CREATE INDEX IF NOT EXISTS homescreen_owner ON homescreen_handoffs(owner);
    CREATE INDEX IF NOT EXISTS homescreen_expiry ON homescreen_handoffs(expires);
    CREATE TABLE IF NOT EXISTS homescreen_installs(owner TEXT PRIMARY KEY,installed INTEGER NOT NULL);`);
  purgeHomescreen(db);
}
export function resolveGuestOwner(db:DatabaseSync,owner:string):string {
  // Rows are flattened when aliases join; the bounded walk also supports old descendants.
  const seen=new Set<string>();
  while(!seen.has(owner)&&seen.size<64){seen.add(owner);const row=db.prepare('SELECT owner FROM guest_aliases WHERE alias=?').get(owner);if(!row)return owner;owner=String(row.owner);}
  throw new Error('guest_alias_cycle');
}
export function purgeHomescreen(db:DatabaseSync,now=Date.now()){
  // Used or expired snapshots never remain recoverable in an active capsule.
  db.prepare('DELETE FROM homescreen_snapshots WHERE NOT EXISTS(SELECT 1 FROM homescreen_handoffs c WHERE c.owner=homescreen_snapshots.owner AND c.redeemed IS NULL AND c.expires>?)').run(now);
  db.prepare('DELETE FROM homescreen_handoffs WHERE expires<=?').run(now);
}
export function homescreenInstalled(db:DatabaseSync,owner:string|null){return !!owner&&!!db.prepare('SELECT 1 FROM homescreen_installs WHERE owner=?').get(resolveGuestOwner(db,owner));}
function serialized(snapshot:unknown){const value=JSON.stringify(cleanSnapshot(snapshot));return {value,bytes:Buffer.byteLength(value)};}
function budget(db:DatabaseSync,bytes:number,excluding:string){const used=Number(db.prepare('SELECT COALESCE(SUM(bytes),0) AS n FROM homescreen_snapshots WHERE owner<>?').get(excluding)!.n);if(used+bytes>64*1024*1024)fail('homescreen_busy');}
export function createHomescreen(db:DatabaseSync,owner:string,snapshot:unknown,now=Date.now(),accountName:string|null=null,visitor:unknown=null,measureOwner?:string){
  purgeHomescreen(db,now);owner=resolveGuestOwner(db,owner);const {value,bytes}=serialized(snapshot),code=randomBytes(24).toString('base64url'),id=digest(code);
  db.exec('BEGIN IMMEDIATE');
  try{
    // Existing icons keep their unused code. All codes refer to the latest source snapshot.
    if(Number(db.prepare('SELECT COUNT(*) AS n FROM homescreen_handoffs WHERE owner=? AND redeemed IS NULL').get(owner)!.n)>=100)fail('homescreen_busy');
    budget(db,bytes,owner);
    db.prepare('INSERT INTO homescreen_handoffs VALUES(?,?,?,?,NULL)').run(id,owner,now,now+HOMESCREEN_TTL);
    measureCreated(db,'homescreen',code,now,now+HOMESCREEN_TTL,visitor,measureOwner??'g:'+owner);
    db.prepare('INSERT INTO homescreen_snapshots VALUES(?,?,?,?) ON CONFLICT(owner) DO UPDATE SET snapshot=excluded.snapshot,bytes=excluded.bytes,account_name=excluded.account_name').run(owner,value,bytes,accountName);
    db.exec('COMMIT');
  }catch(e){db.exec('ROLLBACK');throw e;}
  cleanupSchedulers.get(db)?.();
  return {code,expires:now+HOMESCREEN_TTL};
}
export function refreshHomescreen(db:DatabaseSync,code:unknown,owner:string|null,snapshot:unknown,now=Date.now(),accountName:string|null=null){
  purgeHomescreen(db,now);if(!valid(code)||!owner)fail('homescreen_expired');
  const id=digest(code as string),row=db.prepare('SELECT * FROM homescreen_handoffs WHERE id=?').get(id) as Capsule|undefined;
  if(!row||resolveGuestOwner(db,row.owner)!==resolveGuestOwner(db,owner!)||!db.prepare('SELECT 1 FROM homescreen_handoffs WHERE owner=? AND redeemed IS NULL AND expires>?').get(row.owner,now))fail('homescreen_expired');
  const {value,bytes}=serialized(snapshot);budget(db,bytes,row!.owner);
  db.prepare('UPDATE homescreen_snapshots SET snapshot=?,bytes=?,account_name=? WHERE owner=?').run(value,bytes,accountName,row!.owner);
  return {expires:row!.expires};
}
export function homescreenReady(db:DatabaseSync,code:unknown,owner:string|null,now=Date.now()){
  purgeHomescreen(db,now);if(!valid(code)||!owner)fail('homescreen_expired');
  const row=db.prepare('SELECT * FROM homescreen_handoffs WHERE id=?').get(digest(code as string)) as Capsule|undefined;
  if(!row||row.redeemed!==null||resolveGuestOwner(db,row.owner)!==resolveGuestOwner(db,owner!))fail('homescreen_expired');
  return {ready:true};
}
function joinGuest(db:DatabaseSync,from:string,to:string){
  if(from===to)return;
  claimMastery(db,'g:'+from,'g:'+to);claimTraining(db,'g:'+from,'g:'+to);
  db.prepare('UPDATE guest_tickets SET owner=? WHERE owner=? AND claimed_user IS NULL').run(to,from);
  db.prepare('UPDATE guest_aliases SET owner=? WHERE owner=?').run(to,from);
  db.prepare('INSERT INTO guest_aliases VALUES(?,?) ON CONFLICT(alias) DO UPDATE SET owner=excluded.owner').run(from,to);
  db.prepare('UPDATE homescreen_handoffs SET owner=? WHERE owner=?').run(to,from);
  const previous=db.prepare('SELECT snapshot FROM homescreen_snapshots WHERE owner=?').get(from);
  if(previous){const target=db.prepare('SELECT snapshot FROM homescreen_snapshots WHERE owner=?').get(to);const value=JSON.stringify(mergeSnapshot(target?JSON.parse(String(target.snapshot)):{},JSON.parse(String(previous.snapshot))));db.prepare('INSERT INTO homescreen_snapshots(owner,snapshot,bytes) VALUES(?,?,?) ON CONFLICT(owner) DO UPDATE SET snapshot=excluded.snapshot,bytes=excluded.bytes').run(to,value,Buffer.byteLength(value));db.prepare('DELETE FROM homescreen_snapshots WHERE owner=?').run(from);}
}
export function redeemHomescreen(db:DatabaseSync,code:unknown,destination:string|null,user:string|null,now=Date.now()){
  purgeHomescreen(db,now);if(!valid(code))fail('homescreen_expired');const id=digest(code as string);
  db.exec('BEGIN IMMEDIATE');
  try{
    const row=db.prepare('SELECT * FROM homescreen_handoffs WHERE id=?').get(id) as Capsule|undefined;
    if(!row)fail('homescreen_expired');if(row!.redeemed!==null)fail('homescreen_used');
    const owner=resolveGuestOwner(db,row!.owner),stored=db.prepare('SELECT snapshot,account_name FROM homescreen_snapshots WHERE owner=?').get(owner);
    if(!stored)fail('homescreen_expired');
    const snapshot=cleanSnapshot(JSON.parse(String(stored!.snapshot)));
    const accountName=stored!.account_name?String(stored!.account_name):null;
    if(!accountName&&user)claimGuestRuns(db,owner,user,true);
    else if(!accountName&&destination)joinGuest(db,resolveGuestOwner(db,destination),owner);
    const guestToken=user||accountName?null:randomBytes(32).toString('hex');
    if(guestToken)db.prepare('INSERT INTO guest_aliases VALUES(?,?)').run(digest(guestToken),owner);
    db.prepare('UPDATE homescreen_handoffs SET redeemed=? WHERE id=?').run(now,id);
    measureRedeemed(db,code as string,now);
    db.prepare('INSERT INTO homescreen_installs VALUES(?,?) ON CONFLICT(owner) DO UPDATE SET installed=excluded.installed').run(owner,now);
    purgeHomescreen(db,now);db.exec('COMMIT');cleanupSchedulers.get(db)?.();return {guestToken,snapshot,accountName,expires:row!.expires};
  }catch(e){db.exec('ROLLBACK');throw e;}
}
/** Start-up purges expired capsules; the timer clears live snapshots at expiry, without requests. */
export function scheduleHomescreenCleanup(db:DatabaseSync){
  let timer:ReturnType<typeof setTimeout>|undefined,closed=false;
  const schedule=()=>{
    if(timer)clearTimeout(timer);if(closed)return;
    const row=db.prepare('SELECT MIN(expires) AS at FROM homescreen_handoffs WHERE redeemed IS NULL').get();
    if(!row?.at)return;
    const wait=Math.max(1,Math.min(Number(row.at)-Date.now(),86400000));
    timer=setTimeout(()=>{if(closed)return;purgeHomescreen(db);schedule();},wait);timer.unref();
  };
  cleanupSchedulers.set(db,schedule);schedule();
  return()=>{closed=true;if(timer)clearTimeout(timer);cleanupSchedulers.delete(db);};
}
