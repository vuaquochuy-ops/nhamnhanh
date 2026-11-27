import{writeFileSync}from'node:fs';import{execFileSync}from'node:child_process';import{resolve}from'node:path';import{pathToFileURL}from'node:url';
const root=process.cwd();
const{operationContent,surfaceKey,operationContentVersion}=await import(pathToFileURL(resolve(root,'trainingOperationsContent.ts')));
const{OPERATION_GROUPS}=await import(pathToFileURL(resolve(root,'trainingOperationBlueprints.ts')));
const{SKILLS}=await import(pathToFileURL(resolve(root,'../src/engine/skills.ts')));
const{operationCommand}=await import(pathToFileURL(resolve(root,'trainingOperations.ts')));
const{emptyOwner}=await import(pathToFileURL(resolve(root,'trainingEngine.ts')));
const{operationEvidenceFilter}=await import(pathToFileURL(resolve(root,'trainingOperationGoals.ts')));
const{OPERATION_POLICY}=await import(pathToFileURL(resolve(root,'../src/training/operationTypes.ts')));
const items=operationContent.map(i=>({id:i.view.id,title:i.view.title,members:i.view.members,methods:i.methods.map(m=>{const roles=[...new Set(m.targets.flatMap(t=>t.atoms.map(a=>a.id)))].map(id=>{const atoms=m.targets.flatMap(t=>t.atoms.filter(a=>a.id===id));return{id,title:atoms[0].title,pool:new Set(atoms.map(a=>surfaceKey(a.prompt))).size,sample:atoms[0].prompt,retained:m.stages.some(s=>s.id===id)}});return{id:m.id,pool:m.targets.length,sources:[...new Set(m.targets.map(t=>t.sourceSkill??i.view.id))],sourceCounts:Object.fromEntries([...new Set(m.targets.map(t=>t.sourceSkill??i.view.id))].map(id=>[id,m.targets.filter(t=>(t.sourceSkill??i.view.id)===id).length])),stages:m.stages.map(s=>({id:s.id,title:s.title,pool:s.pool})),roles};})}));
let now=1900000000000,serial=0;const experiments=[];
for(const group of OPERATION_GROUPS)for(const mode of ['sprint','blitz']){
 const owner=emptyOwner(),method=operationContent.find(i=>i.view.id===group.id).methods[0];
 const weak=group.id==='G_POWER_RECALL'?'S3':group.id==='G_ROOT_RECALL'?'S2':'S4';
 const call=(action,extra={})=>{now++;const s=owner.operations?.active,q=s?.batches[s.stageIndex]?.[s.index];operationCommand(owner,{policyVersion:OPERATION_POLICY,requestId:'group-audit-'+(++serial),action,...(s?{sessionId:s.id,revision:s.revision}:{}),...(q?{questionId:q.id}:{}),...extra},now);};
 call('start',{skill:group.id,methodId:method.id,stage:'direct',source:'free',targetGame:mode});
 const start=now;call('begin_stage');let faults=0;
 for(let n=0;n<20;n++){call('present');const s=owner.operations.active,q=s.batches[s.stageIndex][s.index],wrong=q.sourceSkill===weak&&faults<2;if(wrong)faults++;call('answer',{answer:String(q.answer+(wrong?1:0)),elapsedMs:1,timingValid:true});call('next');}
 const s=owner.operations.active,bySource={};for(const row of s.rows){const id=row.q.sourceSkill;const stat=bySource[id]??={seen:0,qualified:0};stat.seen++;if(row.qualified)stat.qualified++;}
 const filter=operationEvidenceFilter(owner.operations.goalCutoffs??{});
 const oldEvidenceIncluded=Object.fromEntries(group.members.map(id=>{const t=method.targets.find(t=>t.sourceSkill===id);return[id,filter(mode,id,t.prompt,t.answer,start)];}));
 experiments.push({group:group.id,mode,weakSource:weak,result:s.result,bySource,oldEvidenceIncluded,completionKeys:Object.keys(owner.operations.completions),goalKeys:Object.keys(owner.operations.goalCutoffs??{})});
}
const report={head:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),contentVersion:operationContentVersion,sourceCount:SKILLS.length,itemCount:items.length,methodCount:items.reduce((n,i)=>n+i.methods.length,0),groups:OPERATION_GROUPS,items,experiments};
writeFileSync(resolve(root,'../../../outputs/practice-grouping-audit-2026-10-24/inventory'+(process.argv[2]==='staging'?'-staging':'')+'.json'),JSON.stringify(report,null,2)+'\n');
for(const g of items.filter(i=>i.id.startsWith('G_')))console.log(JSON.stringify(g));
for(const i of items){const omitted=i.methods.flatMap(m=>m.roles.filter(r=>!r.retained).map(r=>({method:m.id,...r})));if(omitted.length)console.log(JSON.stringify({id:i.id,omitted}));}
console.log(JSON.stringify({experiments}));
