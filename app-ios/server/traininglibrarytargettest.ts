import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {makeSampler,contract} from '../src/engine/towerContent';
import {initTraining,trainingRequest} from './training';
import {towerRecommendations} from './trainingTower';
import {emptyOwner} from './trainingEngine';
import {extendedKey} from './trainingExtended';
import {LIBRARY_POLICY,LIBRARY_CONTENT,libraryData,libraryCourseFor,libraryDirections,libraryCommand,libraryEvidenceEligible,type LibraryOwner} from './trainingLibrary';
import * as E from './practiceLibrary/engine.js';

process.env.APP_ENV='staging';
const db=new DatabaseSync(':memory:');initTraining(db);
db.exec('CREATE TABLE guest_tickets(id TEXT PRIMARY KEY,started INTEGER,ranked INTEGER)');
const owner='g:target-identity',now=1_800_000_000_000;let checks=0,seq=0,time=now+10000;
const check=(name:string,fn:()=>void)=>{fn();checks++;console.log('PASS',name)};
function sample(floor:number,slot:number,seed:number){const q=makeSampler(seed)(floor,slot);return {q:q.text,typed:q.answer,t:100,ms:4500,correct:false,skipped:false,timedOut:false,skill:q.source.split('→')[0],tower:{floor,slot,profile:q.profileId,task:q.task,band:q.band,role:contract(floor).rows[slot-1].role,attempt:0,budgetMs:q.seconds*1000,features:q.features}};}
function unique(floor:number,slot:number){const rows=new Map<string,ReturnType<typeof sample>>();for(let seed=1;rows.size<4&&seed<10000;seed++){const q=sample(floor,slot,seed);rows.set(extendedKey(q.q),q)}assert.equal(rows.size,4);return [...rows.values()]}
function store(id:string,log:ReturnType<typeof sample>[],start=now-1000){db.prepare('INSERT OR REPLACE INTO guest_tickets VALUES(?,?,1)').run(id,start);db.prepare('INSERT OR REPLACE INTO training_game_evidence VALUES(?,?,?,?,?)').run(id,owner,JSON.stringify({mode:'zen',rules:'t4',durationMs:10000,log}),0,start+1000)}
const home=()=>trainingRequest(db,owner,null,++time,true) as any;
function apiPlayer(id:string){let r:any;const act=(action:string,extra:any={})=>{const response:any=trainingRequest(db,owner,{policyVersion:LIBRARY_POLICY,requestId:'identity-'+(++seq),courseId:id,action,...(r?{revision:r.revision,epoch:r.epoch,token:r.state.runId}:{}),...extra},++time);r=response.libraryV2.sessions[id];return r};
 return {act,state:()=>r.state,pass:(guided=false)=>{act('OPEN');act('START',{phase:'exam',...(guided?{source:'guided',targetGame:'zen'}:{})});while(r.state.view==='run'){act('BEGIN');time+=100;act('SUBMIT',{answer:String(E.question(libraryData,r.state).answer),elapsed:100});act('EXAM_NEXT')}assert.equal(r.state.completion[id].exam,true)}}}
