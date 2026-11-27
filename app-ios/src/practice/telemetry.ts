import AsyncStorage from '@react-native-async-storage/async-storage';
import {trackPractice,flushTracking} from '../account/track';
import {PRACTICE_MEASURE,cleanPracticeMeasure,type PracticeMeasure,type PracticeGroup,type PracticeAggregate,type PracticeQuestionMeasure} from '../engine/practiceMeasure';
import {groupKey,timingKey,variantKey,type Context,type Attempt,type Match} from './model';
import type {PracticeSession,PracticeSessionAction} from './session';
import type {ModeId} from '../engine/modes';
export const measureId=()=>Array.from({length:32},()=>Math.floor(Math.random()*16).toString(16)).join('');
function hash(value:string){let a=2166136261,b=2246822507;for(let i=0;i<value.length;i++){a=Math.imul(a^value.charCodeAt(i),16777619);b=Math.imul(b^value.charCodeAt(i),3266489909);}return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0');}
export const measureGroup=(c:Context):PracticeGroup=>({group:hash(groupKey(c)),timing:hash(timingKey(c)),skill:c.skill,mode:c.mode,rules:c.rules,targetMs:c.targetMs,budgetMs:c.budgetMs});
export function aggregatePractice(rows:Attempt[],contexts?:Context[]):PracticeAggregate[]{
 const groups=new Map<string,{c:Context;rows:Attempt[]}>(),allowed=contexts?new Set(contexts.map(timingKey)):null,seen=new Set<string>();
 // Last 20 independent variants per timing context; no invented zero baseline when none was observed.
 for(const r of [...rows].reverse()){
  if(r.at<Date.now()-30*86400000||r.at>Date.now()||r.inputError||r.interrupted||r.exactRetry||r.status==='unanswered'||allowed&&!allowed.has(timingKey(r)))continue;
  const k=timingKey(r),v=k+'|'+variantKey(r);if(seen.has(v))continue;seen.add(v);
  const g=groups.get(k)??{c:r,rows:[]};if(g.rows.length<20)g.rows.push(r);groups.set(k,g);
 }
 return [...groups.values()].slice(0,8).map(({c,rows})=>{
  const independent=rows.filter(r=>!r.hint&&!r.helpOpened&&r.status!=='assisted');
  const timed=independent.filter(r=>r.status==='correct'&&!r.speedExcluded&&r.ms!==undefined);
  return {...measureGroup(c),n:independent.length,correct:independent.filter(r=>r.status==='correct').length,wrong:independent.filter(r=>r.status==='wrong').length,skipped:independent.filter(r=>r.status==='skipped').length,timedOut:independent.filter(r=>r.status==='timedOut').length,assisted:rows.length-independent.length,fast:timed.filter(r=>r.ms!<=r.targetMs).length,timed:timed.length,...(timed.length?{meanMs:Math.round(timed.reduce((n,r)=>n+r.ms!,0)/timed.length)}:{})};
 });
}
export function practiceEvent(action:PracticeMeasure['action'],id:string,data:Omit<Partial<PracticeMeasure>,'action'|'id'|'version'>={},owner?:string|null){
 try{const p=cleanPracticeMeasure({version:PRACTICE_MEASURE,action,id,...data});if(p)trackPractice(p,p.group?.mode,owner);if(['complete','exit','pagehide','return_start','transfer'].includes(action))void flushTracking().catch(()=>{});}catch{/* Analytics never blocks an action. */}
}
export interface PracticeTransfer {id:string;visit:string;at:number;completed:number;before:PracticeAggregate[];groups:PracticeGroup[];excluded:string[];}
const links=new Map<string|null,PracticeTransfer>();
const forgotten=new Set<string|null>();
const linkKey=(owner:string|null)=>`practice:transfer:v1:${owner??'guest'}`;
const linkWrites=new Map<string|null,Promise<void>>();let generation=0;
function retain(owner:string|null,link:PracticeTransfer){if(forgotten.has(owner))return;links.set(owner,link);const epoch=generation;
 const write=(linkWrites.get(owner)??Promise.resolve()).catch(()=>{}).then(()=>{if(epoch===generation)return AsyncStorage.setItem(linkKey(owner),JSON.stringify(link));}).catch(()=>{});linkWrites.set(owner,write);
}
export function peekPracticeTransfer(owner:string|null,mode:ModeId){const link=links.get(owner);return link&&link.at<=Date.now()&&link.at>=Date.now()-86400000&&link.groups.some(g=>g.mode===mode)?link:undefined;}
export async function readPracticeTransfer(owner:string|null,mode:ModeId):Promise<PracticeTransfer|undefined>{
 const epoch=generation;
 try{let link=links.get(owner);if(!link){const raw=await AsyncStorage.getItem(linkKey(owner));if(epoch!==generation)return;if(raw&&raw.length<=12000){const c=JSON.parse(raw);const safe=cleanPracticeMeasure({version:PRACTICE_MEASURE,action:'transfer',id:c.id,visit:c.visit,before:c.before});if(safe?.visit&&c.at<=Date.now()&&c.at>=Date.now()-86400000&&[0,1].includes(c.completed)&&Array.isArray(c.groups)&&c.groups.length<=8&&Array.isArray(c.excluded)&&c.excluded.length<=512){const groups=c.groups.map((group:unknown)=>cleanPracticeMeasure({version:PRACTICE_MEASURE,action:'transfer',id:c.id,group})?.group).filter(Boolean);if(groups.length===c.groups.length){link={id:c.id,visit:safe.visit,at:c.at,completed:c.completed,before:safe.before??[],groups,excluded:Array.isArray(c.excluded)?c.excluded.filter((s:unknown)=>typeof s==='string'&&/^[a-f0-9]{16}$/.test(s)).slice(-512):[]};links.set(owner,link!);}}}}
  return link&&link.at<=Date.now()&&link.at>=Date.now()-86400000&&link.groups.some(g=>g.mode===mode)?link:undefined;
 }catch{return;}
}
export async function forgetPracticeTransfer(owner:string|null){generation++;forgotten.add(owner);links.delete(owner);await linkWrites.get(owner);linkWrites.delete(owner);await AsyncStorage.removeItem(linkKey(owner)).catch(()=>{});}
export function recordPracticeTransfer(link:PracticeTransfer|undefined,match:Match|undefined,owner:string|null,gamePlay?:string){
 if(!link||!match)return;const after=aggregatePractice(match.rows.filter(r=>r.source==='game'&&!link.excluded.includes(hash(variantKey(r))))).filter(g=>link.groups.some(c=>c.timing===g.timing));
 practiceEvent('transfer',link.id,{visit:link.visit,completed:link.completed,gamePlay,before:link.before,after,count:match.rows.length,elapsedMs:Date.now()-link.at},owner);
}
export class PracticeRunTracker {
 readonly id=measureId();private seq=0;private started=Date.now();private last=this.started;private active=true;private helping=false;private hidden=false;private activeMs=0;private helpMs=0;private ended=false;private entered=false;private submissions=0;
 private observations=new Map<string,PracticeQuestionMeasure>();private ordinals=new Map<string,number>();private before:PracticeAggregate[];private contexts:Context[];private excluded:string[];
 constructor(readonly session:PracticeSession,readonly owner:string|null,readonly visit:string,rows:Attempt[],readonly location:PracticeMeasure['location'],readonly sourcePlay?:string,readonly parent?:string){
  this.contexts=[...new Map(session.plan.questions.map(q=>[timingKey(q.context),q.context])).values()];
  this.excluded=rows.filter(r=>r.source==='game'&&this.contexts.some(c=>timingKey(c)===timingKey(r))).slice(-200).map(r=>hash(variantKey(r)));
  this.before=aggregatePractice(rows.filter(r=>r.source==='game'),this.contexts);
  session.observer=(action,row)=>this.observe(action,row);
  this.emit('start',{before:this.before,groups:this.contexts.map(measureGroup),planned:session.plan.questions.length,familiarization:+session.plan.familiarization});
 }
 private sample(){const now=Date.now(),dt=Math.max(0,now-this.last);if(!this.hidden){if(this.active)this.activeMs+=dt;if(this.helping)this.helpMs+=dt;}this.last=now;this.active=!this.session.paused&&!this.session.help&&this.session.phase!=='summary';this.helping=this.session.help;}
 private emit(action:PracticeMeasure['action'],extra:Partial<PracticeMeasure>={}){this.sample();practiceEvent(action,this.id,{visit:this.visit,parent:this.parent,sourcePlay:this.sourcePlay,kind:this.session.plan.kind,pace:this.session.pace,location:this.location,group:measureGroup(this.session.plan.target??this.session.question.context),current:measureGroup(this.session.question.context),seq:++this.seq,index:this.session.index+1,answered:this.observations.size,ms:Date.now()-this.started,activeMs:this.activeMs,helpMs:this.helpMs,...extra},this.owner);}
 private observe(action:PracticeSessionAction,row?:Attempt){
  if(this.ended)return;
  if(action==='input'){if(!this.entered){this.entered=true;this.emit('input');}return;}
  if(row&&!this.entered&&!['assisted','skipped','unanswered'].includes(row.status)){this.entered=true;this.emit('input');}
  if(row){const old=this.observations.get(row.id);const n=this.ordinals.get(row.id)??this.ordinals.size+1;this.ordinals.set(row.id,n);
   const independent=!row.hint&&!row.helpOpened&&!row.exactRetry&&!row.inputError&&!row.interrupted&&row.status!=='assisted';
   this.observations.set(row.id,{...measureGroup(row),n,slot:this.session.index+1,outcome:row.status,ms:row.ms,tries:(old?.tries??0)+(action==='answer'?1:0),inputError:+!!row.inputError,assisted:+!!(row.hint||row.helpOpened),corrected:+!!row.corrected,independent:+independent,speedEligible:+(independent&&!row.speedExcluded&&!row.corrected&&row.status==='correct'&&row.ms!==undefined),fast:+(independent&&!row.speedExcluded&&row.status==='correct'&&row.ms!==undefined&&row.ms<=row.targetMs),mixed:+row.mixed});
  }
  if(action==='answer'){if(++this.submissions%4===0)this.checkpoint();return;} // Buffered in RAM; checkpoints carry the latest observation per question.
  if(action==='complete'){this.finish(true);return;}
  // A hint opened after a first wrong observation changes that observation's eligibility.
  if(action==='help_open'){const r=this.session.rows.find(r=>r.id===this.session.questionId),m=r&&this.observations.get(r.id);if(m){m.assisted=1;m.independent=0;m.speedEligible=0;m.fast=0;}}
  this.emit(action,{rows:this.rows()});
 }
 markTypo(id:string,value:boolean){
  const m=this.observations.get(id),row=this.session.rows.find(r=>r.id===id);if(!m||!row)return false;
  m.inputError=+value;const independent=!value&&!row.hint&&!row.helpOpened&&!row.exactRetry&&!row.interrupted&&row.status!=='assisted';m.independent=+independent;m.speedEligible=+(independent&&!row.speedExcluded&&!row.corrected&&row.status==='correct'&&row.ms!==undefined);m.fast=+(!!m.speedEligible&&row.ms!<=row.targetMs);
  this.emit('typo',{flag:+value,rows:this.rows()});return true;
 }
 private rows(){return [...this.observations.values()].slice(-32).map(r=>({...r}));}
 checkpoint(reason?:PracticeMeasure['reason']){if(!this.ended)this.emit('checkpoint',{rows:this.rows(),reason});}
 action(action:PracticeMeasure['action'],extra:Partial<PracticeMeasure>={}){if(!this.ended)this.emit(action,extra);}
 suspend(hidden:boolean){if(this.hidden===hidden)return;this.sample();this.hidden=hidden;this.active=!hidden&&!this.session.paused&&!this.session.help;this.helping=!hidden&&this.session.help;if(hidden)this.emit('background',{rows:this.rows(),reason:'background'});}
 finish(completed:boolean,reason:PracticeMeasure['reason']='navigation'){
  if(this.ended)return;this.emit(completed?'complete':'exit',{rows:this.rows(),completed:+completed,reason});this.ended=true;this.session.observer=undefined;
  const groups=this.contexts.map(measureGroup);retain(this.owner,{id:this.id,visit:this.visit,at:Date.now(),completed:+completed,before:this.before,groups,excluded:[...this.excluded,...this.session.rows.map(r=>hash(variantKey(r)))].slice(-512)});
 }
}
