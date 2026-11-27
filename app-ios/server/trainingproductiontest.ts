import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync,rmSync,existsSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {initTraining,trainingRequest} from './training';
import {initTrainingFixtures} from './trainingFixtures';
import {trainingEnabled} from './trainingFeature';
import {createRun} from '../src/engine/run';
import {libraryData,LIBRARY_POLICY,libraryGoalKey} from './trainingLibrary';
import * as E from './practiceLibrary/engine.js';
import {RULESET} from '../src/engine/modes';
import {createTower,towerQuestion,loseTowerHeart} from '../src/engine/tower';
process.env.APP_ENV='production';delete process.env.TRAINING_LIBRARY_ENABLED;
const disabled=new DatabaseSync(':memory:');initTraining(disabled);assert.equal(trainingEnabled(),false);assert.equal(disabled.prepare("SELECT 1 FROM sqlite_master WHERE name='training_owners'").get(),undefined);assert.throws(()=>trainingRequest(disabled,'g:test',null),(e:any)=>e.status===404);disabled.close();
process.env.TRAINING_LIBRARY_ENABLED='1';const enabled=new DatabaseSync(':memory:');initTraining(enabled);initTrainingFixtures(enabled);assert.equal(trainingEnabled(),true);assert.equal(enabled.prepare("SELECT 1 FROM sqlite_master WHERE name='training_fixture_packs'").get(),undefined);enabled.close();
const dir=mkdtempSync(join(tmpdir(),'nham-production-practice-')),path=join(dir,'production.sqlite');
const previous=new DatabaseSync(path);previous.exec("CREATE TABLE release_sentinel(value TEXT);INSERT INTO release_sentinel VALUES('preserve-existing-records');");previous.close();
let output='',seq=0,requests=0;let db:DatabaseSync|undefined;
const child=spawn(process.execPath,['--import','tsx','boot.ts'],{cwd:import.meta.dirname,env:{...process.env,NODE_ENV:'production',APP_ENV:'production',TRAINING_LIBRARY_ENABLED:'1',DB_PATH:path,PORT:'0'},stdio:['ignore','pipe','pipe']});child.stderr.on('data',b=>output+=b);
try{
 const port=await new Promise<number>((yes,no)=>{const timer=setTimeout(()=>no(Error(output)),45000);child.stdout.on('data',b=>{output+=b;const m=output.match(/Kiểm thử ở cổng (\d+)/);if(m){clearTimeout(timer);yes(+m[1])}});child.on('exit',c=>{clearTimeout(timer);no(Error('Server exited '+c+output))})});
 const base=`http://127.0.0.1:${port}`,first=await fetch(base+'/api/training?hub=1'),cookie=first.headers.get('set-cookie')!.split(';')[0],initial:any=await first.json(),who='g:'+createHash('sha256').update(cookie.split('=')[1]).digest('hex');
 assert.equal(first.status,200);assert.equal(initial.environment,'production');assert.equal(initial.libraryV2.assessmentPolicyVersion,'small-domains-20261026-v1');assert.deepEqual(initial.libraryHome.directions,[]);assert.equal(initial.fixture,undefined);
 db=new DatabaseSync(path);assert.equal(db.prepare('SELECT value FROM release_sentinel').get()!.value,'preserve-existing-records');assert.equal(db.prepare("SELECT 1 FROM sqlite_master WHERE name='training_fixture_packs'").get(),undefined);assert.ok(existsSync(join(dir,'backups/status.json')),'backup completes before migration/listen');
 const req=async(route:string,body?:any,as=cookie,origin='https://nham-nhanh.vercel.app')=>{requests++;const r=await fetch(base+'/api/'+route,{method:body?'POST':'GET',headers:{cookie:as,origin,'x-nham-client':'1','content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,data:await r.json() as any}};
 // Existing authenticated account: no new game is necessary to see its history.
 const oldId='production-history-account',rawSession='b'.repeat(64),oldCookie='nham_session='+rawSession,historyAt=Date.now()-100000;
 db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run(oldId,'production_history_test','History test','unused','unused');
 db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(createHash('sha256').update(rawSession).digest('hex'),oldId,Date.now()+60000);
 db.prepare('INSERT INTO research_events(event,visitor,user_id,session,play,type,mode,occurred,received,version,source,device,data) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').run('production-legacy-event','legacy-device',oldId,'legacy-session','legacy-play','finish','blitz',historyAt,historyAt,'test','test','test',JSON.stringify({rules:'b8',ms:60000,questions:[{n:1,skill:'C1',outcome:'wrong',ms:1000}]}));
 const restored=await req('training?hub=1',undefined,oldCookie);assert.equal(restored.status,200,JSON.stringify(restored.data));assert.equal(restored.data.libraryHome.directions[0].id,'C1');assert.deepEqual(restored.data.libraryV2.completion,{});assert.equal((await req('training?hub=1')).data.libraryHome.directions.length,0,'guest cannot borrow authenticated history');
 const historicalOpen={policyVersion:LIBRARY_POLICY,requestId:'history-open-production',courseId:'C1',action:'OPEN',source:'guided',targetGame:'blitz'};
 const openedHistory=await req('training',historicalOpen,oldCookie);assert.equal(openedHistory.status,200,JSON.stringify(openedHistory.data));const historicalSession=openedHistory.data.libraryV2.sessions.C1;
 const startedHistory=await req('training',{...historicalOpen,requestId:'history-start-production',action:'START',phase:'practice',revision:historicalSession.revision,epoch:historicalSession.epoch,token:historicalSession.state.runId},oldCookie);assert.equal(startedHistory.status,200,JSON.stringify(startedHistory.data));assert.equal(startedHistory.data.libraryV2.sessions.C1.origin.target.courseId,'C1');
 let hr=startedHistory.data.libraryV2.sessions.C1;
 const historyAct=async(action:string,more:any={})=>{const response=await req('training',{policyVersion:LIBRARY_POLICY,requestId:'history-command-'+(++seq),courseId:'C1',action,revision:hr.revision,epoch:hr.epoch,token:hr.state.runId,...more},oldCookie);assert.equal(response.status,200,JSON.stringify(response.data));hr=response.data.libraryV2.sessions.C1;};
 await historyAct('START',{phase:'exam'});
 while(hr.state.view==='run'){await historyAct('BEGIN');await historyAct('SUBMIT',{answer:String(E.question(libraryData,hr.state).answer),elapsed:1});await historyAct('EXAM_NEXT');}
 assert.equal(hr.state.completion.C1.exam,true);assert.equal((await req('training?hub=1',undefined,oldCookie)).data.libraryHome.directions.length,0,'fresh pass retires historical need without resurrecting old observations');
 // Production Tower's real chunk/finish route must feed the same hub.
 const tt=await req('start',{mode:'zen',rules:'t4'}),tower=createTower(tt.data.seed,'t4'),towerLog=[];
 for(let i=0;i<2;i++){const q=towerQuestion(tower);towerLog.push({q:q.text,typed:99999999,correct:true,t:(i+1)*100,ms:100});loseTowerHeart(tower);}
 assert.equal((await req('tower-chunk',{ticket:tt.data.id,seq:0,log:towerLog,trainingQuestionTiming:[true,false]})).status,200);
 assert.equal((await req('training?hub=1')).data.operationSuggestions.zen.length,1);
 assert.equal((await req('tower-finish',{ticket:tt.data.id,seq:1,durationMs:201})).status,200);
 assert.equal(db.prepare('SELECT count(*) n FROM training_game_evidence WHERE id=?').get(tt.data.id)!.n,1);
 db.prepare('DELETE FROM training_game_evidence WHERE owner=?').run(who);
 for(const [route,body]of [['training-fixtures',undefined],['training-fixtures',{action:'reset'}],['training-fixtures/import',{id:'not-allowed'}]] as const)assert.equal((await req(route,body)).status,404);
 assert.equal((await req('training',{policyVersion:LIBRARY_POLICY,requestId:'evil-origin-test',courseId:'C6',action:'OPEN'},cookie,'https://untrusted.invalid')).status,403);
 // Real ticket/engine-derived abandoned game evidence is accepted on production,
 // with replay-derived correctness and ownership; no ranked result is submitted.
 const ticket=await req('start',{mode:'blitz'});assert.equal(ticket.status,200);const run=createRun(ticket.data.seed,'blitz',undefined,undefined,ticket.data.rules),q=run.question;
 const log=[{q:q.text,typed:q.answer+99999,correct:true,t:10,ms:10}];
 const result={mode:'blitz',rules:ticket.data.rules,seed:ticket.data.seed,durationMs:10,correct:99,penalty:0,log,trainingTimingValid:true,trainingQuestionTiming:[true]};
 const partial=await req('training-game',{ticket:ticket.data.id,result});assert.equal(partial.status,200,JSON.stringify(partial.data));const verified=JSON.parse(String(db.prepare('SELECT result FROM training_game_evidence WHERE id=?').get(ticket.data.id)!.result));assert.equal(verified.log[0].correct,false);
 const otherFirst=await fetch(base+'/api/training?hub=1'),other=otherFirst.headers.get('set-cookie')!.split(';')[0];assert.deepEqual((await otherFirst.json() as any).libraryV2.completion,{});assert.equal((await req('training-game',{ticket:ticket.data.id,result},other)).status,403);
 // Seed only this disposable local owner's exact target to isolate the journey.
 db.prepare('DELETE FROM training_game_evidence WHERE owner=?').run(who);const at=Date.now();
 db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run('production-root-evidence',who,JSON.stringify({mode:'blitz',rules:RULESET.blitz,durationMs:0,log:[{q:'√289',skill:'S6',d:5,t:10,ms:10,correct:false,skipped:false}]}),1,at);
 const hub=(await req('training?hub=1')).data;assert.equal(hub.operationSuggestions.blitz[0].selectionPolicyVersion,'blitz-balanced-selection-v1');assert.equal(hub.libraryHome.directions[0].id,'ROOT13-19');let r:any;
 const command=(action:string,more:any={})=>({policyVersion:LIBRARY_POLICY,requestId:'production-local-'+(++seq),courseId:'ROOT13-19',action,...(r?{revision:r.revision,epoch:r.epoch,token:r.state.runId}:{}),...more});
 const act=async(action:string,more:any={})=>{const response=await req('training',command(action,more));assert.equal(response.status,200,JSON.stringify(response.data));assert.equal(response.data.environment,'production');r=response.data.libraryV2.sessions['ROOT13-19'];return response};
 const open=command('OPEN',{source:'guided',targetGame:'blitz'}),opened=await req('training',open);assert.equal(opened.status,200);assert.deepEqual((await req('training',open)).data,opened.data);r=opened.data.libraryV2.sessions['ROOT13-19'];
 await act('START',{phase:'practice'});await act('OPEN');assert.equal(r.origin.targetGame,'blitz');await act('START',{phase:'exam'});assert.equal(r.state.assessment.minQualified,7);
 while(r.state.view==='run'){await act('BEGIN');await act('SUBMIT',{answer:String(E.question(libraryData,r.state).answer),elapsed:1});await act('EXAM_NEXT')}
 assert.equal(r.state.completion['ROOT13-19'].exam,true);assert.equal((await req('training?hub=1')).data.libraryHome.directions.length,0);const state=JSON.parse(String(db.prepare('SELECT state FROM training_owners WHERE owner=?').get(who)!.state));assert.ok(state.libraryV2.goalCutoffs[libraryGoalKey('blitz','ROOT13-19')]);
 assert.equal((await req('training?hub=1',undefined,other)).data.libraryHome.directions.length,0);assert.equal((await req('training',command('OPEN',{source:'guided',targetGame:'blitz'}),other)).status,409);
 assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 console.log(JSON.stringify({status:'PASS',requests,checks:['explicit production flag/off rollback','pre-migration backup/existing data','fixture/reset closed','CORS','production real partial replay/owner','old account→history→guided course without new game','production Tower chunk/finish→hub','versioned policies','goal→reload→new7/7→cutoff','idempotency','owner isolation']}));
}catch(error){console.error(output.slice(-1500));throw error}
finally{db?.close();if(child.exitCode===null&&child.signalCode===null){const exited=new Promise(r=>child.once('exit',r));child.kill();await exited}rmSync(dir,{recursive:true,force:true})}