let inverse:ReturnType<typeof sample>[]=[];
for(let floor=8;floor<40&&!inverse.length;floor++)if(contract(floor).rows[6].task==='inverse'){const rows=unique(floor,7);if(rows.every(q=>q.typed>=12&&q.typed<=29))inverse=rows}
assert.ok(inverse.length);assert.equal(inverse[0].skill,'D4');store('inverse',inverse);
let scope:string;
check('real Tower inverse keeps D4 provenance and resolves X4 through the library',()=>{
 const goal=towerRecommendations(db,owner,time).suggestions[0];scope=goal.tower!.scopeKey;
 assert.equal(goal.skill,'X4');assert.equal(goal.operationSourceSkill,'D4');assert.equal(goal.operationTargetSkill,'X4');
 const rows=home().libraryHome.directions;assert.deepEqual(rows.map((r:any)=>r.id),['X4']);
 assert.deepEqual(rows[0].goals.zen.target,{sourceSkill:'D4',skill:'X4',courseId:'X4',method:goal.operationMethodId,scope});
});
check('wrong source, unsupported domain and mismatched explicit course cannot fall back to division',()=>{
 assert.equal(libraryCourseFor('D4',inverse[0].q),null);assert.equal(libraryCourseFor('X4','? × 3 = 300'),null);
 const valid=towerRecommendations(db,owner,time).suggestions[0];
 for(const goal of [{...valid,operationTargetSkill:'D4',tower:{...valid.tower!,targetSkill:'D4'}},{...valid,libraryCourseId:'D4'},{...valid,operationMethodId:'other-method'},{...valid,tower:{...valid.tower!,evidenceRefs:[{...valid.tower!.evidenceRefs[0],prompt:'? × 3 = 300'}]}}]){
  const h=libraryDirections({zen:[goal]});assert.equal(h.directions.length,0);assert.equal(h.unavailable.length,1);
 }
 const small=unique(1,7);store('unsupported-small',small);
 const unavailable=towerRecommendations(db,owner,time);assert.ok(unavailable.unavailableNeeds.length>0);assert.ok(home().libraryHome.directions.every((r:any)=>r.id==='X4'));
});
check('guided API rejects opening D4 for a selected X4 need',()=>{
 const p=apiPlayer('D4');p.act('OPEN');assert.throws(()=>p.act('START',{phase:'exam',source:'guided',targetGame:'zen'}),(e:any)=>e.status===409);
});
check('a real D4 pass grants only D4 completion and leaves X4 need active',()=>{
 apiPlayer('D4').pass();assert.ok(home().libraryHome.directions.some((r:any)=>r.id==='X4'));
});
check('old erroneous D4 cutoff cannot hide inverse X4 evidence; new cutoff uses exact target/mode/scope',()=>{
 const o=emptyOwner() as LibraryOwner;libraryCommand(o,{action:'OPEN',courseId:'D4'},now);
 o.libraryV2!.goalCutoffs[JSON.stringify([LIBRARY_CONTENT,'zen','D4',scope])]=time;
 assert.equal(libraryEvidenceEligible(o,'zen','D4',inverse[0].q,now,scope,'X4'),true);
 const key=JSON.stringify([LIBRARY_CONTENT,'zen','X4',scope]);o.libraryV2!.goalCutoffs[key]=time;
 assert.equal(libraryEvidenceEligible(o,'zen','D4',inverse[0].q,now,scope,'X4'),false);
 assert.equal(libraryEvidenceEligible(o,'blitz','D4',inverse[0].q,now,scope,'X4'),true);
 assert.equal(libraryEvidenceEligible(o,'zen','D4',inverse[0].q,now,scope+'-other','X4'),true);
 assert.equal(libraryEvidenceEligible(o,'zen','D4',inverse[0].q,time+1,scope,'X4'),true);
 const persisted=JSON.parse(String(db.prepare('SELECT state FROM training_owners WHERE owner=?').get(owner)!.state));
 persisted.libraryV2.goalCutoffs[JSON.stringify([LIBRARY_CONTENT,'zen','D4',scope])]=time;
 db.prepare('UPDATE training_owners SET state=? WHERE owner=?').run(JSON.stringify(persisted),owner);
 assert.ok(home().libraryHome.directions.some((r:any)=>r.id==='X4'));
});
check('passing X4 closes the selected need and a later matching error reopens it',()=>{
 apiPlayer('X4').pass(true);assert.ok(home().libraryHome.directions.every((r:any)=>r.id!=='X4'));
 store('after-pass',inverse,time+1000);time+=2000;assert.ok(home().libraryHome.directions.some((r:any)=>r.id==='X4'));
});
check('legacy in-flight wrong D4 context retains earned completion without writing a goal cutoff',()=>{
 const o=emptyOwner() as LibraryOwner;let t=now;
 libraryCommand(o,{courseId:'D4',action:'OPEN'},++t);
 const act=(action:string,more:any={})=>{const r=o.libraryV2!.sessions.D4;libraryCommand(o,{courseId:'D4',action,revision:r.revision,epoch:r.epoch,token:r.state.runId,...more},++t)};
 act('START',{phase:'exam'});o.libraryV2!.sessions.D4.context={mode:'zen',source:'D4',scope,method:'main'};
 while(o.libraryV2!.sessions.D4.state.view==='run'){act('BEGIN');t+=100;act('SUBMIT',{answer:String(E.question(libraryData,o.libraryV2!.sessions.D4.state).answer),elapsed:100});act('EXAM_NEXT')}
 assert.equal(o.libraryV2!.completion.D4.exam,true);assert.deepEqual(o.libraryV2!.goalCutoffs,{});
});
check('direct D4 still routes to D4 and all 2932 authored facts keep their course',()=>{
 db.exec('DELETE FROM training_game_evidence; DELETE FROM training_owners');
 let direct:ReturnType<typeof sample>[]=[];
 for(let floor=1;floor<40&&!direct.length;floor++){const rows=unique(floor,3);if(rows.every(q=>q.skill==='D4'))direct=rows}
 assert.ok(direct.length);store('direct',direct,time-1000);assert.deepEqual(home().libraryHome.directions.map((r:any)=>r.id),['D4']);
 apiPlayer('D4').pass(true);assert.equal(home().libraryHome.directions.length,0);
 let facts=0;for(const c of libraryData.courses)for(const q of c.questions){assert.equal(libraryCourseFor(q.source,q.prompt,c.method)?.id,c.id);facts++}assert.equal(facts,2932);
});
db.close();console.log(JSON.stringify({status:'PASS',checks}));
