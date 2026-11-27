import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {initTraining,trainingRequest} from './training';
import {libraryData,LIBRARY_POLICY} from './trainingLibrary';
import * as E from './practiceLibrary/engine.js';
process.env.APP_ENV='production';process.env.TRAINING_LIBRARY_ENABLED='1';
let checks=0;
function session(id='M3'){
 const db=new DatabaseSync(':memory:');initTraining(db);let r:any,request=0,ms=0,seq=0,receipt=1e6,local:any;
 const raw=(c:any,at=receipt)=>{const body={policyVersion:LIBRARY_POLICY,requestId:`journal-test-${++request}`,courseId:id,...c};const response:any=trainingRequest(db,'g:journal',body,at);r=response.libraryV2.sessions[id];return {body,response}};
 raw({action:'OPEN',journalVersion:1});raw({action:'START',phase:'exam',journalVersion:1,revision:r.revision,epoch:r.epoch});local=r.state;
 const events:any[]=[];
 const push=(type:string,more:any={},delta=0)=>{ms+=delta;const event={type,...more};events.push({action:type,token:local.runId,typedInput:local.input,...more,journal:{id:r.journal.id,seq:++seq,ms}});local=E.reduce(libraryData,local,event)};
 const flush=()=>{receipt=Math.max(receipt+5000,1e6+ms+5000);return raw({action:'BATCH',revision:r.revision,epoch:r.epoch,batch:events.splice(0)})};
 return {id,db,raw,push,flush,events,get r(){return r},get local(){return local},close(){db.close()}};
}
function check(name:string,fn:()=>void){fn();checks++;console.log('PASS',name)}
check('all 83 courses: queued exams behind slow packets equal local grading',()=>{
 for(const c of libraryData.courses){const p=session(c.id),n=c.assessment.count;
  for(let i=0;i<n;i++){
   p.push('BEGIN',{},i?250:3000);const q=E.question(libraryData,p.local),elapsed=Math.min(2300,q.targetMs-1);
   p.push('SUBMIT',{answer:String(q.answer),elapsed},elapsed);p.push('EXAM_NEXT');
   if(p.events.length>=24||i===n-1)p.flush();
  }
  assert.deepEqual(p.r.state.examRows,p.local.examRows,c.id);assert.equal(p.r.state.examRows.length,n);
  assert.equal(p.r.state.examRows.filter((r:any)=>r.qualified).length,n,c.id);
  assert.equal(!!p.r.state.completion[c.id]?.exam,!c.assessment.pending,c.id);p.close();
 }
});
check('BEGIN + TIMEOUT in one packet commits once and continues',()=>{
 const p=session();p.push('BEGIN',{},3000);p.push('TIMEOUT',{},E.timing(libraryData,p.local).budget);p.push('EXAM_NEXT');const {body,response}=p.flush();
 assert.equal(p.r.state.index,1);assert.equal(p.r.state.examRows[0].kind,'timeout');
 assert.deepEqual(trainingRequest(p.db,'g:journal',body,1e9),response);assert.equal(p.r.state.index,1);
 p.push('BEGIN',{},250);p.push('SUBMIT',{answer:String(E.question(libraryData,p.local).answer),elapsed:2300},2300);p.flush();assert.equal(p.r.state.result.kind,'qualified');p.close();
});
check('invalid identity, sequence, time, token and early timeout roll back a batch',()=>{
 for(const change of [(x:any)=>x.journal.id='other',(x:any)=>x.journal.seq++,(x:any)=>x.journal.ms=-1,(x:any)=>x.journal.ms=1e9,(x:any)=>x.token=999]){
  const p=session();p.push('BEGIN',{},3000);p.push('SUBMIT',{answer:String(E.question(libraryData,p.local).answer),elapsed:2300},2300);change(p.events[1]);const revision=p.r.revision;
  assert.throws(()=>p.flush(),/thay đổi/);const row:any=p.db.prepare('SELECT state FROM training_owners WHERE owner=?').get('g:journal');const saved=JSON.parse(row.state).libraryV2.sessions.M3;
  assert.equal(saved.revision,revision);assert.equal(saved.state.active,false);p.close();
 }
 const p=session();p.push('BEGIN',{},3000);p.push('TIMEOUT',{},100);assert.throws(()=>p.flush(),/chưa hết giờ/);p.close();
});
check('integer timestamp quantization allows at most one millisecond at the timeout boundary',()=>{
 const a=session();a.push('BEGIN',{},3000);a.push('TIMEOUT',{},E.timing(libraryData,a.local).budget-2);assert.throws(()=>a.flush(),/chưa hết giờ/);a.close();
 const b=session();b.push('BEGIN',{},3000);b.push('TIMEOUT',{},E.timing(libraryData,b.local).budget-1);b.flush();assert.equal(b.r.state.result.kind,'timeout');b.close();
});
check('timeout after pause/resume uses remaining time',()=>{
 const p=session();p.push('BEGIN',{},3000);p.push('PAUSE',{elapsed:1000},1000);p.flush();p.push('BEGIN',{},3000);p.push('TIMEOUT',{},E.timing(libraryData,p.local).budget-1000);p.flush();assert.equal(p.r.state.result.kind,'timeout');p.close();
});
check('reload replaces the clock, pauses the question and rejects old events',()=>{
 const p=session();p.push('BEGIN',{},3000);p.flush();const old=p.r;p.push('SUBMIT',{answer:String(E.question(libraryData,p.local).answer),elapsed:500},500);
 p.raw({action:'OPEN',journalVersion:1},1e6+1e5);assert.notEqual(p.r.journal.id,old.journal.id);assert.equal(p.r.state.paused,true);assert.equal(p.r.state.interrupted,true);assert.throws(()=>p.flush(),/thay đổi/);p.close();
});
console.log(JSON.stringify({status:'PASS',checks,courses:83,scope:'production handler, temporary SQLite, no real player data'}));
