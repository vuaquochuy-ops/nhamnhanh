import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {operationContent,operationContentVersion} from './trainingOperationsContent';
import {operationGoalKey,operationGoalCutoffs,operationEvidenceFilter} from './trainingOperationGoals';
import {operationCommand,type OperationOwner} from './trainingOperations';
import {CONTENT_VERSION,emptyOwner} from './trainingEngine';
import {trainingRequest,initTraining} from './training';
import {OPERATION_POLICY} from '../src/training/operationTypes';
import {RULESET} from '../src/engine/modes';
import {MASTERY_VERSION} from '../src/engine/sprintMastery';
process.env.APP_ENV='staging';let now=1800000000000,seq=0;
const methods=operationContent.flatMap(item=>item.methods.map(method=>({item,method}))),multi=operationContent.filter(i=>i.methods.length>1);
let matrix=0;
for(const completed of methods)for(const mode of ['sprint','blitz'] as const){
 const o:OperationOwner=emptyOwner();o.operations={active:null,saved:{},exposures:{},completions:{},goalCutoffs:{[operationGoalKey(mode,completed.item.view.id,completed.method.id)]:now}};
 const eligible=operationEvidenceFilter(operationGoalCutoffs(o));
 for(const other of methods)for(const t of [...new Map(other.method.targets.map(t=>[t.sourceSkill??other.item.view.id,t])).values()]){
  const skill=t.sourceSkill??other.item.view.id,same=completed.item===other.item&&completed.method===other.method;
  assert.equal(eligible(mode,skill,t.prompt,t.answer,now-1),!same,`${completed.item.view.id}/${completed.method.id} must not suppress ${other.item.view.id}/${other.method.id}`);
  assert.equal(eligible(mode==='sprint'?'blitz':'sprint',skill,t.prompt,t.answer,now-1),true);
  assert.equal(eligible(mode,skill,t.prompt,t.answer,now+1),true);matrix++;
 }
 const old=operationEvidenceFilter(operationGoalCutoffs({...o,operations:{...o.operations!,goalCutoffs:{[operationGoalKey(mode,completed.item.view.id,completed.method.id,'old-version')]:now}}}));
 const t=completed.method.targets[0];assert.equal(old(mode,t.sourceSkill??completed.item.view.id,t.prompt,t.answer,now-1),true);
}
console.log(`PASS matrix: ${methods.length} methods/${operationContent.length} items, ${matrix} source-branch comparisons, mode/version isolation, grouped members, new-play reactivation.`);
function store(db:DatabaseSync,who:string,o:OperationOwner){db.prepare('INSERT INTO training_owners VALUES(?,?) ON CONFLICT(owner) DO UPDATE SET state=excluded.state').run(who,JSON.stringify(o));}
function evidence(db:DatabaseSync,who:string,mode:'sprint'|'blitz',targets:any[],created:number,id:string){
 const run={mode,rules:RULESET[mode],sprintTier:1,masteryVersion:MASTERY_VERSION,durationMs:100,correct:0,penalty:0,log:targets.map(t=>({q:t.prompt,skill:t.sourceSkill??t.skill,d:t.d,ms:10,correct:false,skipped:false}))};
 db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run(id,who,JSON.stringify(run),1,created);
}
let journeys=0;
for(const item of multi)for(const completed of item.methods)for(const mode of ['sprint','blitz'] as const){
 const db=new DatabaseSync(':memory:');initTraining(db);const who='g:branch-'+(++seq);
 for(let r=0;r<2;r++)evidence(db,who,mode,item.methods.map(m=>({...m.targets[r],skill:item.view.id})),now-2000+r*1000,'old-'+r);
 assert.equal(trainingRequest(db,who,null,now,true).operationSuggestions![mode].length,1,`${item.view.id}: initial goal`);
 const o:OperationOwner=emptyOwner();o.operations={active:null,saved:{},exposures:{},completions:{},goalCutoffs:{[operationGoalKey(mode,item.view.id,completed.id)]:now}};store(db,who,o);
 const goals=trainingRequest(db,who,null,now+1,true).operationSuggestions![mode];
 assert.equal(goals.length,1,`${item.view.id}/${completed.id}: sibling remains`);assert.notEqual(goals[0].operationMethodId,completed.id);
 for(const m of item.methods)o.operations.goalCutoffs![operationGoalKey(mode,item.view.id,m.id)]=now;store(db,who,o);
 assert.equal(trainingRequest(db,who,null,now+1,true).operationSuggestions![mode].length,0,'All branches done: stop');
 for(let r=2;r<4;r++)evidence(db,who,mode,[{...completed.targets[r],skill:item.view.id}],now+r*1000,'new-'+r);
 const again=trainingRequest(db,who,null,now+4000,true).operationSuggestions![mode];assert.equal(again[0]?.operationMethodId,completed.id,`${item.view.id}: new evidence reactivates only its branch`);
 journeys++;db.close();
}
console.log(`PASS ${journeys} selector journeys across ${multi.length} multi-method forms/both modes: sibling remains → all completed empty → new evidence returns.`);
const o:OperationOwner=emptyOwner();
function act(action:any,extra:any={},goals:any[]=[]){const s=o.operations?.active;operationCommand(o,{policyVersion:OPERATION_POLICY,requestId:`goal-${++seq}`,action,sessionId:s?.id,revision:s?.revision,questionId:s?.batches[s.stageIndex]?.[s.index]?.id,...extra},now,goals);}
function pass(){act('begin_stage');for(let i=0;i<20;i++){act('present');const s=o.operations!.active!,q=s.batches[s.stageIndex][s.index];now+=100;act('answer',{answer:String(q.answer),elapsedMs:100,timingValid:true});act('next');}}
act('start',{skill:'P2',methodId:'percent-25',targetGame:'blitz'});pass();assert.deepEqual(o.operations!.goalCutoffs??{},{});act('leave');act('start',{skill:'P2',methodId:'percent-25',stage:'direct',targetGame:'blitz'});pass();
const key=operationGoalKey('blitz','P2','percent-25'),first=o.operations!.goalCutoffs![key];assert.equal(first,now);assert.equal(o.operations!.goalCutoffs!['blitz|P2'],undefined);act('retry_stage');pass();assert.ok(o.operations!.goalCutoffs![key]>first);
{
 const db=new DatabaseSync(':memory:');initTraining(db);const who='g:historical-branches',item=operationContent.find(i=>i.view.id==='P2')!;
 for(let r=0;r<2;r++)evidence(db,who,'blitz',item.methods.map(m=>({...m.targets[r],skill:'P2'})),now-2000+r*1000,'history-'+r);
 const prior:OperationOwner=emptyOwner();prior.operations={active:null,saved:{},exposures:{},completions:{},goalCutoffs:{'blitz|P2':now}};store(db,who,prior);
 const snapshot=o.operations!.active!;db.prepare('INSERT INTO training_results VALUES(?,?,?,?)').run('op:historical-pass:1',who,JSON.stringify(snapshot),now);
 const goals=trainingRequest(db,who,null,now+1,true).operationSuggestions!.blitz;assert.equal(goals.length,1);assert.notEqual(goals[0].operationMethodId,'percent-25');
 assert.deepEqual(Object.keys(operationGoalCutoffs(prior,[{state:JSON.stringify(snapshot),created:now}])),[key]);
 assert.deepEqual(operationGoalCutoffs(prior,[{state:JSON.stringify({...snapshot,contentVersion:'old-version'}),created:now}]),{});
 assert.deepEqual(operationGoalCutoffs(prior,[]),{});
 prior.goalCompletedAt={[`blitz|P2|${CONTENT_VERSION}`]:now};store(db,who,prior);const afterLegacy=trainingRequest(db,who,null,now+1,true);assert.equal(afterLegacy.operationSuggestions!.blitz.length,1,'Legacy8/7 cannot retire a current operation branch');assert.equal(afterLegacy.blitzSuggestions.length,0,'Legacy selector keeps its own completion rule');db.close();
}
console.log('PASS actual direct pass, retry timestamp update, intermediate no cutoff, old broad-key recovery from result snapshots, no guessed legacy/version completion.');

const newGoal=[{skill:'P2',mode:'accuracy',targetGame:'blitz',operationMethodId:'percent-25'}];
act('start',{skill:'P2',source:'guided',targetGame:'blitz'},newGoal);assert.equal(o.operations!.active!.stageIndex,1,'An unfinished intermediate step stays available');pass();act('next');assert.equal(o.operations!.active!.stages[o.operations!.active!.stageIndex].id,'direct','Fresh guided goal must redo direct even if it was passed previously');pass();
act('start',{skill:'P2',source:'guided',targetGame:'blitz'},newGoal);assert.equal(o.operations!.active!.stages[o.operations!.active!.stageIndex].id,'direct','Previously completed guided route restarts at direct for a new need');
console.log('PASS reactivated guided goal: preserve prior progress, but require a fresh direct pass before closing the new need.');
