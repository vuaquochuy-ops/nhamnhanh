import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {initTraining,trainingRequest,recordTrainingGame,claimTraining} from './training';
import {initRunStorage,startTicket,appendTowerChunk,finishTowerRun} from './runStorage';
import {createTower,towerQuestion,loseTowerHeart} from '../src/engine/tower';
import {libraryGoalKey} from './trainingLibrary';
import {emptyOwner} from './trainingEngine';
import {historicalStartedAt,HISTORY_POLICY} from './trainingHistory';
import {MASTERY_VERSION} from '../src/engine/sprintMastery';
process.env.APP_ENV='production';process.env.TRAINING_LIBRARY_ENABLED='1';
const now=Date.now(),who='u:old-account';let checks=0;
function database(){
 const db=new DatabaseSync(':memory:');
 db.exec(`CREATE TABLE users(id TEXT PRIMARY KEY);
 CREATE TABLE tickets(id TEXT PRIMARY KEY,user_id TEXT,mode TEXT,seed INTEGER,started INTEGER,used INTEGER DEFAULT 0,rules TEXT);
 CREATE TABLE runs(id TEXT PRIMARY KEY,user_id TEXT,mode TEXT,value REAL,score INTEGER,correct INTEGER,duration REAL,floor INTEGER,created INTEGER,rules TEXT);
 CREATE TABLE research_events(event TEXT PRIMARY KEY,visitor TEXT,user_id TEXT,play TEXT,mode TEXT,occurred INTEGER,data TEXT);
 CREATE TABLE versus_aliases(alias TEXT PRIMARY KEY,owner TEXT);
 CREATE TABLE versus_study_event_owners(event TEXT PRIMARY KEY,owner TEXT);`);
 db.exec("INSERT INTO users VALUES('old-account');INSERT INTO users VALUES('another-account');");
 initRunStorage(db);initTraining(db);return db;
}
const hub=(db:DatabaseSync,owner=who,at=now)=>trainingRequest(db,owner,null,at,true) as any;
function event(db:DatabaseSync,id:string,{owner='old-account',play=id,visitor='device',mode='blitz',rules='b8',at=now-100000,ms=60000,tier=1,version=MASTERY_VERSION,questions=[{n:1,skill:'C1',outcome:'wrong',ms:1000}]}:any={}){
 db.prepare('INSERT INTO research_events VALUES(?,?,?,?,?,?,?)').run(id,visitor,owner,play,mode,at,JSON.stringify({rules,ms,...(mode==='sprint'?{sprintTier:tier,masteryVersion:version}:{}),questions}));
}
function guest(db:DatabaseSync,id:string,{owner='guest',claimed='old-account',start=now-200000,rules='b8',skill='C1',q='8 + 7',correct=false}:any={}){
 const result={mode:'blitz',rules,seed:1,durationMs:60000,log:[{q,skill,correct,typed:correct?15:999,skipped:false,ms:59000,t:59000}],correct:+correct,wrong:+!correct,bestCombo:0,score:0,maxLevel:1,skipped:0,penalty:0};
 db.prepare('INSERT INTO guest_tickets VALUES(?,?,?,?,?,?,?,?,?)').run(id,owner,'blitz',1,start,rules,1,JSON.stringify(result),claimed);return result;
}
function check(name:string,fn:(db:DatabaseSync)=>void){const db=database();try{fn(db);console.log('PASS',name);checks++;}finally{db.close();}}
check('old authenticated telemetry creates a direction on first hub open without another game',db=>{
 event(db,'old');const h=hub(db);assert.deepEqual(h.libraryHome.directions.map((x:any)=>x.id),['C1']);
 const g=h.operationSuggestions.blitz[0];assert.equal(g.libraryCourseId,'C1');assert.equal(g.historyEvidence.policy,HISTORY_POLICY);assert.equal(g.mode,'accuracy');assert.equal(g.meanMs,null);assert.equal(g.need.timed,0);assert.deepEqual(h.libraryV2.completion,{});
 assert.equal(db.prepare('SELECT count(*) n FROM training_game_evidence').get()!.n,0,'telemetry must not become a fictional full answer log');
});
check('duplicate question batches and repeated reads do not inflate counts or change routing',db=>{
 event(db,'first',{play:'same'});event(db,'duplicate',{play:'same',at:now-99999});
 const a=hub(db),b=hub(db);assert.equal(a.operationSuggestions.blitz[0].need.questions,1);assert.deepEqual(a.libraryHome,b.libraryHome);
});
check('wrong rules, future events, and ambiguous source domains never choose a course',db=>{
 event(db,'old-rules',{rules:'b7'});event(db,'future',{at:now+1});event(db,'ambiguous',{questions:[{n:1,skill:'P2',outcome:'wrong'}]});assert.equal(hub(db).libraryHome.directions.length,0);
});
check('unknown legacy clocks cannot create speed needs or award credits',db=>{
 event(db,'slow',{questions:[{n:1,skill:'C1',outcome:'correct',ms:59000}]});assert.equal(hub(db).libraryHome.directions.length,0);
});
check('historical goals respect exact completion cutoffs and never award Master',db=>{
 event(db,'old');const o:any=emptyOwner();o.libraryV2={sessions:{},completion:{},goalCutoffs:{[libraryGoalKey('blitz','C1')]:now-50000}};
 db.prepare('INSERT INTO training_owners VALUES(?,?)').run(who,JSON.stringify(o));const h=hub(db);assert.equal(h.libraryHome.directions.length,0);assert.deepEqual(h.libraryV2.completion,{});
});
check('authenticated owners cannot borrow another account or a matching visitor',db=>{
 event(db,'other',{owner:'another-account'});event(db,'anonymous',{owner:null});assert.equal(hub(db).libraryHome.directions.length,0);
 db.prepare('INSERT INTO versus_study_event_owners VALUES(?,?)').run('anonymous',who);assert.equal(hub(db).libraryHome.directions.length,1,'server-established guest association is allowed');
});
check('claimed guests lose access; the account gains its authorized guest telemetry',db=>{
 event(db,'guest-event',{owner:null});db.prepare('INSERT INTO versus_study_event_owners VALUES(?,?)').run('guest-event','g:old-guest');db.prepare('INSERT INTO versus_aliases VALUES(?,?)').run('g:old-guest',who);
 assert.equal(hub(db,'g:old-guest').libraryHome.directions.length,0);assert.equal(hub(db).libraryHome.directions.length,1);
});
check('Sprint needs repeated errors in current tier/version and seven-day window',db=>{
 event(db,'a',{mode:'sprint',rules:'s7'});assert.equal(hub(db).libraryHome.directions.length,0);
 event(db,'b',{mode:'sprint',rules:'s7',at:now-110000});assert.equal(hub(db).operationSuggestions.sprint.length,1);
 db.prepare('INSERT INTO sprint_mastery_state VALUES(?,?,?)').run(who,2,0);assert.equal(hub(db).libraryHome.directions.length,0);
});
check('expired or previous-version Sprint telemetry never changes current goals',db=>{
 event(db,'a',{mode:'sprint',rules:'s7',version:'old'});event(db,'b',{mode:'sprint',rules:'s7',at:now-8*86400000});assert.equal(hub(db).libraryHome.directions.length,0);
});
check('verified claimed guest logs restore with original time, provenance and idempotency',db=>{
 guest(db,'verified');const h=hub(db);assert.equal(h.libraryHome.directions[0].id,'C1');
 const row=db.prepare('SELECT * FROM training_game_evidence WHERE id=?').get('verified')!;assert.equal(row.created,now-140000);assert.equal(row.timing,0);assert.equal(historicalStartedAt(db,'verified'),now-200000);
 hub(db,who,now+31000);assert.equal(db.prepare('SELECT count(*) n FROM training_game_evidence').get()!.n,1);assert.deepEqual(h.libraryV2.completion,{});
});
check('verified observations supersede legacy telemetry for the same skill without counting twice',db=>{
 guest(db,'verified');event(db,'older',{at:now-300000});const h=hub(db);assert.equal(h.operationSuggestions.blitz.length,1);assert.equal(h.operationSuggestions.blitz[0].need.questions,1);assert.ok(!h.operationSuggestions.blitz[0].historyEvidence);
});
check('other-account, claimed-away and old-rule full results are not restored',db=>{
 guest(db,'other',{claimed:'another-account'});guest(db,'old',{rules:'b7'});assert.equal(hub(db).libraryHome.directions.length,0);assert.equal(hub(db,'g:guest').libraryHome.directions.length,0);
});
check('new evidence for a skill supersedes historical fallback and old imports do not overwrite it',db=>{
 event(db,'old');const r=guest(db,'same-id');recordTrainingGame(db,who,'same-id',{...r,mode:'blitz',log:r.log.map(q=>({...q,correct:true,ms:10}))},true);
 assert.equal(hub(db,who,Date.now()+1).libraryHome.directions.length,0);assert.equal(db.prepare('SELECT timing FROM training_game_evidence WHERE id=?').get('same-id')!.timing,1);
});
check('guest history provenance follows an authenticated claim',db=>{
 guest(db,'claimable',{owner:'old-guest',claimed:null});assert.equal(hub(db,'g:old-guest').libraryHome.directions.length,1);claimTraining(db,'g:old-guest',who);
 assert.equal(db.prepare('SELECT owner FROM training_history_sources WHERE id=?').get('claimable')!.owner,who);
});
check('summary-only account results do not manufacture skill errors',db=>{
 db.prepare('INSERT INTO runs(id,user_id,mode,value,score,correct,duration,created,rules) VALUES(?,?,?,?,?,?,?,?,?)').run('summary','old-account','blitz',0,0,0,60000,now-10000,'b8');assert.equal(hub(db).libraryHome.directions.length,0);
});
function towerChunk(db:DatabaseSync,flag:boolean,account=false){
 process.env.TRAINING_LIBRARY_ENABLED=flag?'1':'0';
 const t=startTicket(db,account?'old-account':null,'tower-guest','zen',undefined,undefined,'t4'),tower=createTower(t.seed,'t4'),log=[];
 for(let i=0;i<2;i++){const q=towerQuestion(tower);log.push({q:q.text,typed:99999999,correct:true,t:(i+1)*100,ms:100});loseTowerHeart(tower);}
 appendTowerChunk(db,account?'old-account':null,'tower-guest',t.id,0,log,[true,false]);return t;
}
check('production Tower chunks and finish create one replay-derived evidence record',db=>{
 const t=towerChunk(db,true);const read=()=>JSON.parse(String(db.prepare('SELECT result FROM training_game_evidence WHERE id=?').get(t.id)!.result));assert.ok(read().log.every((q:any)=>!q.correct));assert.deepEqual(read().trainingQuestionTiming,[true,false]);
 finishTowerRun(db,null,'tower-guest',t.id,1,201);assert.equal(db.prepare('SELECT count(*) n FROM training_game_evidence WHERE id=?').get(t.id)!.n,1);assert.equal(hub(db,'g:tower-guest',Date.now()).operationSuggestions.zen.length,1);
});
check('old account Tower chunks backfill even after tickets are pruned; clocks remain unknown',db=>{
 const t=towerChunk(db,false,true);assert.equal(db.prepare('SELECT count(*) n FROM training_game_evidence').get()!.n,0);
 db.prepare('INSERT INTO runs(id,user_id,mode,value,score,correct,duration,created,rules) VALUES(?,?,?,?,?,?,?,?,?)').run(t.id,'old-account','zen',0,0,0,201,Date.now(),'t4');db.prepare('DELETE FROM tickets WHERE id=?').run(t.id);
 process.env.TRAINING_LIBRARY_ENABLED='1';const h=hub(db,who,Date.now()+1);assert.equal(h.operationSuggestions.zen.length,1);assert.equal(db.prepare('SELECT source FROM training_history_sources WHERE id=?').get(t.id)!.source,'verified-tower');assert.ok(historicalStartedAt(db,t.id));
});
check('historical unranked Tower streams stay excluded after ticket pruning',db=>{
 const t=towerChunk(db,false,true);db.prepare('INSERT INTO runs(id,user_id,mode,value,score,correct,duration,created,rules,ranked) VALUES(?,?,?,?,?,?,?,?,?,?)').run(t.id,'old-account','zen',0,0,0,201,Date.now(),'t4',0);db.prepare('DELETE FROM tickets WHERE id=?').run(t.id);
 process.env.TRAINING_LIBRARY_ENABLED='1';assert.equal(hub(db,who,Date.now()+1).operationSuggestions.zen.length,0);assert.equal(db.prepare('SELECT count(*) n FROM training_game_evidence').get()!.n,0);
});
check('five old full logs do not crowd newer compatible legacy plays out of the window',db=>{
 for(let i=0;i<5;i++)guest(db,'old-full-'+i,{start:now-2000000-i*120000,correct:true});
 event(db,'recent',{questions:[{n:1,skill:'C2',outcome:'wrong',ms:1000}]});
 const h=hub(db);assert.deepEqual(h.libraryHome.directions.map((d:any)=>d.id),['C2']);assert.equal(h.operationSuggestions.blitz[0].need.questions,1);
});
check('five newer correct legacy plays retire stale full-log needs by recency',db=>{
 for(let i=0;i<5;i++)guest(db,'old-errors-'+i,{start:now-2000000-i*120000});
 for(let i=0;i<5;i++)event(db,'recent-correct-'+i,{at:now-100000-i*120000,questions:[{n:1,skill:'C1',outcome:'correct',ms:1000}]});
 assert.equal(hub(db).libraryHome.directions.length,0);
});
check('one new full play and four legacy plays share five slots; stale full skills stay out',db=>{
 for(let i=0;i<5;i++)guest(db,'stale-'+i,{start:now-2000000-i*120000,skill:'C3',q:'101 − 19'});
 for(let i=0;i<4;i++)event(db,'legacy-'+i,{at:now-100000-i*120000,questions:[{n:1,skill:'C2',outcome:'wrong',ms:1000}]});
 const r=guest(db,'new-full');recordTrainingGame(db,who,'new-full',{...r,mode:'blitz'},false);
 const h=hub(db,who,Date.now()+1);assert.deepEqual(h.libraryHome.directions.map((d:any)=>d.id).sort(),['C1','C2']);assert.equal(h.operationSuggestions.blitz.find((g:any)=>g.libraryCourseId==='C2').need.questions,4);
});
check('a long Tower history cannot exhaust the legacy Blitz read budget',db=>{
 event(db,'older-blitz');for(let i=0;i<600;i++)event(db,'tower-telemetry-'+i,{mode:'zen',rules:'t4',at:now-1000-i});assert.equal(hub(db).libraryHome.directions[0].id,'C1');
});
console.log(JSON.stringify({status:'PASS',checks}));
