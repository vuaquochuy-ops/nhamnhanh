import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {emptyOwner} from './trainingEngine';
import {operationContentVersion} from './trainingOperationsContent';
import {initTraining,trainingRequest} from './training';
import {libraryData,libraryCommand,libraryState,libraryCompletion,libraryGoalKey,libraryEvidenceEligible,mergeLibraryOwners,LIBRARY_CONTENT,LIBRARY_POLICY,type LibraryOwner} from './trainingLibrary';
import {SMALL_DOMAIN_POLICY} from './practiceLibrary/assessment-policy.js';
import * as E from './practiceLibrary/engine.js';
import {RULESET} from '../src/engine/modes';
import {SKILLS} from '../src/engine/skills';
import {budgetMsForD} from '../src/engine/speed';
import {BLITZ_SELECTION_POLICY,BLITZ_NEED_THRESHOLD,wilson90,speedNeed,blitzRecommendations} from './trainingBlitz';
import {findQuestion} from './training';
process.env.APP_ENV='staging';let checks=0;
const expected:Record<string,[number,number]>={S1:[10,9],S3:[5,5],S5:[8,8],'SQ13-19':[7,7],'SQ20-29':[10,9],'SQ30-39':[10,9],'SQ40-50':[11,10],'ROOT6-12':[7,7],'ROOT13-19':[7,7],'ROOT20-25':[6,6],'ROOT26-35':[10,9],'ROOT36-50':[15,14]};
const check=(name:string,fn:()=>void)=>{fn();checks++;console.log('PASS',name)};
const goal=(id:string):any=>{const c=libraryData.courses.find((c:any)=>c.id===id);return {skill:c.questions[0].source,libraryCourseId:id,operationSourceSkill:c.questions[0].source,operationMethodId:c.method,mode:'accuracy',reason:'Synthetic finite-domain goal',meanMs:null,targetMs:null,milestones:[],stage:null}};
function player(id:string){let o=emptyOwner() as LibraryOwner,time=1_800_000_000_000;const record=()=>o.libraryV2!.sessions[id],state=()=>record().state;
 const act=(action:string,more:any={})=>{const r=o.libraryV2?.sessions[id];libraryCommand(o,{courseId:id,action,...(r?{revision:r.revision,epoch:r.epoch,token:r.state.runId}:{}),...more},++time,{blitz:[goal(id)]})};
 const answer=(kind='qualified')=>{act('BEGIN');if(kind==='assisted')act('HINT',{elapsed:10});if(kind==='interrupted')act('PAUSE',{elapsed:10});if(!state().active)act('BEGIN');const q=E.question(libraryData,state()),target=E.timing(libraryData,state()).target;time+=kind==='slow'?target:100;act('SUBMIT',{answer:String(kind==='wrong'?q.answer+100000:q.answer),elapsed:kind==='slow'?target:100});act('EXAM_NEXT')};
 const finish=(qualified=expected[id][0])=>{while(state().view==='run')answer(state().index<qualified?'qualified':'wrong')};
 act('OPEN');return {o:()=>o,record,state,act,answer,finish,reload:()=>{o=JSON.parse(JSON.stringify(o));act('OPEN')},setOwner:(next:LibraryOwner)=>o=next};
}
check('83 eligible courses, exact 12 approved thresholds and unchanged question/lesson bank',()=>{
 assert.equal(libraryData.courses.length,83);assert.equal(libraryData.courses.filter((c:any)=>!c.assessment.pending).length,83);
 assert.equal(libraryData.courses.reduce((n:number,c:any)=>n+c.questions.length,0),2932);
 for(const c of libraryData.courses){const e=expected[c.id];assert.equal(c.assessment.count,e?.[0]??20,c.id);assert.equal(c.assessment.minQualified,e?.[1]??18,c.id);assert.equal(c.assessment.pending,false);if(e)assert.equal(c.assessment.policyVersion,SMALL_DOMAIN_POLICY)}
 const raw=readFileSync(new URL('../src/training/library/learning-library.json',import.meta.url));assert.equal(createHash('sha256').update(raw).digest('hex'),'fcfefb55a3b442381e51ee24ae94de69bdcc75a97c7433e92cffedba90b18f32');
 for(const file of ['assessment-policy.js','assessment-policy.d.ts','engine.js'])assert.deepEqual(readFileSync(new URL('./practiceLibrary/'+file,import.meta.url)),readFileSync(new URL('../src/training/library/'+file,import.meta.url)));
});
check('all12 domains test every fact once, shuffle/reuse without widening and pass at the exact threshold',()=>{
 for(const [id,[n,min]]of Object.entries(expected)){const p=player(id);p.act('START',{phase:'exam',source:'guided',targetGame:'blitz'});assert.equal(p.state().questionOrder.length,n);assert.equal(new Set(p.state().questionOrder).size,n);assert.ok(p.state().questionOrder.includes(libraryData.courses.find((c:any)=>c.id===id).learnIndex));
  p.finish(min);assert.equal(p.state().examRows.filter((r:any)=>r.qualified).length,min);assert.equal(p.o().libraryV2!.completion[id].exam,true,id);assert.equal(p.o().libraryV2!.completion[id].assessmentPolicy,SMALL_DOMAIN_POLICY);assert.ok(p.o().libraryV2!.goalCutoffs[libraryGoalKey('blitz',id)]);
  p.act('START',{phase:'exam'});p.finish(0);assert.equal(p.o().libraryV2!.completion[id].exam,true,'failed retry preserves pass');
 }
});
check('one below each threshold fails and reaching the threshold never ends the assessment early',()=>{
 for(const [id,[n,min]]of Object.entries(expected)){const p=player(id);p.act('START',{phase:'exam'});p.finish(min-1);assert.equal(p.o().libraryV2!.completion[id].exam,false,id);const next=player(id);next.act('START',{phase:'exam'});for(let i=0;i<min;i++)next.answer();if(min<n){assert.equal(next.state().view,'run');assert.equal(!!next.o().libraryV2!.completion[id]?.exam,false)}next.finish();assert.equal(next.state().examRows.length,n)}
});
check('help, interruption and equality at timing target do not qualify, including tiny 5/5 domains',()=>{
 for(const kind of ['assisted','interrupted','slow']){const p=player('S3');p.act('START',{phase:'exam',source:'guided',targetGame:'blitz'});p.answer(kind);p.finish();assert.equal(p.state().examRows[0].qualified,false,kind);assert.equal(p.o().libraryV2!.completion.S3.exam,false);assert.deepEqual(p.o().libraryV2!.goalCutoffs,{})}
});
check('legacy pending exams and completed results keep their original rule; a fresh START can qualify',()=>{
 for(const id of Object.keys(expected)){const p=player(id);p.act('START',{phase:'exam',source:'guided',targetGame:'blitz'});delete p.state().assessment;p.reload();assert.equal(E.course(libraryData,p.state()).assessment.pending,true);p.finish();assert.equal(p.o().libraryV2!.completion[id].exam,false,id);assert.deepEqual(p.o().libraryV2!.goalCutoffs,{});assert.equal(E.course(libraryData,p.state()).assessment.pending,true);
  p.act('EXAM_NEXT');assert.equal(p.o().libraryV2!.completion[id].exam,false);p.act('PREP');assert.equal(E.course(libraryData,p.state()).assessment.pending,false);p.act('START',{phase:'exam'});p.finish();assert.equal(p.o().libraryV2!.completion[id].exam,true,id);
 }
});
check('legacy small completion/cutoff and operation passes cannot be retroactively converted',()=>{
 const o=emptyOwner() as LibraryOwner;libraryCommand(o,{courseId:'S1',action:'OPEN'},1);o.libraryV2!.completion.S1={learn:true,practice:true,exam:true};
 (o as any).operations={completions:{[operationContentVersion+'|S1|main|direct']:10,[operationContentVersion+'|M3|main|direct']:10}};
 const completion=libraryCompletion(o);assert.equal(completion.S1.exam,false);assert.equal(completion.S1.learn,true);assert.equal(completion.S1.practice,true);assert.equal(completion.M3.exam,true);
 o.libraryV2!.goalCutoffs[JSON.stringify([LIBRARY_CONTENT,'blitz','ROOT13-19',''])]=100;
 assert.equal(libraryEvidenceEligible(o,'blitz','S6','√289',50),true);o.libraryV2!.goalCutoffs[libraryGoalKey('blitz','ROOT13-19')]=100;assert.equal(libraryEvidenceEligible(o,'blitz','S6','√289',50),false);assert.equal(libraryEvidenceEligible(o,'blitz','S6','√529',50),true);assert.equal(libraryEvidenceEligible(o,'sprint','S6','√289',50),true);assert.equal(libraryEvidenceEligible(o,'blitz','S6','√289',101),true);
});
check('claim retains current small passes, rejects unversioned ones, and preserves old normal-course progress',()=>{
 const p=player('S3');p.act('START',{phase:'exam'});p.finish();const target=emptyOwner() as LibraryOwner;mergeLibraryOwners(target,p.o());assert.equal(libraryState(target).completion.S3.exam,true);
 const old=player('S1');old.o().libraryV2!.completion.S1={learn:true,practice:true,exam:true};old.o().libraryV2!.completion.M3={exam:true};mergeLibraryOwners(target,old.o());const c=libraryState(target).completion;assert.equal(c.S1.exam,false);assert.equal(c.S1.practice,true);assert.equal(c.M3.exam,true);assert.equal(c.S3.exam,true);
});
check('completed result replay cannot refresh a cutoff without a new assessment',()=>{
 const p=player('ROOT13-19');p.act('START',{phase:'exam',source:'guided',targetGame:'blitz'});p.finish();const key=libraryGoalKey('blitz','ROOT13-19'),cutoff=p.o().libraryV2!.goalCutoffs[key];p.act('EXAM_NEXT');assert.equal(p.o().libraryV2!.goalCutoffs[key],cutoff);
});
check('real Blitz root suggestion closes after new 7/7, reopens with new evidence; free pass stays separate',()=>{
 const db=new DatabaseSync(':memory:');initTraining(db);const who='g:small-policy-api';let time=1_800_000_000_000,seq=0,r:any;
 const evidence=(id:string,prompt:string)=>db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run(id,who,JSON.stringify({mode:'blitz',rules:RULESET.blitz,durationMs:0,log:[{q:prompt,skill:'S6',d:5,t:10,ms:10,correct:false,skipped:false}]}),1,time);
 evidence('first','√289');assert.equal((trainingRequest(db,who,null,++time,true) as any).libraryHome.directions[0].id,'ROOT13-19');
 const act=(action:string,more:any={})=>{const response:any=trainingRequest(db,who,{policyVersion:LIBRARY_POLICY,requestId:'small-policy-'+(++seq),courseId:'ROOT13-19',action,...(r?{revision:r.revision,epoch:r.epoch,token:r.state.runId}:{}),...more},++time);r=response.libraryV2.sessions['ROOT13-19'];return response};
 const pass=()=>{while(r.state.view==='run'){act('BEGIN');time+=100;act('SUBMIT',{answer:String(E.question(libraryData,r.state).answer),elapsed:100});act('EXAM_NEXT')}};
 act('OPEN',{source:'guided',targetGame:'blitz'});act('START',{phase:'exam'});pass();assert.equal(r.state.completion['ROOT13-19'].exam,true);assert.equal((trainingRequest(db,who,null,++time,true) as any).libraryHome.directions.length,0);
 time+=100;evidence('later','√324');assert.equal((trainingRequest(db,who,null,++time,true) as any).libraryHome.directions[0].id,'ROOT13-19');act('OPEN',{source:'free'});act('START',{phase:'exam'});pass();assert.equal((trainingRequest(db,who,null,++time,true) as any).libraryHome.directions[0].id,'ROOT13-19');
 assert.deepEqual((trainingRequest(db,'g:other-small-policy',null,time,true) as any).libraryV2.completion,{});db.close();
});
check('Blitz V1 freezes continuous T, max(A,T), threshold .05 and the approved numerical examples',()=>{
 assert.equal(BLITZ_SELECTION_POLICY,'blitz-balanced-selection-v1');assert.equal(BLITZ_NEED_THRESHOLD,.05);
 assert.ok(Math.abs(wilson90(2,10)-.06855798773753206)<1e-12);
 assert.ok(Math.abs(speedNeed(Array(10).fill(.5))-.39352901495829656)<1e-12);
 assert.ok(Math.abs(speedNeed(Array(10).fill(.025))-.01967645074791483)<1e-12);
 assert.equal(speedNeed(Array(10).fill(0)),0);
 assert.ok(Math.abs(speedNeed([0,0,.5,1])-(.5*wilson90(2,4)+.5*wilson90(1,4)))<1e-12);
});
check('real Blitz selection prioritizes repeated 80%-bar slowness over 2/10 errors and excludes 61%',()=>{
 const db=new DatabaseSync(':memory:');initTraining(db);const owner='g:blitz-policy-v1',now=1_800_000_000_000,log:any[]=[];
 for(const [id,ratio]of [['P2-75',.5],['M4',.8],['C6',.61]] as const){const c=libraryData.courses.find((c:any)=>c.id===id);c.questions.slice(0,10).forEach((q:any,i:number)=>{const d=SKILLS.find(s=>s.id===q.source)!.d;log.push({q:q.prompt,skill:q.source,d,t:100,ms:budgetMsForD(d)*ratio,correct:id!=='P2-75'||i>=2,skipped:false,timedOut:false})})}
 db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run('blitz-policy-v1',owner,JSON.stringify({mode:'blitz',rules:RULESET.blitz,durationMs:100,log}),1,now);
 const goals=blitzRecommendations(db,owner,now,emptyOwner(),findQuestion);assert.deepEqual(goals.map(g=>g.skill),['M4','P2']);for(const g of goals){assert.equal(g.selectionPolicyVersion,BLITZ_SELECTION_POLICY);assert.equal(g.need!.score,Math.max(g.need!.accuracy,g.need!.speed))}assert.ok(goals[0].need!.speed>goals[1].need!.accuracy);db.close();
});
console.log(JSON.stringify({status:'PASS',checks,eligible:83,finiteDomains:12}));
