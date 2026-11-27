import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {emptyOwner} from './trainingEngine';
import {trainingRequest,initTraining} from './training';
import {libraryCommand,libraryQuestionOrder,libraryData,LIBRARY_POLICY,mergeLibraryOwners,type LibraryOwner} from './trainingLibrary';
import * as E from '../src/training/library/engine.js';
let checks=0;
const check=(label:string,fn:()=>void)=>{fn();checks++;console.log('PASS',label)};
function pureQuestion(course:any,q:any,index=0){
 const data={courses:[{...course,questions:[q],learnIndex:0,practiceIndices:Array(10).fill(0)}]};
 let state={...E.initial(course.id),view:'run',phase:'practice',index};
 return {data,get state(){return state},act(a:any){state=E.reduce(data,state,a);return state},task:()=>E.task(data,state)};
}
function player(id='D6'){
 const owner=emptyOwner() as LibraryOwner;let now=1_000_000;
 libraryCommand(owner,{action:'OPEN',courseId:id},now);
 const record=()=>owner.libraryV2!.sessions[id],state=()=>record().state;
 const act=(action:string,more:any={})=>{const r=record();libraryCommand(owner,{action,courseId:id,revision:r.revision,epoch:r.epoch,token:r.state.runId,...more},++now);return state()};
 return {owner,record,state,act};
}
check('all210 division facts accept whole amount at each supported level, keep partial paths and reject invalid amounts',()=>{
 let n=0;
 for(const c of libraryData.courses)for(const q of c.questions.filter((q:any)=>q.kind==='division')){
  for(const index of [0,2,4]){
   const p=pureQuestion(c,q,index);while(p.task().role==='trial')p.act({type:'SUBMIT',answer:p.task().value});
   for(const value of [0,q.config.a+q.config.b,q.config.b+1]){p.act({type:'SUBMIT',answer:value});assert.ok(p.state.error,q.prompt);assert.equal(p.state.solved,false);}
   const oldMistakes=p.state.mistakes;p.act({type:'SUBMIT',answer:q.config.a});
   assert.equal(p.state.solved,true,q.prompt);assert.equal(p.state.values.final,q.answer);assert.equal(p.state.mistakes,oldMistakes);
   assert.equal(p.state.values.tail,undefined);assert.equal(p.state.values.left,undefined);assert.equal(p.task(),null);n++;
   const lines=E.program(p.data,p.state).map(t=>E.solutionLine(t,p.state.values));assert.ok(lines.every(line=>!line.includes('…')));assert.equal(lines.at(-1),`${q.prompt} = ${q.answer}`);
  }
  const p=pureQuestion(c,q,2);p.act({type:'SUBMIT',answer:q.config.b});
  while(!p.state.solved){const t=p.task();assert.ok(t,q.prompt);p.act({type:'SUBMIT',answer:t.value});}
  assert.equal(p.state.values.final,q.answer);
 }
 assert.equal(n,630);
});
check('six exact trial options finish immediately, including630÷21; nonzero remainder path960−940 stays correct',()=>{
 let n=0;
 for(const c of libraryData.courses)for(const q of c.questions.filter((q:any)=>q.kind==='division')){
  const p=pureQuestion(c,q);if(!E.program(p.data,p.state).some(n=>n.role==='trial'&&n.value===q.config.a))continue;
  while(p.task().role==='trial')p.act({type:'SUBMIT',answer:p.task().value});
  p.act({type:'CHOOSE_MULTIPLE',id:p.task().options.find((o:any)=>o.value===q.config.a).id});assert.equal(p.state.solved,true);assert.equal(p.state.values.final,q.answer);assert.equal(p.state.mistakes,0);n++;
 }
 assert.equal(n,6);
 const c=libraryData.courses.find((c:any)=>c.id==='D6'),q=c.questions.find((q:any)=>q.prompt==='960 ÷ 20'),p=pureQuestion(c,q,6);
 p.act({type:'SUBMIT',answer:940});assert.equal(p.task().value,1);p.act({type:'SUBMIT',answer:1});p.act({type:'SUBMIT',answer:48});assert.equal(p.state.solved,true);
});
check('multiple input has fixed capacity, accepts shorter answers, no extra slot; exact answer lengths unchanged',()=>{
 const c=libraryData.courses.find((c:any)=>c.id==='D6'),q=c.questions.find((q:any)=>q.prompt==='240 ÷ 15'),p=pureQuestion(c,q,2);
 assert.equal(E.answerDigits(q,p.task()),3);
 for(const key of '1509')p.act({type:'KEY',key});assert.equal(p.state.input,'150');assert.equal(E.answerDigits(q,p.task()),3);
 p.act({type:'KEY',key:'clear'});for(const key of '15')p.act({type:'KEY',key});p.act({type:'SUBMIT'});assert.equal(p.state.values.chunk,15);assert.equal(p.state.error,null);
 for(const c of libraryData.courses)for(const q of c.questions){assert.equal(E.answerDigits(q,null,true),String(q.answer).length);for(const node of q.nodes)assert.equal(E.answerDigits(q,node),String(node.value).length);}
});
check('all83 course pools are reachable across retries, never duplicate facts in a batch; sizes/thresholds unchanged',()=>{
 // Deterministic randomness makes this coverage test repeatable.
 let seed=91231;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
 for(const c of libraryData.courses){
  const seen:Record<string,number>={},covered=new Set<number>();let previous:number[]|null=null,clock=0;
  for(let run=0;run<Math.ceil(c.questions.length/c.examIndices.length)+1;run++){
   const order=libraryQuestionOrder(c,'exam',seen,previous,random);assert.equal(order.length,c.assessment.count);assert.equal(new Set(order.map(i=>c.questions[i].factKey)).size,order.length);
   if(previous)assert.notDeepEqual(order,previous,c.id);
   for(const i of order){seen[c.questions[i].factKey]=++clock;covered.add(i);}previous=order;
  }
  assert.equal(covered.size,c.questions.length,c.id);
  const order=libraryQuestionOrder(c,'practice',seen,null,random);assert.equal(order.length,c.practiceIndices.length);assert.equal(new Set(order).size,order.length);
 }
});
check('unseen first, then oldest; reserve only revealed questions and ignore forged client questionOrder/history',()=>{
 const c=libraryData.courses.find((c:any)=>c.id==='C6'),seen=Object.fromEntries(c.questions.map((q:any,i:number)=>[q.factKey,i+1]));
 const oldest=libraryQuestionOrder(c,'exam',seen,null,()=>.5);assert.deepEqual([...oldest].sort((a,b)=>a-b),Array.from({length:20},(_,i)=>i));
 delete seen[c.questions[41].factKey];assert.ok(libraryQuestionOrder(c,'exam',seen).includes(41));
 const p=player('C6');p.act('START',{phase:'exam',questionOrder:Array(20).fill(0),seenFacts:{forged:1}});
 assert.equal(new Set(p.state().questionOrder).size,20);assert.equal(Object.keys(p.record().seenFacts!).length,0);
 p.act('BEGIN');assert.equal(Object.keys(p.record().seenFacts!).length,1);
 const before={...p.record().seenFacts};p.act('SUBMIT',{answer:'999999',elapsed:1});p.act('EXAM_NEXT');assert.deepEqual(p.record().seenFacts,before);
});
check('server-pinned order survives pause/reload, wrong answers, help, next question and JSON persistence; legacy run unchanged',()=>{
 const p=player('D6');p.act('START',{phase:'practice'});const order=[...p.state().questionOrder],q=E.question(libraryData,p.state());
 p.act('SUBMIT',{answer:'999999999'});p.act('HINT');p.act('PREP');p.act('RESUME_RUN');assert.deepEqual(p.state().questionOrder,order);assert.equal(E.question(libraryData,p.state()).factKey,q.factKey);
 p.act('EXPAND');let guard=0;while(!p.state().solved){const t=E.task(libraryData,p.state());if(t.options)p.act('CHOOSE_MULTIPLE',{id:t.options.find((o:any)=>o.valid).id});else p.act('SUBMIT',{answer:String(t.value)});assert.ok(++guard<20);}
 p.act('NEXT');assert.equal(E.question(libraryData,p.state()).factKey,libraryData.courses.find((c:any)=>c.id==='D6').questions[order[1]].factKey);
 const saved=JSON.parse(JSON.stringify(p.owner));assert.deepEqual(saved.libraryV2.sessions.D6.state.questionOrder,order);
 const legacy=player('C6'),old={...E.initial('C6'),view:'run',phase:'practice',index:4,hasSession:true,values:{n1:123},runId:7};legacy.record().state=old;delete legacy.record().seenFacts;
 const fact=E.question(libraryData,old).factKey;libraryCommand(legacy.owner,{action:'OPEN',courseId:'C6'},2_000_000);assert.equal(E.question(libraryData,legacy.state()).factKey,fact);assert.deepEqual(legacy.state().values,{n1:123});assert.equal(legacy.state().questionOrder,undefined);
});
check('HTTP transaction persists shuffled lists/idempotent START and account claim merges exposure history',()=>{
 process.env.APP_ENV='staging';const db=new DatabaseSync(':memory:');initTraining(db);const who='g:logic-order';let seq=0,record:any;
 const act=(action:string,extra:any={})=>{const cmd={policyVersion:LIBRARY_POLICY,requestId:'logic-order-'+(++seq),action,courseId:'M3',...(record?{revision:record.revision,epoch:record.epoch,token:record.state.runId}:{}),...extra};const r:any=trainingRequest(db,who,cmd,1_000_000+seq);record=r.libraryV2.sessions.M3;return {cmd,r};};
 act('OPEN');const {cmd,r}=act('START',{phase:'exam'}),order=[...record.state.questionOrder];assert.deepEqual(trainingRequest(db,who,cmd,2_000_000),r);
 act('BEGIN');act('PAUSE',{elapsed:1});act('OPEN');assert.deepEqual(record.state.questionOrder,order);
 const persisted=JSON.parse((db.prepare('SELECT state FROM training_owners WHERE owner=?').get(who) as any).state);assert.deepEqual(persisted.libraryV2.sessions.M3.state.questionOrder,order);db.close();
 const a=player('M3'),b=player('M3');a.act('START',{phase:'practice'});b.act('START',{phase:'learn'});const union=new Set([...Object.keys(a.record().seenFacts!),...Object.keys(b.record().seenFacts!)]);mergeLibraryOwners(a.owner,b.owner);assert.equal(Object.keys(a.record().seenFacts!).length,union.size);
});
check('client/server engine and choices match; immutable bank remains unchanged',()=>{
 for(const name of ['engine.js','division-choices.js'])assert.deepEqual(readFileSync(new URL('./practiceLibrary/'+name,import.meta.url)),readFileSync(new URL('../src/training/library/'+name,import.meta.url)));
 assert.deepEqual(readFileSync(new URL('./practiceLibrary/learning-library.json',import.meta.url)),readFileSync(new URL('../src/training/library/learning-library.json',import.meta.url)));
});
console.log(JSON.stringify({status:'PASS',checks,courses:83,facts:2932}));
