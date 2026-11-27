import type {DatabaseSync} from 'node:sqlite';
import {randomBytes} from 'node:crypto';
import {config} from './config';
import {levelSize} from '../../src/hocHanh/config';
import {pool} from '../../src/hocHanh/pools';
import {buildQuestions,scoreAttempt} from '../../src/hocHanh/attempt';
import type {Level,Progress,ProgressRow,Receipt,Submission,Ticket} from '../../src/hocHanh/types';
export function initHocHanh(db:DatabaseSync){db.exec(`
 CREATE TABLE IF NOT EXISTS hoc_hanh_state(owner TEXT PRIMARY KEY,unlocked INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE IF NOT EXISTS hoc_hanh_attempts(ticket_id TEXT PRIMARY KEY,owner TEXT NOT NULL,level_no INTEGER NOT NULL,config_version TEXT NOT NULL,seed INTEGER NOT NULL,n INTEGER NOT NULL,issued_at INTEGER NOT NULL,started_at INTEGER,finished_at INTEGER,result TEXT,counted INTEGER,wrong INTEGER,skip INTEGER,late INTEGER,score REAL,replay TEXT,contract TEXT NOT NULL,receipt TEXT,visitor TEXT,device TEXT);
 CREATE INDEX IF NOT EXISTS hoc_hanh_owner_level ON hoc_hanh_attempts(owner,level_no,issued_at);
 CREATE INDEX IF NOT EXISTS hoc_hanh_started ON hoc_hanh_attempts(started_at);
 CREATE TABLE IF NOT EXISTS hoc_hanh_progress(owner TEXT NOT NULL,level_no INTEGER NOT NULL,best_score REAL,best_T_ms INTEGER,attempts INTEGER NOT NULL DEFAULT 0,passes INTEGER NOT NULL DEFAULT 0,first_pass_at INTEGER,last_played_at INTEGER NOT NULL,fail_streak INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(owner,level_no));
 `);}
