import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {emptyOwner} from './trainingEngine';
import {libraryData,LIBRARY_CONTENT,LIBRARY_POLICY,libraryGoalKey} from './trainingLibrary';
import {SMALL_DOMAIN_POLICY} from './practiceLibrary/assessment-policy.js';
import * as E from './practiceLibrary/engine.js';
import {RULESET} from '../src/engine/modes';
const dir=mkdtempSync(join(tmpdir(),'nham-small-policy-')),path=join(dir,'staging.sqlite');let output='',seq=0,requests=0;
const child=spawn(process.execPath,['--import','tsx','boot.ts'],{cwd:import.meta.dirname,env:{...process.env,NODE_ENV:'test',APP_ENV:'staging',DB_PATH:path,PORT:'0',STAGING_WEB_ROOT:resolve(import.meta.dirname,'../dist')},stdio:['ignore','pipe','pipe']});child.stderr.on('data',b=>output+=b);let db:DatabaseSync|undefined;
try{
 const port=await new Promise<number>((yes,no)=>{const timer=setTimeout(()=>no(Error(output)),30000);child.stdout.on('data',b=>{output+=b;const m=output.match(/Kiểm thử ở cổng (\d+)/);if(m){clearTimeout(timer);yes(+m[1])}});child.on('exit',c=>{clearTimeout(timer);no(Error('Server exited '+c+output))})});
 const base=`http://127.0.0.1:${port}`,first=await fetch(base+'/api/training?hub=1'),cookie=first.headers.get('set-cookie')!.split(';')[0],owner='g:'+createHash('sha256').update(cookie.split('=')[1]).digest('hex');db=new DatabaseSync(path);
 const at=Date.now(),seed=(who:string,id:string,prompt:string)=>db!.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run(id,who,JSON.stringify({mode:'blitz',rules:RULESET.blitz,durationMs:0,log:[{q:prompt,skill:'S6',d:5,t:10,ms:10,correct:false,skipped:false}]}),1,Date.now());
 seed(owner,'policy-original','√289');
 let old:any={...E.initial('ROOT13-19'),view:'run',phase:'exam',questionOrder:[0,1,2,3,4,5,6],hasSession:true};
 for(let i=0;i<3;i++){old=E.reduce(libraryData,old,{type:'BEGIN'});old=E.reduce(libraryData,old,{type:'SUBMIT',answer:String(E.question(libraryData,old).answer),elapsed:100});old=E.reduce(libraryData,old,{type:'EXAM_NEXT'})}
 assert.equal(old.index,3);assert.equal(old.assessment,undefined);
 const o:any=emptyOwner();o.libraryV2={contentVersion:LIBRARY_CONTENT,completion:{M3:{exam:true},'ROOT13-19':{learn:true,practice:true}},goalCutoffs:{},sessions:{'ROOT13-19':{state:old,revision:0,epoch:'legacy-pending-epoch',beganAt:null,context:{mode:'blitz',source:'S6',method:'main',id:'old-guided',selectedAt:at-1000,target:{sourceSkill:'S6',skill:'S6',courseId:'ROOT13-19',method:'main'}},examGoalId:'old-guided'}}};
 db.prepare('INSERT INTO training_owners VALUES(?,?)').run(owner,JSON.stringify(o));
 const req=async(body?:any,as=cookie)=>{requests++;const r=await fetch(base+'/api/training'+(body?'':'?hub=1'),{method:body?'POST':'GET',headers:{cookie:as,origin:base,'x-nham-client':'1','content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,data:await r.json() as any}};
 let record:any;const act=async(action:string,more:any={})=>{const got=await req({policyVersion:LIBRARY_POLICY,requestId:'small-http-'+(++seq),courseId:'ROOT13-19',action,...(record?{revision:record.revision,epoch:record.epoch,token:record.state.runId}:{}),...more});assert.equal(got.status,200,JSON.stringify(got.data));record=got.data.libraryV2.sessions['ROOT13-19'];return got};
 const finish=async()=>{while(record.state.view==='run'){await act('BEGIN');await act('SUBMIT',{answer:String(E.question(libraryData,record.state).answer),elapsed:1});await act('EXAM_NEXT')}};
 const hub=(await req()).data;assert.equal(hub.libraryV2.assessmentPolicyVersion,SMALL_DOMAIN_POLICY);assert.equal(hub.libraryV2.completion.M3.exam,true);assert.equal(hub.libraryHome.directions[0].id,'ROOT13-19');assert.equal(hub.operationSuggestions.blitz[0].selectionPolicyVersion,'blitz-balanced-selection-v1');
 await act('OPEN');assert.equal(record.state.examRows.length,3);assert.equal(E.course(libraryData,record.state).assessment.pending,true);await finish();assert.equal(record.state.examRows.length,7);assert.equal(record.state.completion['ROOT13-19'].exam,false);assert.equal((await req()).data.libraryHome.directions[0].id,'ROOT13-19');
 await act('PREP');await act('START',{phase:'exam',assessment:{pending:false,minQualified:0,count:1}});assert.equal(record.state.assessment.policyVersion,SMALL_DOMAIN_POLICY);assert.equal(record.state.assessment.minQualified,7);await finish();assert.equal(record.state.completion['ROOT13-19'].exam,true);assert.equal((await req()).data.libraryHome.directions.length,0);
 const saved=()=>JSON.parse(String(db!.prepare('SELECT state FROM training_owners WHERE owner=?').get(owner)!.state)),key=libraryGoalKey('blitz','ROOT13-19'),cutoff=saved().libraryV2.goalCutoffs[key];assert.ok(cutoff);await act('EXAM_NEXT');assert.equal(saved().libraryV2.goalCutoffs[key],cutoff);
 await new Promise(r=>setTimeout(r,2));seed(owner,'policy-later','√324');assert.equal((await req()).data.libraryHome.directions[0].id,'ROOT13-19');
 const second=await fetch(base+'/api/training?hub=1'),other=second.headers.get('set-cookie')!.split(';')[0];assert.deepEqual((await second.json() as any).libraryV2.completion,{});
 console.log(JSON.stringify({status:'PASS',requests,checks:['versioned policies','legacy partial exam retained without retroactive master','ordinary pass preserved','fresh full 7/7 grants master and retires need','forged threshold ignored','completed-result replay cannot refresh cutoff','new evidence reactivates','owner isolation']}));
}catch(error){console.error(output.slice(-1500));throw error}
finally{db?.close();if(child.exitCode===null&&child.signalCode===null){const exited=new Promise(r=>child.once('exit',r));child.kill();await exited}rmSync(dir,{recursive:true,force:true})}
