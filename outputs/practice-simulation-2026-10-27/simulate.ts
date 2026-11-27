import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {libraryData,libraryCommand,LIBRARY_POLICY} from '../../work/versus-retire-b-20261027/server/trainingLibrary';
import {initTraining,trainingRequest} from '../../work/versus-retire-b-20261027/server/training';
import * as E from '../../work/versus-retire-b-20261027/server/practiceLibrary/engine.js';
process.env.APP_ENV='production';process.env.TRAINING_LIBRARY_ENABLED='1';
let seed=2701026;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const result:any={source:'9755d0c',started:new Date().toISOString(),courses:libraryData.courses.length,scenarios:[],failures:[],commands:0,answers:0};
let now=1000000;
function ownerSession(id:string){const o:any={};const s=()=>o.libraryV2.sessions[id];
 const act=(action:string,more:any={},elapsed=1)=>{now+=Math.max(1,elapsed);result.commands++;libraryCommand(o,{courseId:id,action,...(safely()?{revision:s().revision,epoch:s().epoch,token:s().state.runId}:{}),...more},now);return s().state};
 const safely=()=>o.libraryV2?.sessions?.[id];act('OPEN');return {o,s,act};}
function solve(p:any){let guard=0;while(!p.s().state.solved){const s=p.s().state,t=E.task(libraryData,s);assert(t,'No task in an unfinished question');assert(++guard<70,'Question does not terminate');if(t.role==='select')p.act('CHOOSE',{id:t.options.find((x:any)=>x.valid).id});else if(t.role==='multiple'&&t.options)p.act('CHOOSE_MULTIPLE',{id:t.options.find((x:any)=>x.valid).id});else{assert(Number.isFinite(t.value)&&t.value>=0&&Number.isInteger(t.value),'Invalid numeric task');p.act('SUBMIT',{answer:String(t.value)});result.answers++;}}}
function finishExam(p:any,variant:string){const c=E.course(libraryData,p.s().state),N=c.assessment.count,min=c.assessment.minQualified;let guard=0;
 while(p.s().state.view==='run'){
  const index=p.s().state.index;p.act('BEGIN');
  if(variant==='help'){p.act('HINT');p.act('BEGIN');}
  if(variant==='pause'){p.act('PAUSE',{elapsed:200});p.act('BEGIN');}
  const q=E.question(libraryData,p.s().state),wrong=variant==='below'&&index>=min-1;
  const elapsed=variant==='slow'?Math.max(q.targetMs+1,E.timing(libraryData,p.s().state).budget+1):Math.min(500,Math.max(1,q.targetMs-1));
  p.act('SUBMIT',{answer:String(wrong?q.answer+99999:q.answer),elapsed},elapsed+25);result.answers++;
  if(variant==='early'&&index===Math.max(0,N-2)){p.act('FINISH');break;}
  p.act('EXAM_NEXT');assert(++guard<=N,'Exam exceeds fixed domain');
 }
 assert.equal(p.s().state.view,'result');return p.s().state;
}
for(const c of libraryData.courses){
 const out:any={id:c.id,checks:0};
 try{
  const p=ownerSession(c.id);p.act('START',{phase:'learn'});solve(p);p.act('NEXT');assert(p.o.libraryV2.completion[c.id].learn);out.checks++;
  p.act('START',{phase:'practice'});let count=0;
  while(p.s().state.view==='run'){solve(p);p.act('NEXT');assert(++count<=c.practiceIndices.length);}
  assert.equal(count,c.practiceIndices.length);assert(p.o.libraryV2.completion[c.id].practice);out.checks++;
  for(const variant of ['clean','below','help','pause','slow','early']){
   const q=ownerSession(c.id);q.act('START',{phase:'exam'});const s=finishExam(q,variant);
   assert.equal(!!q.o.libraryV2.completion[c.id]?.exam,variant==='clean',`${variant} wrong mastery`);
   if(variant==='clean'){assert.equal(s.examRows.length,c.assessment.count);assert.equal(new Set(s.examRows.map((r:any)=>r.question.factKey)).size,c.assessment.count);}
   out.checks++;
  }
  p.act('START',{phase:'exam'});finishExam(p,'clean');assert(p.o.libraryV2.completion[c.id].exam);p.act('START',{phase:'exam'});finishExam(p,'below');assert(p.o.libraryV2.completion[c.id].exam,'Failed replay removes prior mastery');out.checks++;
 }catch(e:any){out.error=e.message;result.failures.push({course:c.id,error:e.message});}
 result.scenarios.push(out);
}
// Actual command/SQLite path: batched BEGIN and a perfectly correct answer after >2s.
const db=new DatabaseSync(':memory:');initTraining(db);let seq=0,clock=5000000,r:any;
function req(action:string,more:any={}){const response:any=trainingRequest(db,'g:synthetic-clock',{policyVersion:LIBRARY_POLICY,requestId:'sim-clock-'+(++seq),courseId:'M3',action,...(r?{revision:r.revision,epoch:r.epoch,token:r.state.runId}:{}),...more},clock);r=response.libraryV2.sessions.M3;return response;}
req('OPEN');req('START',{phase:'exam'});
const q=E.question(libraryData,r.state),time=E.timing(libraryData,r.state);
const elapsed=Math.min(time.target-1,time.budget-1,2300);
assert(elapsed>2000,'Chosen example must be under target and over batch clock allowance');
const token=r.state.runId;clock+=8000;
const batch={policyVersion:LIBRARY_POLICY,courseId:'M3',action:'BATCH',revision:r.revision,epoch:r.epoch,requestId:'clock-batch-fixed',batch:[{action:'BEGIN',token},{action:'SUBMIT',token,answer:String(q.answer),elapsed}]};
const res:any=trainingRequest(db,'g:synthetic-clock',batch,clock);r=res.libraryV2.sessions.M3;
result.batchClock={course:'M3',prompt:q.prompt,targetMs:time.target,budgetMs:time.budget,elapsedMs:elapsed,result:r.state.result,expected:'qualified',actual:r.state.result.kind};
assert.deepEqual(trainingRequest(db,'g:synthetic-clock',batch,clock+10000),res,'Idempotent replay changes result');
db.close();
result.completed=new Date().toISOString();result.status=result.failures.length?'FAIL':'PASS';
writeFileSync(new URL('./simulation.json',import.meta.url),JSON.stringify(result,null,2));
console.log(JSON.stringify({status:result.status,courses:result.courses,scenarios:result.scenarios.length,checks:result.scenarios.reduce((n:number,r:any)=>n+r.checks,0),commands:result.commands,answers:result.answers,failures:result.failures,batchClock:result.batchClock},null,2));
