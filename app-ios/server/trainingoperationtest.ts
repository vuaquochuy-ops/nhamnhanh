import {DatabaseSync} from 'node:sqlite';
import {initTraining,trainingRequest} from './training';
import assert from 'node:assert/strict';
import {SKILLS} from '../src/engine/skills';
import {createRng} from '../src/engine/rng';
import {budgetMsForD} from '../src/engine/speed';
import {OPERATION_POLICY} from '../src/training/operationTypes';
import {emptyOwner,start as legacyStart,command as legacyCommand,view as legacyView} from './trainingEngine';
import {operationGoalKey} from './trainingOperationGoals';
import {resolveOperationScope,OPERATION_GROUPS} from './trainingOperationBlueprints';
import {operationContent,operationCatalog,operationContentVersion,decompose,allocation,surfaceKey} from './trainingOperationsContent';
import {operationCommand,operationState,operationView,mergeOperationOwners,type OperationOwner,type OperationSession} from './trainingOperations';

let now=1800000000000,seq=0;
function act(owner:OperationOwner,action:any,extra:Record<string,unknown>={}){
  const s=owner.operations?.active,q=s?.batches[s.stageIndex]?.[s.index];
  operationCommand(owner,{policyVersion:OPERATION_POLICY,requestId:`operation-test-${++seq}`,action,...(s?{sessionId:s.id,revision:s.revision,questionId:q?.id}:{}),...extra},now);
  return owner.operations?.active;
}
const newOwner=():OperationOwner=>emptyOwner();
function begin(owner:OperationOwner){const s=owner.operations!.active!;if(s.phase==='stage_ready')act(owner,'begin_stage');if(s.phase==='ready')act(owner,'present');}
function answer(owner:OperationOwner,kind:'fast'|'slow'|'wrong'|'boundary'|'invalid'='fast'){
  begin(owner);const s=owner.operations!.active!,q=s.batches[s.stageIndex][s.index];
  const elapsed=kind==='slow'?q.targetMs+1:kind==='boundary'?q.targetMs:Math.max(1,q.targetMs-100);
  now+=elapsed;act(owner,'answer',{answer:kind==='wrong'?String(q.answer+1):String(q.answer),elapsedMs:elapsed,timingValid:kind!=='invalid'});act(owner,'next');
}
assert.equal(operationCatalog.length,60);
let questions=0;
for(const skill of SKILLS){
  const rng=createRng(1700+SKILLS.indexOf(skill));
  for(let i=0;i<2000;i++){
    const q=skill.gen(rng),recipe=decompose(skill.id,q.text,q.answer);
    for(const atom of recipe.atoms)assert.ok(Number.isSafeInteger(atom.answer)&&atom.answer>=0);
    if(recipe.atoms.length)assert.equal(recipe.atoms.at(-1)!.answer,q.answer);
    assert.ok(operationContent.find(x=>x.view.id===resolveOperationScope(skill.id).skill)!.methods.some(m=>m.id===recipe.method),`${skill.id}: unseen method ${recipe.method}`);
    questions++;
  }
}
for(const item of operationContent)for(const method of item.methods)for(const target of method.targets){
  const full=allocation(target,method.weights,'direct');assert.equal(full.budgetMs,budgetMsForD(target.d));
  for(const atom of target.atoms){const t=allocation(target,method.weights,atom.id);assert.ok(t.budgetMs>=3000&&t.targetMs<=full.targetMs);assert.equal(t.targetMs,.6*t.budgetMs);}
}
const m4=operationContent.find(i=>i.view.id==='M4')!.methods[0];
assert.deepEqual(m4.stages.map(s=>s.targetMs),[2100,3300,3900]);
assert.deepEqual(m4.stages.map(s=>s.budgetMs),[3500,5500,6500]);