export function hocHanhProgress(db:DatabaseSync,owner:string):Progress{
 const unlocked=Number(db.prepare('SELECT unlocked FROM hoc_hanh_state WHERE owner=?').get(owner)?.unlocked??1),levels=db.prepare('SELECT level_no,best_score,best_T_ms,attempts,passes,first_pass_at,last_played_at,fail_streak AS failStreak FROM hoc_hanh_progress WHERE owner=? ORDER BY level_no').all(owner) as unknown as ProgressRow[],current=config.levels[unlocked-1],gradeLevels=config.levels.filter(l=>l.grade===current.grade);
 return {unlocked,configVersion:config.version,levels,gradeLabel:current.gradeLabel,gradeDone:gradeLevels.filter(l=>levels.some(p=>p.level_no===l.no&&p.passes)).length,gradeTotal:gradeLevels.length};
}
const fail=(message:string,status=400):never=>{throw Object.assign(Error(message),{status});};
function owned(db:DatabaseSync,owner:string,id:unknown):any{
 if(typeof id!=='string'||!/^[a-f0-9]{32}$/.test(id))return fail('Thiếu mã lượt.');
 return db.prepare('SELECT * FROM hoc_hanh_attempts WHERE ticket_id=? AND owner=?').get(id,owner)??fail('Lượt chơi không thuộc phiên này.',404);
}
export function issueHocHanh(db:DatabaseSync,owner:string,no:unknown,meta:any={},now=Date.now()):Ticket{
 if(!Number.isInteger(no)||Number(no)<1||Number(no)>config.levels.length)return fail('Màn không hợp lệ.');
 const progress=hocHanhProgress(db,owner);if(Number(no)>progress.unlocked)return fail('Bạn chưa mở màn này.',403);
 const active=db.prepare('SELECT COUNT(*) n FROM hoc_hanh_attempts WHERE owner=? AND finished_at IS NULL AND issued_at>?').get(owner,now-60000) as any;
 if(active.n>=30)return fail('Quá nhiều lượt đang mở. Hãy chờ một phút.',429);
 const level=config.levels[Number(no)-1],seed=randomBytes(4).readUInt32LE(),ticketId=randomBytes(16).toString('hex'),N=levelSize(level,id=>pool(id).length);
 // Persist the contract, not a reference to mutable current thresholds.
 const visitor=typeof meta?.visitor==='string'&&/^[a-f0-9]{32}$/.test(meta.visitor)?meta.visitor:null;
 const device=['mobile','desktop','tablet','native'].includes(meta?.device)?meta.device:null;
 db.prepare('INSERT INTO hoc_hanh_attempts(ticket_id,owner,level_no,config_version,seed,n,issued_at,contract,visitor,device) VALUES(?,?,?,?,?,?,?,?,?,?)').run(ticketId,owner,Number(no),config.version,seed,N,now,JSON.stringify(level),visitor,device);
 return {ticketId,seed,N,levelNo:Number(no),configVersion:config.version,level:JSON.parse(JSON.stringify(level)),issuedAt:now,attemptNo:Number(db.prepare('SELECT COUNT(*) n FROM hoc_hanh_attempts WHERE owner=? AND level_no=? AND started_at IS NOT NULL').get(owner,Number(no))?.n??0)+1};
}
export function startHocHanh(db:DatabaseSync,owner:string,id:unknown,now=Date.now()){
 const row=owned(db,owner,id);if(row.finished_at)return fail('Lượt đã kết thúc.');
 db.prepare('UPDATE hoc_hanh_attempts SET started_at=COALESCE(started_at,?) WHERE ticket_id=?').run(now,row.ticket_id);return {ok:true};
}
export function finishHocHanh(db:DatabaseSync,owner:string,input:Submission,now=Date.now()):Receipt{
 const row=owned(db,owner,input?.ticketId);
 if(row.receipt){const receipt=JSON.parse(row.receipt);return {...receipt,progress:hocHanhProgress(db,owner)};}
 const level:Level=JSON.parse(row.contract),score=scoreAttempt(buildQuestions(level,row.seed),input,now-row.issued_at+1000);
 const result=input.reason==='complete'?(score.passed?'pass':'fail'):input.reason;
 const previous=hocHanhProgress(db,owner).levels.find(l=>l.level_no===level.no)?.best_score??null;
 const finalOfGrade=config.levels.filter(l=>l.grade===level.grade).at(-1)!.no===level.no;
 db.exec('BEGIN IMMEDIATE');
 try{
  db.prepare('UPDATE hoc_hanh_attempts SET started_at=COALESCE(started_at,issued_at),finished_at=?,result=?,counted=?,wrong=?,skip=?,late=?,score=?,replay=? WHERE ticket_id=?').run(now,result,score.counted,score.wrong,score.skip,score.late,score.score,result==='hidden'?null:JSON.stringify(score.replay),row.ticket_id);
  if(result!=='hidden'){
   db.prepare(`INSERT INTO hoc_hanh_progress(owner,level_no,best_score,best_T_ms,attempts,passes,first_pass_at,last_played_at,fail_streak) VALUES(?,?,?,?,1,?,?,?,?)
    ON CONFLICT(owner,level_no) DO UPDATE SET best_score=CASE WHEN excluded.best_score IS NULL THEN best_score WHEN best_score IS NULL THEN excluded.best_score ELSE MAX(best_score,excluded.best_score) END,
    best_T_ms=CASE WHEN excluded.best_score IS NULL THEN best_T_ms WHEN best_score IS NULL OR excluded.best_score>best_score THEN excluded.best_T_ms WHEN excluded.best_score=best_score THEN MIN(best_T_ms,excluded.best_T_ms) ELSE best_T_ms END,
    attempts=attempts+1,passes=passes+excluded.passes,first_pass_at=COALESCE(first_pass_at,excluded.first_pass_at),last_played_at=excluded.last_played_at,fail_streak=CASE WHEN excluded.passes=1 THEN 0 ELSE fail_streak+1 END`).run(owner,level.no,score.passed?score.score:null,score.passed?score.durationMs:null,+score.passed,score.passed?now:null,now,score.passed?0:1);
   if(score.passed)db.prepare('INSERT INTO hoc_hanh_state(owner,unlocked) VALUES(?,?) ON CONFLICT(owner) DO UPDATE SET unlocked=MAX(unlocked,excluded.unlocked)').run(owner,Math.min(config.levels.length,level.no+1));
  }
  const receipt:Receipt={...score,ticketId:row.ticket_id,levelNo:level.no,result,finishedAt:now,progress:hocHanhProgress(db,owner),previousBest:previous,awardGrade:score.passed&&finalOfGrade?level.grade:null};
  db.prepare('UPDATE hoc_hanh_attempts SET receipt=? WHERE ticket_id=?').run(JSON.stringify(receipt),row.ticket_id);
  db.exec('COMMIT');return receipt;
 }catch(e){db.exec('ROLLBACK');throw e;}
}
export function replayHocHanh(db:DatabaseSync,owner:string,no:unknown){
 if(!Number.isInteger(no))return fail('Màn không hợp lệ.');
 const fields='ticket_id,level_no,n,score,counted,wrong,skip,late,finished_at,result,replay';
 const best=db.prepare(`SELECT ${fields} FROM hoc_hanh_attempts WHERE owner=? AND level_no=? AND replay IS NOT NULL ORDER BY score DESC,finished_at ASC LIMIT 1`).get(owner,Number(no));
 const recent=db.prepare(`SELECT ${fields} FROM hoc_hanh_attempts WHERE owner=? AND level_no=? AND replay IS NOT NULL ORDER BY finished_at DESC,ticket_id DESC LIMIT 1`).get(owner,Number(no));
 const clean=(r:any)=>r?{...r,replay:JSON.parse(r.replay)}:null;
 return {best:clean(best),recent:clean(recent)};
}
/** Caller owns the transaction; includes unfinished tickets and remains idempotent. */
export function claimHocHanh(db:DatabaseSync,from:string,to:string){
 if(from===to||!db.prepare("SELECT 1 FROM sqlite_master WHERE name='hoc_hanh_attempts'").get())return;
 db.prepare('INSERT INTO hoc_hanh_state(owner,unlocked) SELECT ?,unlocked FROM hoc_hanh_state WHERE owner=? ON CONFLICT(owner) DO UPDATE SET unlocked=MAX(unlocked,excluded.unlocked)').run(to,from);
 const rows=db.prepare('SELECT * FROM hoc_hanh_progress WHERE owner=?').all(from) as any[];
 for(const r of rows){const old=db.prepare('SELECT * FROM hoc_hanh_progress WHERE owner=? AND level_no=?').get(to,r.level_no) as any;
  const best=old?.best_score==null?r.best_score:r.best_score==null?old.best_score:Math.max(r.best_score,old.best_score);
  const times=[r,old].filter(x=>x&&x.best_score===best&&x.best_T_ms!=null).map(x=>x.best_T_ms);
  const first=[r.first_pass_at,old?.first_pass_at].filter(x=>x!=null);
  db.prepare('INSERT OR REPLACE INTO hoc_hanh_progress VALUES(?,?,?,?,?,?,?,?,?)').run(to,r.level_no,best,times.length?Math.min(...times):null,r.attempts+(old?.attempts??0),r.passes+(old?.passes??0),first.length?Math.min(...first):null,Math.max(r.last_played_at,old?.last_played_at??0),r.last_played_at>(old?.last_played_at??0)?r.fail_streak:old.fail_streak);
 }
 db.prepare('UPDATE hoc_hanh_attempts SET owner=? WHERE owner=?').run(to,from);
 db.prepare('DELETE FROM hoc_hanh_progress WHERE owner=?').run(from);db.prepare('DELETE FROM hoc_hanh_state WHERE owner=?').run(from);
}
