import {writeFileSync} from 'node:fs';
import {SKILLS} from '../src/engine/skills';
import {operationContent,operationCatalog} from './trainingOperationsContent';
import {operationCommand,type OperationOwner} from './trainingOperations';
import {emptyOwner} from './trainingEngine';
import {OPERATION_POLICY} from '../src/training/operationTypes';
interface EntryCoverage {stage:string;title:string;ready:boolean;reason:string|null;targetMs:number;maxTargetMs:number;representativePool:number}
interface MethodCoverage {members?:string[];skill:string;title:string;method:string;methodTitle:string;targetPool:number;readyFromFirst:boolean;readyDirect:boolean;entries:EntryCoverage[]}
const now=Date.now(),rows:MethodCoverage[]=[];
let seq=0;
for(const item of operationContent)for(const method of item.methods){
  const entries=method.stages.map(stage=>{
    const owner:OperationOwner=emptyOwner();
    operationCommand(owner,{policyVersion:OPERATION_POLICY,requestId:`coverage-${++seq}`,action:'start',source:'free',targetGame:'sprint',skill:item.view.id,methodId:method.id,stage:stage.id},now);
    const s=owner.operations!.active!;
    return {stage:stage.id,title:stage.title,ready:s.phase==='stage_ready',reason:s.unavailable?.message??null,targetMs:stage.targetMs,maxTargetMs:stage.maxTargetMs,representativePool:stage.pool};
  });
  rows.push({members:item.view.members,skill:item.view.id,title:item.view.title,method:method.id,methodTitle:method.title,targetPool:method.targets.length,readyFromFirst:entries[0].ready,readyDirect:entries.at(-1)!.ready,entries});
}
const report={policy:OPERATION_POLICY,at:new Date(now).toISOString(),sourceSkills:SKILLS.length,skills:operationCatalog.length,methods:rows.length,stages:rows.reduce((n,x)=>n+x.entries.length,0),
  skillsReadyFromFirst:operationCatalog.filter(i=>rows.some(r=>r.skill===i.id&&r.readyFromFirst)).length,
  skillsReadyDirect:operationCatalog.filter(i=>rows.some(r=>r.skill===i.id&&r.readyDirect)).length,
  methodsReadyFromFirst:rows.filter(r=>r.readyFromFirst).length,methodsReadyDirect:rows.filter(r=>r.readyDirect).length,
  entriesReady:rows.reduce((n,x)=>n+x.entries.filter(e=>e.ready).length,0),rows};
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...report,rows:undefined}));
console.log('First-entry blocked:',rows.filter(r=>!r.readyFromFirst).map(r=>`${r.skill}/${r.method}`).join(', '));
