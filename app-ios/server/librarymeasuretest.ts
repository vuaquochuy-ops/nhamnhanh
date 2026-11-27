import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {trainingRequest,initTraining} from './training';
import {libraryData,LIBRARY_POLICY} from './trainingLibrary';
import * as E from './practiceLibrary/engine.js';
import {initResearch,ingestEvents,researchReport,setResearchFlag} from './research';
import {libraryReport} from './libraryReport';
import {LIBRARY_MEASURE,LibraryClock,cleanLibraryMeasure} from '../src/engine/libraryMeasure';
import {LibraryVisitMeter} from '../src/training/library/measure';
import {APP_VERSION,ENGAGEMENT_VERSION} from '../src/engine/engagement';
import {TRACKING_VERSION} from '../src/engine/research';
import {ANALYTICS_TABLES} from './analyticsExport';
import {ADMIN_HTML} from './researchAdmin';
import {Script} from 'node:vm';
process.env.APP_ENV='staging';
const id=(n:number)=>n.toString(16).padStart(32,'0');let checks=0;
function check(name:string,fn:()=>void){fn();checks++;console.log('PASS',name)}
check('time partition: idle cutoff, help, blocking wait, pause, hidden and monotonic clock',()=>{
 const c=new LibraryClock(0,true);c.phase='learn';c.running=true;c.interact(0);c.sample(10000);c.help=true;c.sample(15000);c.help=false;c.waiting=true;c.sample(20000);c.waiting=false;c.paused=true;c.sample(25000);c.paused=false;c.sample(30000,false);c.sample(90000,true);c.sample(95000);c.interact(95000);c.sample(165000);
 assert.equal(c.times.learnMs,75000);assert.equal(c.times.helpMs,5000);assert.equal(c.times.waitMs,5000);assert.equal(c.times.pauseMs,5000);assert.equal(c.times.activeMs,80000);assert.equal(c.times.visibleMs,105000);assert.equal(c.times.elapsedMs,165000);
 const before=c.snapshot();c.sample(100);assert.deepEqual(c.snapshot(),before);
});
check('visit snapshots: one accepted input, distinct server attempt, immutable owner emitter and idempotent close',()=>{
 let now=0;const events:any[]=[];const m=new LibraryVisitMeter(p=>events.push(p),'menu',id(1),()=>now);m.start();m.update({course:'S3',page:'run',phase:'exam',running:true});m.receipt({measureAttempt:id(2),origin:{source:'free'}});m.interact(true);m.interact(true);now=1000;m.event('checkpoint');m.waiting(1);now=3000;m.event('checkpoint');m.waiting(-1);m.receipt({measureAttempt:id(3)});m.interact(true);m.close();m.close();m.interact(true);m.event('checkpoint');
 assert.equal(events.filter(x=>x.action==='first_input').length,2);assert.equal(events.filter(x=>x.action==='exit').length,1);assert.equal(events.at(-1).waitMs,2000);assert.equal(events.at(-1).activeMs,1000);assert(events.every(x=>x.visit===id(1)));assert(events.every((x,i)=>x.seq===i+1));
});
const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE events(visitor TEXT,user_id TEXT,type TEXT,mode TEXT,created INTEGER,device TEXT,ms INTEGER,score INTEGER,correct INTEGER,floor INTEGER,level INTEGER,wrong INTEGER)');initResearch(db);initTraining(db);
const visitor=id(10),visit=id(11),session=id(12),owner='g:measure-test';let seq=0,now=Date.parse('2026-10-20T09:00:00+07:00'),record:any;
const call=(body:any,requestId='measure-'+(++seq))=>{const command={policyVersion:LIBRARY_POLICY,requestId,courseId:'S3',measure:{visitor,visit},...body};const out:any=trainingRequest(db,owner,command,now);record=out.libraryV2.sessions.S3;return command;};
const act=(action:string,extra:any={})=>call({action,revision:record.revision,epoch:record.epoch,token:record.state.runId,...extra});
const count=()=>Number(db.prepare('SELECT COUNT(*) n FROM training_library_events').get()!.n);
check('server attempt survives OPEN; fresh START changes attempt; no raw answers or client-forged success',()=>{
 call({action:'OPEN'});act('START',{phase:'exam'});const attempt=record.measureAttempt;assert.match(attempt,/^[a-f0-9]{32}$/);
 call({action:'OPEN'});assert.equal(record.measureAttempt,attempt);
 for(let i=0;i<5;i++){act('BEGIN');now+=100;act('SUBMIT',{answer:String(E.question(libraryData,record.state).answer),elapsed:100});act('EXAM_NEXT');}
 const terminal:any=JSON.parse(String(db.prepare("SELECT data FROM training_library_events WHERE json_extract(data,'$.terminal')=1").get()!.data));
 assert.equal(terminal.passed,true);assert.equal(terminal.firstMaster,true);assert.equal(terminal.planned,5);assert.equal(terminal.minimum,5);assert.equal(terminal.answered,5);
 const n=count(),before=record.measureAttempt;const cmd=act('START',{phase:'exam',passed:true,mastered:true,password:'secret'});assert.notEqual(record.measureAttempt,before);
 trainingRequest(db,owner,cmd,now+1);assert.equal(count(),n+1,'lost-response replay not counted twice');
 act('BEGIN');now+=100;act('SUBMIT',{answer:'999999999',elapsed:100});act('EXAM_NEXT');act('FINISH');
 const last:any=JSON.parse(String(db.prepare("SELECT data FROM training_library_events WHERE json_extract(data,'$.terminal')=1 ORDER BY rowid DESC").get()!.data));assert.equal(last.passed,false);assert.equal(last.firstMaster,false);assert.equal(last.endedEarly,true);assert.equal(record.state.completion.S3.exam,true);
 for(const row of db.prepare('SELECT data FROM training_library_events').all()){const s=String(row.data);for(const bad of ['999999999','secret','typedInput','"answer":','"prompt":'])assert(!s.includes(bad),bad);}
});
check('batch rollback removes analytics along with progress; accepted batch records each graded question once',()=>{
 act('START',{phase:'exam'});const before=count(),base={revision:record.revision,epoch:record.epoch};
 assert.throws(()=>call({action:'BATCH',...base,batch:[{action:'BEGIN',token:record.state.runId},{action:'SUBMIT',answer:'bad',elapsed:100}]}));assert.equal(count(),before);
 const begin={action:'BEGIN',token:record.state.runId};const q=E.question(libraryData,record.state);now+=200;
 const cmd=call({action:'BATCH',...base,batch:[begin,{action:'SUBMIT',answer:String(q.answer),elapsed:100},{action:'EXAM_NEXT'}]});const n=count();trainingRequest(db,owner,cmd,now+1);assert.equal(count(),n);assert.equal(record.state.examRows.length,1);
});
let eventNo=100;
function event(action:string,at:number,extra:any={},who=visitor,user:string|null=null){const e={event:id(eventNo++),visitor:who,session,play:null,type:'library_flow',mode:null,occurred:at,version:TRACKING_VERSION,account:user,source:{},device:'desktop',data:{schema:ENGAGEMENT_VERSION,app:APP_VERSION,browser:'safari',auth:user?'account':'guest',library:{version:LIBRARY_MEASURE,visit,seq:eventNo,action,...extra}}};ingestEvents(db,[e],user,at);return e;}
const at=Date.parse('2026-10-20T08:59:00+07:00');
check('sanitizer, ingestion and persistent transport envelope do not accept forged server outcome or personal text',()=>{
 const e=event('open',at,{source:'menu',answer:'secret',passed:true,email:'a@b.test',search:'private'});
 const stored=String(db.prepare('SELECT data FROM research_events WHERE event=?').get(e.event)!.data);assert(!stored.includes('secret'));assert(!stored.includes('private'));assert(!stored.includes('passed'));assert(!stored.includes('@b'));
 assert.equal(cleanLibraryMeasure({version:LIBRARY_MEASURE,action:'fake',visit,seq:1}),undefined);
 assert.equal(cleanLibraryMeasure({version:LIBRARY_MEASURE,action:'checkpoint',visit,seq:NaN}),undefined);
 const p=cleanLibraryMeasure({version:LIBRARY_MEASURE,action:'checkpoint',visit,seq:1,elapsedMs:100,visibleMs:200,activeMs:300,cards:Array(50).fill({course:'S3',position:0,answer:5})})!;assert.equal(p.activeMs,100);assert.equal(p.cards!.length,32);
});
check('report uses snapshot deltas, visible-to-selected funnel, server receipts and filters, never ranked metrics',()=>{
 event('entry_visible',at+1,{visit:id(40),source:'menu'});event('cards',at+2,{source:'menu',origin:'free',cards:[{course:'S3',position:0}]});event('select',at+3,{course:'S3',origin:'free'});event('first_input',at+4,{elapsedMs:1000,visibleMs:1000,activeMs:500});
 const old=event('checkpoint',at+5,{elapsedMs:4000,visibleMs:3000,activeMs:2000});const final=event('exit',at+6,{elapsedMs:6000,visibleMs:4000,activeMs:2500});ingestEvents(db,[final],null,at+7);ingestEvents(db,[old],null,at+8);
 const report=researchReport(db,at,now+10000).engagement;const p=report.library;assert.equal(p.visits,1);assert.equal(p.entryDevices,1);assert.equal(p.selectedVisits,1);assert.equal(p.cards[0].visibleVisits,1);assert.equal(p.cards[0].selectedVisits,1);assert.equal(p.totalTimes.activeMs,2500);assert.equal(p.starts,3);assert.equal(p.firstMaster,1);assert.equal(p.endedEarly,1);assert.equal(p.courses.find((x:any)=>x.course==='S3').title,libraryData.courses.find((x:any)=>x.id==='S3').title);assert.equal(report.input.runs,0);assert.equal(report.practice.events,0);
 assert.equal(researchReport(db,at,now+10000,false,{device:'mobile'}).engagement.library.starts,0);
 assert.equal(researchReport(db,at,now+10000,false,{mode:'sprint'}).engagement.library.visits,0);
 event('checkpoint',at+7,{elapsedMs:1000,visibleMs:1000,activeMs:1000});event('checkpoint',at+8,{elapsedMs:7000,visibleMs:5000,activeMs:3000});
 assert.equal(researchReport(db,at,now+10000).engagement.library.totalTimes.activeMs,3000,'lower cumulative snapshot must not make old time count twice');
 const mixed=new DatabaseSync(':memory:');initResearch(mixed);initTraining(mixed);
 for(const [i,goal] of ['sprint','blitz',null].entries())mixed.prepare('INSERT INTO training_library_events VALUES(?,?,?,?,?,?,?)').run('mixed-'+i,'g:mixed',visitor,visit,id(300+i),at,JSON.stringify({version:LIBRARY_MEASURE,action:'START',course:'S3',phase:'exam',goal}));
 const linked=[{visitor,first:at,events:[{visitor,user_id:null,type:'library_flow',occurred:at,data:{library:{version:LIBRARY_MEASURE,visit,seq:1,action:'open'}}}]}];
 assert.equal(libraryReport(mixed,linked,at,at+10000,{mode:'sprint'}).starts,1,'one visit may contain goals for multiple modes; server outcomes must match the chosen mode');mixed.close();
});
check('D1/D7 use full Vietnam target days and first historical engagement, not visit-only days or immature cohorts',()=>{
 const next=id(50);event('first_input',at+86400000,{visit:next},visitor);event('open',at+7*86400000,{visit:id(51)},visitor);
 const people=[{visitor,first:at,events:db.prepare('SELECT * FROM research_events').all().map((r:any)=>({...r,data:JSON.parse(r.data),source:JSON.parse(r.source)}))}];
 const immature=libraryReport(db,people,at-10000,at+86400000);assert.equal(immature.retention[0].eligible,0);assert.equal(immature.retention[0].pending,1);
 const p=libraryReport(db,people,at-10000,at+9*86400000);assert.equal(p.retention[0].eligible,1);assert.equal(p.retention[0].returned,1);assert.equal(p.retention[1].eligible,1);assert.equal(p.retention[1].returned,0);
 const historical=libraryReport(db,people,at+86400000,at+9*86400000);assert.equal(historical.retention[0].eligible,0);
 const filteredVisitor=id(91),filtered=[{visitor:filteredVisitor,first:at,events:[0,1].map((day)=>({type:'library_flow',visitor:filteredVisitor,user_id:null,occurred:at+day*86400000,device:day?'desktop':'mobile',data:{library:{version:LIBRARY_MEASURE,visit:id(92+day),seq:1,action:'first_input'}}}))}];
 assert.equal(libraryReport(db,filtered,at+86400000,at+9*86400000,{device:'desktop'}).retention[0].eligible,0,'switching device filters must not turn a returning device into a new cohort');
});
check('test flags exclude both client visits and authoritative receipts, export is explicit, admin script parses',()=>{
 setResearchFlag(db,{identity:visitor,is_test:true});const p=researchReport(db,0,at+10*86400000).engagement.library;assert.equal(p.visits,0);assert.equal(p.serverEvents,0);
 assert(ANALYTICS_TABLES.training_library_events);assert(!ANALYTICS_TABLES.training_requests);assert(!ANALYTICS_TABLES.training_owners);
 for(const s of ADMIN_HTML.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new Script(s[1]);assert(ADMIN_HTML.includes('Thư viện luyện mới'));
});
check('all 83 courses through the real handler: complete learning and current-policy assessment with authoritative receipts',()=>{
 const x=new DatabaseSync(':memory:');initTraining(x);let total=0,t=Date.now();
 for(const course of libraryData.courses){let r:any,n=0;const who='g:all-courses-'+course.id;
  const send=(action:string,extra:any={})=>{const result:any=trainingRequest(x,who,{policyVersion:LIBRARY_POLICY,courseId:course.id,requestId:'all-courses-'+(++total),action,...(r?{revision:r.revision,epoch:r.epoch,token:r.state.runId}:{}),...extra},t+=200);r=result.libraryV2.sessions[course.id];};
  send('OPEN');send('START',{phase:'learn'});
  while(!r.state.solved){assert(n++<200,course.id);const task=E.task(libraryData,r.state);assert(task,course.id);const choice=task.options?.find((o:any)=>o.valid);
   if(task.role==='select')send('CHOOSE',{id:choice.id});else if(task.role==='multiple'&&task.options)send('CHOOSE_MULTIPLE',{id:choice.id});else send('SUBMIT',{answer:String(task.value)});
  }
  send('NEXT');assert.equal(r.state.view,'learnDone',course.id);send('START',{phase:'exam'});
  while(r.state.view==='run'){send('BEGIN');send('SUBMIT',{answer:String(E.question(libraryData,r.state).answer),elapsed:100});send('EXAM_NEXT');}
  assert.equal(r.state.completion[course.id].exam,true,course.id);
 }
 const done=x.prepare("SELECT json_extract(data,'$.phase') phase,COUNT(*) n FROM training_library_events WHERE json_extract(data,'$.terminal')=1 GROUP BY phase").all();
 assert.equal(done.length,2);assert(done.every(r=>r.n===83));assert.equal(x.prepare("SELECT COUNT(*) n FROM training_library_events WHERE json_extract(data,'$.firstMaster')=1").get()!.n,83);x.close();
});
db.close();console.log(JSON.stringify({status:'PASS',checks}));
