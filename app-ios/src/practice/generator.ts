import {createRng} from '../engine/rng';
import {SKILLS,tierOfD} from '../engine/skills';
import {makeSampler,contract} from '../engine/towerContent';
import {budgetMsForD} from '../engine/speed';
import {RULESET,type ModeId} from '../engine/modes';
import {questionKey} from '../engine/questionHistory';
import {contextFor,groupKey,contentProfile,copyContext,type Attempt,type Context} from './model';
import {assessAll,type ModeIdOrAll} from './assessment';
import {tierConfig} from '../engine/sprintMastery';
export interface PracticeQuestion {q:string;answer:number;context:Context;focus:boolean;hidden:boolean;mixed:boolean;exactRetry?:boolean}
export interface Plan {kind:'focus'|'mixed'|'foundation'; target?:Context; original?:Context; questions:PracticeQuestion[]; familiarization:boolean; excluded?:string[]}
export function sampleContext(id:string,mode:ModeId='sprint'):Context {
 const s=SKILLS.find(s=>s.id===id);if(!s)throw Error('Unknown skill');
 const q={...s.gen(createRng(137)),skill:s.id,d:s.d,diff:tierOfD(s.d)};
 return contextFor(q,mode,RULESET[mode]);
}
export function fresh(c:Context,seed:number,excluded:readonly string[]=[],sessionSeen:readonly string[]=[]):PracticeQuestion {
 let repeated:PracticeQuestion|undefined,sessionRepeated:PracticeQuestion|undefined;
 const local=new Set(sessionSeen.map(questionKey));
 const rng=createRng(seed),sampler=c.tower?makeSampler(seed):null,skill=SKILLS.find(s=>s.id===c.skill),seen=new Set(excluded.map(questionKey));
 for(let i=0;i<3000;i++){
  let q:string,answer:number;
  if(c.tower&&sampler){const raw=sampler(c.tower.floor,c.tower.slot);if(raw.profileId!==c.profile||raw.source.split('→')[0]!==c.skill)continue;q=raw.text;answer=raw.answer;}
  else {if(!skill)throw Error('Unknown skill');const raw=skill.gen(rng);q=raw.text;answer=raw.answer;if(contentProfile({text:q,skill:c.skill})!==c.profile)continue;}
  const candidate:PracticeQuestion={q,answer,context:copyContext(c),focus:true,hidden:false,mixed:false};
  if(seen.has(questionKey(q))){const repeat={...candidate,exactRetry:true};sessionRepeated??=repeat;if(!local.has(questionKey(q)))repeated??=repeat;continue;}
  return candidate;
 }
 if(repeated||sessionRepeated)return (repeated??sessionRepeated)!;
 throw Error('Hết câu mới trong nhóm này. Hãy chọn một dạng khác.');
}
export function focusPlan(target:Context,records:Attempt[],seed:number,kind:Plan['kind']='focus',original?:Context,examples:string[]=[]):Plan {
 // Context is copied, never rediscovered from a newer budget on retry/bonus/bridge.
 const frozen=copyContext(target),anchors=assessAll(records).filter(a=>groupKey(a.context)!==groupKey(target)&&(!original||groupKey(a.context)!==groupKey(original))).map(a=>a.context);
 const slots=anchors.length?[frozen,frozen,anchors[0],frozen,anchors[1]??anchors[0],frozen]:Array.from({length:6},()=>frozen);
 const asked=[...records.map(r=>r.q),...examples],local:string[]=[];
 const questions=slots.map((c,i)=>{const row=fresh(c,(seed+Math.imul(i+1,7919))>>>0,asked,local);asked.push(row.q);local.push(row.q);return {...row,focus:groupKey(c)===groupKey(frozen),hidden:anchors.length?i===3||i===5:i>=4,mixed:anchors.length>0&&i>=2};});
 return {kind,target:frozen,original,questions,familiarization:!anchors.length,excluded:[...records.map(r=>r.q),...examples]};
}
export function mixedPlan(records:Attempt[],scope:ModeIdOrAll,seed:number):Plan {
 const ranked=assessAll(records,scope);if(!ranked.length)throw Error('Hãy thử một dạng trước khi luyện tổng hợp.');
 const candidates=ranked.slice(0,8),asked=records.map(r=>r.q),local:string[]=[],questions=Array.from({length:8},(_,i)=>{const c=candidates[i%candidates.length].context,row=fresh(c,(seed+Math.imul(i+1,7919))>>>0,asked,local);asked.push(row.q);local.push(row.q);return {...row,hidden:true,focus:true,mixed:candidates.length>1};});
 return {kind:'mixed',questions,familiarization:candidates.length===1,excluded:records.map(r=>r.q)};
}
export function foundation(c:Context):Context|null {
 if(c.tower){
  const band=c.tower.band;for(let floor=c.tower.floor-1;floor>=1;floor--){const row=contract(floor).rows.find(r=>r.task===c.tower!.task&&r.band<band);if(!row)continue;
   const raw=makeSampler(727)(floor,row.slot),skill=SKILLS.find(s=>s.id===raw.source.split('→')[0])!;
   return contextFor({text:raw.text,answer:raw.answer,d:skill.d,skill:skill.id,diff:tierOfD(skill.d),tower:{floor,slot:row.slot,profile:raw.profileId,task:raw.task,band:raw.band,attempt:0,budgetMs:Math.round(raw.seconds*1000),role:row.role,features:raw.features}},c.mode,c.rules);
  }
 }
 const source=SKILLS.find(s=>s.id===c.skill);if(!source)return null;
 // Keep the mathematical operation; roots, powers, remainder and inverse tasks have explicit bridges.
 const explicit:Record<string,string>={C4:'C1',C7:'C4',C9:'C7',C11:'C9',C14:'C11',D3:'D1',X1:'C1',X3:'X1',X4:'M2',X5:'X2',X5a:'X5',X6:'X5',X7:'M6',X8:'S1',X9:'X8',T1:'X9',S2:'S1',S3:'S1',S4:'S1',S5:'S1',S6:'S2',S7:'S4',S8:'S6',S9:'S7'};
 const fallback=SKILLS.filter(s=>s.track===source.track&&s.d<source.d).sort((a,b)=>b.d-a.d)[0];
 const id=explicit[c.skill]??fallback?.id;if(!id||id===c.skill)return null;
 return sampleContext(id,c.mode);
}
export function tierGroups(tier:number):Context[]{
 const cfg=tierConfig(tier),ids=[...new Set(['C1','M1','D1',...cfg.skills])];return ids.map(id=>sampleContext(id));
}
export function nextGroups(tier:number):Context[]{
 if(tier>=5)return [];const known=new Set(tierGroups(tier).map(c=>c.skill));return tierGroups(tier+1).filter(c=>!known.has(c.skill));
}
export function summary(rows:Attempt[]){
 const keys=[...new Set(rows.map(groupKey))];
 return keys.map(k=>{const entries=rows.filter(r=>groupKey(r)===k),context=entries[0],correct=entries.filter(r=>r.status==='correct'&&!r.hint&&!r.exactRetry&&!r.inputError).length,problems=entries.filter(r=>r.status!=='correct'||r.hint).length,fast=entries.filter(r=>r.status==='correct'&&!r.hint&&!r.exactRetry&&!r.inputError&&!r.speedExcluded&&r.ms!==undefined&&r.ms<=r.targetMs).length;return {context,n:entries.length,correct,problems,fast};}).sort((a,b)=>b.problems-a.problems||a.correct-b.correct);
}
export function bottleneck(records:Attempt[],matches:import('./model').Match[],tier:number):Context|null {
 const last=matches.filter(m=>m.mode==='sprint'&&m.tier===tier).slice(-3);if(last.length<3||last.some(m=>m.passed))return null;
 const stable=new Set(assessAll(records,'sprint').filter(a=>a.stable&&a.rank===99).map(a=>groupKey(a.context)));
 const map=new Map<string,{c:Context;time:number}>();for(const m of last)for(const r of m.rows)if(r.status==='correct'&&!r.inputError&&r.ms!==undefined&&stable.has(groupKey(r))){const k=groupKey(r),v=map.get(k);map.set(k,{c:r,time:(v?.time??0)+r.ms});}
 return [...map.values()].sort((a,b)=>b.time-a.time)[0]?.c??null;
}
