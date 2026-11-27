import {LibraryClock,LIBRARY_MEASURE,type LibraryAction,type LibraryMeasure} from '../../engine/libraryMeasure';
export const measureId=()=>Array.from({length:32},()=>Math.floor(Math.random()*16).toString(16)).join('');
/** Owner-bound visit; no storage or HTTP on input. Shared queue persists checkpoints. */
export class LibraryVisitMeter {
 readonly visit:string;readonly clock:LibraryClock;
 private blockedWait=false;private seq=0;private closed=false;private waits=0;private input=false;
 private context:Partial<LibraryMeasure>;private visitor:string|undefined;
 constructor(private emit:(p:LibraryMeasure)=>void,source:'menu'|'result'|'internal'='internal',visit=measureId(),private now=()=>performance.now(),shown=true,sourcePlay?:string){
  this.visit=visit;this.clock=new LibraryClock(now(),shown);this.context={source,sourcePlay,page:'loading'};
 }
 // React development StrictMode can set up the same effect again after cleanup.
 start(){this.closed=false;this.event('open');}
 identify(visitor:string){this.visitor=visitor;}
 identity(){return {visit:this.visit,...(this.visitor?{visitor:this.visitor}:{})};}
 event(action:LibraryAction,extra:Partial<LibraryMeasure>={}){
  if(this.closed)return;this.clock.sample(this.now());
  try{this.emit({version:LIBRARY_MEASURE,action,visit:this.visit,seq:++this.seq,...this.context,...this.clock.snapshot(),...extra});}catch{/* analytics cannot block play */}
 }
 interact(numeric=false){if(this.closed)return;this.clock.interact(this.now());if(numeric&&this.clock.running&&!this.input){this.input=true;this.event('first_input');}}
 update(next:any){
  if(this.closed)return;this.clock.sample(this.now());
  const changed=['page','phase','course'].some(k=>next[k]!==undefined&&next[k]!==this.context[k as keyof LibraryMeasure]);
  if(['hub','catalog'].includes(next.page)){this.context.course=undefined;this.context.phase=undefined;this.context.attempt=undefined;}
  if(next.course!==undefined)this.context.course=next.course;
  if(next.index!==undefined)this.context.index=next.index;
  if(next.page!==undefined)this.context.page=next.page;
  if(next.phase!==undefined)this.context.phase=next.phase;
  Object.assign(this.clock,{phase:next.phase,running:!!next.running,paused:!!next.paused,help:!!next.help});
  if(changed)this.event('view');
 }
 receipt(record:any){if(!record)return;const attempt=record.measureAttempt??undefined;if(attempt!==this.context.attempt){this.input=false;this.context.attempt=attempt;}this.context.origin=record.origin?.source??'unknown';}
 waiting(delta:number){this.clock.sample(this.now());this.waits=Math.max(0,this.waits+delta);this.clock.waiting=this.waits>0||this.blockedWait;}
 blocked(value:boolean){this.clock.sample(this.now());this.blockedWait=value;this.clock.waiting=value||this.waits>0;}
 visibility(shown:boolean){this.clock.sample(this.now(),shown);this.event(shown?'foreground':'background');}
 close(){if(this.closed)return;this.event('exit');this.closed=true;}
}
