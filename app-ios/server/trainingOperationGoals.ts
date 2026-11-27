import {operationContent,operationContentVersion,decompose} from './trainingOperationsContent';
import {resolveOperationScope} from './trainingOperationBlueprints';
import {OPERATION_POLICY,OPERATION_MIN,OPERATION_TOTAL} from '../src/training/operationTypes';
import type {OperationOwner} from './trainingOperations';

export type OperationEvidenceFilter=(mode:'sprint'|'blitz',skill:string,prompt:string,answer:number,started:number)=>boolean;
export const operationGoalKey=(mode:string,skill:string,method:string,version=operationContentVersion)=>JSON.stringify([version,mode,skill,method]);

/** Old broad cutoffs cannot identify a completed branch. Recover only proved
 * current-contract direct passes from the owner's persisted result snapshots. */
export function operationGoalCutoffs(owner:OperationOwner,history:{state:string;created:number}[]=[]){
 const cutoffs:Record<string,number>={};
 for(const item of operationContent)for(const method of item.methods)for(const mode of ['sprint','blitz']){
  const key=operationGoalKey(mode,item.view.id,method.id),at=owner.operations?.goalCutoffs?.[key];
  if(typeof at==='number'&&Number.isFinite(at)&&at>=0)cutoffs[key]=at;
 }
 for(const row of history){
  try{
   const s=JSON.parse(row.state),stage=s.stages?.[s.stageIndex];
   if(s.policyVersion!==OPERATION_POLICY||s.phase!=='done'||s.contentVersion!==operationContentVersion||!['sprint','blitz'].includes(s.targetGame)||!stage?.integrated||stage.id!=='direct'||!s.result?.passed||!Number.isSafeInteger(s.result.qualified)||s.result.qualified<OPERATION_MIN||s.result.total!==OPERATION_TOTAL||!Number.isFinite(row.created)||row.created<0)continue;
   if(!operationContent.some(i=>i.view.id===s.skill&&i.methods.some(m=>m.id===s.methodId)))continue;
   const key=operationGoalKey(s.targetGame,s.skill,s.methodId);
   cutoffs[key]=Math.max(cutoffs[key]??0,row.created);
  }catch{/* Incomplete historical records cannot suppress a current need. */}
 }
 return cutoffs;
}
export function operationEvidenceFilter(cutoffs:Record<string,number>):OperationEvidenceFilter{
 return (mode,skill,prompt,answer,started)=>{
  try{
   const recipe=decompose(skill,prompt,answer),scope=resolveOperationScope(skill,recipe.method);
   const cutoff=cutoffs[operationGoalKey(mode,scope.skill,recipe.method)];
   return cutoff===undefined||started>cutoff;
  }catch{return true;}
 };
}
