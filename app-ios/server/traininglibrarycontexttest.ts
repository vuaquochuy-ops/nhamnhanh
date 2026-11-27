import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {emptyOwner} from './trainingEngine';
import {initTraining,trainingRequest} from './training';
import {libraryCommand,libraryState,libraryData,LIBRARY_POLICY,mergeLibraryOwners,type LibraryOwner} from './trainingLibrary';
import * as E from './practiceLibrary/engine.js';
import {RULESET} from '../src/engine/modes';
import {MASTERY_VERSION} from '../src/engine/sprintMastery';
process.env.APP_ENV='staging';let checks=0;
const check=(name:string,fn:()=>void)=>{fn();checks++;console.log('PASS',name)};
const goal:any={skill:'C6',libraryCourseId:'C6',operationSourceSkill:'C6',operationMethodId:'main',mode:'accuracy',reason:'Synthetic context regression',meanMs:null,targetMs:null,milestones:[],stage:null};
function player(){let o=emptyOwner() as LibraryOwner,time=1_800_000_000_000;const goals:any={sprint:[goal],blitz:[goal]};
 const record=()=>o.libraryV2!.sessions.C6,state=()=>record().state;
 const act=(action:string,more:any={})=>{const r=o.libraryV2?.sessions.C6;libraryCommand(o,{courseId:'C6',action,...(r?{revision:r.revision,epoch:r.epoch,token:r.state.runId}:{}),...more},++time,goals)};
 const finishExam=()=>{let guard=0;while(state().view==='run'){act('BEGIN');time+=100;act('SUBMIT',{answer:String(E.question(libraryData,state()).answer),elapsed:100});act('EXAM_NEXT');assert.ok(++guard<=20)}};
 const finishLearning=()=>{let guard=0;while(state().view==='run'){if(state().solved)act('NEXT');else{const task=E.task(libraryData,state());act('SUBMIT',{answer:String(task.value)})}assert.ok(++guard<200)}};
 act('OPEN');return {record,state,act,finishExam,finishLearning,owner:()=>o,setOwner:(v:LibraryOwner)=>o=v,reload:()=>{o=JSON.parse(JSON.stringify(o));act('OPEN')},cutoffs:()=>Object.keys(o.libraryV2!.goalCutoffs),snapshot:()=>libraryState(o,'C6').sessions.C6};
}
check('guided origin binds on entry, survives JSON/reload and all three phase starts without client guided state',()=>{
 const p=player();p.act('OPEN',{source:'guided',targetGame:'sprint'});const id=p.record().context!.id;
 assert.equal(p.snapshot().origin.source,'guided');assert.equal(p.snapshot().origin.targetGame,'sprint');
 p.reload();p.act('START',{phase:'learn'});p.finishLearning();p.reload();p.act('START',{phase:'practice'});p.finishLearning();p.reload();p.act('START',{phase:'exam'});p.finishExam();
 assert.equal(p.record().context!.id,id);assert.equal(p.owner().libraryV2!.completion.C6.exam,true);assert.equal(p.cutoffs().length,1);
});
check('active-exam reload preserves origin but keeps interrupted-answer timing exclusion',()=>{
 const p=player();p.act('OPEN',{source:'guided',targetGame:'sprint'});p.act('START',{phase:'exam'});p.act('BEGIN');p.reload();assert.equal(p.state().interrupted,true);
 p.act('RESUME_RUN');p.finishExam();assert.equal(p.state().examRows.filter((r:any)=>r.qualified).length,19);assert.equal(p.cutoffs().length,1);
});
check('catalog browsing and explicit resume preserve the existing guided session',()=>{
 const p=player();p.act('START',{phase:'practice',source:'guided',targetGame:'sprint'});const id=p.record().context!.id;
 p.act('PREP');p.act('OPEN',{source:'free'});assert.equal(p.record().context!.id,id);p.act('RESUME_RUN');p.finishLearning();p.act('START',{phase:'exam'});p.finishExam();assert.equal(p.cutoffs().length,1);
});
check('explicit new free start clears origin and stays free after reload/phase changes',()=>{
 const p=player();p.act('START',{phase:'practice',source:'guided',targetGame:'sprint'});p.act('OPEN',{source:'free'});p.reload();p.act('START',{phase:'practice'});p.finishLearning();p.reload();p.act('START',{phase:'exam'});p.finishExam();
 assert.equal(p.snapshot().origin.source,'free');assert.equal(p.owner().libraryV2!.completion.C6.exam,true);assert.equal(p.cutoffs().length,0);
});
check('continuing work in an already visible saved run also cancels the pending free-start intent',()=>{
 const p=player();p.act('START',{phase:'practice',source:'guided',targetGame:'sprint'});p.act('OPEN',{source:'free'});assert.equal(p.record().nextStartFree,true);
 p.act('SUBMIT',{answer:String(E.task(libraryData,p.state()).value)});assert.equal(p.record().nextStartFree,undefined);p.finishLearning();p.act('START',{phase:'exam'});p.finishExam();assert.equal(p.cutoffs().length,1);
});
check('lost legacy origin is not guessed from a current matching suggestion',()=>{
 const p=player();p.act('START',{phase:'practice',source:'guided',targetGame:'sprint'});delete p.record().context;p.reload();p.act('START',{phase:'exam'});p.finishExam();assert.equal(p.cutoffs().length,0);assert.equal(p.snapshot().origin.source,'free');
});
check('valid legacy saved context survives reload and upgrades when a fresh assessment starts',()=>{
 const p=player();p.act('START',{phase:'practice',source:'guided',targetGame:'sprint'});delete p.record().context!.id;delete p.record().context!.selectedAt;p.reload();p.act('START',{phase:'exam'});p.finishExam();assert.ok(p.record().context!.id);assert.equal(p.cutoffs().length,1);
});
check('selecting a goal cannot retroactively claim a free in-flight exam; a fresh pass can close it',()=>{
 const p=player();p.act('START',{phase:'exam'});p.act('BEGIN');p.act('SUBMIT',{answer:String(E.question(libraryData,p.state()).answer),elapsed:0});p.act('EXAM_NEXT');
 p.act('OPEN',{source:'guided',targetGame:'sprint'});p.finishExam();assert.equal(p.owner().libraryV2!.completion.C6.exam,true);assert.equal(p.cutoffs().length,0);
 p.act('START',{phase:'exam'});p.finishExam();assert.equal(p.cutoffs().length,1);
});
check('reselecting an unfinished goal resumes its assessment identity; reactivation cannot reuse an old result',()=>{
 const p=player();p.act('OPEN',{source:'guided',targetGame:'sprint'});const first=p.record().context!.id;p.act('START',{phase:'exam'});p.act('OPEN',{source:'guided',targetGame:'sprint'});assert.equal(p.record().context!.id,first);p.finishExam();
 const cutoff=Object.values(p.owner().libraryV2!.goalCutoffs)[0];p.act('OPEN',{source:'guided',targetGame:'sprint'});assert.notEqual(p.record().context!.id,first);p.act('EXAM_NEXT');assert.equal(Object.values(p.owner().libraryV2!.goalCutoffs)[0],cutoff);
});
check('new entry invalidates stale-tab commands and freezes the selected mode',()=>{
 const p=player();p.act('OPEN',{source:'guided',targetGame:'sprint'});const stale={revision:p.record().revision,epoch:p.record().epoch,token:p.state().runId};
 p.act('OPEN',{source:'guided',targetGame:'blitz'});assert.throws(()=>p.act('START',{phase:'exam',...stale}),(e:any)=>e.status===409);
 p.act('START',{phase:'exam'});p.finishExam();assert.ok(p.cutoffs()[0].includes('blitz'));assert.ok(!p.cutoffs()[0].includes('sprint'));
});
check('owner claim preserves saved origin and requires the destination epoch',()=>{
 const p=player();p.act('START',{phase:'practice',source:'guided',targetGame:'sprint'});const oldEpoch=p.record().epoch,next=emptyOwner() as LibraryOwner;mergeLibraryOwners(next,p.owner());p.setOwner(next);assert.notEqual(p.record().epoch,oldEpoch);assert.equal(p.snapshot().origin.targetGame,'sprint');p.act('START',{phase:'exam'});p.finishExam();assert.equal(p.cutoffs().length,1);
});
check('transactional API persists origin and retries guided entry idempotently across reopen/next phase/pass',()=>{
 const db=new DatabaseSync(':memory:');initTraining(db);const who='g:context-api',content=libraryData.courses.find((c:any)=>c.id==='C6');let time=1_800_000_000_000,seq=0,r:any;
 for(let n=0;n<2;n++)db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run('ctx-'+n,who,JSON.stringify({mode:'sprint',rules:RULESET.sprint,sprintTier:4,masteryVersion:MASTERY_VERSION,durationMs:1000,correct:0,penalty:0,log:[{q:content.questions[n].prompt,skill:'C6',d:3,ms:10,t:10,correct:false,skipped:false}]}),1,time-100+n);
 const body=(action:string,more:any={})=>({policyVersion:LIBRARY_POLICY,courseId:'C6',requestId:'context-regression-'+(++seq),action,...(r?{revision:r.revision,epoch:r.epoch,token:r.state.runId}:{}),...more});
 const act=(action:string,more:any={})=>{const response:any=trainingRequest(db,who,body(action,more),++time);r=response.libraryV2.sessions.C6;return response};
 const entry=body('OPEN',{source:'guided',targetGame:'sprint'}),first:any=trainingRequest(db,who,entry,++time);assert.deepEqual(trainingRequest(db,who,entry,++time),first);r=first.libraryV2.sessions.C6;assert.equal(r.origin.source,'guided');
 act('START',{phase:'practice'});act('OPEN');assert.equal(r.origin.targetGame,'sprint');act('START',{phase:'exam'});
 while(r.state.view==='run'){act('BEGIN');time+=100;act('SUBMIT',{answer:String(E.question(libraryData,r.state).answer),elapsed:100});act('EXAM_NEXT')}
 assert.equal(r.state.completion.C6.exam,true);const hub:any=trainingRequest(db,who,null,++time,true);assert.equal(hub.libraryHome.directions.length,0);assert.deepEqual((trainingRequest(db,'g:other-context',null,time,true) as any).libraryV2.completion,{});db.close();
});
console.log(JSON.stringify({status:'PASS',checks}));
