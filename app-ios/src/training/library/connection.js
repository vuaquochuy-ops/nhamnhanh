import {api} from '../domRuntime';
import {measureId} from './measure';

export const transientTrainingError=e=>['API_TIMEOUT','API_TRANSPORT','API_RESPONSE'].includes(e?.code)||[500,502,503,504].includes(e?.status);
const cancelled=()=>Object.assign(new Error('Request cancelled'),{name:'AbortError'});
const delay=(ms,signal)=>new Promise((resolve,reject)=>{
 if(signal.aborted){reject(cancelled());return;}
 const abort=()=>{clearTimeout(timer);reject(cancelled());};
 const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve();},ms);
 signal.addEventListener('abort',abort,{once:true});
});
/** Retries reuse the exact command body/id. A lost response cannot award twice. */
export async function trainingRetry(call,path,payload,{signal,onRetry=()=>{},wait=delay}={}){
 const delays=[400,1200];
 for(let attempt=0;;attempt++){
  if(signal.aborted)throw cancelled();
  try{return await call(path,payload,{signal,timeoutMs:8000});}
  catch(e){if(signal.aborted||e?.name==='AbortError')throw cancelled();if(!transientTrainingError(e)||attempt===delays.length)throw e;onRetry();await wait(delays[attempt],signal);}
 }
}
const uid=()=>`${Date.now()}-${Math.random().toString(36).slice(2)}`;
/** One owner-bound lifetime; disposing it cancels transport and late updates. */
export class LibraryConnection{
 constructor(publish,call=api,wait=delay){
  this.publish=publish;this.call=call;this.wait=wait;this.closed=false;this.snapshot=null;this.error='';this.failure=null;this.pending=null;this.activeCourse=null;this.recoveryVersion=0;this.recovering=false;this.controllers=new Set();this.commands=new Map();this.loadFlight=null;this.recoveryFlight=null;this.lastWake=0;this.retryCount=0;this.writes=0;
 }
 emit(){this.measure?.blocked(!!this.error||this.recovering);if(!this.closed)this.publish({snapshot:this.snapshot,error:this.error,retrying:this.retryCount>0,recovering:this.recovering,recoveryVersion:this.recoveryVersion});}
 accept(r,recovered=false){
  if(this.closed)return;
  this.snapshot={...this.snapshot,...r,libraryV2:{...this.snapshot?.libraryV2,...r.libraryV2,sessions:{...this.snapshot?.libraryV2?.sessions,...r.libraryV2?.sessions}}};
  if(recovered)this.recoveryVersion++;
  this.emit();
 }
 async transport(path,payload,controller){
  let retrying=false;this.controllers.add(controller);const loadId=measureId(),at=(globalThis.performance?.now?.()??Date.now()),blocking=!payload||['OPEN','START','PREP','RESUME_RUN'].includes(payload.action);
  const note=(action,extra={})=>{try{this.measure?.event(action,{operation:payload?'command':'load',loadId,...(payload?.courseId?{course:payload.courseId}:{}),...extra})}catch{}};
  if(blocking)this.measure?.waiting(1);note('load',{state:'start'});
  try{const r=await trainingRetry(this.call,path,payload,{signal:controller.signal,wait:this.wait,onRetry:()=>{note('retry');if(!retrying){retrying=true;this.retryCount++;this.emit();}}});note('load',{state:'success',durationMs:Math.round((globalThis.performance?.now?.()??Date.now())-at)});return r;}catch(e){note('load',{state:e?.name==='AbortError'?'cancelled':'error',status:e?.status,durationMs:Math.round((globalThis.performance?.now?.()??Date.now())-at)});throw e;}
  finally{if(blocking)this.measure?.waiting(-1);this.controllers.delete(controller);if(retrying){this.retryCount--;this.emit();}}
 }
 load(){
  if(this.closed)return Promise.reject(cancelled());
  if(this.loadFlight)return this.loadFlight;
  const controller=new AbortController(),version=this.writes;let stale=false;
  const flight=this.transport('training?hub=1&view=library-v2',undefined,controller).then(r=>{
   if(this.closed)return null;if(version!==this.writes){stale=true;return this.snapshot;}if(!this.pending){this.error='';this.failure=null;}this.accept(r);return r;
  }).catch(e=>{if(!this.closed&&e?.name!=='AbortError'){this.error=e.message;this.failure=e;this.emit();}throw e;}).finally(()=>{if(this.loadFlight===flight)this.loadFlight=null;if(stale&&!this.closed)void this.load().catch(()=>{});});
  this.loadFlight=flight;return flight;
 }
 request(command,quiet=false){
  if(command.action==='OPEN')this.journalVersion=command.journalVersion;
  if(command.action==='OPEN'&&this.activeCourse!==command.courseId){this.release(this.activeCourse);this.activeCourse=command.courseId;}
  const f=this.snapshot?.fixture;
  const payload=JSON.parse(JSON.stringify({policyVersion:'practice-library-v2',requestId:uid(),...command,...(this.measure?{measure:this.measure.identity()}:{}),...(f?{fixtureCase:f.selected,fixtureRevision:f.revision??0}:{})}));
  return this.send(payload,quiet,false);
 }
 send(payload,quiet=false,recovered=false){
  if(this.closed)return Promise.reject(cancelled());
  if(this.commands.has(payload.requestId))return this.commands.get(payload.requestId).flight;
  const controller=new AbortController(),course=payload.courseId;
  if(!quiet)this.pending=payload;
  const flight=this.transport('training',payload,controller).then(r=>{
   if(this.closed||controller.signal.aborted||course!==this.activeCourse)return null;
   if(this.pending===payload)this.pending=null;this.error='';this.failure=null;this.writes++;this.measure?.receipt(r.libraryV2?.sessions?.[course]);this.accept(r,recovered);return r;
  }).catch(e=>{
   if(!this.closed&&!controller.signal.aborted&&course===this.activeCourse&&e?.name!=='AbortError'&&!(quiet&&e?.status===409)){this.pending=payload;this.error=e.message;this.failure=e;this.emit();}
   throw e;
  }).finally(()=>this.commands.delete(payload.requestId));
  this.commands.set(payload.requestId,{flight,controller,course});return flight;
 }
 retry(){
  if(this.recoveryFlight)return this.recoveryFlight;
  const pending=this.pending;
  return this.recover(()=>pending?this.send(pending,false,true):this.load());
 }
 reload(){
  if(this.recoveryFlight)return this.recoveryFlight;
  const pending=this.pending,course=pending?.courseId??this.activeCourse;
  const origin=pending?.action==='OPEN'?{...(pending.source?{source:pending.source}:{}),...(pending.targetGame?{targetGame:pending.targetGame}:{})}:{};
  return this.recover(async()=>{
   // Discard local uncertainty, then open authoritative state even if its
   // revision did not change. A failed command is not silently re-applied.
   for(const item of this.commands.values())item.controller.abort();
   this.pending=null;await this.load();if(!course||this.closed)return;
   const r=await this.request({action:'OPEN',courseId:course,journalVersion:this.journalVersion,...origin});
   if(r){this.recoveryVersion++;this.emit();}
  });
 }
 recover(fn){
  if(this.closed)return Promise.reject(cancelled());
  this.recovering=true;this.emit();
  const flight=Promise.resolve().then(fn).finally(()=>{if(this.recoveryFlight===flight)this.recoveryFlight=null;this.recovering=false;this.emit();});
  this.recoveryFlight=flight;return flight;
 }
 wake(){
  if(!this.error||!transientTrainingError(this.failure)||this.recoveryFlight||this.retryCount||Date.now()-this.lastWake<5000)return;
  this.lastWake=Date.now();void this.retry().catch(()=>{});
 }
 release(course){
  if(!course||this.activeCourse!==course)return;
  this.activeCourse=null;for(const item of this.commands.values())if(item.course===course)item.controller.abort();
  if(this.pending?.courseId===course){this.pending=null;this.error='';this.failure=null;this.emit();}
 }
 dispose(){this.closed=true;for(const controller of this.controllers)controller.abort();}
}
