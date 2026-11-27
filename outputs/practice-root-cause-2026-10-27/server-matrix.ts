import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {initTraining,trainingRequest} from '../../work/versus-retire-b-20261027/server/training';
import {libraryData,LIBRARY_POLICY} from '../../work/versus-retire-b-20261027/server/trainingLibrary';
import * as E from '../../work/versus-retire-b-20261027/server/practiceLibrary/engine.js';
process.env.APP_ENV='production';process.env.TRAINING_LIBRARY_ENABLED='1';
const rows:any[]=[];
function setup(id='M3'){
 const db=new DatabaseSync(':memory:');initTraining(db);let now=1000000,seq=0,r:any;
 const payload=(action:string,more:any={})=>({policyVersion:LIBRARY_POLICY,courseId:id,requestId:'root-matrix-'+(++seq),action,...(r?{revision:r.revision,epoch:r.epoch,token:r.state.runId}:{}),...more});
 const send=(p:any)=>{const res:any=trainingRequest(db,'g:causal-matrix',p,now);r=res.libraryV2.sessions[id];return res;};
 const act=(action:string,more:any={})=>send(payload(action,more));act('OPEN');act('START',{phase:'exam'});
 return {db,act,send,payload,tick:(x:number)=>now+=x,get r(){return r},get now(){return now}};
}
for(const elapsed of [1999,2000,2001,2300])for(const mode of ['one_batch','separate_committed_begin']){
 const p=setup(),q=E.question(libraryData,p.r.state),token=p.r.state.runId;
 if(mode==='one_batch'){p.tick(30000);p.act('BATCH',{batch:[{action:'BEGIN',token},{action:'SUBMIT',token,answer:String(q.answer),elapsed}]});}
 else{p.act('BEGIN');p.tick(elapsed);p.act('SUBMIT',{answer:String(q.answer),elapsed});}
 const kind=p.r.state.result.kind;assert.equal(kind,mode==='one_batch'&&elapsed>2000?'interrupted':'qualified');
 rows.push({test:'clock-boundary',mode,elapsed,target:E.timing(libraryData,p.r.state).target,kind});p.db.close();
}
// Same recorded client elapsed; begin committed late but outside batch also loses headroom.
for(const receiptGap of [0,299,300,2300]){
 const p=setup(),q=E.question(libraryData,p.r.state);p.act('BEGIN');p.tick(receiptGap);p.act('SUBMIT',{answer:String(q.answer),elapsed:2300});
 assert.equal(p.r.state.result.kind,receiptGap>=300?'qualified':'interrupted');
 rows.push({test:'receipt-gap',clientElapsed:2300,serverReceiptGap:receiptGap,kind:p.r.state.result.kind});p.db.close();
}
for(const id of ['M3','S1','ROOT13-19']){
 const p=setup(id),budget=E.timing(libraryData,p.r.state).budget,token=p.r.state.runId;
 const request=p.payload('BATCH',{batch:[{action:'BEGIN',token},{action:'TIMEOUT',token}]});
 const before=String(p.db.prepare('SELECT state FROM training_owners').get()!.state);
 for(const delay of [0,350,10000,86400000]){
  p.tick(delay);assert.throws(()=>p.send(request),(e:any)=>e.status===409&&/chưa hết giờ/.test(e.message));
  assert.equal(String(p.db.prepare('SELECT state FROM training_owners').get()!.state),before);
  assert.equal(p.db.prepare('SELECT count(*) n FROM training_requests WHERE id=?').get(request.requestId)!.n,0);
  rows.push({test:'batch-timeout-rollback',course:id,budget,delayBeforeAttempt:delay,status:409,stateUnchanged:true,errorCached:false});
 }
 p.db.close();
 const single=setup(id);single.act('BEGIN');const timeout=single.payload('TIMEOUT');
 if(budget>2000){assert.throws(()=>single.send(timeout),(e:any)=>e.status===409);single.tick(budget-2000);single.send(timeout);assert.equal(single.r.state.result.kind,'timeout');}
 rows.push({test:'standalone-timeout-control',course:id,budget,beginAlreadyCommitted:true,result:single.r.state.result.kind});single.db.close();
}
const out={source:'9755d0c',at:new Date().toISOString(),assertionsPassed:true,rows};writeFileSync(new URL('./server-matrix.json',import.meta.url),JSON.stringify(out,null,2));console.log(JSON.stringify({status:'PASS',cases:rows.length}));
