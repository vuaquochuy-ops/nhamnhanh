import type { DatabaseSync } from 'node:sqlite';
let db:DatabaseSync|null=null;
export function initGroupStore(value:DatabaseSync){db=value;db.exec(`
 CREATE TABLE IF NOT EXISTS group_rooms(code TEXT PRIMARY KEY,state TEXT NOT NULL,updated INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS group_credentials(hash TEXT PRIMARY KEY,player TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS group_bouts(id TEXT PRIMARY KEY,code TEXT NOT NULL,summary TEXT NOT NULL,updated INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS group_bouts_code ON group_bouts(code,updated);
 CREATE TABLE IF NOT EXISTS group_rounds(id TEXT PRIMARY KEY,bout TEXT NOT NULL,result TEXT NOT NULL,created INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS group_rounds_bout ON group_rounds(bout,created);
 CREATE INDEX IF NOT EXISTS group_rounds_created ON group_rounds(created);
`);}
export function groupCredential(hash:string,create?:string):string|undefined{
 if(!db)return undefined;
 if(create)db.prepare('INSERT OR IGNORE INTO group_credentials VALUES(?,?)').run(hash,create);
 return (db.prepare('SELECT player FROM group_credentials WHERE hash=?').get(hash) as {player:string}|undefined)?.player;
}
export function readGroupRoom(code:string):any|null{const r=db?.prepare('SELECT state FROM group_rooms WHERE code=? AND updated>?').get(code,Date.now()-86400000) as {state:string}|undefined;return r?JSON.parse(r.state):null;}
// Không tái cấp mã cũ: lịch sử buổi của hai nhóm không được trộn vào nhau.
export function groupRoomExists(code:string){return !!db?.prepare('SELECT 1 FROM group_rooms WHERE code=?').get(code);}
export function saveGroupRoom(code:string,state:any){
 if(!db)return; // Chế độ server không DB vẫn hỗ trợ ván tạm như trước.
 db.exec('BEGIN IMMEDIATE');
 try{
  const now=Date.now(),s=state.session;
  if(s.last)db.prepare('INSERT OR IGNORE INTO group_rounds VALUES(?,?,?,?)').run(s.last.id,s.id,JSON.stringify(s.last),s.last.endedAt);
  db.prepare('INSERT INTO group_bouts VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET summary=excluded.summary,updated=excluded.updated').run(s.id,code,JSON.stringify(s),now);
  db.prepare('INSERT INTO group_rooms VALUES(?,?,?) ON CONFLICT(code) DO UPDATE SET state=excluded.state,updated=excluded.updated').run(code,JSON.stringify(state),now);
  db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
}
export function groupArchives(code:string,current:string){return ((db?.prepare('SELECT summary FROM group_bouts WHERE code=? AND id<>? ORDER BY updated DESC LIMIT 10').all(code,current)??[]) as {summary:string}[]).map(r=>{const s=JSON.parse(r.summary);return {id:s.id,rounds:s.rounds,createdAt:s.createdAt,standings:s.standings,closed:s.closed};});}
