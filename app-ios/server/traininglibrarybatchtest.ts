import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {trainingRequest,initTraining} from './training';
import {libraryData,LIBRARY_POLICY} from './trainingLibrary';
import * as E from '../src/training/library/engine.js';
// 27/10 production: the client applies steps at once and sends queued ones together (BATCH),
// a test can be ended early (FINISH), and TIMEOUT shares SUBMIT's 2s clock allowance.
let checks=0;
const check=(label:string,fn:()=>void)=>{fn();checks++;console.log('PASS',label)};
function session(id='S1'){
 process.env.APP_ENV='staging';const db=new DatabaseSync(':memory:');initTraining(db);const who='g:batch-'+id;let seq=0,record:any,now=1_000_000;
 const raw=(cmd:any,at=now)=>{const r:any=trainingRequest(db,who,{policyVersion:LIBRARY_POLICY,requestId:'batch-request-'+(++seq),courseId:id,...cmd},at);record=r.libraryV2.sessions[id];return r};
 const base=()=>({revision:record.revision,epoch:record.epoch});
 const step=(action:string,more:any={},state=record.state)=>({action,token:state.runId,typedInput:state.input,...more});
 raw({action:'OPEN'});
 return {raw,base,step,get record(){return record},get state(){return record.state},tick:(ms:number)=>(now+=ms)};
}
check('a batch equals the same steps sent one by one and stays one transaction',()=>{
 const a=session(),b=session();
 for(const p of [a,b])p.raw({action:'START',phase:'exam',...p.base(),token:p.state.runId});
 // Client-side prediction of the steps, exactly as the browser computes them.
 const predict=(p:any)=>{let local=p.state;const steps:any[]=[];const push=(ev:any,more:any={})=>{steps.push(p.step(ev.type,more,local));local=E.reduce(libraryData,local,ev)};
  push({type:'BEGIN'});const q=E.question(libraryData,local);local={...local,input:String(q.answer)};
  push({type:'SUBMIT',answer:String(q.answer),elapsed:400},{answer:String(q.answer),elapsed:400});push({type:'EXAM_NEXT'});push({type:'BEGIN'});return {steps,local}};
 const pa=predict(a),pb=predict(b);
 b.tick(500);b.raw({action:'BATCH',...b.base(),batch:pb.steps},b.tick(0));
 for(const s of pa.steps)a.raw({...s,...a.base()},a.tick(1));
 const pick=(s:any)=>({view:s.view,index:s.index,active:s.active,runId:s.runId,rows:s.examRows.map((r:any)=>[r.kind,r.qualified])});
 assert.deepEqual(pick(b.state),pick(a.state));assert.deepEqual(pick(b.state),pick(pb.local));assert.deepEqual(pick(a.state),pick(pa.local));
 assert.equal(b.state.examRows[0].kind,'qualified');
 const before=b.record.revision;
 assert.throws(()=>b.raw({action:'BATCH',...b.base(),batch:[b.step('SUBMIT',{answer:'1',elapsed:10}),{action:'SUBMIT',token:999,answer:'1'}]}),/thay đổi/);
 assert.equal(b.record.revision,before,'a failing batch leaves nothing behind');
 assert.throws(()=>b.raw({action:'BATCH',...b.base(),batch:[]}),/không hợp lệ/);
});
check('FINISH ends a test early, keeps answered rows and never passes',()=>{
 const p=session();p.raw({action:'START',phase:'exam',...p.base(),token:p.state.runId});
 for(let i=0;i<9;i++){p.raw({...p.step('BEGIN'),...p.base()});const q=E.question(libraryData,p.state);p.raw({...p.step('SUBMIT',{answer:String(q.answer),elapsed:300}),...p.base()},p.tick(400));if(i<8)p.raw({...p.step('EXAM_NEXT'),...p.base()})}
 const course=E.course(libraryData,p.state);assert.ok(p.state.examRows.length+1>=course.assessment.minQualified);
 p.raw({...p.step('FINISH'),...p.base()});
 assert.equal(p.state.view,'result');assert.equal(p.state.endedEarly,true);assert.equal(p.state.hasSession,false);assert.equal(p.state.examRows.length,9);
 assert.ok(!p.state.completion.S1?.exam,'an early end does not grant the exam');
 p.raw({action:'START',phase:'exam',...p.base(),token:p.state.runId});assert.equal(p.state.endedEarly,false);
});
check('TIMEOUT is accepted within 2s of the budget, not earlier',()=>{
 const p=session();p.raw({action:'START',phase:'exam',...p.base(),token:p.state.runId});p.raw({...p.step('BEGIN'),...p.base()});
 const budget=E.timing(libraryData,p.state).budget,began=p.tick(0);
 if(budget>2100)assert.throws(()=>p.raw({...p.step('TIMEOUT'),...p.base()},began+budget-2100),/chưa hết giờ/);
 p.raw({...p.step('TIMEOUT'),...p.base()},began+Math.max(0,budget-1900));assert.equal(p.state.result.kind,'timeout');
});
console.log(JSON.stringify({status:'PASS',checks}));