// Full three-stage journey for both target games, saved by JSON across requests.
for(const targetGame of ['sprint','blitz']){
  let owner=newOwner();act(owner,'start',{skill:'M4',targetGame,source:'free'});
  assert.equal(owner.operations!.active!.phase,'stage_ready');
  assert.equal(operationView(owner.operations!.active)!.question,null,'No live question before begin');
  for(let stage=0;stage<3;stage++){
    assert.equal(owner.operations!.active!.stageIndex,stage);
    assert.equal(owner.operations!.active!.batches[stage].length,20);
    for(let i=0;i<20;i++){answer(owner,i>=18?'wrong':'fast');owner=JSON.parse(JSON.stringify(owner));}
    const s=owner.operations!.active!;assert.equal(s.phase,'done');assert.equal(s.result!.qualified,18);assert.equal(s.result!.passed,true);assert.equal(s.rows.length,20);
    assert.deepEqual(operationState(owner).operationProgress.M4.main,m4.stages.slice(0,stage+1).map(s=>s.id),'Only actually passed stages appear in persistent progress');
    if(stage<2)act(owner,'next');
  }
  assert.equal(owner.operations!.active!.completed.length,3);
  assert.equal(Object.keys(owner.completions).length,0,'No legacy/ranked completion');
  act(owner,'retry_stage');for(let i=0;i<20;i++)answer(owner,'wrong');assert.equal(owner.operations!.active!.result!.passed,false);
  assert.equal(operationState(owner).operationProgress.M4.main.length,3,'Failed retry preserves previous passes');
  act(owner,'leave');act(owner,'start',{skill:'M4',targetGame,source:'free'});assert.equal(operationState(owner).operationProgress.M4.main.length,3,'Fresh session still exposes stored passes');
}
for(const kind of ['slow','boundary','invalid'] as const){
  const owner=newOwner();act(owner,'start',{skill:'M4',stage:'direct',targetGame:'sprint'});
  for(let i=0;i<20;i++)answer(owner,i<17?'fast':kind);
  assert.equal(owner.operations!.active!.result!.correct,20);
  assert.equal(owner.operations!.active!.result!.qualified,17);
  assert.equal(owner.operations!.active!.result!.passed,false,`${kind} must not be compensated by mean`);
}
{
  const owner=newOwner();act(owner,'start',{skill:'M4',targetGame:'blitz'});begin(owner);
  const before=owner.operations!.active!,q=before.batches[0][0];
  act(owner,'help');assert.ok(operationView(before)!.help!.steps.some(line=>line.includes('chữ số 0')),'Shift help explains the operation');
  act(owner,'close_help');assert.equal(before.rows[0].qualified,false);assert.equal(before.phase,'ready');begin(owner);
  assert.notEqual(before.batches[0][1].id,q.id);
  act(owner,'pause');const snapshot=structuredClone(before);act(owner,'resume');
  assert.equal(before.batches[0][1].timingValid,false);
  assert.deepEqual(before.stages,snapshot.stages,'Resume preserves frozen budgets');
  const stale=before.revision-1;
  assert.throws(()=>act(owner,'answer',{revision:stale,answer:'1',timingValid:true,elapsedMs:1}),/thay đổi/);
  assert.throws(()=>act(owner,'resume_saved',{sessionId:'__proto__',revision:undefined}),/Không tìm/);
  act(owner,'leave');assert.equal(owner.operations!.active,null);
  act(owner,'resume_saved',{sessionId:before.id,revision:before.revision});assert.equal(owner.operations!.active!.id,before.id);
}
{
  const owner=newOwner();act(owner,'start',{skill:'M4',stage:'direct',targetGame:'sprint'});
  for(let i=0;i<19;i++)answer(owner,'fast');
  begin(owner);act(owner,'help');act(owner,'close_help');
  const s=owner.operations!.active!;assert.equal(s.phase,'done');assert.equal(s.result!.qualified,19);assert.equal(s.rows.length,20);
  const review=operationView(s)!.review!;assert.equal(review[19].assisted,true);assert.ok(review.slice(0,19).every(r=>r.assisted===false),'Completed review distinguishes help from an unanswered timeout');
}
{
 const owner=newOwner();owner.operations={active:null,saved:{},exposures:{},completions:{
  [`${operationContentVersion}|P2|percent-25|direct`]:now,
  ['old-content|P2|percent-75|direct']:now,
 }};
 const progress=operationState(owner).operationProgress;
 assert.deepEqual(progress.P2['percent-25'],['direct']);assert.equal(progress.P2['percent-75'],undefined,'Old content and other methods cannot grant badges');
 assert.equal(progress.M4,undefined);
}
// All former small domains route to explicitly grouped practice, never fake repeats.
for(const group of OPERATION_GROUPS){
 const item=operationContent.find(x=>x.view.id===group.id)!;
 assert.deepEqual(item.view.members,[...group.members]);
 for(const member of group.members){const owner=newOwner();act(owner,'start',{skill:member,targetGame:'blitz'});assert.equal(owner.operations!.active!.skill,group.id);assert.equal(owner.operations!.active!.phase,'stage_ready');}
 for(const method of item.methods){
  const owner=newOwner();act(owner,'start',{skill:group.id,methodId:method.id,targetGame:'sprint'});
  const session=owner.operations!.active!;assert.equal(session.phase,'stage_ready');
  const last=session.batches.at(-1)!;assert.equal(last.length,20);
  assert.deepEqual([...new Set(last.map(q=>q.sourceSkill))].sort(),[...group.members].sort(),'Every group member has scored coverage');
  const byPrompt=new Map(method.targets.map(q=>[q.prompt,q]));
  for(const question of last){const source=byPrompt.get(question.prompt)!;assert.equal(question.budgetMs,budgetMsForD(source.d),'Per-source timing, not group mean/max');}
 }
}
// A previously seen group member stays covered when new attempts allow repeats.
{
 const learner=newOwner();learner.operations={active:null,saved:{},exposures:{},completions:{}};
 const roots=operationContent.find(i=>i.view.id==='G_ROOT_RECALL')!.methods[0];
 for(const target of roots.targets.filter(t=>t.sourceSkill==='S2'))learner.operations.exposures[`surface|${surfaceKey(target.prompt)}`]=now;
 act(learner,'start',{skill:'G_ROOT_RECALL',targetGame:'sprint'});assert.equal(learner.operations.active!.phase,'stage_ready');assert.ok(learner.operations.active!.batches[0].some(q=>q.sourceSkill==='S2'));
}
// Frozen v1 contracts still resume; a changed curriculum cannot overwrite them.
{
 const learner=newOwner();act(learner,'start',{skill:'M4',targetGame:'sprint'});const old=learner.operations!.active!;old.contentVersion='practice-operation-v1/content-2026-10-23-v1';
 const frozen=JSON.stringify(old.stages);begin(learner);act(learner,'leave');act(learner,'resume_saved',{sessionId:old.id,revision:old.revision});act(learner,'resume');
 assert.equal(JSON.stringify(old.stages),frozen);assert.equal(old.contentVersion,'practice-operation-v1/content-2026-10-23-v1');assert.equal(old.batches[0][0].timingValid,false);
}
// Every authored entry has a feasible full suffix in both modes, without waiting/resetting exposure.
let journeys=0,entries=0;
for(const item of operationContent)for(const method of item.methods)for(const targetGame of ['sprint','blitz'] as const){
 for(const stage of method.stages){const learner=newOwner();act(learner,'start',{skill:item.view.id,methodId:method.id,stage:stage.id,targetGame});assert.equal(learner.operations!.active!.phase,'stage_ready',`${item.view.id}/${method.id}/${stage.id}`);entries++;}
 let learner=newOwner();act(learner,'start',{skill:item.view.id,methodId:method.id,targetGame});
 const session=learner.operations!.active!;
 for(let stage=0;stage<method.stages.length;stage++){
   assert.equal(session.phase,'stage_ready',`${item.view.id}/${method.id} stage ${stage}`);
   assert.equal(new Set(session.batches[stage].map(q=>surfaceKey(q.prompt))).size,20);
   for(let index=0;index<20;index++)answer(learner,index<18?'fast':'wrong');
   assert.equal(session.phase,'done');assert.equal(session.result!.qualified,18);assert.equal(session.result!.passed,true);
   if(stage<method.stages.length-1)act(learner,'next');
 }
 assert.equal(session.completed.length,method.stages.length);
 if(item.view.id.startsWith('G_'))for(const member of item.view.members!)assert.ok(!Object.keys(learner.operations!.completions).some(key=>key.split('|')[1]===member),'Group pass does not grant member completion');
 journeys++;
}
// New attempts repeat between rounds while keeping 20 unique facts in each batch.
{
 const learner=newOwner();act(learner,'start',{skill:'G_POWER_RECALL',targetGame:'sprint'});
 for(let i=0;i<20;i++)answer(learner,'wrong');act(learner,'retry_stage');
 assert.equal(learner.operations!.active!.phase,'stage_ready');assert.equal(learner.operations!.active!.rows.length,0);assert.equal(new Set(learner.operations!.active!.batches[0].map(q=>surfaceKey(q.prompt))).size,20);
}

