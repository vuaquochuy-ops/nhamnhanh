import type {DatabaseSync} from 'node:sqlite';
import {createHash,randomUUID} from 'node:crypto';
export type HandoffFlow='homescreen'|'escape';
const hash=(code:string)=>createHash('sha256').update(code).digest('hex');
const visitor=(value:unknown)=>typeof value==='string'&&/^[a-f0-9]{32}$/.test(value)?value:null;
/** Separate measurement ledger: no raw capability, cookie, URL, or player name. Never backfill. */
export function initHandoffMeasure(db:DatabaseSync){db.exec(`
 CREATE TABLE IF NOT EXISTS channel_capabilities(id TEXT PRIMARY KEY,flow TEXT NOT NULL,created INTEGER NOT NULL,expires INTEGER NOT NULL,redeemed INTEGER,visitor TEXT,owner TEXT,source_in_app TEXT);
 CREATE INDEX IF NOT EXISTS channel_capability_dates ON channel_capabilities(flow,created,expires,redeemed);
 CREATE TABLE IF NOT EXISTS channel_rejections(id INTEGER PRIMARY KEY,flow TEXT NOT NULL,created INTEGER NOT NULL,visitor TEXT,owner TEXT);
 CREATE INDEX IF NOT EXISTS channel_rejection_date ON channel_rejections(created);
 CREATE TABLE IF NOT EXISTS channel_invite_rooms(id TEXT PRIMARY KEY,created INTEGER NOT NULL,owner TEXT,visitor TEXT,paired INTEGER,join_via TEXT,other_owner TEXT,other_visitor TEXT);
 CREATE INDEX IF NOT EXISTS channel_invite_room_date ON channel_invite_rooms(created);`);}
export function measureCreated(db:DatabaseSync|undefined,flow:HandoffFlow,code:string,created:number,expires:number,sourceVisitor:unknown,owner:string|null,sourceInApp:string|null=null){
 if(!db)return;try{db.prepare('INSERT OR IGNORE INTO channel_capabilities VALUES(?,?,?,?,NULL,?,?,?)').run(hash(code),flow,created,expires,visitor(sourceVisitor),owner,sourceInApp);}catch{/* Measurement never breaks a handoff. */}
}
export function measureRedeemed(db:DatabaseSync,code:string,now:number){try{db.prepare('UPDATE channel_capabilities SET redeemed=? WHERE id=? AND redeemed IS NULL').run(now,hash(code));}catch{}}
export function measureReused(db:DatabaseSync,flow:HandoffFlow,code:unknown,now=Date.now()){
 if(typeof code!=='string')return;
 try{const row=db.prepare('SELECT visitor,owner FROM channel_capabilities WHERE id=? AND flow=? AND redeemed IS NOT NULL').get(hash(code),flow);if(row)db.prepare('INSERT INTO channel_rejections(flow,created,visitor,owner) VALUES(?,?,?,?)').run(flow,now,row.visitor??null,row.owner??null);}catch{}
}
export function handoffCounters(db:DatabaseSync,since:number,until:number,excluded:Set<string>){
 const exists=!!db.prepare("SELECT 1 FROM sqlite_master WHERE name='channel_capabilities'").get();
 if(!exists)return {available:false,measuredFrom:null,flows:[]};
 // Flags are evaluated at report time, including aliases claimed after the event.
 const owners=new Set<string>();for(const f of db.prepare('SELECT identity FROM research_flags WHERE is_test=1').all()){
  const user='u:'+f.identity;owners.add(user);owners.add(String(f.identity));
  if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='versus_aliases'").get())for(const r of db.prepare('SELECT alias FROM versus_aliases WHERE owner=?').all(user))owners.add(String(r.alias));
 }
 const kept=(r:any)=>!excluded.has(r.visitor)&&!owners.has(r.owner);
 const caps=db.prepare('SELECT flow,created,expires,redeemed,visitor,owner FROM channel_capabilities WHERE created<=? AND (created>=? OR expires>=? OR redeemed>=?)').all(until,since,since,since).filter(kept);
 const rejected=db.prepare('SELECT flow,visitor,owner FROM channel_rejections WHERE created BETWEEN ? AND ?').all(since,until).filter(kept);
 const roomRows=db.prepare('SELECT created,owner,visitor,paired,join_via,other_owner,other_visitor FROM channel_invite_rooms WHERE created BETWEEN ? AND ?').all(since,until).filter(r=>kept(r)&&!excluded.has(r.other_visitor as string)&&!owners.has(r.other_owner as string));
 const rooms={created:roomRows.length,withSecond:roomRows.filter(r=>r.paired!==null&&Number(r.paired)<=until).length,byJoinVia:(['link','code'] as const).map(joinVia=>({joinVia,rooms:roomRows.filter(r=>r.paired!==null&&Number(r.paired)<=until&&r.join_via===joinVia).length}))};
 return {available:true,rooms,measuredFrom:db.prepare('SELECT MIN(created) at FROM channel_capabilities').get()?.at??null,flows:(['escape','homescreen'] as const).map(flow=>{const rows=caps.filter(r=>r.flow===flow);return {flow,created:rows.filter(r=>Number(r.created)>=since).length,redeemed:rows.filter(r=>r.redeemed!==null&&Number(r.redeemed)>=since&&Number(r.redeemed)<=until).length,expired:rows.filter(r=>Number(r.expires)>=since&&Number(r.expires)<=until&&r.redeemed===null).length,reusedRejected:rejected.filter(r=>r.flow===flow).length};})};
}

export function measureRoomCreated(db:DatabaseSync|null,owner:string|null,sourceVisitor:unknown,now=Date.now()){
 if(!db)return;try{const id=randomUUID();db.prepare('INSERT INTO channel_invite_rooms(id,created,owner,visitor) VALUES(?,?,?,?)').run(id,now,owner,visitor(sourceVisitor));return id;}catch{return;}
}
export function measureRoomPaired(db:DatabaseSync|null,id:string|undefined,joinVia:'link'|'code',owner:string|null,sourceVisitor:unknown,now=Date.now()){
 if(!db||!id)return;try{db.prepare('UPDATE channel_invite_rooms SET paired=?,join_via=?,other_owner=?,other_visitor=? WHERE id=? AND paired IS NULL').run(now,joinVia,owner,visitor(sourceVisitor),id);}catch{}
}
