import type {DatabaseSync} from 'node:sqlite';
import {ownerVisitors,PAIR_STUDY,studyTest,priorStudyExposure,WINDOW,studyStoppedAt} from './versusPairStudy';
import {resolveVersusOwner} from './versusHistory';
import {vietnamDay} from '../src/engine/research';
const summary=(xs:number[])=>{const n=xs.length,mean=n?xs.reduce((a,b)=>a+b,0)/n:null;return {n,mean,variance:n>1?xs.reduce((s,x)=>s+(x-mean!)**2,0)/(n-1):null};};
export {sampleRatio} from './versusStudyQuality';
import {sampleRatio} from './versusStudyQuality';
const technical=new Set(['cancelled','disconnect','server_update','server_restart','account_deleted','question_pool_exhausted','measurement_error']);
export function pairStudyReport(db:DatabaseSync,people:any[],until:number){
 if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='versus_study_assignments'").get())return {available:false};
 const requestedUntil=until,stoppedAt=studyStoppedAt(db);
 if(stoppedAt!==null)until=Math.min(until,stoppedAt);
 const plan=db.prepare('SELECT * FROM versus_study_plans WHERE started<=? ORDER BY started DESC,id DESC LIMIT 1').get(until);if(!plan)return {available:false};
 const wave=String(plan.id),ownerCache=new Map<string,string>();
 const canonical=(o:string)=>{let result=ownerCache.get(o);if(result===undefined){result=resolveVersusOwner(db,o);ownerCache.set(o,result);}return result;};
 const all:any[]=db.prepare('SELECT * FROM versus_study_assignments WHERE assigned<=? ORDER BY assigned,id').all(until).map(r=>({...r,id:String(r.id),snapshot:JSON.parse(String(r.snapshot))}));
 const key=(r:any)=>r.a&&r.b?[canonical(String(r.a)),canonical(String(r.b))].sort().join('\0'):r.id;
 const byPair=new Map<string,any[]>(),byOwnerArms=new Map<string,{at:number;arm:string}[]>();
 for(const a of all){const k=key(a),rows=byPair.get(k)??[];rows.push(a);byPair.set(k,rows);for(const o of a.snapshot.owners.filter(Boolean)){const c=canonical(o),rows=byOwnerArms.get(c)??[];rows.push({at:Number(a.assigned),arm:String(a.arm)});byOwnerArms.set(c,rows);}}
 const encounters=new Map<string,any[]>(),matches=new Map<string,any[]>();
 for(const e of db.prepare('SELECT * FROM versus_study_encounters WHERE joined<=?').iterate(until)){const list=encounters.get(String(e.assignment))??[];list.push(e);encounters.set(String(e.assignment),list);}
 for(const m of db.prepare('SELECT * FROM versus_study_matches WHERE scheduled<=?').iterate(until)){const list=matches.get(String(m.assignment))??[];list.push(m);matches.set(String(m.assignment),list);}
 // Một owner có thể có nhiều thiết bị; mỗi play chỉ tổng hợp một lần theo visitor/play.
 // Load guest ownership once rather than crossing the SQLite boundary per event.
 // Lazy initialization keeps reports without guest events cheap; the map is job-local.
 let eventOwners:Map<string,string>|undefined;
 const guestOwner=(event:string)=>{
  if(!eventOwners){
   eventOwners=new Map();
   for(const row of db.prepare('SELECT event,owner FROM versus_study_event_owners').iterate())eventOwners.set(String(row.event),String(row.owner));
  }
  return eventOwners.get(event);
 };
 const ownerEvents=new Map<string,any[]>();
 for(const p of people)for(const e of p.events){
  if(e.occurred>until)continue;
  const verified=e.user_id?'u:'+e.user_id:guestOwner(e.event);
  if(!verified)continue;const o=canonical(String(verified)),es=ownerEvents.get(o)??[];es.push(e);ownerEvents.set(o,es);
 }
 const exclusions:Record<string,number>={},diagnostics:Record<string,number>={},rows:any[]=[];
 const assigned=all.filter(a=>a.wave===wave);
 const seen=new Set<string>();
 for(const a of assigned){
  diagnostics[String(a.arm)]=(diagnostics[String(a.arm)]??0)+1;
  const s=a.snapshot,os:string[]=s.owners.filter(Boolean).map(canonical),reasons=new Set<string>(s.reasons);
  if(new Set(os).size!==2&&['control','combat'].includes(String(a.arm)))reasons.add('identity_collision');
  const canonicalKey=key(a)+':'+(['control','combat'].includes(String(a.arm))?'random':a.arm);if(seen.has(canonicalKey))reasons.add('identity_merge_duplicate');else seen.add(canonicalKey);
  os.forEach(o=>{if(o.startsWith('deleted:'))reasons.add('account_deleted');if(studyTest(db,o,ownerVisitors(db,o)))reasons.add('test');if(!s.priorVs7.some(Boolean)&&priorStudyExposure(db,o,ownerVisitors(db,o,Number(a.assigned)),Number(a.assigned),true))reasons.add('prior_vs7_late');});
  a.reportReasons=reasons;
  if(reasons.size){for(const r of reasons)exclusions[r]=(exclusions[r]??0)+1;continue;}
  const edge=Number(a.assigned)+WINDOW,end=Math.min(until,edge),mature=until>=edge;
  const related=byPair.get(key(a))??[],ms=related.flatMap(r=>matches.get(r.id)??[]).filter(m=>Number(m.scheduled)>=Number(a.assigned)&&Number(m.scheduled)<end);
  const complete=ms.filter(m=>m.cause==='finish'&&m.ended!=null&&Number(m.ended)<=end);
  const started=ms.filter(m=>m.ended==null||Number(m.ended)>Number(m.scheduled));
  const es=related.flatMap(r=>encounters.get(r.id)??[]).filter(e=>Number(e.joined)>=Number(a.assigned)&&Number(e.joined)<end);
  const converted=es.filter(e=>started.some(m=>m.encounter===e.id));
  const waits=converted.map(e=>Math.min(...started.filter(m=>m.encounter===e.id).map(m=>Number(m.scheduled)))-Number(e.joined));
  const matchIds=new Set(ms.map(m=>m.id));
  const days=new Set(started.filter(m=>JSON.parse(String(m.inputs)).length>0).map(m=>vietnamDay(Number(m.scheduled))));
  const mixed=os.some(o=>{const arms=new Set((byOwnerArms.get(o)??[]).filter(x=>x.at<end).map(x=>x.arm).filter(x=>['control','combat','preview'].includes(x)));return arms.size>1;});
  const plays=new Map<string,any[]>();let missingCoverage=0;
  for(const o of new Set(os)){
   const events=(ownerEvents.get(o)??[]).filter(e=>e.occurred<=end);
   if(!events.some(e=>e.occurred>=Number(a.assigned)))missingCoverage++;
   for(const e of events){if(e.type==='first_input'&&matchIds.has(e.data.versusMatch)&&e.occurred>=Number(a.assigned))days.add(vietnamDay(e.occurred));if(!e.play)continue;const k=e.visitor+':'+e.play,list=plays.get(k)??[];list.push(e);plays.set(k,list);}
  }
  let gameStarts=0,gameFinished=0,gameMinutes=0,otherStarts=0,otherMinutes=0,missingTime=0;
  for(const events of plays.values()){
   const start=events.find(e=>e.type==='start');if(!start||start.occurred<Number(a.assigned)||start.occurred>=end||!events.some(e=>e.type==='first_input'))continue;
   gameStarts++;if(events.some(e=>e.type==='finish'))gameFinished++;
   const samples=events.filter(e=>['heartbeat','finish','quit','page_exit'].includes(e.type)&&Number.isFinite(e.data.inputActiveMs));
   const minutes=samples.length?Math.max(...samples.map(e=>e.data.inputActiveMs))/60000:null;
   if(minutes===null)missingTime++;else gameMinutes+=minutes;
   if(start.mode!=='versus'){otherStarts++;otherMinutes+=minutes??0;}
  }
  rows.push({arm:String(a.arm),history:s.pairHistory,priorMatches:s.priorMatches,missingDevice:s.missingDevice,mature,completed:complete.length,secondStarted:started.length>=2,second:complete.length>=2,days:days.size,returnDays:[...days].filter(day=>day!==vietnamDay(Number(a.assigned))).length,attempts:ms.length,started:started.length,quit:ms.filter(m=>m.cause==='leave'&&Number(m.ended)<=end).length,technical:ms.filter(m=>technical.has(m.cause)&&Number(m.ended)<=end).length,missing:ms.filter(m=>m.ended==null||Number(m.ended)>end).length,encounters:es.length,converted:converted.length,waits,mixed,gameStarts,gameFinished,gameMinutes,otherStarts,otherMinutes,missingTime,missingCoverage});
 }
 const srm=(xs:any[])=>sampleRatio(xs.filter(r=>r.arm==='control').length,xs.filter(r=>r.arm==='combat').length);
 const random=assigned.filter(a=>['control','combat'].includes(String(a.arm))&&!['test','after_enrollment','account_deleted','identity_collision','identity_merge_duplicate'].some(r=>a.reportReasons.has(r)));
 const quality={allRandom:srm(random),primary:srm(rows),byHistory:['new','returning'].map(history=>({history,...srm(rows.filter(r=>r.history===history))})),unassigned:diagnostics.unassigned??0,missingDevice:assigned.filter(a=>a.snapshot.missingDevice).length};
 const groups=['control','combat'].map(arm=>{
  const ps=rows.filter(r=>r.arm===arm),done=ps.filter(r=>r.mature);
  const game=done.filter(r=>!r.missingTime&&!r.missingCoverage);
  return {arm,assigned:ps.length,mature:done.length,pending:ps.length-done.length,zeroCompleted:done.filter(r=>!r.completed).length,completedPerPair:summary(done.map(r=>r.completed)),second:done.filter(r=>r.second).length,secondStarted:done.filter(r=>r.secondStarted).length,daysPerPair:summary(done.map(r=>r.days)),returnDaysPerPair:summary(done.map(r=>r.returnDays)),mixed:ps.filter(r=>r.mixed).length,
   bothNew:ps.filter(r=>r.priorMatches.every((n:number)=>n===0)).length,bothExperienced:ps.filter(r=>r.priorMatches.every((n:number)=>n>0)).length,oneExperienced:ps.filter(r=>r.priorMatches.filter((n:number)=>n>0).length===1).length,missingDevice:ps.filter(r=>r.missingDevice).length,
   history:['new','returning'].map(history=>{const hs=done.filter(r=>r.history===history);return {history,n:hs.length,completedPerPair:summary(hs.map(r=>r.completed))};}),
   attempts:done.reduce((n,r)=>n+r.attempts,0),starts:done.reduce((n,r)=>n+r.started,0),quit:done.reduce((n,r)=>n+r.quit,0),technical:done.reduce((n,r)=>n+r.technical,0),missing:done.reduce((n,r)=>n+r.missing,0),encounters:done.reduce((n,r)=>n+r.encounters,0),converted:done.reduce((n,r)=>n+r.converted,0),waitSeconds:summary(done.flatMap(r=>r.waits).map(n=>n/1000)),
   gameStartsPerPair:summary(game.map(r=>r.gameStarts)),gameFinishedPerPair:summary(game.map(r=>r.gameFinished)),gameMinutesPerPair:summary(game.map(r=>r.gameMinutes)),otherStartsPerPair:summary(game.map(r=>r.otherStarts)),otherMinutesPerPair:summary(game.map(r=>r.otherMinutes)),missingGamePairs:done.length-game.length};
 });
 const status:string[]=[];
 if(stoppedAt!==null)status.push('stopped');
 if(plan.phase!=='main'&&stoppedAt===null)status.push('pilot');
 if(plan.phase==='main'&&until<Number(plan.enroll_until)+WINDOW)status.push('waiting_for_full_window');
 if(plan.sample!=null&&groups.some(g=>g.mature<Number(plan.sample)))status.push('insufficient_sample');
 if(quality.allRandom.failed||quality.primary.failed||quality.byHistory.some(h=>h.failed))status.push('srm_failed');
 // unassigned đã có lý do missing_identity, luôn ngoài mẫu chính; không tự coi là cặp A/B.

 const reveal=plan.phase==='pilot'||status.length===0;
 const baseline=summary(rows.filter(r=>r.mature).map(r=>r.completed));
 // Pilot gộp hai nhánh chỉ để lập kế hoạch; chưa tự đặt MDE/cỡ mẫu hay chốt bản thắng.
 const planning={pooled:baseline,sampleFormula:'ceil(2 × (1.96 + 0.84)^2 × variance / (mean × MDE/100)^2)',assumptions:'Xấp xỉ 80% power, alpha hai phía 5%, cặp độc lập. Người chơi trùng cặp làm vi phạm giả định; cần tính tăng mẫu hoặc phân tích theo cụm trước khi chốt.'};
 const lift=groups[0].completedPerPair.mean&&groups[1].completedPerPair.mean!=null?100*(groups[1].completedPerPair.mean/groups[0].completedPerPair.mean-1):null;
 if(!reveal)for(const g of groups){g.completedPerPair={n:g.mature,mean:null,variance:null};g.daysPerPair={n:g.mature,mean:null,variance:null};g.returnDaysPerPair={n:g.mature,mean:null,variance:null};g.second=0;g.secondStarted=0;g.zeroCompleted=0;g.history=g.history.map(h=>({...h,completedPerPair:{n:h.n,mean:null,variance:null}}));}
 return {available:true,version:PAIR_STUDY,plan,until,requestedUntil,stoppedAt,diagnostics,exclusions,quality,groups,status,reveal,lift:reveal?lift:null,planning:plan.phase==='pilot'&&stoppedAt===null?planning:null,
  note:'Mẫu chính: cặp đủ hai danh tính ổn định, hỗ trợ cả hai luật, chưa có bằng chứng thấy vs7 trước lúc gán; gồm 0 trận. Bảy ngày = 168 giờ từ lúc đủ hai người trong phòng. Không bỏ cặp vì rời/lỗi sau gán. Ngày chơi theo UTC+7. Lịch sử trước triển khai chỉ gồm bằng chứng đã ghi; không chứng minh chưa từng thấy nếu thiếu log. Test/deleted được loại và báo riêng. Báo cáo này dùng toàn đợt, không áp dụng bộ lọc của báo cáo cũ. Tổng toàn game là hai người cộng lại trên mỗi cặp; một người có thể nằm ở nhiều cặp, không cộng các hàng thành tổng người duy nhất. Thiếu tracking/time hiện riêng, không tính thành 0. Lẫn nhánh vẫn giữ trong mẫu chính, không suy nhân quả hoặc tự công bố nhánh thắng.'};
}
