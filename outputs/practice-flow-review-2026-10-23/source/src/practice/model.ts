import type {ModeId, RunResult} from '../engine/modes';
import type {Question, TowerQuestionMeta} from '../engine/questions';
import {budgetMsForD} from '../engine/speed';
import {questionKey} from '../engine/questionHistory';
import {SKILLS} from '../engine/skills';
import {contract} from '../engine/towerContent';

export const PRACTICE_VERSION='practice-v1';
export type Status='correct'|'wrong'|'skipped'|'timedOut'|'unanswered'|'assisted';
export interface Context {
 skill:string; profile:string; content:string; mode:ModeId; rules:string;
 budgetMs:number; targetMs:number; goal:'base'|'bonus'; inputMethod:'auto';
 tower?:TowerQuestionMeta;
}
export function copyContext(c:Context):Context {
 return {skill:c.skill,profile:c.profile,content:c.content,mode:c.mode,rules:c.rules,budgetMs:c.budgetMs,targetMs:c.targetMs,goal:c.goal,inputMethod:c.inputMethod,...(c.tower?{tower:{...c.tower}}:{})};
}
export interface Attempt extends Context {
 id:string; session:string; q:string; answer:number; typed:number|null; status:Status;
 at:number; ms?:number; hint?:boolean; inputError?:boolean; exactRetry?:boolean;
 speedExcluded?:boolean; interrupted?:boolean; corrected?:boolean; helpOpened?:boolean; mixed:boolean; source:'game'|'focus'|'mixed'|'foundation';
}
export interface Match {id:string; mode:ModeId; at:number; tier?:number; passed?:boolean; rows:Attempt[]}
export interface PracticeData {version:1; attempts:Attempt[]; matches:Match[]}
export const emptyData=():PracticeData=>({version:1,attempts:[],matches:[]});
export const shape=(text:string)=>questionKey(text).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,'^#').replace(/[0-9]+/g,'#');
export const groupKey=(c:Pick<Context,'skill'|'profile'|'content'>)=>[c.content,c.skill,c.profile].join('|');
export const timingKey=(c:Context)=>[groupKey(c),c.mode,c.rules,c.budgetMs,c.targetMs,c.goal,c.inputMethod].join('|');
export const variantKey=(r:Attempt)=>[groupKey(r),questionKey(r.q)].join('|');
export const contentProfile=(q:Pick<Question,'text'|'skill'>)=>shape(q.text)+(q.skill==='M5'?(q.text.endsWith(' × 25')?'|times25':'|times5'):'');
export function contextFor(q:Question,mode:ModeId,rules:string):Context {
 const skill=q.skill??'legacy',budgetMs=q.tower?.budgetMs??budgetMsForD(q.d??3);
 return {skill,profile:q.tower?.profile??contentProfile(q),content:q.tower?'tower-content-v1':'skills-content-v1',mode,rules,budgetMs,targetMs:budgetMs,goal:'base',inputMethod:'auto',...(q.tower?{tower:{...q.tower}}:{})};
}
export function capture(q:Question,mode:ModeId,rules:string,fields:Pick<Attempt,'id'|'session'|'at'|'ms'|'status'|'typed'>):Attempt {
 return {...contextFor(q,mode,rules),q:q.text,answer:q.answer,source:'game',mixed:true,...fields};
}
// Local review only: never add answers/practice state to the ranked protocol or analytics.
const reviews=new WeakMap<RunResult,Match>();
export function attachReview(result:RunResult,rows:Attempt[],at=Date.now()):Match {
 const id=rows[0]?.session??`${result.mode}:${result.seed}:${at}`;
 const match:Match={id,mode:result.mode,at,tier:result.sprintTier,rows:rows.map(r=>({...r,...(r.tower?{tower:{...r.tower}}:{})}))};
 if(result.mode==='sprint')match.passed=result.correct>=20; // time condition set at storage boundary
 reviews.set(result,match);return match;
}
export const reviewFor=(result:RunResult)=>reviews.get(result);
export function groupName(c:Context):string {
 if(c.tower){const row=contract(c.tower.floor).rows[c.tower.slot-1];if(row?.profile.id===c.profile)return row.profile.label;}
 return SKILLS.find(s=>s.id===c.skill)?.name??'Dạng câu đã gặp';
}
