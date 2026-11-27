import type {DatabaseSync} from 'node:sqlite';
import {isMasteryVersion,LEGACY_MASTERY_VERSION,MASTERY_MEASURE_VERSION,tierConfig} from '../src/engine/sprintMastery';
import {vietnamDay} from '../src/engine/research';
import type {EngagementFilter} from './engagementReport';
export const DAY_MS=86400000;
export const stats=(xs:number[])=>{const a=xs.filter(Number.isFinite).sort((x,y)=>x-y);const p=(q:number)=>{if(!a.length)return null;const i=(a.length-1)*q,l=Math.floor(i),h=Math.ceil(i);return a[l]+(a[h]-a[l])*(i-l);};return {n:a.length,meanMs:a.length?a.reduce((x,y)=>x+y,0)/a.length:null,p50Ms:p(.5),p90Ms:p(.9)};};
export interface MasteryRun {visitor:string;id:string;start:any;input:any;end:any;result:any;active:number|null;inputActive:number|null;verified:any;views:any[];questions:Map<number,any>;ordinal:number;group:MasteryGroup;samples:{at:number;active:number|null;inputActive:number|null}[]}
export interface MasteryGroup {person:any;runs:MasteryRun[];gameRuns:MasteryRun[];gameDays:Set<string>;sprintDays:Set<string>}
export interface MasteryHistory {groups:MasteryGroup[];all:MasteryRun[];orphans:number;views:any[]}
const order=(a:any,b:any)=>a.occurred-b.occurred||(a.data.activationSeq??0)-(b.data.activationSeq??0)||String(a.event??'').localeCompare(String(b.event??''));
const parse=(s:unknown)=>{try{return typeof s==='string'?JSON.parse(s):null;}catch{return null;}};
/** Một chỉ mục dùng chung cho ba bản báo cáo, giữ toàn lịch sử trước khi lọc ngày. */
export function masteryHistory(db:DatabaseSync,people:any[],until:number):MasteryHistory {
 const groups:MasteryGroup[]=[],all:MasteryRun[]=[],views:any[]=[];let orphans=0;
 const lookup=db.prepare('SELECT tier,version,status,duration,passed,promoted_to,completed_now,activated,finished_at,before_state,after_state FROM sprint_mastery_attempts WHERE ticket=?');
 const cache=new Map<string,any>();
 for(const person of people){
  const group:MasteryGroup={person,runs:[],gameRuns:[],gameDays:new Set(),sprintDays:new Set()},plays=new Map<string,MasteryRun>();
  for(const e of person.events){if(e.occurred>until)continue;
   if(e.type==='first_input'){group.gameDays.add(vietnamDay(e.occurred));if(e.mode==='sprint')group.sprintDays.add(vietnamDay(e.occurred));}
   if(e.mode==='sprint'&&e.type==='mastery_view')views.push(e);
   if(!e.play||!e.mode)continue;
   let run=plays.get(e.play);if(!run){run={visitor:person.visitor,id:e.play,start:null,input:null,end:null,result:null,active:null,inputActive:null,verified:null,views:[],questions:new Map(),ordinal:0,group,samples:[]};plays.set(e.play,run);}
   if(e.type==='start'&&(!run.start||order(e,run.start)<0))run.start=e;
   if(e.type==='first_input'&&(!run.input||order(e,run.input)<0))run.input=e;
   if(['finish','quit'].includes(e.type)&&(!run.end||order(e,run.end)<0))run.end=e;
   if(e.type==='result_view'&&(!run.result||order(e,run.result)<0))run.result=e;
   if(e.type==='mastery_view')run.views.push(e);
   if(Number.isFinite(e.data.activeMs))run.active=Math.max(run.active??0,e.data.activeMs);
   if(e.data.playTimeMeasure==='play-time-v1'&&Number.isFinite(e.data.inputActiveMs))run.inputActive=Math.max(run.inputActive??0,e.data.inputActiveMs);
   if(Number.isFinite(e.data.activeMs)||e.data.playTimeMeasure==='play-time-v1'&&Number.isFinite(e.data.inputActiveMs))run.samples.push({at:e.occurred,active:Number.isFinite(e.data.activeMs)?e.data.activeMs:null,inputActive:e.data.playTimeMeasure==='play-time-v1'&&Number.isFinite(e.data.inputActiveMs)?e.data.inputActiveMs:null});
   if(e.mode==='sprint')for(const q of e.data.questions??[])run.questions.set(q.n,q);
  }
  const ordinal=new Map<string,number>();
  for(const run of [...plays.values()].sort((a,b)=>(a.start?.occurred??Infinity)-(b.start?.occurred??Infinity))){
   if(!run.start){if(run.input?.mode==='sprint'||run.end?.mode==='sprint')orphans++;continue;}group.gameRuns.push(run);
   if(run.start.mode!=='sprint')continue;
   const key=(run.start.data.masteryVersion??'classic')+':'+(run.start.data.sprintTier??0);run.ordinal=(ordinal.get(key)??0)+1;ordinal.set(key,run.ordinal);
   const ticket=run.start.data.masteryTicket;
   if(typeof ticket==='string'){
    if(!cache.has(ticket))cache.set(ticket,lookup.get(ticket)??null);
    const row=cache.get(ticket);
    if(row&&row.version===run.start.data.masteryVersion&&row.tier===run.start.data.sprintTier){
     const visibleFinish=row.status==='finished'&&(row.finished_at?row.finished_at<=until:run.end?.type==='finish');
     run.verified={...row,status:visibleFinish?'finished':row.status==='finished'?'not_observed':row.status,before:parse(row.before_state),after:visibleFinish?parse(row.after_state):null};
    }
   }
   group.runs.push(run);all.push(run);
  }
  groups.push(group);
 }
 return {groups,all,orphans,views};
}
export const afterVersion=(r:MasteryRun,version:string)=>version===LEGACY_MASTERY_VERSION?isMasteryVersion(r.start.data.masteryVersion):r.start.data.masteryVersion===version;
export const sessionKey=(r:MasteryRun)=>r.start.data.activationSession??r.start.session;
export const masteryAudience=(first:number,at:number)=>first<Date.parse(vietnamDay(at)+'T00:00:00+07:00')?'returning':'new';
export function matchesMasteryEvent(e:any,person:any,filters:EngagementFilter){return Object.entries(filters).every(([k,v])=>!v||(k==='mode'?'sprint':k==='source'?(e.source?.link||e.source?.source||'direct'):k==='audience'?masteryAudience(person.first,e.occurred):k in e?e[k]:e.data[k])===v);}
export const matchesMastery=(r:MasteryRun,filters:EngagementFilter)=>matchesMasteryEvent(r.start,r.group.person,filters);
export const endedAt=(r:MasteryRun)=>r.end?.occurred??null;
function runWindow(rows:MasteryRun[],lo:number,hi:number){
 const lower=(value:number)=>{let a=0,b=rows.length;while(a<b){const m=(a+b)>>>1;if(rows[m].start.occurred<value)a=m+1;else b=m;}return a;};
 return rows.slice(lower(lo),lower(hi));
}
export function quickReplay(r:MasteryRun,until:number,anchor=r.result?.occurred??r.end?.occurred){
 if(!Number.isFinite(anchor))return {eligible:false,started:false,played:false};
 const candidates=runWindow(r.group.runs,anchor,anchor+30001).filter(n=>n.id!==r.id&&n.start.occurred>=anchor&&n.start.occurred<=anchor+30000&&sessionKey(n)===sessionKey(r));
 const started=candidates.length>0,played=candidates.some(n=>n.input&&n.input.occurred<=anchor+30000);
 return {eligible:until>=anchor+30000,started,played};
}
/** D1/D7 theo ngày Việt Nam; hai phạm vi quay lại có cùng mẫu số đủ ngày. */
export function retention(rows:MasteryRun[],until:number,limit:number|null=null,anchors?:Map<MasteryRun,number>){
 const out={devices:rows.length,d1Eligible:0,d1Returned:0,d7Eligible:0,d7Returned:0,weekEligible:0,threeDays:0};
 const game={...out};
 for(const r of rows){const anchor=anchors?.get(r)??r.input?.occurred??r.start.occurred,mid=Date.parse(vietnamDay(anchor)+'T00:00:00+07:00');
  for(const [target,days] of [[out,r.group.sprintDays],[game,r.group.gameDays]] as const){
   for(const n of [1,7] as const){const end=mid+(n+1)*DAY_MS;if(until>=end&&(limit===null||end<=limit)){target[`d${n}Eligible`]++;if(days.has(vietnamDay(mid+n*DAY_MS)))target[`d${n}Returned`]++;}}
   if(until>=mid+7*DAY_MS&&(limit===null||mid+7*DAY_MS<=limit)){target.weekEligible++;if([...days].filter(d=>d>=vietnamDay(mid)&&d<vietnamDay(mid+7*DAY_MS)).length>=3)target.threeDays++;}
  }
 }
 return {sprint:out,game};
}
/** Cửa sổ đã chốt không đọc nhịp thời gian/kết quả ở sau mép phải. */
function timeAt(r:MasteryRun,hi:number,key:'active'|'inputActive'){
 let value:number|null=null;for(const sample of r.samples)if(sample.at<=hi&&sample[key]!==null)value=Math.max(value??0,sample[key]!);return value;
}
export function weekMetrics(rows:MasteryRun[],until:number,limit:number|null=null){
 const minutes:number[]=[],input:number[]=[],gameMinutes:number[]=[],plays:number[]=[],finished:number[]=[],sessions:number[]=[],days:number[]=[];let eligible=0;
 for(const r of rows){const lo=r.start.occurred,hi=lo+7*DAY_MS;if(until<hi||limit!==null&&hi>limit)continue;eligible++;
  const sr=r.group.runs.filter(x=>x.input&&x.start.occurred>=lo&&x.start.occurred<hi),gr=r.group.gameRuns.filter(x=>x.input&&x.start.occurred>=lo&&x.start.occurred<hi);
  if(sr.every(x=>timeAt(x,hi,'active')!==null))minutes.push(sr.reduce((n,x)=>n+timeAt(x,hi,'active')!,0));
  if(sr.every(x=>timeAt(x,hi,'inputActive')!==null))input.push(sr.reduce((n,x)=>n+timeAt(x,hi,'inputActive')!,0));
  if(gr.every(x=>timeAt(x,hi,'active')!==null))gameMinutes.push(gr.reduce((n,x)=>n+timeAt(x,hi,'active')!,0));
  plays.push(sr.length);finished.push(sr.filter(x=>x.end?.type==='finish'&&x.end.occurred<=hi).length);sessions.push(new Set(sr.map(sessionKey)).size);
  // 168 giờ có thể chạm tám ngày lịch; chỉ số này dùng số ngày có chơi thực tế trong cửa sổ đó.
  days.push(new Set(sr.map(x=>vietnamDay(x.start.occurred))).size);
 }
 return {eligible,pending:rows.length-eligible,time:stats(minutes),inputTime:stats(input),gameTime:stats(gameMinutes),plays:stats(plays),finished:stats(finished),sessions:stats(sessions),days:stats(days)};
}
export function periodMetrics(rows:MasteryRun[],cohort:MasteryRun[],until:number,limit:number|null){
 const entered=rows.filter(r=>r.input),devices=new Set(entered.map(r=>r.visitor)),sessions=new Map<string,MasteryRun[]>(),people=new Map<string,MasteryRun[]>();
 for(const r of entered){const k=r.visitor+':'+sessionKey(r),a=sessions.get(k)??[];a.push(r);sessions.set(k,a);const p=people.get(r.visitor)??[];p.push(r);people.set(r.visitor,p);}
 const ss=[...sessions.values()],ps=[...people.values()],sum=(rs:MasteryRun[],k:'active'|'inputActive')=>rs.reduce((n,r)=>n+r[k]!,0);
 const viewed=rows.filter(r=>r.result),eligible=viewed.filter(r=>quickReplay(r,until).eligible),ret=retention(cohort,until,limit);
 return {...ret.sprint,devices:devices.size,plays:rows.length,entered:entered.length,finished:rows.filter(r=>r.end?.type==='finish').length,sessions:sessions.size,
  activePerSession:stats(ss.filter(rs=>rs.every(r=>r.active!==null)).map(rs=>sum(rs,'active'))),inputActivePerSession:stats(ss.filter(rs=>rs.every(r=>r.inputActive!==null)).map(rs=>sum(rs,'inputActive'))),
  activePerDevice:stats(ps.filter(rs=>rs.every(r=>r.active!==null)).map(rs=>sum(rs,'active'))),playsPerDevice:stats(ps.map(rs=>rs.length)),finishedPerDevice:stats(ps.map(rs=>rs.filter(r=>r.end?.type==='finish').length)),
  finishedPerSession:stats(ss.map(rs=>rs.filter(r=>r.end?.type==='finish').length)),restarted:rows.filter(r=>r.end?.type==='quit'&&r.end.data.reason==='restart').length,
  viewed:viewed.length,replayEligible:eligible.length,replayPending:viewed.length-eligible.length,replayed:eligible.filter(r=>quickReplay(r,until).played).length,replayStarted:eligible.filter(r=>quickReplay(r,until).started).length,
  sprintRetention:ret.sprint,gameRetention:ret.game,week:weekMetrics(cohort,until,limit)};
}
export function masteryMilestones(rows:MasteryRun[],until:number){
 const kinds=['one_pass','promoted','failed','near_miss','completed','viewed_one_pass','viewed_promoted'] as const;
 return kinds.map(kind=>{
  const anchors=new Map<string,{run:MasteryRun;at:number;target?:number}>();
  for(const run of rows){const v=run.verified,after=v?.after,view=run.views.filter(e=>e.data.masteryMeasure===MASTERY_MEASURE_VERSION&&e.data.masteryVerified===1&&e.data.origin==='result'&&e.occurred>=(run.end?.occurred??run.start.occurred)).sort(order).find(e=>kind==='viewed_one_pass'?e.data.masteryPasses===1&&!e.data.masteryCompleted:e.data.masteryPromoted===1);
   const known=v?.status==='finished',qualifies=kind==='one_pass'?known&&v.passed&&after?.version===v.version&&after?.passes===1&&!after.completed:kind==='promoted'?known&&v.promoted_to!=null:kind==='failed'?known&&!v.passed:kind==='near_miss'?known&&!v.passed&&v.duration<=tierConfig(v.tier,v.version).seconds*1000+5000:kind==='completed'?known&&v.completed_now:known&&!!view;
   const at=kind.startsWith('viewed_')?view?.occurred:v?.finished_at??run.end?.occurred;
   if(!qualifies||!Number.isFinite(at)||at>until)continue;
   const old=anchors.get(run.visitor);if(!old||at<old.at)anchors.set(run.visitor,{run,at,target:v?.promoted_to??undefined});
  }
  const cases=[...anchors.values()],eligible=cases.filter(x=>until>=x.at+30000),maps=new Map(cases.map(x=>[x.run,x.at])),ret=retention(cases.map(x=>x.run),until,null,maps);
  return {kind,devices:cases.length,replayEligible:eligible.length,replayPending:cases.length-eligible.length,replayed:eligible.filter(x=>quickReplay(x.run,until,x.at).played).length,
   nextTierEligible:cases.filter(x=>x.target&&until>=x.at+7*DAY_MS).length,nextTierWithin7:cases.filter(x=>x.target&&until>=x.at+7*DAY_MS&&x.run.group.runs.some(r=>r.input&&r.start.occurred>x.at&&r.start.occurred<x.at+7*DAY_MS&&r.start.data.sprintTier===x.target&&r.start.data.masteryVersion===x.run.start.data.masteryVersion)).length,
   sprintRetention:ret.sprint,gameRetention:ret.game};
 });
}
export function oldPlayerPairs(history:MasteryHistory,version:string,since:number,until:number,filters:EngagementFilter){
 const boundaries:number[]=[],value={exposed:0,eligible:0,pending:0,insufficientHistory:0},before:MasteryRun[][]=[],after:MasteryRun[][]=[];
 for(const g of history.groups){const exposure=g.runs.find(r=>r.input&&afterVersion(r,version));if(!exposure||exposure.start.occurred<since||exposure.start.occurred>until||!matchesMastery(exposure,filters))continue;
  const anchor=exposure.start.occurred;value.exposed++;
  if(until<anchor+7*DAY_MS){value.pending++;continue;}
  if(!g.runs.some(r=>r.input&&r.start.occurred<anchor)||!g.person.events.some((e:any)=>e.occurred<=anchor-7*DAY_MS)){value.insufficientHistory++;continue;}
  value.eligible++;boundaries.push(anchor);before.push(g.runs.filter(r=>r.input&&matchesMastery(r,filters)&&r.start.occurred>=anchor-7*DAY_MS&&r.start.occurred<anchor));after.push(g.runs.filter(r=>r.input&&matchesMastery(r,filters)&&r.start.occurred>=anchor&&r.start.occurred<anchor+7*DAY_MS));
 }
 const metric=(rs:MasteryRun[][],k:'active'|'inputActive')=>{const values:number[]=[];for(let i=0;i<rs.length;i++){if(!before[i].every(r=>timeAt(r,boundaries[i],k)!==null)||!after[i].every(r=>timeAt(r,boundaries[i]+7*DAY_MS,k)!==null))continue;values.push(rs[i].reduce((n,r)=>n+timeAt(r,boundaries[i]+(rs===after?7*DAY_MS:0),k)!,0));}return stats(values);};
 return {...value,beforeTime:metric(before,'active'),afterTime:metric(after,'active'),beforeInputTime:metric(before,'inputActive'),afterInputTime:metric(after,'inputActive'),beforeDays:stats(before.map(a=>new Set(a.map(r=>vietnamDay(r.start.occurred))).size)),afterDays:stats(after.map(a=>new Set(a.map(r=>vietnamDay(r.start.occurred))).size)),beforePlays:stats(before.map(a=>a.length)),afterPlays:stats(after.map(a=>a.length)),beforeFinished:stats(before.map((a,i)=>a.filter(r=>r.end?.type==='finish'&&r.end.occurred<=boundaries[i]).length)),afterFinished:stats(after.map((a,i)=>a.filter(r=>r.end?.type==='finish'&&r.end.occurred<=boundaries[i]+7*DAY_MS).length))};
}
