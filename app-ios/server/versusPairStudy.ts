import {sampleRatio} from './versusStudyQuality';
import {createHash,randomUUID} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import {assignVersus} from './versusExperiment';
import {resolveVersusOwner} from './versusHistory';
import type {VersusArm} from '../src/engine/versusCombat';
export const PAIR_STUDY='versus-pairs-v1',DAY=86400000,WINDOW=7*DAY;
export interface StudyPlayer {owner:string|null;visitor?:string|null;rules:string;}
export interface Assignment {id:string;arm:VersusArm;rules:string;}
const exists=(db:DatabaseSync,t:string)=>!!db.prepare("SELECT 1 FROM sqlite_master WHERE name=?").get(t);
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
const canonical=(db:DatabaseSync,s:string)=>s.startsWith('deleted:')?s:resolveVersusOwner(db,s);
export function aliases(db:DatabaseSync,owner:string):string[]{
 const o=canonical(db,owner);return [o,...db.prepare('SELECT alias FROM versus_aliases WHERE owner=?').all(o).map(r=>String(r.alias))];
}
export function initPairStudy(db:DatabaseSync,now=Date.now()){
 db.exec(`CREATE TABLE IF NOT EXISTS versus_study_plans(id TEXT PRIMARY KEY,phase TEXT NOT NULL,started INTEGER NOT NULL,enroll_until INTEGER,mde REAL,sample INTEGER,recruit_days INTEGER,rationale TEXT);
 CREATE TABLE IF NOT EXISTS versus_study_devices(owner TEXT NOT NULL,visitor TEXT NOT NULL,first_seen INTEGER NOT NULL,last_seen INTEGER NOT NULL,PRIMARY KEY(owner,visitor));
 CREATE INDEX IF NOT EXISTS versus_study_device_visitor ON versus_study_devices(visitor);
 CREATE TABLE IF NOT EXISTS versus_study_exposures(owner TEXT PRIMARY KEY,first_seen INTEGER NOT NULL,source TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS versus_study_assignments(id TEXT PRIMARY KEY,wave TEXT NOT NULL,pair_key TEXT NOT NULL,a TEXT,b TEXT,arm TEXT NOT NULL,rules TEXT NOT NULL,assigned INTEGER NOT NULL,snapshot TEXT NOT NULL,UNIQUE(wave,pair_key));
 CREATE INDEX IF NOT EXISTS versus_study_assignment_a ON versus_study_assignments(a,b);
 CREATE INDEX IF NOT EXISTS versus_study_assignment_b ON versus_study_assignments(b,a);
 CREATE INDEX IF NOT EXISTS versus_study_assignment_time ON versus_study_assignments(wave,assigned);
 CREATE TABLE IF NOT EXISTS versus_study_encounters(id TEXT PRIMARY KEY,assignment TEXT NOT NULL,joined INTEGER NOT NULL,closed INTEGER,cause TEXT);
 CREATE TABLE IF NOT EXISTS versus_study_matches(id TEXT PRIMARY KEY,assignment TEXT NOT NULL,encounter TEXT NOT NULL,scheduled INTEGER NOT NULL,ended INTEGER,cause TEXT,inputs TEXT NOT NULL DEFAULT '[]');
 CREATE INDEX IF NOT EXISTS versus_study_match_assignment ON versus_study_matches(assignment,scheduled);
 CREATE TABLE IF NOT EXISTS versus_study_event_owners(event TEXT PRIMARY KEY,owner TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS versus_study_event_owner ON versus_study_event_owners(owner);
 CREATE TABLE IF NOT EXISTS versus_study_meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);`);
 db.prepare("INSERT OR IGNORE INTO versus_study_plans(id,phase,started) VALUES('pilot','pilot',?)").run(now);
 // Chỉ nhập bằng chứng cũ một lần; không dựng lại các cặp chưa từng được ghi.
 if(!db.prepare("SELECT 1 FROM versus_study_meta WHERE key='historical-import'").get()){
  const put=db.prepare("INSERT INTO versus_study_exposures VALUES(?,?,'historical') ON CONFLICT(owner) DO UPDATE SET first_seen=MIN(first_seen,excluded.first_seen)");
  if(exists(db,'versus_observations'))for(const r of db.prepare("SELECT started,players FROM versus_observations WHERE rules='vs7'").iterate())for(const p of JSON.parse(String(r.players)))if(p.owner)put.run(canonical(db,p.owner),r.started);
  if(exists(db,'versus_matches'))for(const r of db.prepare("SELECT a,b,created,duration FROM versus_matches WHERE rules='vs7'").iterate())for(const o of [r.a,r.b])put.run(canonical(db,String(o)),Math.max(0,Number(r.created)-Number(r.duration)));
  db.prepare("INSERT INTO versus_study_meta VALUES('historical-import',?)").run(String(now));
 }
}
/** Chỉ gọi khi tiến trình live khởi động, không gọi từ report hoặc một lần init lặp. */
export function recoverPairStudy(db:DatabaseSync,now=Date.now()){
 db.prepare("UPDATE versus_study_matches SET ended=?,cause='server_restart' WHERE ended IS NULL").run(now);
 db.prepare("UPDATE versus_study_encounters SET closed=?,cause='server_restart' WHERE closed IS NULL").run(now);
}
export function bindStudyDevice(db:DatabaseSync,owner:string,visitor:unknown,now=Date.now()){
 if(typeof visitor!=='string'||!/^[a-f0-9]{32}$/.test(visitor))return;
 db.prepare('INSERT INTO versus_study_devices VALUES(?,?,?,?) ON CONFLICT(owner,visitor) DO UPDATE SET last_seen=excluded.last_seen').run(canonical(db,owner),visitor,now,now);
}
export function ownerVisitors(db:DatabaseSync,owner:string,at=Infinity){
 const names=aliases(db,owner),q=names.map(()=>'?').join(',');
 return db.prepare(`SELECT DISTINCT visitor FROM versus_study_devices WHERE owner IN (${q}) AND first_seen<=?`).all(...names,Number.isFinite(at)?at:Number.MAX_SAFE_INTEGER).map(r=>String(r.visitor));
}
export function studyTest(db:DatabaseSync,owner:string,visitors:string[]):boolean{
 if(!exists(db,'research_flags'))return false;
 const ids=[...aliases(db,owner).filter(o=>o.startsWith('u:')).map(o=>o.slice(2)),...visitors];
 if(!ids.length)return false;
 return !!db.prepare(`SELECT 1 FROM research_flags WHERE is_test=1 AND identity IN (${ids.map(()=>'?').join(',')})`).get(...ids);
}
/** Có bằng chứng trước gán ở owner hoặc cùng thiết bị; không suy thiếu log là chưa từng thấy. */
export function priorStudyExposure(db:DatabaseSync,owner:string,visitors:string[],at:number,strict=false){
 const comparison=strict?'<':'<=';
 for(const name of aliases(db,owner))if(db.prepare(`SELECT 1 FROM versus_study_exposures WHERE owner=? AND first_seen${comparison}?`).get(name,at))return true;
 for(const v of visitors){
  if(db.prepare(`SELECT 1 FROM versus_study_exposures e JOIN versus_study_devices d ON e.owner=d.owner WHERE d.visitor=? AND e.first_seen${comparison}?`).get(v,at))return true;
  if(exists(db,'research_events')&&db.prepare(`SELECT 1 FROM research_events WHERE visitor=? AND occurred${comparison}? AND mode='versus' AND type IN ('start','first_input') AND json_extract(data,'$.rules')='vs7' LIMIT 1`).get(v,at))return true;
 }
 return false;
}
function priorFacts(db:DatabaseSync,owners:string[],now:number){
 const counts=owners.map(()=>new Set<string>()),pair=new Set<string>();
 owners.forEach((owner,i)=>{
  const names=aliases(db,owner),q=names.map(()=>'?').join(',');
  if(exists(db,'versus_matches'))for(const r of db.prepare(`SELECT id,a,b FROM versus_matches WHERE (a IN (${q}) OR b IN (${q})) AND cause!='cancelled' AND duration>0 AND created-duration<?`).iterate(...names,...names,now)){
   counts[i].add(String(r.id));const os=[canonical(db,String(r.a)),canonical(db,String(r.b))];if(owners.every(o=>os.includes(o)))pair.add(String(r.id));
  }
  for(const r of db.prepare(`SELECT m.id,a.a,a.b FROM versus_study_assignments a JOIN versus_study_matches m ON a.id=m.assignment WHERE (a.a IN (${q}) OR a.b IN (${q})) AND m.scheduled<? AND (m.ended IS NULL OR m.ended>m.scheduled)`).iterate(...names,...names,now)){
   counts[i].add(String(r.id));const os=[r.a,r.b].filter(Boolean).map(o=>canonical(db,String(o)));if(owners.every(o=>os.includes(o)))pair.add(String(r.id));
  }
 });
 return {priorMatches:counts.map(s=>s.size),pairHistory:pair.size?'returning':'new',priorPairMatches:pair.size};
}
/** Permanent stop marker: keep assignments/results unchanged and freeze outcome follow-up. */
export function studyStoppedAt(db:DatabaseSync):number|null{
 const value=db.prepare("SELECT value FROM versus_study_meta WHERE key='stopped-at'").get()?.value;
 return value==null?null:Number(value);
}
export function retirePairStudy(db:DatabaseSync,now=Date.now()){
 db.prepare("INSERT OR IGNORE INTO versus_study_meta VALUES('stopped-at',?)").run(String(now));
 db.prepare("INSERT OR IGNORE INTO versus_study_meta VALUES('stopped-reason',?)").run('Owner decision 2026-10-27: retire vs7 and return all live 1v1 to vs6. Pilot did not establish a statistical winner.');
}
export function currentStudyPlan(db:DatabaseSync){return db.prepare("SELECT * FROM versus_study_plans ORDER BY started DESC,id DESC LIMIT 1").get()!;}
/** Nhánh cố định qua đăng nhập khách/alias; preview và app cũ luôn giữ ngoại lệ. */
export function enrollPair(db:DatabaseSync,players:StudyPlayer[],preview:boolean,encounter:string,now=Date.now()):Assignment{
 if(studyStoppedAt(db)!==null)throw Error('Thử nghiệm 1v1 đã dừng; các trận mới dùng luật cũ.');
 const plan=currentStudyPlan(db),wave=String(plan.id),owners=players.map(p=>p.owner?canonical(db,p.owner):null);
 const initial=assignVersus(owners,players.map(p=>p.rules),preview,PAIR_STUDY+':'+wave);
 // Một lần đủ hai người đã gán giữ nguyên cả khi pilot chuyển sang đo chính.
 const active=db.prepare('SELECT a.* FROM versus_study_encounters e JOIN versus_study_assignments a ON a.id=e.assignment WHERE e.id=? AND e.closed IS NULL').get(encounter);
 if(active&&(['control','combat'].includes(initial.arm)?['control','combat'].includes(String(active.arm)):active.arm===initial.arm))return {id:String(active.id),arm:active.arm as VersusArm,rules:String(active.rules)};
 const stable=owners.every(Boolean)&&new Set(owners).size===2;
 const sorted=stable?(owners as string[]).slice().sort():[];
 const key=stable?digest(sorted.join('\0')):encounter;
 // Tìm cặp theo alias, tránh đổi nhánh khi khách nhận vào tài khoản.
 let previous:any;
 if(stable){
  const aa=aliases(db,sorted[0]),bb=aliases(db,sorted[1]),a=aa.map(()=>'?').join(','),b=bb.map(()=>'?').join(',');
  previous=db.prepare(`SELECT * FROM versus_study_assignments WHERE wave=? AND ((a IN (${a}) AND b IN (${b})) OR (a IN (${b}) AND b IN (${a}))) AND arm IN ('control','combat') ORDER BY assigned,id LIMIT 1`).get(wave,...aa,...bb,...bb,...aa);
 }
 const chosen=previous&&['control','combat'].includes(initial.arm)?{arm:previous.arm as VersusArm,rules:String(previous.rules)}:initial;
 // Cùng cặp có thể đổi capability/preview; không làm mất bản gán A/B trước đó.
 const pairKey=key+':'+(['control','combat'].includes(chosen.arm)?'random':chosen.arm);
 let row=db.prepare('SELECT * FROM versus_study_assignments WHERE wave=? AND pair_key=?').get(wave,pairKey);
 if(!row&&previous?.wave===wave&&['control','combat'].includes(chosen.arm))row=previous;
 db.exec('BEGIN IMMEDIATE');
 try{
  if(!row){
   const visitors=owners.map((o,i)=>o?[...new Set([...ownerVisitors(db,o,now),...(players[i].visitor?[players[i].visitor!]:[])])]:[]);
   const priorVs7=owners.map((o,i)=>o?priorStudyExposure(db,o,visitors[i],now):false);
   const facts=stable?priorFacts(db,owners as string[],now):{priorMatches:[null,null],pairHistory:'unknown',priorPairMatches:null};
   const reasons=[...(!stable?['missing_identity']:[]),...(!['control','combat'].includes(chosen.arm)?[chosen.arm]:[]),...(owners.some((o,i)=>o&&studyTest(db,o,visitors[i]))?['test']:[]),...(priorVs7.some(Boolean)?['prior_vs7']:[]),...(plan.enroll_until!=null&&now>=Number(plan.enroll_until)?['after_enrollment']:[])];
   const id=randomUUID(),snapshot={owners,visitors,missingDevice:visitors.some(v=>!v.length),priorVs7,...facts,reasons,historyCoverage:'recorded_history_only'};
   db.prepare('INSERT INTO versus_study_assignments VALUES(?,?,?,?,?,?,?,?,?)').run(id,wave,pairKey,sorted[0]??null,sorted[1]??null,chosen.arm,chosen.rules,now,JSON.stringify(snapshot));
   row={id,arm:chosen.arm,rules:chosen.rules};
  }
  db.prepare('INSERT OR IGNORE INTO versus_study_encounters(id,assignment,joined) VALUES(?,?,?)').run(encounter,row.id,now);
  if(chosen.rules==='vs7')for(const owner of owners)if(owner)db.prepare("INSERT INTO versus_study_exposures VALUES(?,?,'room') ON CONFLICT(owner) DO UPDATE SET first_seen=MIN(first_seen,excluded.first_seen)").run(owner,now);
  db.exec('COMMIT');return {id:String(row.id),arm:row.arm as VersusArm,rules:String(row.rules)};
 }catch(e){db.exec('ROLLBACK');throw e;}
}
export function startStudyMatch(db:DatabaseSync,id:string,assignment:string,encounter:string,scheduled:number){db.prepare('INSERT OR IGNORE INTO versus_study_matches(id,assignment,encounter,scheduled) VALUES(?,?,?,?)').run(id,assignment,encounter,scheduled);}
export function inputStudyMatch(db:DatabaseSync,id:string,owner:string|null){
 if(!owner)return;const r=db.prepare('SELECT inputs FROM versus_study_matches WHERE id=? AND ended IS NULL').get(id);if(!r)return;
 const os:string[]=JSON.parse(String(r.inputs)),o=canonical(db,owner);if(!os.includes(o)){os.push(o);db.prepare('UPDATE versus_study_matches SET inputs=? WHERE id=?').run(JSON.stringify(os),id);}
}
export function endStudyMatch(db:DatabaseSync,id:string,cause:string,now=Date.now()){db.prepare('UPDATE versus_study_matches SET ended=?,cause=? WHERE id=? AND ended IS NULL').run(now,cause,id);}
export function closeStudyEncounter(db:DatabaseSync,id:string,cause:string,now=Date.now()){db.prepare('UPDATE versus_study_encounters SET closed=?,cause=? WHERE id=? AND closed IS NULL').run(now,cause,id);}
export function startMainStudy(db:DatabaseSync,input:any,now=Date.now()){
 if(studyStoppedAt(db)!==null)throw Error('Thử nghiệm 1v1 đã dừng; không mở đợt đo chính.');
 if(input?.confirmation!=='BAT DAU DO CHINH'||input.qualityReviewed!==true)throw Error('Cần xác nhận bắt đầu đợt đo chính.');
 if(!Number.isFinite(input.mde)||input.mde<=0||input.mde>200||!Number.isSafeInteger(input.sample)||input.sample<20||input.sample>1000000||!Number.isSafeInteger(input.recruitDays)||input.recruitDays<7||input.recruitDays>180||typeof input.rationale!=='string'||input.rationale.trim().length<20||input.rationale.length>2000)throw Error('Điền mức tăng tối thiểu (%), cỡ mẫu mỗi nhánh (ít nhất 20), số ngày tuyển (7–180) và cơ sở tính cỡ mẫu (20–2000 ký tự).');
 if(db.prepare("SELECT 1 FROM versus_study_plans WHERE id='main'").get())throw Error('Kế hoạch đo chính đã khóa, không sửa ngưỡng sau khi bắt đầu.');
 const pilot=db.prepare("SELECT started FROM versus_study_plans WHERE id='pilot'").get();
 if(!pilot||now-Number(pilot.started)<DAY)throw Error('Cần chạy pilot ít nhất 24 giờ để kiểm tra gán nhánh và log.');
 const pilotRows=db.prepare("SELECT arm,snapshot FROM versus_study_assignments WHERE wave='pilot' AND arm IN ('control','combat')").all().filter(r=>{const s=JSON.parse(String(r.snapshot));return !s.reasons.includes('test')&&!s.reasons.includes('account_deleted')&&!s.owners.filter(Boolean).some((o:string)=>studyTest(db,o,ownerVisitors(db,o)));});
 const quality=sampleRatio(pilotRows.filter(r=>r.arm==='control').length,pilotRows.filter(r=>r.arm==='combat').length);
 if(!quality.a||!quality.b)throw Error('Pilot cần có cặp ngoài kiểm thử ở cả A và B để kiểm tra log.');
 if(quality.failed)throw Error('Pilot đang lệch tỷ lệ A/B (SRM). Điều tra trước khi mở đo chính.');

 db.exec('BEGIN IMMEDIATE');try{
  db.prepare("INSERT INTO versus_study_meta VALUES('main-quality',?)").run(JSON.stringify({reviewed:true,at:now,...quality}));
  db.prepare("UPDATE versus_study_plans SET enroll_until=? WHERE id='pilot'").run(now);
  db.prepare("INSERT INTO versus_study_plans VALUES('main','main',?,?,?,?,?,?)").run(now,now+input.recruitDays*DAY,input.mde,input.sample,input.recruitDays,input.rationale.trim());db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
 return {ok:true};
}
/** Ẩn danh trong cùng transaction xóa tài khoản; không giữ hash có thể nối ngược từ cặp cũ. */
export function deleteStudyIdentity(db:DatabaseSync,owners:string[],removed:string,visitors:string[]){
 if(!exists(db,'versus_study_assignments'))return;
 for(const r of db.prepare('SELECT * FROM versus_study_assignments').iterate()){
  const snapshot=JSON.parse(String(r.snapshot));let changed=false;
  snapshot.owners=snapshot.owners.map((o:string|null,i:number)=>{if(o&&owners.includes(o)){snapshot.visitors[i]=[];changed=true;return removed;}snapshot.visitors[i]=snapshot.visitors[i].filter((v:string)=>!visitors.includes(v));return o;});
  if(changed)db.prepare('UPDATE versus_study_assignments SET a=?,b=?,pair_key=?,snapshot=? WHERE id=?').run(owners.includes(String(r.a))?removed:r.a,owners.includes(String(r.b))?removed:r.b,'deleted:'+randomUUID(),JSON.stringify({...snapshot,reasons:[...snapshot.reasons,'account_deleted']}),r.id);
  else db.prepare('UPDATE versus_study_assignments SET snapshot=? WHERE id=?').run(JSON.stringify(snapshot),r.id);
 }
 for(const r of db.prepare('SELECT id,inputs FROM versus_study_matches').iterate())db.prepare('UPDATE versus_study_matches SET inputs=? WHERE id=?').run(JSON.stringify(JSON.parse(String(r.inputs)).map((o:string)=>owners.includes(o)?removed:o)),r.id);
 for(const owner of owners){db.prepare('DELETE FROM versus_study_event_owners WHERE owner=?').run(owner);db.prepare('DELETE FROM versus_study_devices WHERE owner=?').run(owner);db.prepare('DELETE FROM versus_study_exposures WHERE owner=?').run(owner);}
 for(const v of visitors)db.prepare('DELETE FROM versus_study_devices WHERE visitor=?').run(v);
}
