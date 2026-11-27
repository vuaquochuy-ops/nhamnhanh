import {createHash,randomBytes} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import {safePublicName} from '../src/engine/publicName';
let db:DatabaseSync|null=null,maintenance:ReturnType<typeof setInterval>|null=null;
export function closeSafety(){if(maintenance)clearInterval(maintenance);maintenance=null;db=null;}
const hash=(value:string)=>createHash('sha256').update(value).digest('hex');
export function initSafety(database:DatabaseSync){
 if(maintenance)clearInterval(maintenance);db=database;db.exec(`CREATE TABLE IF NOT EXISTS safety_subjects(subject TEXT PRIMARY KEY,owner TEXT UNIQUE NOT NULL,name TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'active',updated INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS safety_aliases(alias TEXT PRIMARY KEY,subject TEXT NOT NULL REFERENCES safety_subjects(subject));
 CREATE TABLE IF NOT EXISTS safety_blocks(actor TEXT NOT NULL,subject TEXT NOT NULL REFERENCES safety_subjects(subject),created INTEGER NOT NULL,PRIMARY KEY(actor,subject));
 CREATE TABLE IF NOT EXISTS safety_reports(id TEXT PRIMARY KEY,actor TEXT NOT NULL,subject TEXT NOT NULL REFERENCES safety_subjects(subject),reason TEXT NOT NULL,detail TEXT NOT NULL,reported_name TEXT NOT NULL,created INTEGER NOT NULL,status TEXT NOT NULL DEFAULT 'open',resolved INTEGER);
 CREATE INDEX IF NOT EXISTS safety_reports_pending ON safety_reports(status,created);
 CREATE TABLE IF NOT EXISTS safety_tickets(token TEXT PRIMARY KEY,actor TEXT NOT NULL,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS support_requests(id TEXT PRIMARY KEY,kind TEXT NOT NULL,message TEXT NOT NULL,email TEXT,username TEXT,created INTEGER NOT NULL,status TEXT NOT NULL DEFAULT 'open',reply TEXT,reply_email TEXT,user_id TEXT,resolved INTEGER);
 CREATE TABLE IF NOT EXISTS safety_audit(id INTEGER PRIMARY KEY,subject TEXT NOT NULL,action TEXT NOT NULL,created INTEGER NOT NULL);`);
 const cleanup=()=>{if(!db)return;const cutoff=Date.now()-180*86400000;
  db.prepare("DELETE FROM support_requests WHERE status='answered' AND resolved<?").run(cutoff);
  db.prepare("DELETE FROM safety_reports WHERE status='resolved' AND resolved<?").run(cutoff);
 };
 cleanup();maintenance=setInterval(()=>{try{cleanup();}catch{console.error('Bảo trì dữ liệu hỗ trợ chưa hoàn tất.');}},86400000);maintenance.unref();
}
export function registerSafetySubject(owner:string,name:string,alias?:string){
 const subject=hash('public-player:v1:'+owner);
 const current=db?.prepare('SELECT name FROM safety_subjects WHERE subject=?').get(subject);
 if(!current||current.name!==safePublicName(name))db?.prepare(`INSERT INTO safety_subjects(subject,owner,name,updated) VALUES(?,?,?,?) ON CONFLICT(subject) DO UPDATE SET name=excluded.name,updated=excluded.updated`).run(subject,owner,safePublicName(name),Date.now());
 if(alias)db?.prepare('INSERT INTO safety_aliases VALUES(?,?) ON CONFLICT(alias) DO UPDATE SET subject=excluded.subject').run(alias,subject);
 return subject;
}
export function subjectForAlias(alias:string,name:string){if(/^versus:[ug]:/.test(alias))return registerSafetySubject(alias.slice(7),name,alias);const row=db?.prepare('SELECT subject FROM safety_aliases WHERE alias=?').get(alias);return row?String(row.subject):registerSafetySubject(alias,name,alias);}
export function safetyOwnerForAlias(alias:string){const row=db?.prepare('SELECT s.owner FROM safety_aliases a JOIN safety_subjects s ON s.subject=a.subject WHERE a.alias=?').get(alias);return row?String(row.owner):null;}
export function safetyDisplayName(subject:string,name:string){const row=db?.prepare('SELECT status FROM safety_subjects WHERE subject=?').get(subject);return row&&row.status!=='active'?'Người chơi':safePublicName(name);}
export function safetySuspended(owner:string){return db?.prepare("SELECT 1 FROM safety_subjects WHERE owner=? AND status='suspended'").get(owner)!==undefined;}
export function issueSafetyTicket(actor:string){
 const token=randomBytes(32).toString('hex');db?.prepare('DELETE FROM safety_tickets WHERE expires<?').run(Date.now());
 db?.prepare('INSERT INTO safety_tickets VALUES(?,?,?)').run(hash(token),actor,Date.now()+300000);return token;
}
export function consumeSafetyTicket(token:unknown){if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return null;const row=db?.prepare('DELETE FROM safety_tickets WHERE token=? AND expires>? RETURNING actor').get(hash(token),Date.now());return row?String(row.actor):null;}
export function safetyConflict(a:string,b:string){
 if(!db||a===b)return false;
 const sa=hash('public-player:v1:'+a),sb=hash('public-player:v1:'+b);
 return !!db.prepare('SELECT 1 FROM safety_blocks WHERE (actor=? AND subject=?) OR (actor=? AND subject=?)').get(a,sb,b,sa);
}
export function safetyStatus(actor:string|null){return {blocked:actor&&db?db.prepare('SELECT b.subject,s.name,b.created FROM safety_blocks b JOIN safety_subjects s ON s.subject=b.subject WHERE b.actor=? ORDER BY b.created DESC').all(actor):[]};}
export function safetyAction(actor:string,b:any){
 if(!db)throw Error('Chưa kết nối vùng lưu dữ liệu.');
 if(typeof b.subject!=='string'||!/^[a-f0-9]{64}$/.test(b.subject))throw Error('Người chơi không hợp lệ.');
 const target=db.prepare('SELECT owner FROM safety_subjects WHERE subject=?').get(b.subject);
 if(!target||target.owner===actor)throw Error('Người chơi không hợp lệ.');
 if(b.action==='block'){
  if(Number(db.prepare('SELECT COUNT(*) n FROM safety_blocks WHERE actor=?').get(actor)?.n)>=200)throw Error('Danh sách chặn đã đầy. Bỏ chặn một người trước nhé.');
  db.prepare('INSERT OR IGNORE INTO safety_blocks VALUES(?,?,?)').run(actor,b.subject,Date.now());return {ok:true,...safetyStatus(actor)};
 }
 if(b.action==='unblock'){db.prepare('DELETE FROM safety_blocks WHERE actor=? AND subject=?').run(actor,b.subject);return {ok:true,...safetyStatus(actor)};}
 if(b.action!=='report'||!['name','abuse','other'].includes(b.reason)||typeof b.detail!=='string'||b.detail.length>500)throw Error('Báo cáo chưa hợp lệ.');
 const duplicate=db.prepare('SELECT id FROM safety_reports WHERE actor=? AND subject=? AND reason=? AND created>?').get(actor,b.subject,b.reason,Date.now()-86400000);
 if(duplicate)return {ok:true,id:duplicate.id};
 const id=randomBytes(16).toString('hex');db.prepare('INSERT INTO safety_reports(id,actor,subject,reason,detail,reported_name,created) VALUES(?,?,?,?,?,?,?)').run(id,actor,b.subject,b.reason,b.detail.trim(),String(db.prepare('SELECT name FROM safety_subjects WHERE subject=?').get(b.subject)?.name??''),Date.now());return {ok:true,id};
}
export function safetyAdmin(){return {reports:db?.prepare('SELECT r.id,r.subject,r.reported_name name,s.name currentName,s.status playerStatus,r.reason,r.detail,r.created,r.status FROM safety_reports r JOIN safety_subjects s ON s.subject=r.subject ORDER BY (r.status=\'open\') DESC,r.created DESC LIMIT 100').all()??[],support:db?.prepare('SELECT * FROM support_requests ORDER BY (status=\'open\') DESC,created DESC LIMIT 100').all()??[]};}
export function resolveSafetyReport(input:any){
 if(!db||typeof input.id!=='string'||!['dismiss','hide_name','suspend','restore'].includes(input.action))throw Error('Thao tác không hợp lệ.');
 const row=db.prepare('SELECT subject FROM safety_reports WHERE id=?').get(input.id);if(!row)throw Error('Không tìm thấy báo cáo.');
 db.exec('BEGIN');try{
  if(input.action!=='dismiss')db.prepare('UPDATE safety_subjects SET status=?,updated=? WHERE subject=?').run(input.action==='restore'?'active':input.action==='suspend'?'suspended':'hidden',Date.now(),row.subject);
  db.prepare("UPDATE safety_reports SET status='resolved',resolved=? WHERE id=?").run(Date.now(),input.id);
  db.prepare('INSERT INTO safety_audit(subject,action,created) VALUES(?,?,?)').run(row.subject,input.action,Date.now());db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}return {ok:true};
}
export function supportRequest(b:any,user:string|null=null){
 if(!db)throw Error('Chưa kết nối vùng lưu dữ liệu.');
 if(!['bug','account','data','safety','other'].includes(b.kind)||typeof b.message!=='string'||b.message.trim().length<10||b.message.length>3000||b.website)throw Error('Nhập yêu cầu từ 10 đến 3000 ký tự.');
 const email=typeof b.email==='string'?b.email.trim().toLowerCase():'';
 if(email&&(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254))throw Error('Email chưa hợp lệ.');
 const username=typeof b.username==='string'?b.username.trim().slice(0,80):'';
 const id=randomBytes(16).toString('hex');db.prepare('INSERT INTO support_requests(id,kind,message,email,username,created,user_id) VALUES(?,?,?,?,?,?,?)').run(id,b.kind,b.message.trim(),email||null,username||null,Date.now(),user);return {ok:true,id};
}
export function supportReply(b:any){
 if(typeof b.id!=='string'||!/^[a-f0-9]{32}$/.test(b.id))throw Error('Mã yêu cầu chưa hợp lệ.');
 const row=db?.prepare('SELECT status,reply,resolved FROM support_requests WHERE id=?').get(b.id);
 if(!row)throw Error('Không tìm thấy yêu cầu.');return {status:row.status,reply:row.reply??null,answeredAt:row.resolved??null};
}
export function markSupportResolved(b:any){
 if(!db||typeof b.id!=='string'||typeof b.reply!=='string'||b.reply.trim().length<5||b.reply.length>3000)throw Error('Nhập phản hồi từ 5 đến 3000 ký tự.');
 const out=db.prepare("UPDATE support_requests SET status='answered',reply=?,resolved=? WHERE id=?").run(b.reply.trim(),Date.now(),b.id);
 if(!out.changes)throw Error('Không tìm thấy yêu cầu.');return {ok:true};
}
export function publicBoardSafety(board:any,actor:string|null){
 const decorate=(row:any)=>{if(!row?.id)return row;const subject=registerSafetySubject('u:'+row.id,row.name);return {...row,moderationId:subject,name:safetyDisplayName(subject,row.name)};};
 const blocked=new Set((safetyStatus(actor).blocked as any[]).map(x=>x.subject));
 const visible=(rows:any[])=>rows.map(decorate).filter((r:any)=>!blocked.has(r.moderationId));
 return {...board,rows:visible(board.rows),...(board.me?{me:{...board.me,next:board.me.next&&!blocked.has(registerSafetySubject('u:'+board.me.next.id,board.me.next.name))?decorate(board.me.next):null,...(board.me.near?{near:visible(board.me.near)}:{})}}:{}),...(board.viewer?{viewer:{...board.viewer,record:board.viewer.record?decorate(board.viewer.record):null}}:{})};
}
/** Sanitize every stored player-name field, including old room archives; math text is untouched. */
export function publicRoomSafety<T>(value:T,kind:'group'|'versus'):T{
 const cache=new Map<string,{subject:string;name:string}>();
 const display=(id:string,name:string)=>{const key=id+'\0'+name;let found=cache.get(key);if(!found){const subject=subjectForAlias(kind+':'+id,name);found={subject,name:safetyDisplayName(subject,name)};cache.set(key,found);}return found;};
 const walk=(x:any):any=>{
  if(Array.isArray(x))return x.map(walk);if(!x||typeof x!=='object')return x;
  const out:any={};for(const[k,v]of Object.entries(x))out[k]=walk(v);
  if(typeof x.id==='string'&&typeof x.name==='string'){const shown=display(x.id,x.name);out.name=shown.name;out.moderationId=shown.subject;}
  // A stored headline can include an old player name; rebuild it from the already sanitized labels.
  if(out.headline&&typeof out.headline==='object'&&typeof out.headline.text==='string'){
   const names=new Map<string,string>();const collect=(o:any)=>{if(Array.isArray(o))o.forEach(collect);else if(o&&typeof o==='object'){if(typeof o.id==='string'&&typeof o.name==='string')names.set(o.name,display(o.id,o.name).name);Object.values(o).forEach(collect);}};collect(x);
   for(const[old,next]of names)if(old!==next){out.headline.text=out.headline.text.split(old).join(next);out.headline.text=out.headline.text.split(old.toUpperCase()).join(next.toUpperCase());}
  }
  return out;
 };return walk(value);
}

export function deleteSafetyOwner(owner:string){
 if(!db)return;const removed='deleted:'+randomBytes(16).toString('hex');
 db.prepare('DELETE FROM safety_blocks WHERE actor=?').run(owner);
 db.prepare('DELETE FROM safety_tickets WHERE actor=?').run(owner);
 db.prepare('DELETE FROM safety_reports WHERE actor=?').run(owner);
 const target=db.prepare('SELECT subject FROM safety_subjects WHERE owner=?').get(owner);
 if(target)db.prepare("UPDATE safety_reports SET reported_name='Người chơi đã xóa' WHERE subject=?").run(target.subject);
 db.prepare("UPDATE safety_subjects SET owner=?,name='Người chơi đã xóa',status='hidden',updated=? WHERE owner=?").run(removed,Date.now(),owner);
 if(owner.startsWith('u:'))db.prepare('DELETE FROM support_requests WHERE user_id=?').run(owner.slice(2));
}
