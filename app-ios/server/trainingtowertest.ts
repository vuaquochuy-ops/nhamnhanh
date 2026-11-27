import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {SKILLS} from '../src/engine/skills';
import {budgetMsForD} from '../src/engine/speed';
import {makeSampler,contract} from '../src/engine/towerContent';
import {initTraining,trainingRequest} from './training';
import {towerRecommendations,towerGoalKey} from './trainingTower';
import {extendedKey} from './trainingExtended';
import {wilson90,speedNeed} from './trainingBlitz';
import {operationContent} from './trainingOperationsContent';
import {emptyOwner} from './trainingEngine';
import {operationCommand,type OperationOwner} from './trainingOperations';
import {OPERATION_POLICY} from '../src/training/operationTypes';
process.env.APP_ENV='staging';
const db=new DatabaseSync(':memory:');initTraining(db);db.exec('CREATE TABLE guest_tickets(id TEXT PRIMARY KEY,started INTEGER,ranked INTEGER)');
const owner='g:tower-unit',now=1800000000000;
function sample(floor:number,slot:number,seed:number){const q=makeSampler(seed)(floor,slot),role=contract(floor).rows[slot-1].role;return {q:q.text,typed:q.answer,t:100,ms:4500,correct:true,skipped:false,timedOut:false,skill:q.source.split('→')[0],tower:{floor,slot,profile:q.profileId,task:q.task,band:q.band,role,attempt:0,budgetMs:q.seconds*1000,features:q.features}};}
function unique(floor:number,slot:number,n:number){const result=new Map<string,ReturnType<typeof sample>>();for(let seed=1;result.size<n&&seed<10000;seed++){const q=sample(floor,slot,seed);result.set(extendedKey(q.q),q);}assert.equal(result.size,n);return [...result.values()];}
function store(id:string,log:any[],start=now-1000,flags?:boolean[],who=owner,received=now){db.prepare('INSERT OR REPLACE INTO guest_tickets VALUES(?,?,1)').run(id,start);db.prepare('INSERT OR REPLACE INTO training_game_evidence VALUES(?,?,?,?,?)').run(id,who,JSON.stringify({mode:'zen',rules:'t4',durationMs:10000,log,...(flags?{trainingQuestionTiming:flags}:{})}),0,received);}
function clear(){db.exec('DELETE FROM training_game_evidence;DELETE FROM training_owners;DELETE FROM training_excluded_evidence;');}
const add=unique(1,1,12),mul=unique(1,2,12),div=unique(1,3,12);
store('mix',[...add.map((q,i)=>({...q,correct:i>=3})),...mul],now-1000,Array(24).fill(true));
let result=towerRecommendations(db,owner,now);assert.equal(result.selected.length,2);assert.equal(result.selected[0].reasonKind,'heart_loss');assert.equal(result.selected[1].reasonKind,'speed');assert.equal(result.selected[0].A,wilson90(3,12));assert.equal(result.selected[0].L,3);assert.equal(result.selected[0].firstAttemptCount,12);
const m=result.selected[1];assert.equal(m.T,speedNeed(m.evidenceRefs.map(q=>q.ms!<=q.benchmarkMs!?0:1-q.benchmarkMs!/q.ms!)));
store('mix',[...add.map((q,i)=>({...q,correct:i>=3})),...mul,...div.map(q=>({...q,correct:false}))],now-1000,Array(36).fill(true));
result=towerRecommendations(db,owner,now);assert.ok(result.selected.every(n=>n.reasonKind==='heart_loss'),'two errors beat speed');assert.equal(result.selected.length,2);
clear();store('below',mul.map(q=>({...q,ms:Math.round(.6*budgetMsForD(SKILLS.find(s=>s.id===q.skill)!.d)/.98)})),now-1000,Array(12).fill(true));result=towerRecommendations(db,owner,now);assert.equal(result.selected.length,0,'T below .05 does not fill');
clear();store('unknown',add.map(q=>({...q,correct:false})));result=towerRecommendations(db,owner,now);assert.equal(result.selected.length,1);assert.equal(result.selected[0].T,null,'missing timing only removes speed');
clear();store('timeouts',add.slice(0,3).map(q=>({...q,correct:false,timedOut:true})),now-1000,[true,false,true]);result=towerRecommendations(db,owner,now);assert.equal(result.selected[0].timedOut,2);assert.equal(result.coverage.interruptedTimeout,1);
clear();store('duplicates',[{...add[0],correct:false},{...add[0],correct:true}],now-1000,[true,true]);result=towerRecommendations(db,owner,now);assert.ok(result.selected.every(n=>n.L===0),'newest fact wins');assert.equal(result.coverage.deduplicated,1);
clear();store('inverse-small',unique(1,7,4).map(q=>({...q,correct:false})));result=towerRecommendations(db,owner,now);assert.equal(result.selected.length,0);assert.ok(result.unavailableNeeds.length>=1,'inverse tables cannot route into division');
clear();let inverse:ReturnType<typeof sample>[]=[];for(let floor=8;floor<40&&!inverse.length;floor++)if(contract(floor).rows[6].task==='inverse'){const rows=unique(floor,7,4);if(rows.every(q=>q.typed>=12&&q.typed<=29))inverse=rows;}
assert.ok(inverse.length);store('inverse-authored',inverse.map(q=>({...q,correct:false})));result=towerRecommendations(db,owner,now);assert.equal(result.selected[0].itemId,'X4');
clear();for(let i=0;i<7;i++)store('run-'+i,add.slice(i,i+1).map(q=>({...q,correct:false})),now-7000+i*1000,undefined,owner,now-i);
result=towerRecommendations(db,owner,now);assert.deepEqual(result.windowRunIds,['run-6','run-5','run-4','run-3','run-2'],'start beats upload time');
db.prepare('INSERT INTO training_excluded_evidence VALUES(?,?)').run('run-6','test');result=towerRecommendations(db,owner,now);assert.equal(result.windowRunIds[0],'run-5');assert.equal(result.windowRunIds.at(-1),'run-1');
for(let i=0;i<110;i++)db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run('blitz-'+i,owner,JSON.stringify({mode:'blitz',rules:'b8',log:[]}),0,now);
assert.equal(towerRecommendations(db,owner,now).windowRunIds.length,5,'no mixed-mode 100 cap');assert.equal(towerRecommendations(db,'g:someone-else',now).selected.length,0);
clear();store('primary',add.slice(0,5).map(q=>({...q,correct:false})));result=towerRecommendations(db,owner,now);const goal=result.suggestions[0],scope=result.selected[0];
assert.equal(towerRecommendations(db,owner,now,{[towerGoalKey(scope.scopeKey,scope.methodId!)]:now}).selected.length,0);
assert.equal(towerRecommendations(db,owner,now,{[towerGoalKey(scope.scopeKey,'other-method')]:now}).selected.length,1);
const state:OperationOwner=emptyOwner();let time=now+10000,seq=0;
function act(action:any,extra:any={}){const s=state.operations?.active;operationCommand(state,{policyVersion:OPERATION_POLICY,requestId:'tower-'+(++seq),action,sessionId:s?.id,revision:s?.revision,questionId:s?.batches[s.stageIndex]?.[s.index]?.id,...extra},time,[goal]);}
act('start',{skill:goal.skill,targetGame:'zen',source:'guided'});assert.equal(state.operations!.active!.targetGame,'zen');
act('begin_stage');for(let i=0;i<20;i++){act('present');const s=state.operations!.active!,q=s.batches[s.stageIndex][s.index];time+=100;act('answer',{answer:i<2?'99999999':String(q.answer),elapsedMs:100,timingValid:true});act('next');}
assert.equal(state.operations!.active!.result!.qualified,18);assert.equal(state.operations!.active!.result!.passed,true);assert.equal(state.operations!.goalCutoffs![towerGoalKey(scope.scopeKey,scope.methodId!)],time);
db.prepare('INSERT INTO training_owners VALUES(?,?)').run(owner,JSON.stringify(state));assert.equal(trainingRequest(db,owner,null,time,true).operationSuggestions!.zen!.length,0);
store('new-after-pass',add.slice(0,5).map(q=>({...q,correct:false})),time+1000,undefined,owner,time+2000);assert.equal(trainingRequest(db,owner,null,time+2000,true).operationSuggestions!.zen!.length,1);
clear();const percent=unique(8,7,20);assert.equal(contract(8).rows[6].task,'ratio');store('percent',percent.map(q=>({...q,correct:false})));result=towerRecommendations(db,owner,now);assert.ok(result.selected.length>0);for(const n of result.selected)assert.equal(new Set(n.evidenceRefs.map(q=>/^(\d+)%/.exec(q.prompt)?.[1])).size,1,'percent methods cannot dilute each other');
const percentPrimary=result.selected[0];const percentAfter=towerRecommendations(db,owner,now,{[towerGoalKey(percentPrimary.scopeKey,percentPrimary.methodId!)]:now});assert.ok(percentAfter.selected.every(n=>n.methodId!==percentPrimary.methodId));assert.ok(percentAfter.selected.length>0,'another percent method remains after primary completion');
clear();const profiles=[];for(const floor of [1,8,20,30,40,60,80,100])for(let slot=1;slot<=9;slot++)for(let seed=1;seed<=3;seed++)profiles.push(sample(floor,slot,seed));store('all-profiles',profiles,now-1000,profiles.map(()=>true));result=towerRecommendations(db,owner,now);assert.equal(result.coverage.invalidScope,0,'all frozen t4 profiles parse');
clear();store('excluded-test',add.map(q=>({...q,correct:false})));db.prepare('UPDATE guest_tickets SET ranked=0 WHERE id=?').run('excluded-test');assert.equal(towerRecommendations(db,owner,now).selected.length,0);
clear();store('no-start',add.map(q=>({...q,correct:false})));db.prepare('DELETE FROM guest_tickets WHERE id=?').run('no-start');assert.equal(towerRecommendations(db,owner,now).coverage.missingStart,1);
console.log('PASS Tower selector: error-first/fill, both .05 gates, exact integral, timing/timeout, dedup, inverse mapping, five starts/exclusion/no cap, owner isolation, scoped cutoff, zen 18/20 guided completion/reactivation.');db.close();
