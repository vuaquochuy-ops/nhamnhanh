const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../work/tower-practice-staging');
const ts=require(path.join(root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {operationContent,operationContentVersion}=require(path.join(root,'server/trainingOperationsContent.ts'));
const {SKILLS}=require(path.join(root,'src/engine/skills.ts'));
const {budgetMsForD}=require(path.join(root,'src/engine/speed.ts'));
fs.writeFileSync(path.join(__dirname,'source-bank.json'),JSON.stringify({head:require('node:child_process').execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),contentVersion:operationContentVersion,sources:SKILLS.map(s=>({id:s.id,title:s.name,d:s.d,targetMs:.6*budgetMsForD(s.d)})),targets:operationContent.flatMap(i=>i.methods.flatMap(m=>m.targets.map(t=>({source:t.sourceSkill,item:i.view.id,method:m.id,prompt:t.prompt,answer:t.answer,d:t.d,targetMs:.6*budgetMsForD(t.d)}))))},null,2));
console.log('Exported source metadata and compiled target bank; no owner/player data.');
