import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {OPERATION_POLICY} from '../src/training/operationTypes';
const dir=mkdtempSync(join(tmpdir(),'nham-operation-staging-')),dbPath=join(dir,'staging.sqlite');
let output='',seq=0;
const child=spawn(process.execPath,['--import','tsx','boot.ts'],{cwd:import.meta.dirname,env:{...process.env,NODE_ENV:'test',APP_ENV:'staging',DB_PATH:dbPath,PORT:'0',STAGING_WEB_ROOT:resolve(import.meta.dirname,'../dist')},stdio:['ignore','pipe','pipe']});
child.stderr.on('data',b=>output+=String(b));
try{
  const port=await new Promise<number>((yes,no)=>{const timer=setTimeout(()=>no(Error('Server did not start: '+output)),25000);child.stdout.on('data',b=>{output+=String(b);const m=output.match(/Kiểm thử ở cổng (\d+)/);if(m){clearTimeout(timer);yes(+m[1]);}});child.on('exit',code=>{clearTimeout(timer);no(Error(`Server exited ${code}: ${output}`));});});
  const base=`http://127.0.0.1:${port}`,first=await fetch(base+'/api/training?hub=1'),cookie=first.headers.get('set-cookie')!.split(';')[0];
  const initial=await first.json() as any;assert.equal(initial.operationCatalog.length,60);assert.deepEqual(initial.operationSuggestions,{sprint:[],blitz:[],zen:[]});assert.deepEqual(initial.operationProgress,{});assert.ok(initial.operationContentVersion);
  const request=async(body?:unknown,as=cookie,origin=base)=>{const r=await fetch(base+'/api/training',{method:body?'POST':'GET',headers:{cookie:as,origin,'x-nham-client':'1','content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,data:await r.json() as any};};
  let s:any;
  const cmd=(action:string,extra={})=>({policyVersion:OPERATION_POLICY,requestId:`operation-http-${++seq}`,action,...(s?{sessionId:s.id,revision:s.revision,questionId:s.question?.id}:{}),...extra});
  let d=await request(cmd('start',{skill:'M4',targetGame:'sprint',source:'free'}));assert.equal(d.status,200);s=d.data.operationSession;
  assert.equal(s.phase,'stage_ready');assert.equal(s.question,null);
  d=await request(cmd('begin_stage'));s=d.data.operationSession;assert.equal((s.question as any).answer,undefined);
  d=await request(cmd('present'));s=d.data.operationSession;
  const q=s.question,wrong=cmd('answer',{answer:'99999999',elapsedMs:1,timingValid:true});
  d=await request(wrong);s=d.data.operationSession;assert.equal(d.status,200);assert.equal(s.feedback.correct,false);
  assert.deepEqual((await request(wrong)).data,d.data,'Retry has exact same response');
  assert.equal((await request({...wrong,answer:'7'})).status,409);
  assert.equal((await request({...cmd('next'),revision:s.revision-1})).status,409);
  d=await request(cmd('next'));s=d.data.operationSession;assert.notEqual(s.question.id,q.id);
  d=await request(cmd('present'));s=d.data.operationSession;d=await request(cmd('help'));s=d.data.operationSession;
  assert.ok(s.help.steps.length);d=await request(cmd('close_help'));s=d.data.operationSession;
  assert.equal(s.positions[1],'assisted');assert.equal(s.phase,'ready');assert.equal(s.index,2);
  d=await request(cmd('leave'));assert.equal(d.data.operationSession,null);assert.equal(d.data.operationSaved[0].index,2);
  const saved=d.data.operationSaved[0];d=await request(cmd('resume_saved',{sessionId:saved.id,revision:saved.revision}));s=d.data.operationSession;assert.equal(s.index,2);
  assert.equal(s.question.timingValid,false,'Interrupted question is not a fresh timer');
  const second=await fetch(base+'/api/training');const otherCookie=second.headers.get('set-cookie')!.split(';')[0];assert.equal((await second.json() as any).operationSession,null);
  assert.equal((await request(cmd('next'),otherCookie)).status,404);
  assert.equal((await request(cmd('next'),cookie,'https://untrusted.invalid')).status,403);
  const db=new DatabaseSync(dbPath);assert.equal(Number(db.prepare('SELECT count(*) n FROM runs').get()!.n),0);assert.equal(Number(db.prepare('SELECT count(*) n FROM training_owners').get()!.n),1);
  const state=JSON.parse(String(db.prepare('SELECT state FROM training_owners').get()!.state));assert.equal(state.operations.active.index,2);assert.ok(state.operations.active.batches[0][0].answer);
  // A synthetic guest with saved progress must still receive fresh suggestions via the real hub route.
  const testOwner=String(db.prepare('SELECT owner FROM training_owners').get()!.owner);
  const run={mode:'blitz',rules:'b8',durationMs:1000,correct:0,penalty:0,log:[{q:'20% của 25',skill:'P2',d:3,ms:1000,correct:false,skipped:false}]};
  db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run('hub-synthetic-play',testOwner,JSON.stringify(run),1,Date.now()-1000);db.close();
  const hub=await fetch(base+'/api/training?hub=1',{headers:{cookie}}).then(r=>r.json()) as any;
  assert.equal(hub.operationSuggestions.blitz[0].skill,'P2');assert.equal(hub.operationSuggestions.blitz[0].operationMethodId,'percent-20');
  assert.equal(hub.operationSession.id,s.id);assert.equal(hub.operationSession.index,2,'Reading suggestions preserves current progress');
  const grouped=await request({...cmd('start'),skill:'S3',source:'free',targetGame:'blitz'},otherCookie);assert.equal(grouped.status,200);assert.equal(grouped.data.operationSession.skill,'G_POWER_RECALL');assert.equal(grouped.data.operationSession.total,20);assert.equal(grouped.data.operationSession.minQualified,18);assert.equal(grouped.data.operationSession.phase,'stage_ready');
  s=grouped.data.operationSession;d=await request(cmd('begin_stage'),otherCookie);s=d.data.operationSession;
  for(let i=0;i<20;i++){
    d=await request(cmd('present'),otherCookie);s=d.data.operationSession;assert.equal(s.review,undefined);
    d=await request(cmd('answer',{answer:'99999999',elapsedMs:0,timingValid:true}),otherCookie);s=d.data.operationSession;
    d=await request(cmd('next'),otherCookie);s=d.data.operationSession;
  }
  assert.equal(s.phase,'done');assert.equal(s.review.length,20);assert.ok(s.review.every((r:any)=>r.assisted===false));assert.equal(s.result.passed,false);assert.deepEqual(d.data.operationProgress,{},'Failed stage cannot grant progress badges');
  d=await request(cmd('retry_stage'),otherCookie);s=d.data.operationSession;assert.equal(d.status,200);assert.equal(s.phase,'stage_ready');assert.equal(s.review,undefined);
  // Regression through the real API: pass25%, retain75%, then recover an old broad cutoff from the archived result.
  const branchGuest=await fetch(base+'/api/training?hub=1'),branchCookie=branchGuest.headers.get('set-cookie')!.split(';')[0];await branchGuest.json();
  d=await request(cmd('start',{skill:'P2',methodId:'percent-25',stage:'direct',source:'free',targetGame:'blitz'}),branchCookie);assert.equal(d.status,200);s=d.data.operationSession;
  const branchDb=new DatabaseSync(dbPath),branchWho=String(branchDb.prepare("SELECT owner FROM training_owners WHERE json_extract(state,'$.operations.active.id')=?").get(s.id)!.owner);
  for(let i=0;i<2;i++){
    const run={mode:'blitz',rules:'b8',durationMs:1000,correct:0,penalty:0,log:[{q:`25% của ${20+i*20}`,skill:'P2',d:3,ms:1000,correct:false,skipped:false},{q:`75% của ${20+i*20}`,skill:'P2',d:3,ms:1000,correct:false,skipped:false}]};
    branchDb.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run('http-branch-old-'+i,branchWho,JSON.stringify(run),1,Date.now()-10000+i);
  }branchDb.close();
  d=await request(cmd('begin_stage'),branchCookie);s=d.data.operationSession;
  for(let i=0;i<20;i++){
    d=await request(cmd('present'),branchCookie);s=d.data.operationSession;const p=/^(\d+)% của (\d+)$/.exec(s.question.prompt)!;assert.ok(p);
    d=await request(cmd('answer',{answer:i<18?String(Number(p[1])*Number(p[2])/100):'99999999',elapsedMs:0,timingValid:true}),branchCookie);s=d.data.operationSession;
    d=await request(cmd('next'),branchCookie);assert.equal(d.status,200);s=d.data.operationSession;
  }
  assert.equal(s.result.qualified,18);assert.equal(s.result.passed,true);
  const branchHub=()=>fetch(base+'/api/training?hub=1',{headers:{cookie:branchCookie}}).then(r=>r.json()) as Promise<any>;
  let remaining=await branchHub();assert.equal(remaining.operationSuggestions.blitz[0].operationMethodId,'percent-75');
  const recoveryDb=new DatabaseSync(dbPath),savedState=JSON.parse(String(recoveryDb.prepare('SELECT state FROM training_owners WHERE owner=?').get(branchWho)!.state));
  const exactKeys=Object.keys(savedState.operations.goalCutoffs);assert.equal(exactKeys.length,1);assert.equal(JSON.parse(exactKeys[0])[3],'percent-25');
  savedState.operations.goalCutoffs={'blitz|P2':Date.now()};recoveryDb.prepare('UPDATE training_owners SET state=? WHERE owner=?').run(JSON.stringify(savedState),branchWho);recoveryDb.close();
  remaining=await branchHub();assert.equal(remaining.operationSuggestions.blitz[0].operationMethodId,'percent-75','An old broad key recovers only proved25%, without hiding75%');
  assert.ok(remaining.operationProgress.P2['percent-25'].includes('direct'),'Stored pass remains visible after recovery');
  console.log('PASS branch completion HTTP: actual18/20 direct25% pass, exact stored cutoff, reload retains75% suggestion, old broad key recovers from owned archived result, progress retained.');
  console.log('PASS operation HTTP: 60 practice items / 65 sources, private questions, idempotency, revisions, help, save/resume, real hub suggestion plumbing with synthetic evidence and existing progress, SQLite state, owner/CSRF isolation, no ranked writes.');
}finally{child.kill('SIGTERM');await new Promise<void>(r=>{if(child.exitCode!==null)r();else child.once('exit',()=>r());});rmSync(dir,{recursive:true,force:true});}
