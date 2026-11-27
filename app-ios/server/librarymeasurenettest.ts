import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes} from 'node:crypto';
import {LIBRARY_POLICY,libraryData} from './trainingLibrary';
import * as E from './practiceLibrary/engine.js';
import {LIBRARY_MEASURE} from '../src/engine/libraryMeasure';
import {APP_VERSION,ENGAGEMENT_VERSION} from '../src/engine/engagement';
import {TRACKING_VERSION} from '../src/engine/research';
import {exportAnalytics} from './analyticsExport';
const dir=mkdtempSync(join(tmpdir(),'nham-library-measure-')),file=join(dir,'test.sqlite'),admin='local-library-measure-only';
const server=spawn(process.execPath,['--import','tsx','index.ts'],{cwd:import.meta.dirname,env:{...process.env,DB_PATH:file,PORT:'0',NODE_ENV:'development',APP_ENV:'production',TRAINING_LIBRARY_ENABLED:'1',ADMIN_TOKEN:admin},stdio:['ignore','pipe','pipe']});
let logs='';server.stdout.on('data',x=>logs+=x);server.stderr.on('data',x=>logs+=x);const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));
try{
 let base='';for(let i=0;i<200;i++){const m=logs.match(/Kiểm thử ở cổng (\d+)/);if(m){base='http://127.0.0.1:'+m[1];break;}await sleep(30)}assert(base,logs);
 const jar=new Map<string,string>();let requests=0;
 async function request(route:string,body?:any,auth=false){requests++;const r=await fetch(base+'/api/'+route,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Cookie:[...jar].map(([k,v])=>k+'='+v).join(';'),...(auth?{Authorization:'Bearer '+admin}:{})},body:body===undefined?undefined:JSON.stringify(body)});
  for(const c of r.headers.getSetCookie()){const [pair]=c.split(';'),index=pair.indexOf('=');jar.set(pair.slice(0,index),pair.slice(index+1));}return {status:r.status,data:await r.json()};}
 await request('me');const v=randomBytes(16).toString('hex'),visit=randomBytes(16).toString('hex'),session=randomBytes(16).toString('hex');let seq=0;
 const emit=async(action:string,more:any={})=>{const at=Date.now();return request('research/events',{events:[{event:randomBytes(16).toString('hex'),visitor:v,session,play:null,type:'library_flow',mode:null,occurred:at,version:TRACKING_VERSION,account:null,device:'desktop',source:{},data:{schema:ENGAGEMENT_VERSION,app:APP_VERSION,browser:'safari',auth:'guest',library:{version:LIBRARY_MEASURE,action,visit,seq:++seq,...more}}}]});};
 assert.equal((await emit('open',{source:'menu'})).status,200);
 const hub=await request('training?hub=1&view=library-v2');assert.equal(hub.status,200);
 let record:any,commandNo=0;const cmd=async(action:string,more:any={})=>{const body={policyVersion:LIBRARY_POLICY,courseId:'S3',requestId:'net-measure-'+(++commandNo),measure:{visitor:v,visit},action,...(record?{revision:record.revision,epoch:record.epoch,token:record.state.runId}:{}),...more};const r=await request('training',body);assert.equal(r.status,200,JSON.stringify(r));record=r.data.libraryV2.sessions.S3;return body;};
 await cmd('OPEN');await cmd('START',{phase:'learn'});
 assert(record.measureAttempt);assert.equal((await emit('first_input',{course:'S3',phase:'learn',attempt:record.measureAttempt,elapsedMs:100,visibleMs:100,activeMs:100})).status,200);
 let operations=0;
 while(!record.state.solved){assert(operations++<50);const t=E.task(libraryData,record.state);assert(t);const valid=t.options?.find((x:any)=>x.valid);await cmd(t.role==='select'?'CHOOSE':t.role==='multiple'&&t.options?'CHOOSE_MULTIPLE':'SUBMIT',t.role==='select'||t.role==='multiple'&&t.options?{id:valid.id}:{answer:String(t.value)});}
 const last=await cmd('NEXT');assert.equal(record.state.view,'learnDone');assert.equal((await request('training',last)).status,200);
 await emit('exit',{elapsedMs:1000,visibleMs:900,activeMs:500,learnMs:400,browseMs:100});
 const report=await request('admin/research',undefined,true);assert.equal(report.status,200,JSON.stringify(report));const p=report.data.engagement.library;
 assert.equal(p.visits,1);assert.equal(p.starts,1);assert.equal(p.completed,1);assert.equal(p.passed,1);assert.equal(p.firstMaster,0);assert.equal(p.totalTimes.activeMs,500);assert.equal(p.courses[0].phase,'learn');assert.equal(report.data.engagement.practice.events,0);
 const db=new DatabaseSync(file);const owners=db.prepare('SELECT DISTINCT owner FROM training_library_events').all();assert.equal(owners.length,1);
 const key=String(owners[0].owner);const saved=db.prepare("SELECT COUNT(*) n FROM training_library_events WHERE json_extract(data,'$.terminal')=1").get();assert.equal(saved!.n,1);
 const snapshot=join(dir,'analytics.sqlite');const manifest=exportAnalytics(file,snapshot);assert(manifest.counts.training_library_events>0);const exported=new DatabaseSync(snapshot,{readOnly:true});assert.equal(exported.prepare('SELECT COUNT(*) n FROM training_library_events').get()!.n,db.prepare('SELECT COUNT(*) n FROM training_library_events').get()!.n);assert.equal(exported.prepare("SELECT name FROM sqlite_master WHERE name='training_requests'").get(),undefined);exported.close();
 // Cross-account isolation: the old queued guest event does not become authenticated after signup.
 const registered=await request('register',{username:'library_measure_test',name:'Measure Test',email:'measure-test@example.test',password:'password-test-123'});assert.equal(registered.status,200,JSON.stringify(registered));
 const old=await emit('checkpoint',{activeMs:700});assert.equal(old.status,200);const lastEvent=db.prepare("SELECT user_id FROM research_events WHERE type='library_flow' ORDER BY rowid DESC LIMIT 1").get();assert.equal(lastEvent!.user_id,null);
 assert.equal(db.prepare('SELECT owner FROM training_library_events LIMIT 1').get()!.owner,key,'historical guest identity stays historical');
 const user=registered.data.user.id;const deleted=await request('delete-account',{confirmation:'XOA TAI KHOAN',password:'password-test-123'});assert.equal(deleted.status,200,JSON.stringify(deleted));assert.equal(db.prepare('SELECT COUNT(*) n FROM training_library_events').get()!.n,0,'delete clears claimed guest and account measurements');
 assert(!JSON.stringify(p).includes('password-test'));db.close();console.log(JSON.stringify({status:'PASS',requests,scope:'real HTTP, temporary DB: telemetry, training replay, admin reporting, allowlisted analytics export, guest/account isolation, deletion'}));
}finally{server.kill('SIGTERM');await new Promise<void>(r=>{if(server.exitCode!==null)r();else server.once('exit',()=>r())});rmSync(dir,{recursive:true,force:true});}
