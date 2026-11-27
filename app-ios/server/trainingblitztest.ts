import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {catalog,command,emptyOwner,start,sessionKey,rowSpeedTarget,CONTENT_VERSION,type Owner} from './trainingEngine';
import {blitzRecommendations,sharedCredits,speedNeed,wilson90} from './trainingBlitz';
import {findQuestion,initTraining,trainingRequest,claimTraining,recordTrainingGame} from './training';
import type {Command,Suggestion} from '../src/training/types';

process.env.APP_ENV='staging';
let clock=1_800_000_000_000,seq=0,checks=0;
function test(name:string,fn:()=>void){fn();checks++;console.log('PASS',name);}
function act(o:Owner,action:Command['action'],extra:Partial<Command>={}) {
 const s=o.session!;command(o,{requestId:`test-${++seq}`,sessionId:s.id,revision:s.revision,
 questionId:s.question?.id,action,...extra},clock);
}
function answer(o:Owner,ms:number,right=true,valid=true){
 if(o.session!.phase==='stage_ready')act(o,'begin_stage');
 act(o,'present');clock+=Math.max(1,ms);
 act(o,'answer',{answer:right?String(o.session!.question!.answer):'99999999',elapsedMs:ms,timingValid:valid});act(o,'next');
}
function begin(skill='C8',source:'free'|'guided'='free',mode:'accuracy'|'speed'='speed',credits:string[]=[]) {
 const o=emptyOwner(),item=catalog.find(x=>x.id===skill)!;
 const suggestion:Suggestion={targetGame:'blitz',skill,mode,stage:item.stages[0].id,
 reason:'Synthetic test',meanMs:null,targetMs:item.blitzBenchmark?.targetMs??null,
 milestones:[],credits};
 start(o,{requestId:`start-${++seq}`,action:'start',source,skill,mode,
 stage:item.stages[0].id,targetGame:'blitz',flowVersion:2},`session-${++seq}`,clock,[suggestion]);
 return o;
}
test('65 compatible Blitz targets, mixed-root scope explicit, Sprint targets unchanged',()=>{
 assert.equal(catalog.filter(x=>x.blitzBenchmark).length,65);
 assert.equal(catalog.find(x=>x.id==='S2')!.blitzBenchmark!.questionTargets!['√169'].targetMs,7800);
 assert.equal(catalog.find(x=>x.id==='C8')!.benchmark!.targetMs,3670);
 assert.equal(catalog.find(x=>x.id==='C8')!.blitzBenchmark!.targetMs,6240);
 assert.equal(catalog.find(x=>x.id==='P2')!.blitzBenchmark!.targetMs,4680);
 assert.ok(catalog.find(x=>x.id==='X1')!.blitzBenchmark);
 assert.ok(begin('S2').session!.benchmark!.contentLabel);
});
test('all 65 forms complete a valid 8-question Blitz batch',()=>{
 for(const item of catalog.filter(x=>x.blitzBenchmark)){
  const o=begin(item.id);assert.equal(o.session!.questions.length,8,item.id);
  for(let i=0;i<8;i++)answer(o,rowSpeedTarget(o.session!.benchmark!,o.session!.question!.prompt)-1);
  assert.equal(o.session!.result!.outcome,'speed_pass',item.id);
  assert.equal(o.session!.result!.withinTarget,8);
 }
});
test('joint 7/8 passes; two slow answers fail despite a fast mean',()=>{
 const pass=begin();for(let i=0;i<8;i++)answer(pass,5000,i<7);
 assert.equal(pass.session!.result!.outcome,'speed_pass');
 assert.equal(pass.session!.result!.withinTarget,7);
 const slow=begin();for(let i=0;i<8;i++)answer(slow,i<6?100:7000);
 assert.ok(slow.session!.result!.meanMs!<6240);
 assert.equal(slow.session!.result!.outcome,'too_slow');
 assert.equal(slow.session!.result!.withinTarget,6);
 const wrong=begin();for(let i=0;i<8;i++)answer(wrong,100,i<6);
 assert.equal(wrong.session!.result!.outcome,'insufficient_accuracy');
});
test('exact 60% does not pass, one slow answer tolerated, invalid clock cannot grant speed',()=>{
 const edge=begin();for(let i=0;i<8;i++)answer(edge,6240);
 assert.equal(edge.session!.result!.withinTarget,0);assert.equal(edge.session!.result!.outcome,'too_slow');
 const one=begin();for(let i=0;i<8;i++)answer(one,i===7?6240:6239);
 assert.equal(one.session!.result!.outcome,'speed_pass');
 const invalid=begin();for(let i=0;i<8;i++)answer(invalid,1000,true,i!==7);
 assert.equal(invalid.session!.result!.correct,8);assert.equal(invalid.session!.result!.outcome,'timing_invalid');
});
test('learning credits skip proven types and automatically continue to frozen Blitz speed',()=>{
 const item=catalog.find(i=>i.id==='C8')!,known=item.stages[0].types;
 const o=begin('C8','guided','accuracy',known);
 assert.equal(o.session!.stage,'B');assert.equal(o.session!.route!.phase,'learn');
 let n=0;while(o.session!.mode!=='speed'&&n++<30)answer(o,1000);
 assert.equal(o.session!.mode,'speed');assert.equal(o.session!.benchmark!.targetMs,6240);
 assert.equal(o.session!.phase,'stage_ready');assert.equal(Object.keys(o.goalCompletedAt??{}).length,0);
 for(let i=0;i<8;i++)answer(o,5000);
 assert.equal(o.session!.result!.outcome,'speed_pass');
 assert.ok(o.goalCompletedAt![`blitz|C8|${CONTENT_VERSION}`]);
 assert.ok(!o.completions[`guided|C8|speed|${CONTENT_VERSION}`],'no Sprint speed certificate');
});
test('target-specific save keys and frozen targets survive JSON and leave/resume',()=>{
 const o=begin();const before=JSON.stringify(o.session!.benchmark);act(o,'leave');
 assert.ok(Object.keys(o.saved!)[0].endsWith('|blitz'));
 start(o,{requestId:'resume-123',action:'start',skill:'C8',source:'free',mode:'speed',targetGame:'blitz',flowVersion:2},'unused',clock);
 assert.equal(JSON.stringify(o.session!.benchmark),before);
 const restored=JSON.parse(JSON.stringify(o)) as Owner;
 assert.notEqual(sessionKey(restored.session!),sessionKey({...restored.session!,targetGame:'sprint'}));
 assert.equal(restored.session!.targetGame,'blitz');
});
test('Wilson and continuous delay scoring match the agreed examples',()=>{
 assert.ok(wilson90(1,100)<0.05);assert.ok(wilson90(1,1)>0.05);
 assert.ok(wilson90(2,2)>wilson90(3,30));assert.ok(wilson90(4,4)>wilson90(3,30));
 assert.ok(Math.abs(speedNeed([1,1,...Array(8).fill(0)])-wilson90(2,10))<1e-12);
 assert.ok(Math.abs(speedNeed([1,1,...Array(8).fill(0.0001)])-speedNeed([1,1,...Array(8).fill(0)]))<0.001);
});
const db=new DatabaseSync(':memory:');initTraining(db);
function run(owner:string,id:string,created:number,log:any[],mode='blitz',timing=true){
 db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run(id,owner,JSON.stringify({mode,
 rules:mode==='sprint'?'s7':mode==='zen'?'t4':'b8',durationMs:60000,log}),+timing,created);
}
const q=(text:string,skill:string,correct:boolean,ms=1000)=>({q:text,skill,correct,ms});
test('selector compares accuracy/speed, max two, rare errors stay below threshold',()=>{
 const who='synthetic-selector';
 run(who,'selector-1',clock,[q('24 × 11','M4',true,5500),q('35 × 11','M4',true,5500),q('57 × 11','M4',true,5500),
 q('7 + 8','C1',false),q('Dư của 47 ÷ 6','D3',false),q('Dư của 53 ÷ 7','D3',false)]);
 const got=blitzRecommendations(db,who,clock,emptyOwner(),findQuestion);
 assert.equal(got.length,2);assert.ok(got.every(g=>!g.contentPending));assert.ok(got.some(g=>g.skill==='D3'));
 assert.ok(got.every(g=>g.targetGame==='blitz'&&g.need!.score>=0.05));
 assert.deepEqual(blitzRecommendations(db,'not-owner',clock,emptyOwner(),findQuestion),[]);
 const hundred=[];for(let i=0;i<100;i++)hundred.push(q(`${100+i} + ${11+i%8}`,'C8',i!==0,1000));
 run('rare','rare-1',clock,hundred);
 assert.deepEqual(blitzRecommendations(db,'rare',clock,emptyOwner(),findQuestion),[]);
});
test('five recent Blitz plays globally, no 7-day gate, exclusions and post-training start cutoff',()=>{
 const who='synthetic-window';
 run(who,'old-error',clock-10000,[q('7 + 8','C1',false)]);
 for(let i=0;i<5;i++)run(who,`new-${i}`,clock-i,[q('3 + 3','C1',true)]);
 assert.deepEqual(blitzRecommendations(db,who,clock,emptyOwner(),findQuestion),[]);
 run('older','older-1',clock-9*86400000,[q('7 + 8','C1',false)]);
 assert.equal(blitzRecommendations(db,'older',clock,emptyOwner(),findQuestion).length,1);
 const state=emptyOwner();state.goalCompletedAt={[`blitz|C1|${CONTENT_VERSION}`]:clock-30000};
 run('cutoff','during-before-finish',clock,[q('7 + 8','C1',false)]);
 assert.deepEqual(blitzRecommendations(db,'cutoff',clock,state,findQuestion),[],'play began before completion');
 run('cutoff','after-finish',clock+60001,[q('6 + 8','C1',false)]);
 assert.equal(blitzRecommendations(db,'cutoff',clock+60001,state,findQuestion).length,1);
 db.prepare('INSERT INTO training_excluded_evidence VALUES(?,?)').run('after-finish','synthetic exclusion');
 assert.deepEqual(blitzRecommendations(db,'cutoff',clock+60001,state,findQuestion),[]);
});
test('one interrupted answer excludes only its timing and keeps its correctness',()=>{
 const who='synthetic-interruption';
 const data={mode:'blitz',rules:'b8',durationMs:60000,
  log:[q('24 × 11','M4',true,7000),q('35 × 11','M4',true,5500),q('57 × 11','M4',true,5500)],
  trainingQuestionTiming:[false,true,true]} as unknown as import('../src/engine/modes').RunResult;
 recordTrainingGame(db,who,'interrupted-run',data,false);
 const g=blitzRecommendations(db,who,Date.now(),emptyOwner(),findQuestion)[0];
 assert.equal(g.need!.questions,3);assert.equal(g.need!.errors,0);
 assert.equal(g.need!.timed,2);assert.equal(g.need!.ngu,0);
});
test('entry combines exact types across modes; later error overrides only its type; free selection grants none',()=>{
 run('shared','shared-sprint',clock-3000,[q('23 × 11','M4',true)],'sprint');
 run('shared','shared-blitz',clock-2000,[q('40 × 11','M4',true)]);
 assert.deepEqual(new Set(sharedCredits(db,'shared','M4',emptyOwner(),findQuestion,clock)),new Set(['A1','A2']));
 run('shared','shared-new-error',clock-1000,[q('24 × 11','M4',false)]);
 assert.deepEqual(sharedCredits(db,'shared','M4',emptyOwner(),findQuestion,clock),['A2']);
 const free=begin('M4','free','accuracy',['A1','A2']);assert.deepEqual(free.session!.completed,[]);
});
test('authenticated request target is server-resolved, idempotent and owner-isolated',()=>{
 const request:Command={requestId:'request-blitz-123',action:'start',source:'free',mode:'speed',skill:'C8',targetGame:'blitz',flowVersion:2};
 const first=trainingRequest(db,'api-owner',request,clock,true);
 assert.equal(first.session!.targetGame,'blitz');assert.equal(first.session!.benchmark!.targetMs,6240);
 assert.deepEqual(trainingRequest(db,'api-owner',request,clock+100,true),JSON.parse(JSON.stringify(first)),'Idempotent responses match their JSON wire representation');
 assert.throws(()=>trainingRequest(db,'api-owner',{...request,targetGame:'sprint'},clock,true),/Mã thao tác/);
 assert.equal(trainingRequest(db,'other-api-owner',null,clock,true).session,null);
});
test('account claim keeps latest shared evidence and independent target cutoff',()=>{
 const from=emptyOwner(),to=emptyOwner();from.goalCompletedAt={one:10};to.goalCompletedAt={one:20};
 from.skillEvidence={a:{at:30,correct:true}};to.skillEvidence={a:{at:20,correct:false}};
 db.prepare('INSERT INTO training_owners VALUES(?,?)').run('claim-from',JSON.stringify(from));
 db.prepare('INSERT INTO training_owners VALUES(?,?)').run('claim-to',JSON.stringify(to));
 claimTraining(db,'claim-from','claim-to');
 const merged=JSON.parse(String(db.prepare('SELECT state FROM training_owners WHERE owner=?').get('claim-to')!.state)) as Owner;
 assert.equal(merged.goalCompletedAt!.one,20);assert.equal(merged.skillEvidence!.a.correct,true);
});
db.close();console.log(`${checks} Blitz practice acceptance groups passed`);
