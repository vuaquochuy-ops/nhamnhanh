import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {createServer} from 'node:http';import {DatabaseSync} from 'node:sqlite';
import {NativePracticeGateway} from '../src/training/nativeGateway';import {createTower,towerQuestion} from '../src/engine/tower';import {createRun} from '../src/engine/run';import {LIBRARY_POLICY,libraryData} from './trainingLibrary';import * as E from './practiceLibrary/engine.js';
const dir=mkdtempSync(join(tmpdir(),'nham-native-practice-flow-'));
process.env.NODE_ENV='test';process.env.APP_ENV='production';process.env.TRAINING_LIBRARY_ENABLED='1';process.env.DB_PATH=join(dir,'test.sqlite');
const {accountApi}=await import('./accounts');const server=createServer((req,res)=>void accountApi(req,res));await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
const base=`http://127.0.0.1:${(server.address() as any).port}/api/`;
class Session {
 cookies=new Map<string,string>();constructor(readonly web=false){}
 async request(path:string,body?:unknown,options?:{signal?:AbortSignal}){
  const r=await fetch(base+path,{method:body===undefined?'GET':'POST',signal:options?.signal,headers:{'content-type':'application/json','x-nham-client':'1','x-nham-tower-rules':'t4',cookie:[...this.cookies].map(([k,v])=>k+'='+v).join('; '),...(this.web?{origin:'https://nham-nhanh.vercel.app'}:{})},body:body===undefined?undefined:JSON.stringify(body)});
  for(const c of r.headers.getSetCookie()){const [k,v]=c.split(';')[0].split('=');if(v)this.cookies.set(k,v);else this.cookies.delete(k);}
  const data=await r.json() as any;if(!r.ok)throw Object.assign(Error(data.error),{status:r.status});return data;
 }
}
let seq=0,owner:string|null=null;const native=new Session(),web=new Session(true),other=new Session();let live=new NativePracticeGateway(null,()=>owner,(...args)=>native.request(...args));
const request=async(body?:unknown)=>{const r=await live.request('http-'+(++seq),body?'training':'training?hub=1&view=library-v2',body,8000);assert(r.ok,JSON.stringify(r));return r.data as any;};
let record:any;const act=async(action:string,extra:any={})=>{const c={policyVersion:LIBRARY_POLICY,requestId:'flow-command-'+(++seq),courseId:'S1',action,...(record?{revision:record.revision,epoch:record.epoch,token:record.state.runId}:{}),...extra};const d=await request(c);record=d.libraryV2.sessions.S1;return {c,d};};
const password='test-practice-password-123';
try {
 assert.deepEqual((await request()).libraryV2.completion,{});await act('OPEN',{source:'free'});await act('START',{phase:'practice'});
 await act('SUBMIT',{answer:String(E.task(libraryData,record.state).value)});const savedValues=structuredClone(record.state.values),savedIndex=record.state.index;
 const registered=await native.request('register',{username:'practice_cross',email:'practice-cross@example.com',password,name:'Cross'});
 owner=registered.user.id;live.dispose();live=new NativePracticeGateway(owner,()=>owner,(...args)=>native.request(...args));await web.request('login',{username:'practice_cross',password});
 const opened=await web.request('training',{policyVersion:LIBRARY_POLICY,requestId:'web-resume-1',action:'OPEN',courseId:'S1'});assert.deepEqual(opened.libraryV2.sessions.S1.state.values,savedValues);assert.equal(opened.libraryV2.sessions.S1.state.index,savedIndex);record=opened.libraryV2.sessions.S1;
 const started=await act('START',{phase:'exam'});assert.equal((await request(started.c)).libraryV2.sessions.S1.revision,record.revision,'same request replays once');
 const stale=await live.request('stale-web','training',{...started.c,requestId:'stale-request-new',revision:record.revision-1},8000);assert(!stale.ok&&stale.error.status===409,'other session cannot overwrite newer revision');
 while(record.state.view==='run'){await act('BEGIN');await act('SUBMIT',{answer:String(E.question(libraryData,record.state).answer),elapsed:1});await act('EXAM_NEXT');}
 assert.equal(record.state.completion.S1.exam,true);assert.equal((await web.request('training?hub=1&view=library-v2')).libraryV2.completion.S1.exam,true,'confirmed Master syncs across sessions');assert.deepEqual((await other.request('training?hub=1&view=library-v2')).libraryV2.completion,{});
 const db=new DatabaseSync(process.env.DB_PATH);
 for(const mode of ['sprint','blitz','zen'] as const){
  const t=await native.request('start',{mode,...(mode==='zen'?{rules:'t4'}:{})}),run=createRun(t.seed,mode,undefined,undefined,t.rules),q=mode==='zen'?towerQuestion(createTower(t.seed,t.rules)):run.question;
  if(mode==='zen')await native.request('tower-chunk',{ticket:t.id,seq:0,log:[{q:q.text,typed:q.answer+9999,correct:true,t:50,ms:50}],trainingQuestionTiming:[false]});
  else {const result={mode,rules:t.rules,seed:t.seed,durationMs:mode==='sprint'?2050:50,log:[{q:q.text,typed:q.answer+9999,correct:true,t:mode==='sprint'?2050:50,ms:50}],trainingTimingValid:false,trainingQuestionTiming:[false]};await native.request('training-game',{ticket:t.id,result});await assert.rejects(other.request('training-game',{ticket:t.id,result}),e=>(e as any).status===403);}
  const row=db.prepare('SELECT result,owner FROM training_game_evidence WHERE id=?').get(t.id)!;assert.equal(row.owner,'u:'+owner);const r=JSON.parse(String(row.result));assert.equal(r.log[0].correct,false);assert.deepEqual(r.trainingQuestionTiming,[false]);assert.equal(db.prepare('SELECT count(*) n FROM runs WHERE id=?').get(t.id)!.n,0,'partial evidence never creates a completed run');
 }
 assert((await request()).libraryHome.directions.length>0,'actual verified mistakes feed suggestions');for(const path of ['training-fixtures','training-fixtures/import'])await assert.rejects(native.request(path,{}),e=>(e as any).status===404);
 // The native credential bridge carries the new journal contract unchanged.
 await act('OPEN',{journalVersion:1});await act('START',{phase:'exam',journalVersion:1});
 const journalId=record.journal.id,token=record.state.runId,answer=String(E.question(libraryData,record.state).answer);
 const js=(action:string,seq:number,ms:number,extra:any={})=>({action,token,journal:{id:journalId,seq,ms},...extra});
 await new Promise(resolve=>setTimeout(resolve,2300));
 const packet=await act('BATCH',{batch:[js('BEGIN',1,0),js('SUBMIT',2,2300,{answer,elapsed:2300}),js('EXAM_NEXT',3,2300)]});
 assert.equal(record.state.examRows[0].kind,E.question(libraryData,{...record.state,index:0}).targetMs>2300?'qualified':'slow');
 assert.equal((await request(packet.c)).libraryV2.sessions.S1.state.examRows.length,1,'new journal also replays once through the native bridge');
 const cross=await web.request('training',{policyVersion:LIBRARY_POLICY,requestId:'journal-web-resume',action:'OPEN',courseId:'S1',journalVersion:1});
 assert.equal(cross.libraryV2.sessions.S1.state.examRows.length,1);assert.notEqual(cross.libraryV2.sessions.S1.journal.id,journalId);
 const late=await live.request('old-journal','training',{...packet.c,requestId:'new-id-old-journal'},8000);assert(!late.ok&&late.error.status===409,'a different session invalidates the old journal');
 const previousOwner=owner;await native.request('logout',{});owner=null;await assert.rejects(live.request('old-owner','training?hub=1&view=library-v2',null,8000),e=>(e as any).name==='AbortError');assert.deepEqual((await native.request('training?hub=1&view=library-v2')).libraryV2.completion,{});
 await native.request('login',{username:'practice_cross',password});owner=previousOwner;assert.equal((await native.request('training?hub=1&view=library-v2')).libraryV2.completion.S1.exam,true);
 await native.request('delete-account',{password,confirmation:'XOA TAI KHOAN'});for(const table of ['training_owners','training_requests','training_results','training_game_evidence','training_history_sources'])assert.equal(db.prepare(`SELECT count(*) n FROM ${table} WHERE owner=?`).get('u:'+previousOwner)!.n,0,table);assert.equal((await web.request('me')).user,null);db.close();
 console.log('PASS actual HTTP/native gateway: guest claim, independent web/native sessions, saved step/resume, replay/conflict, confirmed Master sync, journal BEGIN/SUBMIT + native bridge replay/cross-session invalidation, three solo evidence routes, isolation/logout/login/deletion, closed production fixtures.');
}finally{live.dispose();await new Promise<void>(resolve=>server.close(()=>resolve()));rmSync(dir,{recursive:true,force:true});}
