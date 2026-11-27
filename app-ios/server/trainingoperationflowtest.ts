import assert from 'node:assert/strict';
import {operationCommand,operationState,type OperationOwner} from './trainingOperations';
import {emptyOwner} from './trainingEngine';
import {operationCatalog,operationContentVersion,atomicGuide} from './trainingOperationsContent';
import {defaultMethod,defaultEntry,savedForStep,firstUnpassed,feedbackLabel,benchmarkText} from '../src/training/operationFlow';
import {OPERATION_POLICY} from '../src/training/operationTypes';
import type {TrainingState} from '../src/training/types';
let now=1800000000000,n=0;
let owner:OperationOwner=emptyOwner();
function act(action:any,extra:any={},suggestions:any[]=[]){const s=owner.operations?.active;operationCommand(owner,{policyVersion:OPERATION_POLICY,requestId:`flow-${++n}`,action,sessionId:s?.id,revision:s?.revision,questionId:s?.batches[s.stageIndex]?.[s.index]?.id,...extra},now,suggestions);return owner.operations!.active!;}
function pass(){act('begin_stage');for(let i=0;i<20;i++){act('present');const q=owner.operations!.active!.batches[owner.operations!.active!.stageIndex][i];now+=100;act('answer',{answer:String(q.answer),elapsedMs:100,timingValid:true});act('next');}owner=JSON.parse(JSON.stringify(owner));}
const data=()=>({...operationState(owner),operationCatalog} as TrainingState),p2=operationCatalog.find(i=>i.id==='P2')!,quarter=p2.methods.find(m=>m.id==='percent-25')!,m4=operationCatalog.find(i=>i.id==='M4')!;
act('start',{skill:'P2',methodId:quarter.id,targetGame:'sprint'});pass();act('leave');
assert.equal(defaultMethod(p2,data()).id,quarter.id,'Reentry remembers 25%, not first 75% branch');
assert.equal(defaultEntry(p2,quarter,data()),quarter.stages[1].id,'Passed step 1 advances default to unpassed step 2');
const remembered=JSON.parse(JSON.stringify(data()));assert.equal(defaultMethod(p2,remembered).id,quarter.id);
// A later completed step does not grant earlier steps; explicit replay stays selectable.
act('start',{skill:'P2',methodId:quarter.id,stage:'direct',targetGame:'sprint'});pass();act('leave');
assert.equal(defaultEntry(p2,quarter,data()),quarter.stages[1].id);
act('start',{skill:'P2',methodId:quarter.id,stage:quarter.stages[0].id,targetGame:'sprint'});assert.equal(owner.operations!.active!.stageIndex,0);
pass();assert.equal(operationState(owner).operationProgress.P2[quarter.id].length,2);
act('next');assert.equal(owner.operations!.active!.stageIndex,1);assert.equal(owner.operations!.active!.phase,'stage_ready','Next step does not start timer');
const pending=owner.operations!.active!;act('leave');
const saved=savedForStep(data(),'P2',quarter.id,quarter.stages[1].id)!;assert.equal(saved.id,pending.id);assert.equal(savedForStep(data(),'P2',quarter.id,quarter.stages[1].id,{source:'guided',targetGame:'blitz'}),undefined,'Cannot resume a free/sprint contract as a guided/blitz goal');assert.equal(savedForStep({...data(),operationContentVersion:'other'},'P2',quarter.id,quarter.stages[1].id),undefined);
act('resume_saved',{sessionId:saved.id,revision:saved.revision});assert.equal(owner.operations!.active!.id,pending.id,'Continue reuses frozen session');
pass();assert.equal(defaultEntry(p2,quarter,data()),quarter.stages[0].id,'All passed permits replay');assert.equal(firstUnpassed(quarter.stages,quarter.stages.map(s=>s.id)),-1);
// Earlier step result skips already achieved later steps, without inventing completion.
act('leave');act('start',{skill:'M4',stage:'direct',targetGame:'blitz'});pass();act('leave');
act('start',{skill:'M4',stage:m4.methods[0].stages[0].id,targetGame:'blitz'});pass();act('next');assert.equal(owner.operations!.active!.stageIndex,1);pass();assert.throws(()=>act('next'),/Chưa thể/);
// Guided accuracy follows saved progress; speed keeps selector's direct entry.
act('leave');const goal={skill:'P2',targetGame:'blitz',operationMethodId:quarter.id,mode:'accuracy'};
// Existing completion from another version cannot skip steps.
owner=emptyOwner();act('start',{skill:'P2',methodId:quarter.id,targetGame:'blitz'});pass();act('leave');
act('start',{skill:'P2',source:'guided',targetGame:'blitz'},[goal]);assert.equal(owner.operations!.active!.stageIndex,1);
act('leave');act('start',{skill:'P2',source:'guided',targetGame:'blitz'},[{...goal,mode:'speed'}]);assert.equal(owner.operations!.active!.stageIndex,quarter.stages.length-1);
const fake={correct:true,qualified:false,answer:'46',steps:[],timingValid:false};
assert.equal(feedbackLabel(fake),'Đúng · gián đoạn');assert.equal(feedbackLabel({...fake,correct:false,unanswered:true}),'Hết giờ!');assert.equal(feedbackLabel({...fake,correct:false}),'Sai rồi!');assert.equal(feedbackLabel({...fake,timingValid:true}),'Đúng, quá mốc!');assert.equal(feedbackLabel({...fake,qualified:true}),'Đúng, kịp!');
assert.ok(atomicGuide('P2','92 ÷ 2',46).includes('40 + 6 = 46'),'Guide shows how to find 46');
assert.ok(benchmarkText(m4.methods[0].stages[0]).includes('2,1 giây'));
assert.equal(operationContentVersion,data().operationContentVersion);
console.log('PASS reentry 25% → next unpassed; JSON persistence; explicit replay; no inferred credit; frozen saved-session continuation/version isolation; next waits for preparation and skips passed later steps; guided accuracy/speed; feedback reasons; actual halving guide; benchmark.');
