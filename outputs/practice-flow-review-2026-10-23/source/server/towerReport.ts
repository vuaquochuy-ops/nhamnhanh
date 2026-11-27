import type {DatabaseSync} from 'node:sqlite';
import type {EngagementFilter} from './engagementReport';
import {vietnamDay} from '../src/engine/research';
const DAY=86400000;
const median=(xs:number[])=>{xs=xs.filter(Number.isFinite).sort((a,b)=>a-b);return xs.length?(xs[Math.floor((xs.length-1)/2)]+xs[Math.floor(xs.length/2)])/2:null;};
/** Wilson 95% descriptive interval, not a causal or repeated-play significance test. */
export function proportion(n:number,total:number){
 if(!total)return {n,total,rate:null,low:null,high:null};
 const p=n/total,z=1.96,den=1+z*z/total,center=(p+z*z/(2*total))/den,half=z*Math.sqrt(p*(1-p)/total+z*z/(4*total*total))/den;
 return {n,total,rate:p,low:Math.max(0,center-half),high:Math.min(1,center+half)};
}
const tableExists=(db:DatabaseSync,name:string)=>!!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(name);
const atDay=(at:number)=>Date.parse(vietnamDay(at)+'T00:00:00+07:00');
const rowKey=(m:any)=>[m.floor,m.slot,m.attempt].join(':');
const metaOf=(q:any)=>q?.tower;
function newQuestions(extra:any){return {...extra,n:0,correct:0,wrong:0,skip:0,timeout:0,visitors:new Set<string>(),times:[] as number[],correctTimes:[] as number[],budgets:[] as number[]};}
function addQuestion(p:any,q:any,m:any,visitor:string){p.n++;p.visitors.add(visitor);if(['correct','wrong','skip','timeout'].includes(q.outcome))p[q.outcome]++;p.times.push(q.ms);if(q.outcome==='correct')p.correctTimes.push(q.ms);if(m.budgetMs)p.budgets.push(m.budgetMs);}
function finishQuestions(p:any){const {visitors,times,correctTimes,budgets,...rest}=p;return {...rest,devices:visitors.size,medianMs:median(times),medianCorrectMs:median(correctTimes),medianBudgetMs:median(budgets)};}
/** Full history is preserved for cohorts. No client ticket/seed is needed to join
 * server-confirmed saves; one immutable first-finalization receipt binds one play.
 */
