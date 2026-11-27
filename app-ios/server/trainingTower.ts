import type {DatabaseSync} from 'node:sqlite';
import type {AnswerLog,RunResult} from '../src/engine/modes';
import type {Suggestion} from '../src/training/types';
import {TOWER_CONTENT_VERSION,contract} from '../src/engine/towerContent';
import {SKILLS} from '../src/engine/skills';
import {wilson90,speedNeed,startedAt} from './trainingBlitz';
import {parseArithmetic,evaluate} from './trainingArithmetic';
import {describeExtended,extendedKey} from './trainingExtended';
import {operationContent,operationContentVersion,decompose,allocation,type Target} from './trainingOperationsContent';
import {resolveOperationScope} from './trainingOperationBlueprints';

export const TOWER_TARGET_POLICY='tower-target-selection-v1.1';
export const towerGoalKey=(scope:string,method:string,version=operationContentVersion)=>JSON.stringify([version,'zen-scope',scope,method]);
export type {TowerNeed} from '../src/training/towerTypes';
import type {TowerNeed} from '../src/training/towerTypes';
type Observation={runId:string;index:number;at:number;key:string;prompt:string;outcome:'correct'|'wrong'|'skipped'|'timedOut';ms:number|null;B:number|null;attempt:number;assisted:boolean};
type Scope={key:string;profile:string;source:string;target:string;item:string|null;method?:string;rows:Observation[]};
// Only server replayed prompts enter this adapter. A source division transformed
// into a missing factor must resolve against X4's authored domain instead.
function resolve(q:AnswerLog){
 const meta=q.tower,source=SKILLS.find(s=>s.id===q.skill);
 if(!meta||!source||!Number.isInteger(meta.floor)||meta.floor<1||!Number.isInteger(meta.slot)||meta.slot<1||meta.slot>9)return null;
 const expected=contract(meta.floor).rows[meta.slot-1];
 if(!expected||meta.profile!==expected.profile.id||meta.task!==expected.task||meta.role!==expected.role||meta.band!==expected.band||!expected.profile.ids.includes(source.id)||!Number.isSafeInteger(meta.budgetMs)||meta.budgetMs<=0||!Number.isSafeInteger(meta.attempt)||meta.attempt<0)return null;
 const inverse=meta.task==='inverse',match=/^\? × (\d+) = (\d+)$/.exec(q.q);
 if(inverse&&!match)return null;
 const sourcePrompt=inverse?`${match![2]} ÷ ${match![1]}`:q.q;
 const tree=parseArithmetic(sourcePrompt),description=describeExtended(source.id,sourcePrompt);
 const percent=/^(\d+)% của (\d+)$/.exec(sourcePrompt),fraction=/^(\d+)\/(\d+) của (\d+)$/.exec(sourcePrompt);
 const answer=description?.answer??(tree?evaluate(tree):percent?+percent[1]*+percent[2]/100:fraction?+fraction[1]*+fraction[3]/+fraction[2]:NaN);
 if(!Number.isSafeInteger(answer)||answer<0||!expected.profile.accept({text:sourcePrompt,answer}))return null;
 const mappedSource=inverse?'X4':source.id;
 const compatible=!inverse||!!describeExtended('X4',q.q);
 let item:string|null=null,method:string|undefined,B:number|null=null;
 if(compatible){try{
  const recipe=decompose(mappedSource,q.q,answer),scope=resolveOperationScope(mappedSource,recipe.method),content=operationContent.find(i=>i.view.id===scope.skill),path=content?.methods.find(m=>m.id===recipe.method);
  if(path){item=scope.skill;method=path.id;
   const target:Target={prompt:q.q,answer,d:SKILLS.find(s=>s.id===mappedSource)!.d,key:extendedKey(q.q),variant:'tower',atoms:recipe.atoms,method:path.id,methodTitle:path.title};
   B=allocation(target,path.weights,'direct').targetMs;
  }
 }catch{/* Missing authored content is an unavailable need, never a false match. */}}
 const role=meta.role==='boss'?'boss':meta.role==='prepare'?'prepare':'ordinary';
 return {key:['t4',TOWER_CONTENT_VERSION,meta.profile,`${source.id}:${meta.task}:${method??'unmapped'}`,meta.budgetMs,role].join('|'),profile:meta.profile,source:source.id,target:mappedSource,item,method,B,answer,attempt:meta.attempt};
}
export function towerRecommendations(db:DatabaseSync,owner:string,now:number,cutoffs:Record<string,number>={},libraryEligible:(source:string,prompt:string,started:number,scope:string,target:string)=>boolean=()=>true){
 const coverage={missingStart:0,invalidScope:0,missingTiming:0,interruptedTimeout:0,assisted:0,afterCutoff:0,deduplicated:0};
 const candidates=db.prepare(`SELECT id,result,created FROM training_game_evidence WHERE owner=? AND created<=?
  AND json_extract(result,'$.mode')='zen' AND json_extract(result,'$.rules')='t4'
  AND json_array_length(result,'$.log')>0 AND id NOT IN (SELECT id FROM training_excluded_evidence)`).all(owner,now);
 const excludedTicket=(id:string)=>{for(const table of ['tickets','guest_tickets']){if(!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(table))continue;const columns=db.prepare(`PRAGMA table_info(${table})`).all();if(!columns.some(c=>c.name==='ranked'))continue;const row=db.prepare(`SELECT ranked FROM ${table} WHERE id=?`).get(id);if(row)return row.ranked===0;}return false;};
 const runs=candidates.map(row=>({id:String(row.id),r:JSON.parse(String(row.result)) as RunResult,start:startedAt(db,String(row.id),NaN)}))
  .filter(run=>{if(!Number.isFinite(run.start)){coverage.missingStart++;return false;}return run.start<=now&&!run.id.startsWith('local:')&&!excludedTicket(run.id);})
  .sort((a,b)=>b.start-a.start||(a.id<b.id?-1:a.id>b.id?1:0));
 const groups=new Map<string,Scope>(),windowRunIds:string[]=[];
 for(const run of runs){
  const flags=run.r.trainingQuestionTiming;
  const timing=Array.isArray(flags)&&flags.length===run.r.log.length&&flags.every(v=>typeof v==='boolean')?flags:null;
  const normalized=run.r.log.map((q,index)=>({q,index,resolved:q&&typeof q.q==='string'&&typeof q.correct==='boolean'&&!(q.skipped&&q.timedOut)&&Number.isFinite(q.t)&&q.t>=0?resolve(q):null})).filter(x=>{if(!x.resolved){coverage.invalidScope++;return false;}const flag=timing?.[x.index]??(x.q as AnswerLog&{trainingTimingValid?:boolean}).trainingTimingValid;if(x.q.timedOut&&flag===false){coverage.interruptedTimeout++;return false;}return true;});
  if(!normalized.length)continue;
  if(windowRunIds.length===5)break;windowRunIds.push(run.id);
  for(const {q,index,resolved:r} of normalized.reverse()){
   if(!r||typeof q.correct!=='boolean'||q.skipped&&q.timedOut)continue;
   if(r.method&&run.start<=(cutoffs[towerGoalKey(r.key,r.method)]??-Infinity)){coverage.afterCutoff++;continue;}
   const flag=timing?.[index]??(q as AnswerLog&{trainingTimingValid?:boolean}).trainingTimingValid;
   const ms=flag===true&&Number.isFinite(q.ms)&&q.ms!>=0?q.ms!:null;
   if(ms===null)coverage.missingTiming++;
   const outcome=q.timedOut?'timedOut':q.skipped?'skipped':q.correct?'correct':'wrong';
   if(!libraryEligible(r.source,q.q,run.start,r.key,r.target))continue;
   const scope=groups.get(r.key)??{key:r.key,profile:r.profile,source:r.source,target:r.target,item:r.item,method:r.method,rows:[]};
   const key=`${extendedKey(q.q)}=${r.answer}`;
   const prior=scope.rows.findIndex(row=>row.key===key);
   if(prior>=0){coverage.deduplicated++;if(scope.rows[prior].at>=run.start+q.t)continue;scope.rows.splice(prior,1);}
   // Assistance metadata is optional on old records; never fall back to an older
   // observation when a newer occurrence is known to have been assisted.
   const assisted=(q as AnswerLog&{assisted?:boolean}).assisted===true;
   if(assisted)coverage.assisted++;
   scope.rows.push({runId:run.id,index,at:run.start+q.t,key,prompt:q.q,outcome,ms,B:r.B,attempt:r.attempt,assisted});groups.set(r.key,scope);
  }
 }
 const needs:TowerNeed[]=[...groups.values()].flatMap(scope=>{
  const rows=scope.rows.filter(r=>!r.assisted);if(!rows.length)return [];
  const bad=rows.filter(r=>r.outcome!=='correct'),good=rows.filter(r=>r.outcome==='correct'&&r.ms!==null&&r.B!==null&&r.B>0);
  const delays=good.map(r=>r.ms!<=r.B!?0:1-r.B!/r.ms!),slow=good.filter((_,i)=>delays[i]>0);
  const A=wilson90(bad.length,rows.length),T=good.length?speedNeed(delays):null,heart=A>=.05,problems=heart?bad:slow;
  const n:TowerNeed={scopeKey:scope.key,itemId:scope.item,sourceSkill:scope.source,targetSkill:scope.target,methodId:scope.method,profile:scope.profile,reasonKind:heart?'heart_loss':'speed',A,T,N:rows.length,L:bad.length,wrong:bad.filter(r=>r.outcome==='wrong').length,skipped:bad.filter(r=>r.outcome==='skipped').length,timedOut:bad.filter(r=>r.outcome==='timedOut').length,errorRuns:new Set(bad.map(r=>r.runId)).size,M:good.length,slowCount:slow.length,slowRuns:new Set(slow.map(r=>r.runId)).size,firstAttemptCount:rows.filter(r=>r.attempt===0).length,replacementCount:rows.filter(r=>r.attempt>0).length,lastProblemAt:Math.max(0,...problems.map(r=>r.at)),benchmarkRefs:good.length?[`${operationContentVersion}:${scope.item}:${scope.method}:direct`]:[],evidenceRefs:rows.map(r=>({runId:r.runId,questionIndex:r.index,prompt:r.prompt,outcome:r.outcome,ms:r.ms,benchmarkMs:r.B})),signal:(heart?rows.length<5||new Set(bad.map(r=>r.runId)).size<2:good.length<5||new Set(slow.map(r=>r.runId)).size<2)?'early':'observed'};return [n];
 });
 const stable=(a:TowerNeed,b:TowerNeed)=>a.scopeKey<b.scopeKey?-1:a.scopeKey>b.scopeKey?1:0;
 const errors=needs.filter(n=>n.A>=.05).sort((a,b)=>b.A-a.A||b.errorRuns-a.errorRuns||b.N-a.N||b.lastProblemAt-a.lastProblemAt||stable(a,b));
 const errorItems=new Set(errors.filter(n=>n.itemId).map(n=>n.itemId));
 const speeds=needs.filter(n=>n.itemId&&!errorItems.has(n.itemId)&&n.T!==null&&n.T>=.05).sort((a,b)=>b.T!-a.T!||b.slowRuns-a.slowRuns||b.M-a.M||b.lastProblemAt-a.lastProblemAt||stable(a,b));
 const selected:TowerNeed[]=[];
 for(const need of [...errors.filter(n=>n.itemId),...speeds])if(!selected.some(n=>n.itemId===need.itemId)&&selected.length<2)selected.push(need);
 const suggestions:Suggestion[]=selected.map((n,i)=>({skill:n.itemId!,operationSourceSkill:n.sourceSkill,operationTargetSkill:n.targetSkill,operationMethodId:n.methodId,targetGame:'zen',title:operationContent.find(it=>it.view.id===n.itemId)!.view.title,mode:n.reasonKind==='heart_loss'?'accuracy':'speed',reason:n.reasonKind==='heart_loss'?`${n.L}/${n.N} câu sai, bỏ hoặc hết giờ. Luyện để giữ tim và combo.${n.signal==='early'?' Tín hiệu sớm.':''}`:`${n.slowCount}/${n.M} câu đúng có thời gian hợp lệ vượt mốc tham chiếu. Luyện để làm nhanh hơn.${n.signal==='early'?' Tín hiệu sớm.':''}`,meanMs:null,targetMs:null,milestones:[],stage:null,tower:{...n,priorityRank:i+1},need:{accuracy:n.A,speed:n.T??0,score:n.reasonKind==='heart_loss'?n.A:n.T!,questions:n.N,errors:n.L,timed:n.M,overTarget:n.slowCount,ngu:0,runs:windowRunIds.length}}));
 return {policyVersion:TOWER_TARGET_POLICY,evaluatedAt:now,windowRunIds,selected,unavailableNeeds:errors.filter(n=>!n.itemId).map(n=>({...n,reason:'content_mapping_missing'})),coverage,status:!windowRunIds.length?'no_evidence':!selected.length?'no_eligible_need':'selected',suggestions};
}
