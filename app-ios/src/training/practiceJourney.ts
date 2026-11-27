import {trackPractice} from '../account/track';
import {PRACTICE_MEASURE,type PracticeMeasure} from '../engine/practiceMeasure';
import type {ModeId} from '../engine/modes';
export const practiceVisit=()=>Array.from({length:32},()=>Math.floor(Math.random()*16).toString(16)).join('');
export interface PracticeEntry {visit:string;owner:string|null;source:'menu'|'result';mode:ModeId;sourcePlay?:string}
export interface PracticeReturn {id:string;visit:string;completed:number}
/** Observe confirmed library replies only. Never send lesson answers, ink or optimistic passes to analytics. */
export class PracticeJourney {
  readonly id=practiceVisit();private closed=false;private completed=0;private seen=new Set<string>();
  private runs=new Map<string,{id:string;ended:boolean}>();
  constructor(readonly entry:PracticeEntry){}
  private emit(action:PracticeMeasure['action'],extra:Partial<PracticeMeasure>={}){
    if(!this.closed)trackPractice({version:PRACTICE_MEASURE,action,id:this.id,visit:this.entry.visit,source:this.entry.source,sourcePlay:this.entry.sourcePlay,scope:this.entry.mode,...extra},this.entry.mode,this.entry.owner);
  }
  open(){this.emit('open',{initial:this.entry.source==='result'?'weak':'hub'});}
  observe(body:unknown,data:unknown){
    if(this.closed||!body||typeof body!=='object'||!data||typeof data!=='object')return;
    const c=body as {requestId?:string;courseId?:string;action?:string},reply=data as any;
    if(!c.requestId||this.seen.has(c.requestId))return;
    this.seen.add(c.requestId);if(this.seen.size>1000)this.seen.delete(this.seen.values().next().value!);
    const record=reply.libraryV2?.sessions?.[c.courseId??''],s=record?.state;if(!s)return;
    const key=`${c.courseId}:${record.epoch}`;
    if(c.action==='OPEN')this.emit('select',{location:record.origin?.source==='guided'?'recommendation':'new'});
    if(c.action==='START'){this.runs.set(key,{id:practiceVisit(),ended:false});this.emit('start',{id:this.runs.get(key)!.id,kind:'focus'});}
    const run=this.runs.get(key);
    if(s.view==='result'&&run&&!run.ended){run.ended=true;const pass=!!reply.libraryV2?.completion?.[c.courseId??'']?.exam&&s.phase==='exam'&&!s.simulated&&!s.endedEarly&&s.examRows?.length===s.assessment?.count&&s.examRows.filter((r:any)=>r.qualified).length>=s.assessment.minQualified;this.completed=pass?1:this.completed;this.emit('complete',{id:run.id,completed:+pass,count:s.examRows?.length??0});}
  }
  returning():PracticeReturn {this.emit('return_select',{completed:this.completed});return {id:this.id,visit:this.entry.visit,completed:this.completed};}
  close(reason:PracticeMeasure['reason']='unmount'){if(this.closed)return;this.emit('exit',{reason,completed:this.completed});this.closed=true;}
}
