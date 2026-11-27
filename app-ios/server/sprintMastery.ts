import type { DatabaseSync } from 'node:sqlite';
import { invalidateSprintLeaderboard } from './sprintLeaderboard';
import { masteryProgress, MASTERY_MEASURE_VERSION, emptyMastery, MASTERY_VERSION, LEGACY_MASTERY_VERSION, PREVIOUS_MASTERY_VERSION, tierConfig, type SprintMasteryState, type MasteryResult } from '../src/engine/sprintMastery';
export function initSprintMastery(db:DatabaseSync){
 db.exec(`CREATE TABLE IF NOT EXISTS sprint_mastery_state(owner TEXT PRIMARY KEY,tier INTEGER NOT NULL DEFAULT 1,completed INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS sprint_mastery_attempts(ticket TEXT PRIMARY KEY,owner TEXT NOT NULL,tier INTEGER NOT NULL,version TEXT NOT NULL,issued INTEGER NOT NULL,activated INTEGER,duration REAL,passed INTEGER NOT NULL DEFAULT 0,status TEXT NOT NULL DEFAULT 'reserved');
 CREATE INDEX IF NOT EXISTS sprint_mastery_owner ON sprint_mastery_attempts(owner,tier,activated);
 CREATE TABLE IF NOT EXISTS sprint_mastery_meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sprint_mastery_completions(owner TEXT NOT NULL,version TEXT NOT NULL,PRIMARY KEY(owner,version));
 CREATE INDEX IF NOT EXISTS sprint_mastery_version_owner ON sprint_mastery_attempts(owner,version,tier,activated);`);
 for(const column of ['promoted_to INTEGER','completed_now INTEGER NOT NULL DEFAULT 0','finished_at INTEGER','issued_state TEXT','before_state TEXT','after_state TEXT']){try{db.exec('ALTER TABLE sprint_mastery_attempts ADD COLUMN '+column);}catch{}}
 // Chụp thành tích cũ đúng một lần; không đánh dấu người hoàn thành v2 thành đã chơi v1.
 if(!db.prepare("SELECT 1 FROM sprint_mastery_meta WHERE key='migration:completions-v1'").get()){
  db.prepare('INSERT OR IGNORE INTO sprint_mastery_completions(owner,version) SELECT owner,? FROM sprint_mastery_state WHERE completed=1').run(LEGACY_MASTERY_VERSION);
  db.prepare("INSERT INTO sprint_mastery_meta(key,value) VALUES('migration:completions-v1','1')").run();
 }
}
export function masteryState(db:DatabaseSync,owner:string):SprintMasteryState {
 const s=db.prepare('SELECT tier FROM sprint_mastery_state WHERE owner=?').get(owner) as any;
 const tier=s?.tier??1;
 const rows=db.prepare("SELECT passed FROM sprint_mastery_attempts WHERE owner=? AND tier=? AND version=? AND activated IS NOT NULL ORDER BY activated DESC,ticket DESC LIMIT 3").all(owner,tier,MASTERY_VERSION) as any[];
 const bestRows=db.prepare("SELECT tier,MIN(duration) best FROM sprint_mastery_attempts WHERE owner=? AND version=? AND status='finished' GROUP BY tier").all(owner,MASTERY_VERSION) as any[];
 const previousRows=db.prepare("SELECT tier,version,MIN(duration) best FROM sprint_mastery_attempts WHERE owner=? AND version!=? AND status='finished' GROUP BY tier,version ORDER BY version").all(owner,MASTERY_VERSION) as any[];
 const n=db.prepare('SELECT COUNT(*) n FROM sprint_mastery_attempts WHERE owner=? AND version=? AND activated IS NOT NULL').get(owner,MASTERY_VERSION) as any;
 // V2 khó hơn v3 và cùng mốc giây: giữ thành tích chinh phục đã kiếm được.
 const completed=!!db.prepare('SELECT 1 FROM sprint_mastery_completions WHERE owner=? AND version IN (?,?)').get(owner,MASTERY_VERSION,PREVIOUS_MASTERY_VERSION);
 const previousCompleted=!!db.prepare('SELECT 1 FROM sprint_mastery_completions WHERE owner=? AND version!=?').get(owner,MASTERY_VERSION);
 return {...emptyMastery(),tier,completed,previousCompleted,previousBest:Object.fromEntries(previousRows.map(x=>[x.tier,x.best])),recent:rows.map(x=>!!x.passed).reverse(),passes:rows.filter(x=>x.passed).length,best:Object.fromEntries(bestRows.map(x=>[x.tier,x.best])),attempts:n.n};
}
function rollout(db:DatabaseSync,version:string,now:number){
 db.prepare("INSERT INTO sprint_mastery_meta(key,value) VALUES('rollout',?) ON CONFLICT DO NOTHING").run(String(now));
 db.prepare('INSERT INTO sprint_mastery_meta(key,value) VALUES(?,?) ON CONFLICT DO NOTHING').run('rollout:'+version,String(now));
}
export function reserveMastery(db:DatabaseSync,owner:string,ticket:string,now:number,version:string=MASTERY_VERSION){
 rollout(db,version,now);
 db.prepare("INSERT INTO sprint_mastery_meta(key,value) VALUES('measure:server:mastery-measure-v1',?) ON CONFLICT DO NOTHING").run(String(now));
 const state=masteryState(db,owner);
 db.prepare('INSERT INTO sprint_mastery_state(owner) VALUES(?) ON CONFLICT DO NOTHING').run(owner);
 db.prepare('INSERT INTO sprint_mastery_attempts(ticket,owner,tier,version,issued,issued_state) VALUES(?,?,?,?,?,?)').run(ticket,owner,state.tier,version,now,JSON.stringify(masteryProgress(state)));
 return state;
}
export function activateMastery(db:DatabaseSync,ticket:string,owner:string,now=Date.now()){
 const row=db.prepare('SELECT * FROM sprint_mastery_attempts WHERE ticket=? AND owner=?').get(ticket,owner) as any;
 if(!row)throw new Error('Không tìm thấy lượt chinh phục của bạn.');
 const before=masteryProgress(masteryState(db,owner));
 db.prepare("UPDATE sprint_mastery_attempts SET activated=?,before_state=?,status='playing' WHERE ticket=? AND activated IS NULL").run(now,JSON.stringify(before),ticket);
 rollout(db,row.version,now);
 return masteryState(db,owner);
}
/** Gọi trong transaction lưu ván. Chỉ tổng do server chấm đúng phiên bản mới mở bậc. */
export function finishMastery(db:DatabaseSync,ticket:string,duration:number,now=Date.now()):MasteryResult|undefined {
 const row=db.prepare('SELECT * FROM sprint_mastery_attempts WHERE ticket=?').get(ticket) as any;if(!row)return;
 if(row.status==='finished')return masteryReceipt(db,ticket);
 rollout(db,row.version,row.activated??Date.now());
 const before=masteryState(db,row.owner),passed=duration<=tierConfig(row.tier,row.version).seconds*1000;
 db.prepare("UPDATE sprint_mastery_attempts SET activated=COALESCE(activated,issued),finished_at=?,duration=?,passed=?,status='finished' WHERE ticket=? AND status!='finished'").run(now,duration,+passed,ticket);
 invalidateSprintLeaderboard(db);
 let state=masteryState(db,row.owner),promoted=false,completedNow=false;
 if(row.version===MASTERY_VERSION&&row.tier===before.tier&&state.passes>=2&&!state.completed){
  promoted=state.tier<5;completedNow=state.tier===5;
  db.prepare('UPDATE sprint_mastery_state SET tier=?,completed=MAX(completed,?) WHERE owner=?').run(promoted?state.tier+1:5,+completedNow,row.owner);
  if(completedNow)db.prepare('INSERT OR IGNORE INTO sprint_mastery_completions(owner,version) VALUES(?,?)').run(row.owner,MASTERY_VERSION);
  db.prepare('UPDATE sprint_mastery_attempts SET promoted_to=?,completed_now=? WHERE ticket=?').run(promoted?state.tier+1:null,+completedNow,ticket);
  state=masteryState(db,row.owner);
 }
 const after=masteryProgress(state);
 db.prepare('UPDATE sprint_mastery_attempts SET after_state=? WHERE ticket=?').run(JSON.stringify(after),ticket);
 return {tier:row.tier,passed,promoted,completedNow,state,observation:{version:MASTERY_MEASURE_VERSION,ticket,finishedAt:now,before:row.before_state?JSON.parse(row.before_state):null,after,promoted,completedNow}};
}
export function masteryReceipt(db:DatabaseSync,ticket:string):MasteryResult|undefined {
 const row=db.prepare('SELECT * FROM sprint_mastery_attempts WHERE ticket=?').get(ticket) as any;
 if(row?.status!=='finished')return;
 // Biên nhận gửi lại giữ snapshot gốc, không phát lại hiệu ứng lên bậc.
 return {tier:row.tier,passed:!!row.passed,promoted:false,completedNow:false,state:masteryState(db,row.owner),
 ...(row.finished_at&&row.after_state?{observation:{version:MASTERY_MEASURE_VERSION,ticket,finishedAt:row.finished_at,before:row.before_state?JSON.parse(row.before_state):null,after:JSON.parse(row.after_state),promoted:row.promoted_to!=null,completedNow:!!row.completed_now}}:{})};
}
export function claimMastery(db:DatabaseSync,guest:string,user:string){
 invalidateSprintLeaderboard(db);
 const g=masteryState(db,guest),u=masteryState(db,user);
 db.prepare('INSERT INTO sprint_mastery_state(owner,tier,completed) VALUES(?,?,?) ON CONFLICT(owner) DO UPDATE SET tier=MAX(tier,excluded.tier),completed=MAX(completed,excluded.completed)').run(user,Math.max(g.tier,u.tier),+!!(g.completed||u.completed||g.previousCompleted||u.previousCompleted));
 db.prepare('INSERT OR IGNORE INTO sprint_mastery_completions(owner,version) SELECT ?,version FROM sprint_mastery_completions WHERE owner=?').run(user,guest);
 db.prepare('UPDATE sprint_mastery_attempts SET owner=? WHERE owner=?').run(user,guest);
 // Chỉ gộp lượt đạt đúng bộ đề mới, không dùng lượt cũ để mở bậc mới.
 const s=masteryState(db,user);if(s.passes>=2&&!s.completed){
  db.prepare('UPDATE sprint_mastery_state SET tier=?,completed=MAX(completed,?) WHERE owner=?').run(Math.min(5,s.tier+1),+(s.tier===5),user);
  if(s.tier===5)db.prepare('INSERT OR IGNORE INTO sprint_mastery_completions(owner,version) VALUES(?,?)').run(user,MASTERY_VERSION);
 }
 db.prepare('DELETE FROM sprint_mastery_completions WHERE owner=?').run(guest);
 db.prepare('DELETE FROM sprint_mastery_state WHERE owner=?').run(guest);
}
