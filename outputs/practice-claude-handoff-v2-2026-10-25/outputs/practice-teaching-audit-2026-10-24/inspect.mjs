import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
const root=process.cwd();
const {operationContent,operationContentVersion,decompose,atomicGuide}=await import(pathToFileURL(resolve(root,'trainingOperationsContent.ts')).href);
const {operationCommand}=await import(pathToFileURL(resolve(root,'trainingOperations.ts')).href);
const {emptyOwner}=await import(pathToFileURL(resolve(root,'trainingEngine.ts')).href);
const {SKILLS}=await import(pathToFileURL(resolve(root,'../src/engine/skills.ts')).href);
const {OPERATION_POLICY}=await import(pathToFileURL(resolve(root,'../src/training/operationTypes.ts')).href);
let seq=0,questions=0;const records=[];
for(const item of operationContent)for(const method of item.methods){
 const sources=[...new Set(method.targets.map(t=>t.sourceSkill??item.view.id))];
 const variants=[...new Set(method.targets.map(t=>t.variant))];
 const recipes=method.targets.map(t=>({prompt:t.prompt,answer:t.answer,source:t.sourceSkill??item.view.id,variant:t.variant,atoms:t.atoms}));
 const reps=[...new Map([...recipes.filter((t,i,a)=>a.findIndex(x=>x.source===t.source&&x.variant===t.variant)===i),[...recipes].sort((a,b)=>b.prompt.length-a.prompt.length)[0]].map(t=>[t.prompt,t])).values()];
 const stages=[];
 for(const st of method.stages){
  const owner=emptyOwner();operationCommand(owner,{policyVersion:OPERATION_POLICY,requestId:'teaching-audit-'+(++seq),action:'start',skill:item.view.id,methodId:method.id,stage:st.id,source:'free',targetGame:'sprint'},1800000000000+seq);
  const session=owner.operations.active,batch=session.batches[session.stageIndex]??[];questions+=batch.length;
  const selected=[...new Map([batch[0],...batch.filter((q,i,a)=>a.findIndex(x=>x.sourceSkill===q.sourceSkill)===i),[...batch].sort((a,b)=>b.guide.length-a.guide.length||b.prompt.length-a.prompt.length)[0]].filter(Boolean).map(q=>[q.prompt,q])).values()];
  stages.push({id:st.id,title:st.title,integrated:st.integrated,example:st.lesson,targetMs:st.targetMs,maxTargetMs:st.maxTargetMs,pool:st.pool,actualPhase:session.phase,actualQuestionCount:batch.length,actualPrompts:selected.map(q=>({prompt:q.prompt,answer:q.answer,source:q.sourceSkill,targetMs:q.targetMs,guide:q.guide}))});
 }
 records.push({id:item.view.id,title:item.view.title,method:method.id,methodTitle:method.title,sources,variants,pool:method.targets.length,lesson:item.view.methods.find(m=>m.id===method.id).lesson,stages,representatives:reps});
}
const summary={head:'b67b2fe',contentVersion:operationContentVersion,items:operationContent.length,methods:records.length,stages:records.reduce((n,r)=>n+r.stages.length,0),sampledStageQuestions:questions,singleStageMethods:records.filter(r=>r.stages.length===1).map(r=>r.id+'/'+r.method),sourceIds:SKILLS.map(s=>s.id),records};
writeFileSync(resolve(root,'../../../outputs/practice-teaching-audit-2026-10-24/inventory.json'),JSON.stringify(summary,null,2)+'\n');
for(const r of records)console.log(JSON.stringify({id:r.id,method:r.method,sources:r.sources,pool:r.pool,variants:r.variants,stages:r.stages.map(s=>({id:s.id,example:s.example.prompt,intro:s.example.intro,calc:s.example.steps.map(x=>x.calculation),actual:s.actualPrompts})),representatives:r.representatives.map(t=>({q:t.prompt,atoms:t.atoms.map(a=>a.prompt)}))}));
console.error(JSON.stringify({items:summary.items,methods:summary.methods,stages:summary.stages,questions,single:summary.singleStageMethods.length}));
