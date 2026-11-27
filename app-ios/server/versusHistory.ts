import type {RoomPair} from '../src/net/protocol';
import {LEGACY_VERSUS_RULESET} from '../src/engine/modes';
import type {CombatPlayer} from '../src/engine/versusCombat';
import type { DatabaseSync } from 'node:sqlite';
import { createHash,randomBytes } from 'node:crypto';
import { versusHeadline,type VersusCause,type VersusHeadline } from '../src/engine/versusResult';
import type { VersusHistory,VersusHistoryPage,VersusHistoryRow } from '../src/net/versusHistoryProtocol';
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
export function initVersusHistory(db:DatabaseSync) {
  db.exec(`CREATE TABLE IF NOT EXISTS versus_credentials(token TEXT PRIMARY KEY,owner TEXT NOT NULL,expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS versus_aliases(alias TEXT PRIMARY KEY,owner TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS versus_alias_owner ON versus_aliases(owner);
    CREATE TABLE IF NOT EXISTS versus_pairs(id TEXT PRIMARY KEY,a TEXT NOT NULL,b TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS versus_matches(seq INTEGER PRIMARY KEY AUTOINCREMENT,id TEXT UNIQUE NOT NULL,
      a TEXT NOT NULL,b TEXT NOT NULL,name_a TEXT NOT NULL,name_b TEXT NOT NULL,winner TEXT NOT NULL,
      cause TEXT NOT NULL,duration INTEGER NOT NULL,created INTEGER NOT NULL,rules TEXT NOT NULL,headline TEXT,replayed_at INTEGER);
    CREATE INDEX IF NOT EXISTS versus_match_pair ON versus_matches(a,b,seq);
    CREATE INDEX IF NOT EXISTS versus_match_pair_reverse ON versus_matches(b,a,seq);`);
  try{db.exec('ALTER TABLE versus_credentials ADD COLUMN visitor TEXT');}catch{/* Cột đã có. */}
  try{db.exec('ALTER TABLE versus_matches ADD COLUMN replayed_at INTEGER');}catch{/* Cột đã có. */}
}
export function resolveVersusOwner(db:DatabaseSync,owner:string):string {
  return (db.prepare('SELECT owner FROM versus_aliases WHERE alias=?').get(owner) as {owner:string}|undefined)?.owner??owner;
}
/** Khách chưa thuộc tài khoản mới được nhận; không gộp hai tài khoản với nhau. */
export function claimVersusGuest(db:DatabaseSync,guest:string|null,user:string) {
  if(!guest)return;
  db.prepare('INSERT OR IGNORE INTO versus_aliases(alias,owner) VALUES(?,?)').run('g:'+guest,'u:'+user);
}
export function issueVersusCredential(db:DatabaseSync,owner:string,now=Date.now(),visitor:string|null=null) {
  const token=randomBytes(32).toString('hex');
  db.prepare('DELETE FROM versus_credentials WHERE expires<?').run(now);
  db.prepare('INSERT INTO versus_credentials(token,owner,expires,visitor) VALUES(?,?,?,?)').run(hash(token),owner,now+300000,visitor);
  return token;
}
export function consumeVersusIdentity(db:DatabaseSync,token:unknown,now=Date.now()):{owner:string;visitor:string|null}|null {
  if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return null;
  const row=db.prepare('DELETE FROM versus_credentials WHERE token=? AND expires>? RETURNING owner,visitor').get(hash(token),now);
  return row?{owner:String(row.owner),visitor:row.visitor?String(row.visitor):null}:null;
}
export function consumeVersusCredential(db:DatabaseSync,token:unknown,now=Date.now()):string|null {return consumeVersusIdentity(db,token,now)?.owner??null;}
interface Row {seq:number;id:string;a:string;b:string;name_a:string;name_b:string;winner:string;cause:VersusCause;duration:number;created:number;headline:string|null}
function pairRows(db:DatabaseSync,a:string,b:string):Row[] {
  // Alias được nhận khi đăng nhập; giữ nguyên mọi dòng trận cũ và tên tại thời điểm chơi.
  return db.prepare(`SELECT seq,id,a,b,name_a,name_b,winner,cause,duration,created,headline FROM versus_matches
    WHERE (a IN (SELECT ? UNION SELECT alias FROM versus_aliases WHERE owner=?)
      AND b IN (SELECT ? UNION SELECT alias FROM versus_aliases WHERE owner=?))
    OR (b IN (SELECT ? UNION SELECT alias FROM versus_aliases WHERE owner=?)
      AND a IN (SELECT ? UNION SELECT alias FROM versus_aliases WHERE owner=?)) ORDER BY seq`).all(a,a,b,b,a,a,b,b) as unknown as Row[];
}
function historyState(db:DatabaseSync,a:string,b:string,rows:Row[]) {
  let wins:[number,number]=[0,0],lastLeader:string|null=null,streakOwner:string|null=null,streak=0;
  const display:VersusHistoryRow[]=[];
  for(const r of rows) {
    const left=resolveVersusOwner(db,r.a)===a;
    const winner:0|1|null=r.winner===''?null:resolveVersusOwner(db,r.winner)===a?0:1;
    if(r.cause==='finish'&&winner!==null) {
      wins[winner]++;
      if(wins[0]!==wins[1])lastLeader=wins[0]>wins[1]?a:b;
      const owner=winner===0?a:b;
      streak=streakOwner===owner?streak+1:1;streakOwner=owner;
    }
    if(r.cause==='finish'&&winner===null){streakOwner=null;streak=0;}
    display.push({id:r.id,seq:r.seq,created:r.created,names:left?[r.name_a,r.name_b]:[r.name_b,r.name_a],winner,cause:r.cause,durationMs:r.duration,score:[...wins]});
  }
  return {wins,lastLeader,streakOwner,streak,display};
}
function page(rows:VersusHistoryRow[],before?:number):VersusHistoryPage {
  const eligible=rows.filter(r=>before===undefined||r.seq<before).reverse();
  const shown=eligible.slice(0,before===undefined?5:20);
  return {rows:shown,next:eligible.length>shown.length?shown[shown.length-1].seq:null,total:rows.length,completed:rows.filter(r=>r.cause==='finish').length};
}
export function readVersusHistory(db:DatabaseSync,pairId:string,viewer:string,before?:number):VersusHistoryPage {
  const pair=db.prepare('SELECT a,b FROM versus_pairs WHERE id=?').get(pairId) as {a:string;b:string}|undefined;
  if(!pair)throw new Error('Không tìm thấy lịch sử đối đầu.');
  const a=resolveVersusOwner(db,pair.a),b=resolveVersusOwner(db,pair.b),owner=resolveVersusOwner(db,viewer);
  if(a===b||owner!==a&&owner!==b)throw new Error('Không tìm thấy lịch sử đối đầu.');
  return page(historyState(db,a,b,pairRows(db,a,b)).display,before);
}
export interface HistoryPlayer {id:string;name:string;owner:string|null}
export function recordVersusMatch(db:DatabaseSync,o:{id:string;players:[HistoryPlayer,HistoryPlayer];winner:string;cause:VersusCause;durationMs:number;rules:string;combat?:(CombatPlayer|undefined)[];created?:number}):{history:VersusHistory;headline:VersusHeadline}|null {
  if(o.players.some(p=>!p.owner))return null;
  const players=o.players.map(p=>({...p,owner:resolveVersusOwner(db,p.owner!)})).sort((a,b)=>a.owner.localeCompare(b.owner));
  const [a,b]=players;if(a.owner===b.owner)return null;
  const win=players.find(p=>p.id===o.winner);if(!win&&o.winner!=='')throw new Error('Không xác định được người thắng.');
  // Tên trùng được phân biệt tại màn kết quả, không đổi tên tài khoản.
  if(a.name.toLocaleLowerCase()===b.name.toLocaleLowerCase()){a.name+=' · A';b.name+=' · B';}
  const lose=win===a?b:a,wi=win===a?0:1,li=wi===0?1:0;
  const pairId=hash(a.owner+'\0'+b.owner),now=o.created??Date.now();
  db.exec('BEGIN IMMEDIATE');
  try {
    const old=pairRows(db,a.owner,b.owner),existing=old.find(r=>r.id===o.id);
    const previous=historyState(db,a.owner,b.owner,existing?old.filter(r=>r.seq<existing.seq):old);
    const before:[number,number]=[...previous.wins],wins:[number,number]=[...before];
    if(o.cause==='finish'&&win)wins[wi]++;
    const headline=existing?.headline?JSON.parse(existing.headline) as VersusHeadline:versusHeadline({winner:win?.name??a.name,loser:lose.name,cause:o.cause,draw:!win,combatGap:o.combat?.[o.players.findIndex(p=>p.id===o.winner)]?.hp,combatComeback:(o.combat?.[o.players.findIndex(p=>p.id===o.winner)]?.maxDeficit??0)>=40,
      gap:wins[wi]-wins[li],reversed:o.cause==='finish'&&wins[wi]>wins[li]&&previous.lastLeader===lose.owner,
      brokenStreak:previous.streakOwner===lose.owner?previous.streak:0,streak:previous.streakOwner===win?.owner?previous.streak+1:1,
      winless:wins[li]===0,total:wins[0]+wins[1]});
    db.prepare('INSERT OR IGNORE INTO versus_pairs VALUES(?,?,?)').run(pairId,a.owner,b.owner);
    db.prepare(`INSERT OR IGNORE INTO versus_matches(id,a,b,name_a,name_b,winner,cause,duration,created,rules,headline) VALUES(?,?,?,?,?,?,?,?,?,?,?)`)
      .run(o.id,a.owner,b.owner,a.name,b.name,win?.owner??'',o.cause,Math.round(o.durationMs),now,o.rules,JSON.stringify(headline));
    const all=pairRows(db,a.owner,b.owner),state=historyState(db,a.owner,b.owner,all);
    const history:VersusHistory={...page(state.display),pairId,players:[{id:a.id,name:a.name,wins:state.wins[0]},{id:b.id,name:b.name,wins:state.wins[1]}],before,startedAt:all[0]?.created??now};
    db.exec('COMMIT');return {history,headline};
  }catch(e){db.exec('ROLLBACK');throw e;}
}

