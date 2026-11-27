import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {LIBRARY_POLICY,libraryData} from './trainingLibrary';
import * as E from './practiceLibrary/engine.js';
import {RULESET} from '../src/engine/modes';
import {MASTERY_VERSION} from '../src/engine/sprintMastery';
const dir=mkdtempSync(join(tmpdir(),'nham-context-http-')),path=join(dir,'staging.sqlite');let output='',seq=0,requests=0;
const child=spawn(process.execPath,['--import','tsx','boot.ts'],{cwd:import.meta.dirname,env:{...process.env,NODE_ENV:'test',APP_ENV:'staging',DB_PATH:path,PORT:'0',STAGING_WEB_ROOT:resolve(import.meta.dirname,'../dist')},stdio:['ignore','pipe','pipe']});child.stderr.on('data',b=>output+=b);
let db:DatabaseSync|undefined;
try{
 const port=await new Promise<number>((yes,no)=>{const timer=setTimeout(()=>no(Error(output)),30000);child.stdout.on('data',b=>{output+=b;const m=output.match(/Kiểm thử ở cổng (\d+)/);if(m){clearTimeout(timer);yes(+m[1])}});child.on('exit',c=>{clearTimeout(timer);no(Error('Server exited '+c+output))})});
 const base=`http://127.0.0.1:${port}`,first=await fetch(base+'/api/training?hub=1'),cookie=first.headers.get('set-cookie')!.split(';')[0],owner='g:'+createHash('sha256').update(cookie.split('=')[1]).digest('hex');db=new DatabaseSync(path);
 const seed=(suffix:string,percent:number,count:number,rules:string=RULESET.sprint)=>{const at=Date.now();for(let n=0;n<2;n++){const log=Array.from({length:count},(_,i)=>({q:`${percent}% của ${120+40*(i+n)}`,skill:'P2',d:3,t:10,ms:10,correct:false,skipped:false,timedOut:false}));db!.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run(suffix+n,owner,JSON.stringify({mode:'sprint',rules,sprintTier:4,masteryVersion:MASTERY_VERSION,durationMs:0,correct:0,penalty:0,log}),1,at)}};
 seed('current',75,1);seed('old',25,20,'old-rules');seed('current-latest',75,1);
 const req=async(body?:any,as=cookie)=>{requests++;const r=await fetch(base+'/api/training'+(body?'':'?hub=1'),{method:body?'POST':'GET',headers:{cookie:as,origin:base,'x-nham-client':'1','content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,data:await r.json() as any}};
 let r:any;const body=(action:string,more:any={})=>({policyVersion:LIBRARY_POLICY,requestId:'context-http-'+(++seq),courseId:'P2-75',action,...(r?{revision:r.revision,epoch:r.epoch,token:r.state.runId}:{}),...more});
 const act=async(action:string,more:any={})=>{const got=await req(body(action,more));assert.equal(got.status,200,JSON.stringify(got.data));r=got.data.libraryV2.sessions['P2-75'];return got};
 assert.deepEqual((await req()).data.libraryHome.directions.map((x:any)=>x.id),['P2-75']);
 const entry=body('OPEN',{source:'guided',targetGame:'sprint'}),opened=await req(entry);assert.equal(opened.status,200);assert.deepEqual((await req(entry)).data,opened.data);r=opened.data.libraryV2.sessions['P2-75'];assert.equal(r.origin.targetGame,'sprint');
 await act('START',{phase:'practice'});await req();await act('OPEN');assert.equal(r.origin.source,'guided');await act('START',{phase:'exam'});
 const pass=async()=>{while(r.state.view==='run'){await act('BEGIN');await act('SUBMIT',{answer:String(E.question(libraryData,r.state).answer),elapsed:1});await act('EXAM_NEXT')}};
 await pass();assert.equal(r.state.completion['P2-75'].exam,true);assert.equal((await req()).data.libraryHome.directions.length,0);
 const state=()=>JSON.parse(String(db!.prepare('SELECT state FROM training_owners WHERE owner=?').get(owner)!.state));const cutoff=Object.values(state().libraryV2.goalCutoffs)[0];
 await new Promise(resolve=>setTimeout(resolve,2));seed('new-after-pass',75,1);assert.deepEqual((await req()).data.libraryHome.directions.map((x:any)=>x.id),['P2-75']);
 const stale=body('START',{phase:'exam'});await act('OPEN',{source:'free'});assert.equal((await req(stale)).status,409);await act('START',{phase:'exam'});assert.equal(r.origin.source,'free');await pass();assert.equal(Object.values(state().libraryV2.goalCutoffs)[0],cutoff);assert.equal((await req()).data.libraryHome.directions[0].id,'P2-75');
 const other=await fetch(base+'/api/training?hub=1'),otherCookie=other.headers.get('set-cookie')!.split(';')[0];assert.equal((await other.json() as any).libraryHome.directions.length,0);assert.equal((await req(body('OPEN',{source:'guided',targetGame:'sprint'}),otherCookie)).status,409);
 console.log(JSON.stringify({status:'PASS',requests,checks:['current evidence only','guided entry idempotency','reload and next phase preserve origin','real pass retires need','new evidence reactivates','explicit free pass grants no cutoff','stale tab rejected','owner isolation']}));
}catch(error){console.error(output.slice(-2000));throw error}
finally{db?.close();if(child.exitCode===null&&child.signalCode===null){const exited=new Promise(resolve=>child.once('exit',resolve));child.kill();await exited}rmSync(dir,{recursive:true,force:true})}
