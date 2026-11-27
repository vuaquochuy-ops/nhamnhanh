import type {DatabaseSync} from 'node:sqlite';
import type {RunResult} from '../src/engine/modes';
import {SKILLS} from '../src/engine/skills';
import {budgetMsForD} from '../src/engine/speed';
import {questionKey} from '../src/engine/questionHistory';
import type {Suggestion} from '../src/training/types';
import {catalog, CONTENT_VERSION, type Owner} from './trainingEngine';
import type {OperationEvidenceFilter} from './trainingOperationGoals';
import {historicalStartedAt} from './trainingHistory';

import {wilson90,speedNeed,BLITZ_SELECTION_POLICY,BLITZ_NEED_THRESHOLD} from './trainingNeed';
export {wilson90,speedNeed,BLITZ_SELECTION_POLICY,BLITZ_NEED_THRESHOLD} from './trainingNeed';
type Match = {skill:string;type:string;key:string;answer:number};
export type QuestionLookup = (prompt:string,skill?:string)=>Match|undefined;
/** Internal routing evidence, collected after the selector's own eligibility/dedup rules. */
export type SelectionEvidence = Map<string,{prompt:string;answer:number}[]>;
export function sharedCredits(db:DatabaseSync,owner:string,skill:string,state:Owner,find:QuestionLookup,now:number) {
  const latest=new Map<string,{at:number;correct:boolean}>();
  for(const [key,value] of Object.entries(state.skillEvidence??{})) {
    const prefix=`${CONTENT_VERSION}|${skill}|`;
    if(key.startsWith(prefix))latest.set(key.slice(prefix.length),value);
  }
  // Entry evidence is distinct from the five-play window used to rank needs.
  // Each mode supplies at most five recent compatible plays; free entry never
  // calls this function. Newest observation per exact type wins.
  for(const mode of ['sprint','blitz','zen']) {
    const rows=db.prepare(`SELECT result,created FROM training_game_evidence
      WHERE owner=? AND created<=? AND json_extract(result,'$.mode')=?
      AND id NOT IN (SELECT id FROM training_excluded_evidence)
      ORDER BY created DESC,id ASC LIMIT 5`).all(owner,now,mode);
    for(const run of rows) {
      const r=JSON.parse(String(run.result)) as RunResult;
      if (r.rules !== ({sprint:'s7',blitz:'b8',zen:'t4'} as const)[mode as 'sprint']) continue;
      [...r.log].reverse().forEach(q=>{
        const match=find(q.q,q.skill);
        if(!match || match.skill!==skill || q.timedOut)return;
        const at=Number(run.created),prior=latest.get(match.type);
        if(!prior || at>prior.at)latest.set(match.type,{at,correct:q.correct&&!q.skipped});
      });
    }
  }
  return [...latest].filter(([,e])=>e.correct).map(([type])=>type);
}
export function startedAt(db:DatabaseSync,id:string,fallback:number) {
  for(const table of ['tickets','guest_tickets']) {
    if(!db.prepare('SELECT 1 FROM sqlite_master WHERE type=\'table\' AND name=?').get(table))continue;
    const row=db.prepare(`SELECT started FROM ${table} WHERE id=?`).get(id);
    if(row)return Number(row.started);
  }
  return historicalStartedAt(db,id)??fallback;
}
export function blitzRecommendations(db:DatabaseSync,owner:string,now:number,state:Owner,find:QuestionLookup,operationEligible?:OperationEvidenceFilter,selectionEvidence?:SelectionEvidence,selectionRunIds?:string[]):Suggestion[] {
  const runs=db.prepare(`SELECT id,result,timing,created FROM training_game_evidence
    WHERE owner=? AND created<=? AND json_extract(result,'$.mode')='blitz'
    AND json_extract(result,'$.rules')='b8' AND json_array_length(result,'$.log')>0
    AND id NOT IN (SELECT id FROM training_excluded_evidence)
    ORDER BY created DESC,id ASC LIMIT 5`).all(owner,now).filter(r=>!selectionRunIds||selectionRunIds.includes(String(r.id)));
  type E={correct:boolean;ms:number|null;d:number;run:string;at:number;key:string;prompt:string;answer:number};
  const groups=new Map<string,E[]>(),seen=new Set<string>();
  for(const run of runs) {
    const r=JSON.parse(String(run.result)) as RunResult;
    const start=startedAt(db,String(run.id),Number(run.created)-r.durationMs);
    const perQuestion=Array.isArray(r.trainingQuestionTiming)&&r.trainingQuestionTiming.length===r.log.length&&r.trainingQuestionTiming.every(v=>typeof v==='boolean')?r.trainingQuestionTiming:null;
    for(const {q,index} of r.log.map((q,index)=>({q,index})).reverse()) {
      const skill=SKILLS.find(s=>s.id===q.skill);
      if(!skill || q.timedOut)continue;
      const cutoff=state.goalCompletedAt?.[`blitz|${skill.id}|${CONTENT_VERSION}`]??0;
      if(start<=cutoff)continue;
      const match=find(q.q,skill.id),key=`${skill.id}|${match?.key??questionKey(q.q)}`;
      if(operationEligible&&!operationEligible('blitz',skill.id,q.q,match?.answer??NaN,start))continue;
      if(seen.has(key))continue;
      seen.add(key);
      const rows=groups.get(skill.id)??[];
      rows.push({correct:q.correct&&!q.skipped,
        ms:(perQuestion?perQuestion[index]:!!run.timing)&&Number.isFinite(q.ms)&&q.ms!>0?q.ms!:null,
        d:skill.d,run:String(run.id),at:Number(run.created),key,prompt:q.q,answer:match?.answer??NaN});
      groups.set(skill.id,rows);
    }
  }
  return [...groups].map(([skill,rows])=>{
    const bad=rows.filter(r=>!r.correct),good=rows.filter(r=>r.correct&&r.ms!==null);
    const delays=good.map(r=>Math.min(1,Math.max(0,(r.ms!/budgetMsForD(r.d)-0.6)/0.4)));
    const accuracy=wilson90(bad.length,rows.length),speed=speedNeed(delays),score=Math.max(accuracy,speed);
    // Learning-entry credits may select an accuracy stage even when speed caused
    // the need. Route from the actual winning signal, not that entry-stage label.
    selectionEvidence?.set(skill,(accuracy>=speed?bad:good.filter((_,i)=>delays[i]>0)).map(r=>({prompt:r.prompt,answer:r.answer})));
    const item=catalog.find(i=>i.id===skill),credits=item?sharedCredits(db,owner,skill,state,find,now):[];
    const missing=item?.stages.find(st=>st.types.some(t=>!credits.includes(t)));
    const mode=missing?'accuracy':'speed';
    const errors=bad.length,overTarget=delays.filter(d=>d>0).length,ngu=delays.filter(d=>d>=1).length;
    const speedSevere=wilson90(ngu,good.length)>=BLITZ_NEED_THRESHOLD;
    const reason=accuracy>=speed
      ? `${errors}/${rows.length} câu sai hoặc bỏ qua${rows.length===1?' · Tín hiệu sớm':''}. Luyện để giữ điểm và combo.`
      : speedSevere
        ? `${ngu}/${good.length} câu đúng đã hết thanh. Luyện nhanh hơn để còn thời gian ghi điểm.`
        : `${overTarget}/${good.length} câu đúng chưa vào vùng thưởng tốc độ từ ×1,25.`;
    const benchmark=item?.blitzBenchmark;
    const suggestion:Suggestion={selectionPolicyVersion:BLITZ_SELECTION_POLICY,targetGame:'blitz',title:SKILLS.find(s=>s.id===skill)!.name,skill,mode,stage:missing?.id??null,
      contentPending:!item || !benchmark,reason,
      meanMs:good.length?good.reduce((n,r)=>n+r.ms!,0)/good.length:null,
      targetMs:benchmark?.targetMs??null,benchmarkId:benchmark?.id,
      milestones:benchmark?[benchmark.targetMs]:[],credits,evidence:rows.map(r=>r.key),
      need:{accuracy,speed,score,questions:rows.length,errors,timed:good.length,overTarget,ngu,runs:runs.length}};
    return {suggestion,score,accuracyWins:accuracy>=speed,problemRuns:new Set((accuracy>=speed?bad:good.filter((r,i)=>delays[i]>0)).map(r=>r.run)).size,
      n:rows.length,at:Math.max(...rows.map(r=>r.at))};
  }).filter(c=>c.score>=BLITZ_NEED_THRESHOLD).sort((a,b)=>b.score-a.score || Number(b.accuracyWins)-Number(a.accuracyWins) ||
    b.problemRuns-a.problemRuns || b.n-a.n || b.at-a.at || a.suggestion.skill.localeCompare(b.suggestion.skill))
    .slice(0,2).map(c=>c.suggestion);
}