export function latestVersusResult(db:DatabaseSync,owners:[string,string]):string|undefined{
  const [a,b]=owners.map(o=>resolveVersusOwner(db,o));
  if(a===b)return;
  return pairRows(db,a,b).at(-1)?.id;
}

/** Chỉ ghi đấu lại khi cả hai đã qua đếm ngược, đúng cặp và trong 30 giây. */
export function markVersusReplay(db:DatabaseSync,id:string,owners:[string,string],now:number){
  const row=db.prepare('SELECT a,b,created,cause FROM versus_matches WHERE id=?').get(id) as {a:string;b:string;created:number;cause:string}|undefined;
  if(!row||row.cause!=='finish'||now-row.created<0||now-row.created>30000)return;
  const previous=[resolveVersusOwner(db,row.a),resolveVersusOwner(db,row.b)].sort();
  const current=owners.map(o=>resolveVersusOwner(db,o)).sort();
  if(previous[0]!==current[0]||previous[1]!==current[1])return;
  db.prepare('UPDATE versus_matches SET replayed_at=? WHERE id=? AND replayed_at IS NULL').run(now,id);
}

/** Pre-match summary reuses the existing owner/alias history; transport exposes only player IDs. */
export function roomPair(db:DatabaseSync,players:[HistoryPlayer,HistoryPlayer],rules:string):RoomPair|undefined {
 if(players.some(p=>!p.owner))return;
 const [a,b]=players.map(p=>resolveVersusOwner(db,p.owner!));if(a===b)return;
 const state=historyState(db,a,b,pairRows(db,a,b));
 const rows=state.display.filter(r=>r.cause!=='cancelled'&&(rules!==LEGACY_VERSUS_RULESET||r.winner!==null));
 if(!rows.length)return;
 const recent=rows.slice(-5).reverse(),last=rows.at(-1)!;
 return {total:rows.length,since:rows[0].created,wins:{[players[0].id]:state.wins[0],[players[1].id]:state.wins[1]},recent:Object.fromEntries(players.map((p,i)=>[p.id,recent.map(r=>r.winner===null?'draw':r.winner===i?'win':'loss')])),last:{winner:last.winner===null?null:players[last.winner].id,at:last.created}};
}
