import {createHash,randomBytes} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';

export function initAnalyticsAccess(db:DatabaseSync){
 db.exec(`CREATE TABLE IF NOT EXISTS analytics_keys(id TEXT PRIMARY KEY,hash TEXT UNIQUE NOT NULL,label TEXT NOT NULL,created INTEGER NOT NULL,expires INTEGER NOT NULL,revoked INTEGER);`);
}
const hash=(token:string)=>createHash('sha256').update(token).digest('hex');
export function issueAnalyticsKey(db:DatabaseSync,now=Date.now()){
 const id=randomBytes(16).toString('hex'),token='nnr_'+randomBytes(32).toString('hex'),expires=now+365*86400000;
 db.prepare('INSERT INTO analytics_keys(id,hash,label,created,expires) VALUES(?,?,?,?,?)').run(id,hash(token),'Codex · chỉ đọc phân tích',now,expires);
 return {id,token,created:now,expires,scope:'analytics:read' as const};
}
export function analyticsKey(db:DatabaseSync,authorization:string|undefined,now=Date.now()):string|null{
 const token=/^Bearer (nnr_[a-f0-9]{64})$/.exec(authorization??'')?.[1];
 if(!token)return null;
 return (db.prepare('SELECT id FROM analytics_keys WHERE hash=? AND revoked IS NULL AND expires>?').get(hash(token),now) as {id:string}|undefined)?.id??null;
}
export function analyticsKeys(db:DatabaseSync){return db.prepare('SELECT id,label,created,expires,revoked FROM analytics_keys ORDER BY created DESC').all();}
export function revokeAnalyticsKey(db:DatabaseSync,input:any,now=Date.now()){
 if(typeof input?.id!=='string'||!/^[a-f0-9]{32}$/.test(input.id))throw Error('Mã kết nối không hợp lệ.');
 db.prepare('UPDATE analytics_keys SET revoked=COALESCE(revoked,?) WHERE id=?').run(now,input.id);return {ok:true};
}