export function towerReport(db:DatabaseSync,people:any[],since:number,until:number,filters:EngagementFilter={},distribution?:Map<string,number>){
 const rollout=tableExists(db,'tower_rollouts')?Number(db.prepare("SELECT activated FROM tower_rollouts WHERE version='t4'").get()?.activated)||null:null;
 const receipts=new Map<string,any>();let unlinkedServerReceipts=0;
 if(tableExists(db,'tower_receipts'))for(const r of db.prepare('SELECT play,finished,rules,ranked,duration,floor,correct FROM tower_receipts WHERE finished<=?').iterate(until)){
  if(r.play)receipts.set(String(r.play),r);else unlinkedServerReceipts++;
 }
 const playOwners=new Map<string,string>();const ambiguous=new Set<string>();
 for(const person of people)for(const e of person.events)if(e.mode==='zen'&&e.play&&e.occurred<=until){const old=playOwners.get(e.play);if(old&&old!==person.visitor)ambiguous.add(e.play);else playOwners.set(e.play,person.visitor);}
 const saveEvents=new Map<string,any>(),cohorts=new Map<string,any>();
 const groups=new Map<string,any>(),profiles=new Map<string,any>(),floors=new Map<string,any>(),learning=new Map<string,any>();
 const legacyAdoption={windowStart:rollout===null?null:rollout-7*DAY,rollout,devices:0,returnedGame:0,triedT4:0,continuedLegacyTower:0,observationComplete:rollout!==null&&until>=rollout+7*DAY};
 let unclassified=0,missingVariants=0,firstMeasureV2:number|null=null;
 for(const person of people){
  const byPlay=new Map<string,any[]>(),towerDays=new Set<string>(),gameDays=new Set<string>();let priorInput=Infinity,priorTower=Infinity;
  for(const e of person.events){
   if(e.occurred>until)continue;
   if(e.mode==='zen'&&e.data.towerMeasure==='tower-measure-v2')firstMeasureV2=firstMeasureV2===null?e.occurred:Math.min(firstMeasureV2,e.occurred);
   if(e.type==='first_input'){
    priorInput=Math.min(priorInput,e.occurred);gameDays.add(vietnamDay(e.occurred));
    if(e.mode==='zen'){towerDays.add(vietnamDay(e.occurred));if(e.data.rules!=='t4')priorTower=Math.min(priorTower,e.occurred);}
   }
   if(e.mode==='zen'&&e.play){const rows=byPlay.get(e.play)??[];rows.push(e);byPlay.set(e.play,rows);}
  }
  const runs=[...byPlay.values()].map(rows=>{
   rows.sort((a,b)=>a.occurred-b.occurred||String(a.event??'').localeCompare(String(b.event??'')));
   return {rows,start:rows.find(e=>e.type==='start'),input:rows.find(e=>e.type==='first_input'),end:rows.find(e=>e.type==='finish'||e.type==='quit')};
  }).filter(r=>r.start).sort((a,b)=>a.start.occurred-b.start.occurred);
  if(rollout!==null&&(!filters.mode||filters.mode==='zen')){
   const legacy=person.events.find((e:any)=>e.type==='first_input'&&e.mode==='zen'&&e.data.rules!=='t4'&&e.occurred>=rollout-7*DAY&&e.occurred<rollout);
   if(legacy){
    const source=legacy.source?.link||legacy.source?.source||'direct';
    const matches=Object.entries(filters).every(([k,v])=>!v||(k==='mode'?'zen':k==='audience'?'returning':k==='source'?source:k in legacy?legacy[k]:legacy.data[k])===v);
    if(matches){legacyAdoption.devices++;
     const to=Math.min(until,rollout+7*DAY);
     if(person.events.some((e:any)=>e.type==='first_input'&&e.occurred>=rollout&&e.occurred<=to))legacyAdoption.returnedGame++;
     if(runs.some(r=>r.input&&r.start.data.rules!=='t4'&&r.input.occurred>=rollout&&r.input.occurred<=to))legacyAdoption.continuedLegacyTower++;
     if(runs.some(r=>r.input&&r.start.data.rules==='t4'&&r.input.occurred>=rollout&&r.input.occurred<=to))legacyAdoption.triedT4++;
    }
   }
  }
  // Anchor globally BEFORE applying any date, source, device or audience filter.
  const firstExposure=new Map<string,typeof runs[number]>();
  for(const r of runs)if(r.input&&!firstExposure.has(r.start.data.rules??'unknown'))firstExposure.set(r.start.data.rules??'unknown',r);
  const personLearning=new Map<string,Map<string,any[]>>();
  for(let index=0;index<runs.length;index++){
   const r=runs[index],s=r.start,rules=s.data.rules??'unknown';
   const lower=Math.max(since,distribution?.get(s.source?.link)??0);
   if(s.occurred<lower||s.occurred>until)continue;
   const cutoff=rollout??atDay(s.occurred),audience=priorInput<cutoff?'returning':'new';
   const towerHistory=priorTower<cutoff?'old_tower':audience==='returning'?'other_game':'new_game';
   const source=s.source?.link||s.source?.source||'direct';
   if(!Object.entries(filters).every(([k,v])=>!v||(k==='audience'?audience:k==='source'?source:k in s?s[k]:s.data[k])===v))continue;
   const key=[rules,audience,towerHistory].join('|');let g=groups.get(key);
   if(!g){
    g={rules,audience,towerHistory,visitors:new Set(),enteredVisitors:new Set(),started:0,entered:0,finished:0,hearts:0,manual:0,quit:0,exhausted:0,missing:0,replayEligible:0,replayed:0,cohortDevices:0,d1Eligible:0,d1Returned:0,d1Game:0,d1Pending:0,d7Eligible:0,d7Returned:0,d7Game:0,d7Pending:0,durations:[],floors:[],questions:0,shown:0,unanswered:0,saves:{finished:0,serverConfirmed:0,clientConfirmed:0,pending:0,rejected:0,local:0,attempt:0,queued:0,unobserved:0,ambiguous:0,missingReceipt:0}};
    groups.set(key,g);
   }
   g.visitors.add(person.visitor);g.started++;if(!r.input)continue;g.entered++;g.enteredVisitors.add(person.visitor);
   if(r.end?.type==='finish'){g.finished++;if(r.end.data.towerEnd==='hearts')g.hearts++;else if(r.end.data.towerEnd==='manual')g.manual++;}
   else if(r.end){g.quit++;if(r.end.data.reason==='question_pool_exhausted')g.exhausted++;}else g.missing++;
   if(r.end){
    g.durations.push(r.end.data.activeMs??NaN);
    if(until>=r.end.occurred+30000){g.replayEligible++;const next=runs[index+1];if(next?.input&&next.start.session===s.session&&next.input.occurred>=r.end.occurred&&next.input.occurred<=r.end.occurred+30000)g.replayed++;}
   }
   if(firstExposure.get(rules)===r){
    g.cohortDevices++;const mid=atDay(r.input.occurred);
    const ck=key+'|'+vietnamDay(mid);let cohort=cohorts.get(ck);if(!cohort){cohort={rules,audience,towerHistory,day:vietnamDay(mid),devices:0,d1Eligible:0,d1Returned:0,d7Eligible:0,d7Returned:0};cohorts.set(ck,cohort);}cohort.devices++;
    for(const n of [1,7]){
     if(until>=mid+(n+1)*DAY){g['d'+n+'Eligible']++;cohort['d'+n+'Eligible']++;const day=vietnamDay(mid+n*DAY);if(towerDays.has(day)){g['d'+n+'Returned']++;cohort['d'+n+'Returned']++;}if(gameDays.has(day))g['d'+n+'Game']++;}
     else g['d'+n+'Pending']++;
    }
   }
   if(rules==='t4'&&r.end?.type==='finish'){
    const save=g.saves;save.finished++;
    const receipt=receipts.get(s.play),notes=r.rows.filter(e=>e.type==='tower_save'),last=notes.at(-1)?.data.towerSaveState;
    if(ambiguous.has(s.play))save.ambiguous++;
    else if(receipt?.rules===rules)save.serverConfirmed++;
    else {
     if(last==='confirmed'){}else if(last&&last in save)save[last]++;else save.unobserved++;
     if(last==='confirmed'){save.clientConfirmed++;save.missingReceipt++;}
    }
   }
   for(const e of r.rows)if(e.type==='tower_save'&&e.data.towerSaveState){
    const state=e.data.towerSaveState,stage=e.data.towerSaveStage??'unknown',code=e.data.towerSaveCode??null,sk=[rules,state,stage,code].join('|');
    let row=saveEvents.get(sk);if(!row){row={rules,state,stage,code,plays:new Set(),visitors:new Set()};saveEvents.set(sk,row);}row.plays.add(person.visitor+':'+s.play);row.visitors.add(person.visitor);
   }
   const questions=new Map<number,any>(),shown=new Map<string,any>(),answered=new Set<string>();let current:any;
   for(const e of r.rows){for(const q of e.data.questions??[])questions.set(q.n,q);for(const m of e.data.towerPresented??[])shown.set(rowKey(m),m);if(e.data.towerCurrent)current=e.data.towerCurrent;}
   let correct=0,attempt=0,expected=1,contiguous=true,maxFloor:number|null=null;
   const reached=new Set<number>(),cleared=new Set<number>();
   const floorGroup=(floor:number)=>{
    const fk=rules+'|'+floor;let f=floors.get(fk);
    if(!f){f={rules,floor,visitors:new Set(),reached:0,cleared:0,hearts:0,manual:0,quit:0,missing:0,first:newQuestions({}),replacement:newQuestions({}),prepare:newQuestions({}),boss:newQuestions({}),shown:0,unanswered:0};floors.set(fk,f);}return f;
   };
   for(const q of [...questions.values()].sort((a,b)=>a.n-b.n)){
    contiguous=contiguous&&q.n===expected++;
    const m=metaOf(q)??(rules!=='t4'&&contiguous?{floor:1+Math.floor(correct/9),slot:1+correct%9,role:correct%9===8?'boss':'mix',profile:'legacy-adaptive',attempt}:null);
    if(q.outcome==='correct'){correct++;attempt=0;}else attempt++;
    if(!m){unclassified++;continue;}
    maxFloor=Math.max(maxFloor??1,m.floor);reached.add(m.floor);g.questions++;answered.add(rowKey(m));
    const pk=[rules,m.profile,m.slot,m.attempt===0?'first':'replacement'].join('|');let p=profiles.get(pk);
    if(!p){p=newQuestions({rules,profile:m.profile,slot:m.slot,role:m.role,attempt:m.attempt===0?'first':'replacement'});profiles.set(pk,p);}addQuestion(p,q,m,person.visitor);
    const f=floorGroup(m.floor);addQuestion(m.attempt===0?f.first:f.replacement,q,m,person.visitor);
    if(m.attempt===0&&m.role==='prepare')addQuestion(f.prepare,q,m,person.visitor);if(m.attempt===0&&m.role==='boss')addQuestion(f.boss,q,m,person.visitor);
    if(q.outcome==='correct'&&m.slot===9)cleared.add(m.floor);
    if(rules==='t4'&&m.attempt===0){
     if(!m.variant){missingVariants++;continue;}
     const lk=[rules,m.profile,q.skill??'unknown',m.budgetMs,m.role].join('|'),days=personLearning.get(lk)??new Map<string,any[]>(),day=vietnamDay(q.observedAt??s.occurred),rows=days.get(day)??[];
     rows.push({variant:m.variant,correct:q.outcome==='correct',ms:q.ms});days.set(day,rows);personLearning.set(lk,days);
    }
   }
   for(const [k,m] of shown){reached.add(m.floor);const f=floorGroup(m.floor);f.shown++;if(!answered.has(k))f.unanswered++;}
   if(current){maxFloor=Math.max(maxFloor??1,current.floor);reached.add(current.floor);}
   for(const floor of reached){const f=floorGroup(floor);f.reached++;f.visitors.add(person.visitor);if(cleared.has(floor))f.cleared++;}
   const endFloor=current?.floor??maxFloor;
   if(endFloor!=null){const f=floorGroup(endFloor);if(!r.end)f.missing++;else if(r.end.type==='quit')f.quit++;else if(r.end.data.towerEnd==='hearts')f.hearts++;else if(r.end.data.towerEnd==='manual')f.manual++;}
   if(maxFloor!==null)g.floors.push(maxFloor);g.shown+=shown.size;g.unanswered += [...shown.keys()].filter(k=>!answered.has(k)).length;
  }
  // Paired, equal-person observational progress. Compare fresh variants at exactly
  // the same profile/source/timer. No selection of a person's best-performing day.
  for(const [key,days] of personLearning){
   const ordered=[...days].sort(([a],[b])=>a.localeCompare(b));const seen=new Set<string>();let baseline:any,latest:any;
   for(const [day,rows] of ordered){const unique=rows.filter(q=>{if(seen.has(q.variant))return false;seen.add(q.variant);return true;});if(unique.length<5)continue;
    const sample={day,n:unique.length,ok:unique.filter(q=>q.correct).length,correctTimes:unique.filter(q=>q.correct).map(q=>q.ms)};
    if(!baseline)baseline=sample;else latest=sample;
   }
   if(!baseline||!latest)continue;
   let l=learning.get(key);const [rules,profile,skill,budget,role]=key.split('|');
   if(!l){l={rules,profile,skill,role,budgetMs:Number(budget),visitors:new Set(),pairs:0,accuracyDeltas:[],speedDeltas:[],earlyN:0,lateN:0};learning.set(key,l);}
   l.visitors.add(person.visitor);l.pairs++;l.earlyN+=baseline.n;l.lateN+=latest.n;l.accuracyDeltas.push(latest.ok/latest.n-baseline.ok/baseline.n);
   if(baseline.correctTimes.length>=3&&latest.correctTimes.length>=3)l.speedDeltas.push(median(latest.correctTimes)!-median(baseline.correctTimes)!);
  }
 }
 const {size:ambiguousPlays}=ambiguous;
 return {
  version:'tower-report-v2',rollout,firstMeasureV2,legacyAdoption,unit:'Thiết bị/trình duyệt; ván có nhập số. Trước/sau là quan sát, không phải A/B hay bằng chứng nhân quả.',
  groups:[...groups.values()].map(({visitors,enteredVisitors,durations,floors,...g})=>({...g,devices:visitors.size,enteredDevices:enteredVisitors.size,medianActiveMs:median(durations),medianFloor:median(floors),maxFloor:floors.length?floors.reduce((a:number,b:number)=>Math.max(a,b),1):null,d1:proportion(g.d1Returned,g.d1Eligible),d7:proportion(g.d7Returned,g.d7Eligible)})),
  cohorts:[...cohorts.values()].sort((a,b)=>a.day.localeCompare(b.day)||a.rules.localeCompare(b.rules)),
  saveEvents:[...saveEvents.values()].map(({plays,visitors,...s})=>({...s,plays:plays.size,devices:visitors.size})),
  profiles:[...profiles.values()].map(finishQuestions),
  floors:[...floors.values()].map(({visitors,first,replacement,prepare,boss,...f})=>({...f,devices:visitors.size,first:finishQuestions(first),replacement:finishQuestions(replacement),prepare:finishQuestions(prepare),boss:finishQuestions(boss)})).sort((a,b)=>a.rules.localeCompare(b.rules)||a.floor-b.floor),
  progress:[...learning.values()].map(({visitors,accuracyDeltas,speedDeltas,...l})=>({...l,devices:visitors.size,medianAccuracyDelta:median(accuracyDeltas),speedPairs:speedDeltas.length,medianCorrectMsDelta:median(speedDeltas)})),
  coverage:{unclassified,missingVariants,ambiguousPlays,unlinkedServerReceipts},unclassified,
 };
}
