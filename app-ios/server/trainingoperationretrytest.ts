import assert from 'node:assert/strict';
import {operationContent,surfaceKey} from './trainingOperationsContent';
import {emptyOwner} from './trainingEngine';
import {operationCommand,operationView,type OperationOwner} from './trainingOperations';
import {OPERATION_POLICY} from '../src/training/operationTypes';
let now=1800000000000,seq=0,entries=0,attempts=0;
function act(owner:OperationOwner,action:any,extra:Record<string,unknown>={}){const s=owner.operations?.active,q=s?.batches[s.stageIndex]?.[s.index];operationCommand(owner,{policyVersion:OPERATION_POLICY,requestId:`retry-${++seq}`,action,sessionId:s?.id,revision:s?.revision,questionId:q?.id,...extra},now);}
for(const item of operationContent)for(const method of item.methods)for(const stage of method.stages){
 const owner:OperationOwner=emptyOwner();act(owner,'start',{skill:item.view.id,methodId:method.id,stage:stage.id,targetGame:'sprint'});
 const s=owner.operations!.active!;assert.equal(s.phase,'stage_ready');let first:string[]=[];
 for(let attempt=0;attempt<3;attempt++){
  assert.equal(s.phase,'stage_ready',`${item.view.id}/${method.id}/${stage.id}, attempt${attempt}`);
  const batch=s.batches[s.stageIndex];assert.equal(new Set(batch.map(q=>surfaceKey(q.prompt))).size,20);
  if(attempt===0)first=batch.map(q=>surfaceKey(q.prompt));
  if(attempt===1)assert.notDeepEqual(batch.map(q=>surfaceKey(q.prompt)),first,'Shuffle or rotate between attempts');
  act(owner,'begin_stage');
  for(let n=0;n<20;n++){
   act(owner,'present');const q=s.batches[s.stageIndex][s.index];assert.equal(operationView(s)!.review,undefined,'No full solutions during play');
   assert.equal((operationView(s)!.question as any).answer,undefined);now+=100;
   act(owner,'answer',{answer:attempt===0||n>=18?'99999999':String(q.answer),elapsedMs:100,timingValid:true});act(owner,'next');
  }
  const view=operationView(s)!;assert.equal(view.review!.length,20);assert.equal(view.result!.qualified,attempt===0?0:18);assert.equal(view.result!.passed,attempt!==0);assert.equal(view.review![0].typed,attempt===0?'99999999':view.review![0].answer);
  attempts++;if(attempt<2)act(owner,'retry_stage');
 }
 entries++;
}
{
 const owner:OperationOwner=emptyOwner();act(owner,'start',{skill:'G_POWER_RECALL',targetGame:'sprint'});const s=owner.operations!.active!;delete s.repeatAllowed;
 act(owner,'begin_stage');for(let n=0;n<20;n++){act(owner,'present');now+=100;act(owner,'answer',{answer:'99999999',elapsedMs:100,timingValid:true});act(owner,'next');}act(owner,'retry_stage');assert.equal(s.phase,'empty');
}
console.log(`PASS immediate retry: ${entries} entries, ${attempts} attempts, no 24h gaps, 20 unique facts per batch, fail→18/20 pass, review only after completion, frozen legacy contract.`);
