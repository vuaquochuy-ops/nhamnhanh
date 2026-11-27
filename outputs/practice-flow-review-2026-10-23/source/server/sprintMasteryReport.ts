import type {DatabaseSync} from 'node:sqlite';
import {MASTERY_VERSION,PREVIOUS_MASTERY_VERSION,LEGACY_MASTERY_VERSION,isMasteryVersion} from '../src/engine/sprintMastery';
import type {EngagementFilter} from './engagementReport';
import {masteryHistory,masteryAudience,matchesMasteryEvent,afterVersion,matchesMastery,periodMetrics,masteryMilestones,oldPlayerPairs,quickReplay,stats,type MasteryHistory,type MasteryRun} from './sprintMasteryMetrics';
/** Mẫu số theo lần chơi thực sự trong khoảng; lịch sử đầy đủ để nhận diện người cũ và lần đầu. */
function versionReport(db:DatabaseSync,history:MasteryHistory,since:number,until:number,version:string,filters:EngagementFilter){
 const rolloutRow=db.prepare('SELECT value FROM sprint_mastery_meta WHERE key=?').get(version===LEGACY_MASTERY_VERSION?'rollout':'rollout:'+version) as any;
 const rollout=rolloutRow?Number(rolloutRow.value):null;
 const inRange=(r:MasteryRun)=>r.start.occurred>=since&&r.start.occurred<=until&&matchesMastery(r,filters);
 const all=history.all,range=all.filter(inRange),after=(r:MasteryRun)=>afterVersion(r,version);
 const before=(r:MasteryRun)=>(rollout===null||r.start.occurred<rollout)&&!after(r);
 const firstRows=history.groups.map(g=>({g,first:g.runs[0],firstFinish:g.runs.find(r=>r.end?.type==='finish')})).filter(x=>x.first&&inRange(x.first));
 const scoreTime=(r:MasteryRun|undefined)=>{const x=r?.verified?.status==='finished'?r.verified.duration:r?.result?.data.resultValue??r?.end?.data.resultValue;return typeof x==='number'&&x>0?x:null;};
 const finishedFirst=firstRows.map(x=>x.first).filter(r=>r.end?.type==='finish'),firstCompleted=firstRows.filter(x=>x.firstFinish);
 const times=finishedFirst.map(scoreTime).filter((x):x is number=>x!==null);
 const first={devices:firstRows.length,firstFinished:finishedFirst.length,firstQuit:firstRows.filter(x=>x.first.end?.type==='quit').length,firstUnresolved:firstRows.filter(x=>!x.first.end).length,
  wall:stats(finishedFirst.filter(r=>Number.isFinite(r.end.data.ms)).map(r=>r.end.data.ms)),scored:stats(times),firstCompletion:stats(firstCompleted.map(x=>scoreTime(x.firstFinish)).filter((x):x is number=>x!==null)),attemptsToFirstCompletion:stats(firstCompleted.map(x=>x.g.runs.indexOf(x.firstFinish!)+1)),
  thresholds:(version!==LEGACY_MASTERY_VERSION?[45,49,53,55,60]:[40,45,50,55,60]).map(seconds=>({seconds,measured:times.length,met:times.filter(x=>x<=seconds*1000).length}))};
 const firstPlayed=history.groups.map(g=>g.runs.find(r=>r.input)).filter((r):r is MasteryRun=>!!r&&inRange(r));
 const periods=(['before','after'] as const).map(period=>{
  const test=period==='before'?before:after,rows=range.filter(test),cohort=firstPlayed.filter(test);
  return {period,legacyAfter:period==='after'?range.filter(r=>!after(r)&&rollout!==null&&r.start.occurred>=rollout).length:0,...periodMetrics(rows,cohort,until,period==='before'?rollout:null)};
 });
 const peopleByVisitor=new Map(history.groups.map(g=>[g.person.visitor,g.person]));
 const clientEvents=history.groups.flatMap(g=>g.person.events.filter((e:any)=>e.type==='mastery_promote'&&e.occurred>=since&&e.occurred<=until&&e.data.masteryVersion===version));
 const tiers=[1,2,3,4,5].map(tier=>{
  const rows=range.filter(r=>r.start.data.masteryVersion===version&&r.start.data.sprintTier===tier),promotions=rows.filter(r=>r.verified?.status==='finished'&&(tier===5?r.verified.completed_now:r.verified.promoted_to));
  const triedNext=new Set(promotions.filter(r=>r.group.runs.some(n=>n.input&&n.start.data.masteryVersion===version&&n.start.data.sprintTier===tier+1&&n.start.occurred>=(r.verified.finished_at??r.end?.occurred??Infinity))).map(r=>r.visitor));
  const rowVisitors=new Set(rows.map(r=>r.visitor)),clientPromoted=new Set(clientEvents.filter((e:any)=>rowVisitors.has(e.visitor)&&(tier===5?e.data.masteryCompleted===1:e.data.sprintTier===tier+1)).map((e:any)=>e.visitor));
  return {tier,verifiedFinished:rows.filter(r=>r.verified?.status==='finished').length,verifiedPassed:rows.filter(r=>r.verified?.status==='finished'&&r.verified.passed).length,verifiedPromoted:new Set(promotions.map(r=>r.visitor)).size,
   devices:new Set(rows.map(r=>r.visitor)).size,starts:rows.length,entered:rows.filter(r=>r.input).length,finished:rows.filter(r=>r.end?.type==='finish').length,quit:rows.filter(r=>r.end?.type==='quit').length,restarted:rows.filter(r=>r.end?.type==='quit'&&r.end.data.reason==='restart').length,unresolved:rows.filter(r=>!r.end).length,
   time:stats(rows.filter(r=>r.end?.type==='finish').map(scoreTime).filter((x):x is number=>x!==null)),promoted:clientPromoted.size,triedNext:triedNext.size,attemptsToPromote:stats(promotions.map(r=>r.ordinal)),
   local:rows.filter(r=>r.start.data.masteryVerified===0).length,unknownVerification:rows.filter(r=>r.start.data.masteryVerified==null&&!r.verified).length};
 });
 const paired=oldPlayerPairs(history,version,since,until,filters),skills=new Map<string,any>();
 for(const r of range)for(const q of r.questions.values()){
  if(!q.skill||(isMasteryVersion(r.start.data.masteryVersion)&&r.start.data.masteryVersion!==version))continue;
  const key=(r.start.data.masteryVersion===version?r.start.data.sprintTier:0)+':'+q.skill;
  const s=skills.get(key)??{tier:r.start.data.masteryVersion===version?r.start.data.sprintTier:0,skill:q.skill,devices:new Set(),n:0,wrong:0,skip:0,correctTimes:[]};s.devices.add(r.visitor);s.n++;s.wrong+=+(q.outcome==='wrong');s.skip+=+(q.outcome==='skip');if(q.outcome==='correct')s.correctTimes.push(q.ms);skills.set(key,s);
 }
 const measureRow=(key:string)=>{const row=db.prepare('SELECT value FROM sprint_mastery_meta WHERE key=?').get(key) as any;return row?Number(row.value):null;};
 const measurementSince={server:measureRow('measure:server:mastery-measure-v1'),client:measureRow('measure:client:mastery-measure-v1')};
 const current=range.filter(after),quality={starts:current.length,entered:current.filter(r=>r.input).length,withTicket:current.filter(r=>r.start.data.masteryTicket).length,serverLinked:current.filter(r=>r.verified).length,serverFinished:current.filter(r=>r.verified?.status==='finished').length,
  finished:current.filter(r=>r.end?.type==='finish').length,unresolved:current.filter(r=>!r.end).length,visibleTimeMeasured:current.filter(r=>r.active!==null).length,inputTimeMeasured:current.filter(r=>r.inputActive!==null).length,startStateMeasured:current.filter(r=>r.start.data.masteryMeasure==='mastery-measure-v1'&&Number.isInteger(r.start.data.masteryPassesBefore)).length,beforeStateMeasured:current.filter(r=>r.verified?.before).length,afterStateMeasured:current.filter(r=>r.verified?.after).length,
  verifiedResultShown:current.filter(r=>r.verified?.status==='finished'&&r.views.some(e=>e.data.masteryVerified===1&&e.data.origin==='result')).length,appMissing:current.filter(r=>!r.start.data.app).length,orphanPlaysAllHistory:history.orphans};
 const breakdown=(key:string)=>[...new Set(range.map(r=>key==='source'?(r.start.source?.link||r.start.source?.source||'direct'):key==='audience'?(masteryAudience(r.group.person.first,r.start.occurred)):key==='rules'?r.start.data.rules??'unknown':key in r.start?r.start[key]:r.start.data[key]??'unknown'))].map(value=>({value,periods:(['before','after'] as const).map(period=>{
  const rows=range.filter(r=>(period==='before'?before(r):after(r))&&(key==='source'?(r.start.source?.link||r.start.source?.source||'direct'):key==='audience'?(masteryAudience(r.group.person.first,r.start.occurred)):key==='rules'?r.start.data.rules??'unknown':key in r.start?r.start[key]:r.start.data[key]??'unknown')===value);
  return {period,devices:new Set(rows.filter(r=>r.input).map(r=>r.visitor)).size,plays:rows.length,finished:rows.filter(r=>r.end?.type==='finish').length};
 })}));
 const scopes=['server','local','unknown'].map(scope=>({scope,starts:current.filter(r=>(r.verified?'server':r.start.data.masteryVerified===0?'local':'unknown')===scope).length}));
 return {version,rollout,since,until,filters,measurementSince,unit:'device',first,periods,tiers,paired,quality,scopes,milestones:masteryMilestones(current,until),
  breakdowns:Object.fromEntries(['source','device','audience','rules','app'].map(key=>[key,breakdown(key)])),
  exposure:{views:history.views.filter(e=>e.occurred>=since&&e.occurred<=until&&e.data.masteryVersion===version&&matchesMasteryEvent(e,peopleByVisitor.get(e.visitor)??{first:e.occurred},filters)).length,observedMetricVersion:'mastery-measure-v1'},
  skills:[...skills.values()].map(({devices,correctTimes,...s})=>({...s,devices:devices.size,correct:stats(correctTimes)}))};
}
/** Giữ báo cáo cũ; cùng chỉ mục lịch sử và bộ lọc cho v1/v2/v3. */
export function sprintMasteryReport(db:DatabaseSync,people:any[],since:number,until:number,filters:EngagementFilter={}){
 const history=masteryHistory(db,people,until);
 return {...versionReport(db,history,since,until,LEGACY_MASTERY_VERSION,filters),calibration:versionReport(db,history,since,until,PREVIOUS_MASTERY_VERSION,filters),adjustment:versionReport(db,history,since,until,MASTERY_VERSION,filters)};
}