{
  const owner=newOwner();act(owner,'start',{skill:'M4',targetGame:'sprint'});
  const s=owner.operations!.active!,seen=new Set<string>();
  for(let i=s.batches.length-1;i>=0;i--)for(const q of s.batches[i]){assert.ok(q.keys.every(k=>!seen.has(k)));q.keys.forEach(k=>seen.add(k));}
  // No answer or private key reaches an unanswered DTO.
  begin(owner);const dto=operationView(s)!.question!;assert.equal((dto as any).answer,undefined);assert.equal((dto as any).keys,undefined);
  const target=newOwner();mergeOperationOwners(target,owner);assert.equal(target.operations!.active!.id,s.id);
  assert.equal(owner.session,null);
}
{
  const owner=newOwner();legacyStart(owner,{requestId:'legacy-test-start',action:'start',source:'free',skill:'M4',stage:'A',mode:'accuracy',flowVersion:2},'legacy-id',now);
  const prior=JSON.stringify(owner.session);act(owner,'start',{skill:'M4',targetGame:'blitz'});
  assert.equal(JSON.stringify(owner.session),prior,'New policy cannot mutate legacy session');
  const s=owner.session!;assert.ok(legacyView(s));legacyCommand(owner,{requestId:'legacy-test-leave',action:'leave',sessionId:s.id,revision:s.revision},now);
  assert.ok(Object.values(owner.saved??{}).some(s=>s.id==='legacy-id'));
}
{
  const owner=newOwner();assert.throws(()=>act(owner,'start',{skill:'M4',source:'guided',targetGame:'sprint'}),/Gợi ý/);
  operationCommand(owner,{policyVersion:OPERATION_POLICY,requestId:'guided-real-rule',action:'start',skill:'M4',source:'guided',targetGame:'blitz'},now,[{skill:'M4',mode:'speed',targetGame:'blitz'}]);
  assert.equal(owner.operations!.active!.stageIndex,2);assert.deepEqual(owner.operations!.active!.completed,[]);
}
{
 const db=new DatabaseSync(':memory:');process.env.APP_ENV='staging';initTraining(db);
 const who='g:operation-selector-test';
 const run={mode:'blitz',rules:'b8',durationMs:1000,correct:0,penalty:0,log:[{q:'20% của 25',skill:'P2',d:3,ms:1000,correct:false,skipped:false}]};
 db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run('old-play',who,JSON.stringify(run),1,now-1);
 let dto=trainingRequest(db,who,null,now,true);
 assert.equal(dto.operationSuggestions!.blitz[0].operationMethodId,'percent-20');
 const state:OperationOwner=emptyOwner();state.operations={active:null,saved:{},exposures:{},completions:{},goalCutoffs:{[operationGoalKey('blitz','P2','percent-20')]:now}};
 db.prepare('INSERT INTO training_owners VALUES(?,?)').run(who,JSON.stringify(state));
 dto=trainingRequest(db,who,null,now+1,true);
 assert.equal(dto.operationSuggestions!.blitz.length,0,'New practice re-evaluates only plays started after its cutoff');
 assert.equal(dto.blitzSuggestions.length,1,'Legacy selector remains unchanged');
 db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run('new-play',who,JSON.stringify(run),1,now+2000);
 dto=trainingRequest(db,who,null,now+3000,true);assert.equal(dto.operationSuggestions!.blitz[0].skill,'P2');
 const learner=newOwner();operationCommand(learner,{policyVersion:OPERATION_POLICY,requestId:'server-method-resolve',action:'start',skill:'P2',source:'guided',targetGame:'blitz',methodId:'percent-75'},now,dto.operationSuggestions!.blitz);
 assert.equal(learner.operations!.active!.methodId,'percent-20','Guided method is resolved from server evidence, not client override');
 operationCommand(learner,{policyVersion:OPERATION_POLICY,requestId:'choose-another-method',action:'start',skill:'P2',source:'free',targetGame:'blitz',methodId:'percent-75'},now,[]);
 assert.equal(learner.operations!.active!.methodId,'percent-75');assert.equal(learner.operations!.active!.source,'free','Choosing another branch uses free practice rather than overriding the recommended method');
 db.close();
}
{
 const db=new DatabaseSync(':memory:');process.env.APP_ENV='staging';initTraining(db);
 const who='g:operation-group-selector',run={mode:'blitz',rules:'b8',durationMs:1000,correct:0,penalty:0,log:[{q:'2⁷',skill:'S3',d:3.5,ms:1000,correct:false,skipped:false}]};
 db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run('group-old-play',who,JSON.stringify(run),1,now-1);
 let dto=trainingRequest(db,who,null,now,true);assert.equal(dto.operationSuggestions!.blitz[0].skill,'G_POWER_RECALL');assert.equal(dto.operationSuggestions!.blitz[0].operationSourceSkill,'S3');
 const state:OperationOwner=emptyOwner();state.operations={active:null,saved:{},exposures:{},completions:{},goalCutoffs:{[operationGoalKey('blitz','G_POWER_RECALL','main')]:now}};
 db.prepare('INSERT INTO training_owners VALUES(?,?)').run(who,JSON.stringify(state));dto=trainingRequest(db,who,null,now+1,true);
 assert.equal(dto.operationSuggestions!.blitz.length,0);assert.equal(dto.blitzSuggestions[0].skill,'S3','Legacy source-level evidence remains untouched');
 db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run('group-new-play',who,JSON.stringify(run),1,now+2000);
 dto=trainingRequest(db,who,null,now+3000,true);assert.equal(dto.operationSuggestions!.blitz[0].skill,'G_POWER_RECALL');
 const learner=newOwner();operationCommand(learner,{policyVersion:OPERATION_POLICY,requestId:'guided-group-start',action:'start',skill:'G_POWER_RECALL',source:'guided',targetGame:'blitz'},now,dto.operationSuggestions!.blitz);assert.equal(learner.operations!.active!.phase,'stage_ready');
 db.close();
}
// Different random allocations must preserve a full path, including the 25-fact square prerequisite.
for(let seed=0;seed<12;seed++)for(const scope of ['G_SQUARE_METHOD','M5','P4','D4','T1']){
 now+=123457;const item=operationContent.find(i=>i.view.id===scope)!;
 for(const method of item.methods){const learner=newOwner();act(learner,'start',{skill:scope,methodId:method.id,targetGame:'sprint'});assert.equal(learner.operations!.active!.phase,'stage_ready',`${scope}/${method.id} seed ${seed}`);}
}
console.log(`PASS operation v1: ${questions} source questions; ${journeys} complete journeys; ${entries} entries; grouped domains; source budgets; both mode journeys; strict18/20; no answer leak; small pools; help/pause/resume; legacy isolation; claim.`);
