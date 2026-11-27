import {applyKey,type Key} from '../engine/input';
import {InputStore} from '../engine/inputStore';
import {SPEED_TIERS} from '../engine/speed';
import type {BoardFeedback} from '../engine/boardFeedback';
import {copyContext,type Attempt} from './model';
import {fresh,type Plan} from './generator';
let serial=0;
export type PracticeSessionAction='input'|'answer'|'help_open'|'help_close'|'pause'|'resume'|'pace'|'similar'|'complete';
export class PracticeSession {
 observer?: (action:PracticeSessionAction,row?:Attempt)=>void;
 private notify(action:PracticeSessionAction,row?:Attempt){try{this.observer?.(action,row);}catch{/* Measurement cannot change practice. */}}
 private readonly base=++serial*10000;private revision=0;private variant=0;
 get inputVersion(){return this.base+this.revision;}
 readonly inputStore=new InputStore();
 get input(){return this.inputStore.get();}set input(v:string){this.inputStore.set(v);}
 readonly id:string;
 index=0;phase:'active'|'feedback'|'summary'='active';rows:Attempt[]=[];combo=0;wrongTries=0;
 paused=false;help=false;hint=false;speedExcluded=false;
 feedback:BoardFeedback={id:0,kind:'none',prevCombo:0,milestone:false,points:0,tier:-1,pop:null};
 private elapsed=0;private started:number;
 constructor(readonly plan:Plan,public pace:'train'|'target',private now:()=>number=Date.now){this.started=now();this.id=`practice:${this.started}:${Math.random().toString(36).slice(2)}`;}
 get question(){return this.plan.questions[this.index];}
 get questionId(){return `${this.id}:${this.index}:${this.variant}`;}
 get targetMs(){return this.question.context.targetMs;}
 get softMs(){return this.targetMs*(this.pace==='train'?1.5:1);}
 get ms(){return this.elapsed+(this.phase==='active'&&!this.paused&&!this.help?Math.max(0,this.now()-this.started):0);}
 get displayStartedAt(){return this.now()-this.ms;}
 private freeze(){this.elapsed=this.ms;this.started=this.now();}
 togglePause(){if(this.phase!=='active'||this.help)return;this.freeze();this.paused=!this.paused;this.speedExcluded=true;this.revision++;this.notify(this.paused?'pause':'resume');}
 setPace(pace:'train'|'target'){if(this.phase!=='active'||!this.paused)return;this.pace=pace;this.speedExcluded=true;this.revision++;this.notify('pace');}
 toggleHelp(){if(this.phase!=='active'||this.paused)return;this.freeze();this.help=!this.help;this.hint=true;this.speedExcluded=true;this.combo=0;this.revision++;const old=this.rows.find(r=>r.id===this.questionId);if(old){old.helpOpened=true;old.speedExcluded=true;}this.notify(this.help?'help_open':'help_close');}
 private record(status:Attempt['status'],typed:number|null):Attempt {
  const q=this.question;
  const row:Attempt={...copyContext(q.context),id:this.questionId,session:this.id,q:q.q,answer:q.answer,typed,status,at:this.now(),ms:this.ms,hint:this.hint,helpOpened:this.hint,speedExcluded:this.speedExcluded,mixed:q.mixed,source:this.plan.kind,exactRetry:q.exactRetry};
  this.rows.push(row);return row;
 }
 key(key:Key,version:number):Attempt|null {
  if(this.phase!=='active'||this.paused||this.help||version!==this.inputVersion)return null;
  const value=applyKey(this.input,key,String(this.question.answer).length),accepted=/^[0-9]$/.test(key)&&value.input!==this.input;this.input=value.input;if(accepted)this.notify('input');
  return value.submit===null?null:this.submit(value.submit);
 }
 submit(typed:string|null):Attempt|null {
  if(this.phase!=='active'||this.paused||this.help)return null;
  const correct=typed!==null&&Number(typed)===this.question.answer,old=this.rows.find(r=>r.id===this.questionId),prevCombo=this.combo;
  const row=old??this.record(typed===null?'skipped':correct?'correct':'wrong',typed===null?null:Number(typed));
  if(old&&correct)old.corrected=true;
  this.combo=correct&&!this.hint&&!old?prevCombo+1:0;
  this.feedback={id:this.feedback.id+1,kind:typed===null?'skip':correct?'correct':'wrong',prevCombo,milestone:this.combo>0&&this.combo%5===0,points:0,tier:correct&&!this.hint&&!old?SPEED_TIERS.findIndex(t=>this.ms/this.softMs<t.until):-1,pop:null,advanced:false};
  this.input='';this.revision++;
  if(correct||typed===null){this.freeze();this.phase='feedback';}else this.wrongTries++;
  // A retried or corrected question updates its first observation; it never adds independent evidence.
  this.notify('answer',row);return row;
 }
 completeAssisted():Attempt|null {
  if(this.phase!=='active'||!this.help)return null;
  const row=this.rows.find(r=>r.id===this.questionId)??this.record('assisted',null);row.helpOpened=true;row.speedExcluded=true;
  this.freeze();this.phase='feedback';this.help=false;this.revision++;this.notify('answer',row);return row;
 }
 retrySimilar(){
  if(this.phase!=='feedback')return;
  const c=this.question.context,question=fresh(c,(this.now()+this.revision*7919)>>>0,[...(this.plan.excluded??[]),...this.rows.map(r=>r.q),...this.plan.questions.map(q=>q.q)]);
  this.plan.questions[this.index]={...question,focus:this.question.focus,hidden:this.question.hidden,mixed:this.question.mixed};
  this.notify('similar');this.variant++;this.revision++;this.phase='active';this.input='';this.paused=false;this.help=false;this.hint=false;this.speedExcluded=false;this.elapsed=0;this.wrongTries=0;this.started=this.now();
 }
 next(){if(this.phase!=='feedback')return;if(this.index+1===this.plan.questions.length){this.phase='summary';this.notify('complete');return;}
  this.index++;this.revision++;this.phase='active';this.input='';this.paused=false;this.help=false;this.hint=false;this.speedExcluded=false;this.elapsed=0;this.wrongTries=0;this.started=this.now();
 }
 get needsFoundation(){const focus=this.plan.target;return !!focus&&this.rows.filter(r=>r.skill===focus.skill&&r.profile===focus.profile&&(r.status!=='correct'||r.hint)).length>=2;}
}
