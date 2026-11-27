import {findQuestion} from './training';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {once} from 'node:events';
import {DatabaseSync} from 'node:sqlite';

const dir=mkdtempSync(join(tmpdir(),'nham-blitz-staging-')),dbPath=join(dir,'staging.sqlite');
const child=spawn(process.execPath,['--import','tsx','boot.ts'],{cwd:import.meta.dirname,
 env:{...process.env,NODE_ENV:'test',APP_ENV:'staging',DB_PATH:dbPath,PORT:'0',
 STAGING_WEB_ROOT:resolve(import.meta.dirname,'../dist')},stdio:['ignore','pipe','pipe']});
let output='';child.stderr.on('data',b=>output+=String(b));
try {
 const port=await new Promise<number>((yes,no)=>{
  const timeout=setTimeout(()=>no(Error(output)),15000);
  child.stdout.on('data',b=>{output+=String(b);const m=output.match(/Kiểm thử ở cổng (\d+)/);if(m){clearTimeout(timeout);yes(+m[1]);}});
  child.once('exit',code=>{clearTimeout(timeout);no(Error(`Server exit ${code}: ${output}`));});
 });
 const base=`http://127.0.0.1:${port}`;
 const initial=await fetch(`${base}/api/training?hub=1`);
 const cookie=initial.headers.get('set-cookie')!.split(';')[0];
 assert.equal(initial.status,200);
 const first=await initial.json() as any;
 assert.equal(first.catalog.filter((i:any)=>i.blitzBenchmark).length,65);
 let sequence=0,session:any;
 async function request(extra:any){
  const body={requestId:`blitz-http-${++sequence}`,sessionId:session?.id,revision:session?.revision,
    questionId:session?.question?.id,...extra};
  const response=await fetch(`${base}/api/training`,{method:'POST',headers:{cookie,origin:base,
    'x-nham-client':'1','content-type':'application/json'},body:JSON.stringify(body)});
  const data=await response.json() as any;
  assert.equal(response.status,200,JSON.stringify(data));session=data.session;return data;
 }
 await request({action:'start',source:'free',skill:'C8',mode:'speed',targetGame:'blitz',flowVersion:2});
 assert.equal(session.benchmark.targetMs,6240);assert.equal(session.benchmark.scoring,'per_question');
 await request({action:'begin_stage'});
 for(let i=0;i<8;i++){
  const expression=/^(\d+) \+ (\d+)$/.exec(session.question.prompt)!;
  await request({action:'present'});
  // Synthetic time below the server's wall-clock tolerance; not a human speed measurement.
  await request({action:'answer',answer:String(+expression[1]+ +expression[2]),elapsedMs:10,timingValid:true,targetGame:'sprint'});
  await request({action:'next'});
 }
 assert.equal(session.targetGame,'blitz','mid-session command cannot change the frozen target');
 assert.equal(session.result.outcome,'speed_pass');assert.equal(session.result.withinTarget,8);
 const data=await request({action:'leave'});
 assert.ok(Object.keys(data.completions).some(k=>k.includes('|blitz|')));
 assert.ok(!Object.keys(data.completions).includes('free|C8|speed|sprint-path-2026-10-21-v1'));
 await request({action:'start',source:'free',skill:'C8',mode:'speed',targetGame:'sprint',flowVersion:2});
 assert.equal(session.targetGame,'sprint');assert.notEqual(session.benchmark.targetMs,6240);
 for(const skill of ['D3','X4','P7','S2','S3','T1']){
  await request({action:'start',source:'free',skill,mode:'speed',targetGame:'blitz',flowVersion:2});
  assert.equal(session.total,8);await request({action:'begin_stage'});
  for(let i=0;i<8;i++){
    const q=session.question,match=findQuestion(q.prompt,q.type==='support'?'S1':skill);
    assert.ok(match,`${skill}: ${q.prompt}`);
    if(skill==='S2')assert.equal(q.targetMs,q.prompt==='√169'?7800:3900);
    await request({action:'present'});
    await request({action:'answer',answer:String(match.answer),elapsedMs:10,timingValid:true});
    await request({action:'next'});
  }
  assert.equal(session.result.outcome,'speed_pass',skill);assert.equal(session.result.withinTarget,8,skill);
 }
 const other=await fetch(`${base}/api/training?hub=1`);assert.equal((await other.json() as any).session,null);
 const db=new DatabaseSync(dbPath,{readOnly:true});
 assert.equal(db.prepare('SELECT count(*) n FROM runs').get()!.n,0);
 db.close();
 console.log('PASS HTTP Blitz: 65 targets, complete C8/D3/X4/P7/S2/S3/T1 timed batches, frozen mode despite forged command, separate achievements, Sprint reference preserved, guest isolation, no ranked writes');
} finally {
 if(child.exitCode===null){const exited=once(child,'exit');child.kill();await exited;}
 rmSync(dir,{recursive:true,force:true});
}
