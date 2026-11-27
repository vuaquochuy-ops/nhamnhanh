import {operationContentVersion} from './trainingOperationsContent';
import {randomUUID} from 'node:crypto';
import raw from './practiceLibrary/learning-library.json';
import * as E from './practiceLibrary/engine.js';
import type {Suggestion} from '../src/training/types';
import type {Owner} from './trainingEngine';
import {parseArithmetic,type Expr} from './trainingArithmetic';
import {describeExtended} from './trainingExtended';
import {applyAssessmentPolicy,isSmallDomain,SMALL_DOMAIN_POLICY} from './practiceLibrary/assessment-policy.js';
export const LIBRARY_POLICY='practice-library-v2';
export const LIBRARY_CONTENT='library-83-20261026-fcfefb55';
export const libraryData=applyAssessmentPolicy(raw) as any;
type Mode='sprint'|'blitz'|'zen';
type LibraryTarget={sourceSkill:string;skill:string;courseId:string;method?:string;scope?:string};
type Context={mode:Mode;scope?:string;source:string;method?:string;target?:LibraryTarget;id?:string;selectedAt?:number};
type Journal={id:string;startedAt:number;seq:number;ms:number;beganMs:number|null;beganElapsed:number};
type Saved={measureAttempt?:string;measureVisit?:string;measureVisitor?:string;journal?:Journal;state:any;revision:number;epoch:string;beganAt:number|null;context?:Context;nextStartFree?:boolean;examGoalId?:string;seenFacts?:Record<string,number>;lastSeenAt?:number};
export type LibraryOwner=Owner&{libraryV2?:{contentVersion:string;sessions:Record<string,Saved>;completion:Record<string,any>;goalCutoffs:Record<string,number>}};
const fail=(message:string,status=400):never=>{throw Object.assign(Error(message),{status});};
function store(o:LibraryOwner){return o.libraryV2??=( {contentVersion:LIBRARY_CONTENT,sessions:{},completion:{},goalCutoffs:{}} );}
export const libraryGoalKey=(mode:Mode,id:string,scope='')=>JSON.stringify([isSmallDomain(id)?`${LIBRARY_CONTENT}|${SMALL_DOMAIN_POLICY}`:LIBRARY_CONTENT,mode,id,scope]);
const hasCurrentPass=(id:string,value:any)=>!!value?.exam&&(!isSmallDomain(id)||value.assessmentPolicy===SMALL_DOMAIN_POLICY);
const normalize=(s:string)=>s.replace(/square\(|cube\(/g,'power(');
const shape=(e:Expr):string=>e.op==='number'?'n':'child'in e?`${e.op}(${shape(e.child)})`:`${e.op}(${shape(e.left)},${shape(e.right)})`;
const missingFactor=(prompt:string)=>/^\? × /.test(prompt.trim());
/** Resolve the real source/method/domain before displaying or applying a cutoff. */
export function libraryCourseFor(source:string,prompt?:string,method?:string){
 // A transformed task cannot match its generator's course, even if it is unique.
 if(prompt&&missingFactor(prompt)&&source!=='X4')return null;
 if(source==='X4'&&prompt&&!describeExtended('X4',prompt))return null;
 if(source==='S2'&&prompt==='√169')source='S6';
 let candidates=libraryData.courses.filter((c:any)=>c.sourceIds.includes(source));
 if(!candidates.length)return null;
 if(prompt){
  const root=/^√(\d+)$/.exec(prompt),square=/^(\d+)²$/.exec(prompt);
  if(root||square){const side=root?Math.sqrt(+root[1]):+square![1];candidates=candidates.filter((c:any)=>(root?c.id.includes('ROOT')||c.id.endsWith('-root'):c.id==='S1'||c.id.startsWith('SQ')||c.id.endsWith('-square'))&&Array.isArray(c.domain)&&side>=c.domain[0]&&side<=c.domain[1]);}
  else if(candidates.length>1){const expr=parseArithmetic(prompt);let m=method;
   const percent=/^(\d+)%/.exec(prompt),multiply=/× (5|25)$/.exec(prompt),change=/ (tăng|giảm) /.exec(prompt);
   if(source==='P1'||source==='P2'||source==='P4')m=percent?'percent-'+percent[1]:m;
   else if(source==='M5')m=multiply?'times'+multiply[1]:m;
   else if(source==='P6')m=change?'change-'+change[1]:m;
   else if(source==='C12'&&/^\d+ [+-−] \d+$/.test(prompt))m='main';
   else if(expr)m=shape(expr);
   if(m)candidates=candidates.filter((c:any)=>normalize(c.method)===normalize(m!));
  }
 }
 if(candidates.length>1&&method)candidates=candidates.filter((c:any)=>normalize(c.method)===normalize(method));
 return candidates.length===1?candidates[0]:null;
}
const prompts=(g:Suggestion)=>[g.explanation?.latestError?.prompt,...(g.tower?.evidenceRefs?.map(x=>x.prompt)??[]),...(g.explanation?.errors?.map(x=>x.prompt)??[]),...(g.explanation?.laterCorrect?.map(x=>x.prompt)??[])].filter((x):x is string=>!!x);
function libraryTargetFor(goal:Suggestion):LibraryTarget|null{
 if(goal.libraryCourseId===null)return null;
 const sourceSkill=goal.operationSourceSkill??goal.tower?.sourceSkill??goal.skill;
 const skill=goal.operationTargetSkill??goal.tower?.targetSkill??sourceSkill,observed=prompts(goal);
 if(observed.some(missingFactor)&&skill!=='X4')return null;
 if(skill==='X4'&&(observed.length||sourceSkill!==skill)&&!observed.some(p=>!!describeExtended('X4',p)))return null;
 if(skill==='X4'&&goal.operationMethodId&&normalize(goal.operationMethodId)!=='main')return null;
 const course=goal.libraryCourseId
  ?libraryData.courses.find((c:any)=>c.id===goal.libraryCourseId&&c.sourceIds.includes(skill))
  :observed.map(p=>libraryCourseFor(skill,p,goal.operationMethodId)).find(Boolean)??libraryCourseFor(skill,undefined,goal.operationMethodId);
 if(!course)return null;
 return {sourceSkill,skill,courseId:course.id,method:goal.operationMethodId,scope:goal.tower?.scopeKey};
}
export function libraryDirections(goals:Partial<Record<Mode,Suggestion[]>>){
 const rows:any[]=[],unavailable:any[]=[];
 for(const mode of ['sprint','blitz','zen'] as Mode[])for(const goal of goals[mode]??[]){
  const target=libraryTargetFor(goal);
  if(!target){unavailable.push({mode,skill:goal.operationTargetSkill??goal.skill,reason:'method_domain_mapping_missing'});continue;}
  const course=libraryData.courses.find((c:any)=>c.id===target.courseId)!;
  let row=rows.find(r=>r.id===course.id);if(!row){row={id:course.id,skill:course.title,expression:course.questions[course.learnIndex].prompt,modes:[],reason:goal.reason,goals:{},cta:'Luyện '+course.title.toLowerCase()};rows.push(row);}
  if(!row.modes.includes(mode))row.modes.push(mode);
  row.goals[mode]={kind:goal.mode,source:target.sourceSkill,method:target.method,scope:target.scope,reason:goal.reason,target};
 }
 for(const row of rows){row.chosenMode=row.modes.find((m:Mode)=>row.goals[m].kind==='accuracy')??row.modes[0];row.reason=row.goals[row.chosenMode].reason;}return {directions:rows.slice(0,6),unavailable};
}
export function libraryEvidenceEligible(o:LibraryOwner,mode:Mode,source:string,prompt:string,started:number,scope?:string,targetSkill=source){
 const c=libraryCourseFor(targetSkill,prompt);if(!c)return true;
 return started>(o.libraryV2?.goalCutoffs?.[libraryGoalKey(mode,c.id,scope)]??-Infinity);
}
export function libraryCompletion(o:LibraryOwner){
 const completion=structuredClone(o.libraryV2?.completion??{});
 for(const [id,value]of Object.entries(completion))if(isSmallDomain(id)&&!hasCurrentPass(id,value))value.exam=false;
 // Import only proven old direct completions that identify exactly one eligible method/domain.
 // Group passes and ambiguous root/square intervals never turn into individual course passes.
 for(const [key,at]of Object.entries((o as any).operations?.completions??{})){
  const [version,source,method,stage]=key.split('|');if(version!==operationContentVersion||stage!=='direct'||!Number.isFinite(at)||source.startsWith('G_'))continue;
  const compatible=libraryData.courses.filter((c:any)=>!c.assessment.pending&&!isSmallDomain(c.id)&&c.sourceIds.length===1&&c.sourceIds[0]===source&&normalize(c.method)===normalize(method));
  if(compatible.length===1)completion[compatible[0].id]={...completion[compatible[0].id],exam:true};
 }
 return completion;
}
export function libraryState(o:LibraryOwner,courseId?:string){
 const s=o.libraryV2,completion=libraryCompletion(o);
 return {policyVersion:LIBRARY_POLICY,contentVersion:LIBRARY_CONTENT,assessmentPolicyVersion:SMALL_DOMAIN_POLICY,completion,sessions:Object.fromEntries(Object.entries(s?.sessions??{}).filter(([id])=>id===courseId).map(([id,x])=>[id,{state:{...x.state,completion},measureAttempt:x.measureAttempt??null,revision:x.revision,epoch:x.epoch,...(x.journal?{journal:{id:x.journal.id,seq:x.journal.seq,ms:x.journal.ms}}:{}),origin:x.context?{source:'guided',targetGame:x.context.mode,target:x.context.target?Object.fromEntries(Object.entries(x.context.target).filter(([,value])=>value!==undefined)):null}:{source:'free'}}]))};
}
const allowed=new Set(['RESUME_RUN','START','SUBMIT','CHOOSE','CHOOSE_MULTIPLE','NEXT','BEGIN','PAUSE','HINT','MICRO','EXPAND','DIRECT','EXPLORE_MODEL','PREP','TIMEOUT','REPAIR','EXAM_NEXT','FINISH']);
// Choose within the selected course only. This is exposure in practice, never game evidence or a selector.
export function libraryQuestionOrder(content:any,phase:'practice'|'exam',seen:Record<string,number>,previous:number[]|null=null,random= Math.random){
 const size=content[phase==='practice'?'practiceIndices':'examIndices'].length;
 const unique=new Map<string,number>();
 content.questions.forEach((q:any,i:number)=>{if(!unique.has(q.factKey))unique.set(q.factKey,i)});
 if(unique.size<size)fail('Kho câu chưa đủ cho một bộ không trùng.');
 const ranked=[...unique.values()].map(index=>({index,seen:seen[content.questions[index].factKey]??-1,tie:random()}));
 ranked.sort((a,b)=>a.seen-b.seen||a.tie-b.tie);
 const order=ranked.slice(0,size).map(x=>x.index);
 for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 // Even a complete small domain gets a different order on immediate replay.
 if(order.length>1&&previous?.length===order.length&&order.every((v,i)=>v===previous[i]))order.push(order.shift()!);
 return order;
}
function noteSeen(run:Saved,q:any,now:number){
 const at=Math.max(now,(run.lastSeenAt??0)+1);run.lastSeenAt=at;(run.seenFacts??={})[q.factKey]=at;
}
function seedSeen(run:Saved,now:number){
 if(run.seenFacts)return;
 run.seenFacts={};
 // Preserve the evidence still available in an old saved run; never change its question list.
 for(const row of [...(run.state.rows??[]),...(run.state.examRows??[])])if(row.question?.factKey)noteSeen(run,row.question,now);
 if(run.state.hasSession&&(run.state.phase!=='exam'||run.state.active||run.state.result||run.state.interrupted))noteSeen(run,E.question(libraryData,run.state),now);
}
export function libraryCommand(o:LibraryOwner,c:any,now:number,goals:Partial<Record<Mode,Suggestion[]>>={}){
 const content=libraryData.courses.find((x:any)=>x.id===c.courseId);if(!content)fail('Dạng luyện không hợp lệ.');
 const s=store(o);s.completion=libraryCompletion(o);if(s.contentVersion!==LIBRARY_CONTENT)fail('Bài đã khóa theo phiên bản khác.',409);
 if(c.source!==undefined&&!['guided','free'].includes(c.source))fail('Nguồn luyện không hợp lệ.');
 const bindGuided=(run:Saved)=>{
  if(!['sprint','blitz','zen'].includes(c.targetGame))fail('Chế độ gợi ý không hợp lệ.');
  const direction=libraryDirections(goals).directions.find(x=>x.id===c.courseId),goal=direction?.goals[c.targetGame];
  if(!goal)fail('Gợi ý đã thay đổi. Mở lại màn luyện tập.',409);
  const prior=run.context,cutoff=s.goalCutoffs[libraryGoalKey(c.targetGame,c.courseId,goal.scope)]??-Infinity;
  // Selecting the same unfinished goal can resume it. A reactivated goal needs
  // a new assessment identity, so a prior/free in-flight exam cannot close it.
  if(!prior?.id||prior.mode!==c.targetGame||JSON.stringify(prior.target)!==JSON.stringify(goal.target)||(prior.selectedAt??-Infinity)<=cutoff){
   run.context={...goal,mode:c.targetGame,id:randomUUID(),selectedAt:now};
  }
  delete run.nextStartFree;
 };
 if(c.action==='OPEN'){
  s.sessions[c.courseId]??={state:{...E.initial(c.courseId),completion:s.completion},revision:0,epoch:randomUUID(),beganAt:null};const active=s.sessions[c.courseId];seedSeen(active,now);
  if(active.state.active){active.state=E.reduce(libraryData,active.state,{type:'PAUSE'});active.revision++;active.beganAt=null;}
  if(c.journalVersion===1||active.journal)active.revision++;
  if(c.journalVersion===1)active.journal={id:randomUUID(),startedAt:now,seq:0,ms:0,beganMs:null,beganElapsed:0};else delete active.journal;
  if(c.source==='guided'){bindGuided(active);active.revision++;}
  if(c.source==='free'){active.nextStartFree=true;active.revision++;}
  return;
 }
 if(!allowed.has(c.action))fail('Thao tác luyện không hợp lệ.');
 const run=s.sessions[c.courseId]??fail('Mở bài trước khi luyện.',409);
 if(c.revision!==run.revision||c.epoch!==run.epoch)fail('Tiến độ đã thay đổi. Tải lại bài để tiếp tục.',409);
 // A monotonic journal measures play time, independently of packet arrival/BATCH boundaries.
 // Its server-issued identity, contiguous sequence and bounded timeline cannot be reused by another run.
 if(c.action==='START'){
  if(c.journalVersion===1)run.journal={id:randomUUID(),startedAt:now,seq:0,ms:0,beganMs:null,beganElapsed:0};else delete run.journal;
 }else if(run.journal){
  const j=run.journal,e=c.journal;
  if(!e||e.id!==j.id||e.seq!==j.seq+1||!Number.isSafeInteger(e.ms)||e.ms<j.ms||e.ms>now-j.startedAt+2000)fail('Nhật ký luyện đã thay đổi. Tải lại bài để tiếp tục.',409);
  j.seq=e.seq;j.ms=e.ms;
 }
 const journal=c.action==='START'?undefined:run.journal;
 let state={...run.state,completion:s.completion},event:any={type:c.action};
 if(typeof c.typedInput==='string'&&/^\d{0,9}$/.test(c.typedInput))state.input=c.typedInput;
 if(c.action==='HINT'&&state.phase==='exam'&&state.active)state=E.reduce(libraryData,state,{type:'PAUSE',elapsed:Number.isFinite(c.elapsed)?Math.max(0,c.elapsed):state.elapsed});
 if(c.token!==undefined&&c.token!==state.runId)fail('Bước này đã thay đổi.',409);
 if(c.action==='START'){
  if(!['learn','practice','exam'].includes(c.phase))fail('Phần luyện không hợp lệ.');event.phase=c.phase;
  if(c.source==='guided')bindGuided(run);
  else if(c.source==='free'||run.nextStartFree){delete run.context;delete run.nextStartFree;}
  // Missing source means continue the saved origin, including after reload.
  if(run.context&&!run.context.id)run.context={...run.context,id:randomUUID(),selectedAt:now};
  run.examGoalId=c.phase==='exam'?run.context?.id:undefined;
  seedSeen(run,now);
  if(c.phase!=='learn'){
   const previous=state.phase===c.phase?(state.questionOrder??content[c.phase==='practice'?'practiceIndices':'examIndices']):null;
   event.questionOrder=libraryQuestionOrder(content,c.phase,run.seenFacts!,previous);
  }
 }
 if(state.hasSession&&(c.action==='RESUME_RUN'||state.view==='run'&&['BEGIN','SUBMIT','CHOOSE','CHOOSE_MULTIPLE','NEXT','EXAM_NEXT','HINT','MICRO','EXPAND','DIRECT','EXPLORE_MODEL','REPAIR','FINISH'].includes(c.action)))delete run.nextStartFree;
 if(c.action==='SUBMIT'){
  if(typeof c.answer!=='string'||!/^\d{1,9}$/.test(c.answer))fail('Nhập đáp án bằng số.');event.answer=c.answer;
  if(state.phase==='exam'&&state.active&&!state.result){
   const elapsed=Number(c.elapsed),valid=Number.isFinite(elapsed)&&elapsed>=0&&(journal?journal.beganMs!==null&&elapsed<=journal.ms-journal.beganMs+journal.beganElapsed+100:run.beganAt!==null&&elapsed<=now-run.beganAt+2000);
   if(!valid)state.interrupted=true;
   event.elapsed=valid?elapsed:E.timing(libraryData,state).budget;
  }
 }
 if(['CHOOSE','CHOOSE_MULTIPLE'].includes(c.action)){if(typeof c.id!=='string'||c.id.length>100)fail('Lựa chọn không hợp lệ.');event.id=c.id;}
 if(c.action==='PAUSE'){state.interrupted=state.interrupted||state.phase==='exam';event.elapsed=Number.isFinite(c.elapsed)?Math.max(0,c.elapsed):state.elapsed;}
 if(c.action==='PREP'&&state.phase==='exam'&&state.active){state=E.reduce(libraryData,state,{type:'PAUSE',elapsed:Math.max(0,now-(run.beganAt??now))});}
 if(c.action==='TIMEOUT'){
  // Journal time follows BEGIN even within one BATCH (1ms integer quantization).
  // Old clients retain their receipt-clock allowance.
  if(journal?journal.beganMs===null||journal.ms-journal.beganMs+journal.beganElapsed+1<E.timing(libraryData,state).budget:run.beganAt===null||now-run.beganAt<E.timing(libraryData,state).budget-2000)fail('Câu chưa hết giờ.',409);
 }
 const next=E.reduce(libraryData,state,event);
 if(next.view==='run'&&((c.action==='START'&&next.phase!=='exam')||(c.action==='NEXT'&&next.index!==state.index)||(c.action==='BEGIN'&&!state.active&&next.active)))noteSeen(run,E.question(libraryData,next),now);
 if(c.action==='BEGIN'&&!state.active&&next.active){run.beganAt=now;if(journal){journal.beganMs=journal.ms;journal.beganElapsed=state.elapsed;}}
 if(!next.active){run.beganAt=null;if(journal)journal.beganMs=null;}
 run.state=next;run.revision++;
 const completed=next.completion?.[c.courseId]??{};
 const assessment=E.course(libraryData,next).assessment;
 const qualified=next.examRows.filter((r:any)=>r.qualified).length;
 const finishedPass=c.action==='EXAM_NEXT'&&state.view==='run'&&state.phase==='exam'&&!!state.result&&next.view==='result'&&!next.simulated&&!assessment.pending&&next.examRows.length===assessment.count&&qualified>=assessment.minQualified;
 const smallPass=finishedPass&&assessment.policyVersion===SMALL_DOMAIN_POLICY;
 const passed=isSmallDomain(c.courseId)?hasCurrentPass(c.courseId,s.completion[c.courseId])||smallPass:!!completed.exam;
 s.completion[c.courseId]={...s.completion[c.courseId],...completed,...(isSmallDomain(c.courseId)?{exam:passed,...(passed?{assessmentPolicy:SMALL_DOMAIN_POLICY}:{})}:{})};
 next.completion=s.completion;
 // Old inverse sessions may point at a division course. Keep their earned course
 // completion, but never let that legacy context retire a missing-factor need.
 const context=run.context,target=context?.target;
 const contextMatches=target
  ?target.courseId===c.courseId&&content.sourceIds.includes(target.skill)&&target.sourceSkill===context!.source&&target.method===context!.method&&target.scope===context!.scope
  :!!context&&!(context.source!=='X4'&&context.scope?.split('|').some(part=>part.split(':')[1]==='inverse'));
 const freshAssessment=!context?.id||run.examGoalId===context.id;
 if(finishedPass&&(!isSmallDomain(c.courseId)||smallPass)&&run.context&&contextMatches&&freshAssessment){
  s.goalCutoffs[libraryGoalKey(run.context.mode,target?.courseId??c.courseId,(target?target.scope:run.context.scope))]=now;
 }
}
export function mergeLibraryOwners(target:LibraryOwner,source:LibraryOwner){
 if(!source.libraryV2)return;const a=store(target),b=source.libraryV2;
 for(const [id,v]of Object.entries(b.completion)){const old=a.completion[id]??{},passed=hasCurrentPass(id,old)||hasCurrentPass(id,v);a.completion[id]={learn:!!(old.learn||v.learn),practice:!!(old.practice||v.practice),exam:passed,...(isSmallDomain(id)&&passed?{assessmentPolicy:SMALL_DOMAIN_POLICY}:{})};}
 for(const [id,run]of Object.entries(b.sessions)){
  if(!a.sessions[id])a.sessions[id]={...run,seenFacts:run.seenFacts?{...run.seenFacts}:undefined,epoch:randomUUID()};
  else if(run.seenFacts){const saved=a.sessions[id];saved.seenFacts??={};for(const [key,at]of Object.entries(run.seenFacts))saved.seenFacts[key]=Math.max(saved.seenFacts[key]??0,at);saved.lastSeenAt=Math.max(saved.lastSeenAt??0,run.lastSeenAt??0);}
 }
 for(const [key,at]of Object.entries(b.goalCutoffs))a.goalCutoffs[key]=Math.max(a.goalCutoffs[key]??0,at);
 for(const run of Object.values(a.sessions)){run.epoch=randomUUID();delete run.journal;if(run.state.active){run.state=E.reduce(libraryData,run.state,{type:'PAUSE'});run.beganAt=null;run.revision++;}}
}
