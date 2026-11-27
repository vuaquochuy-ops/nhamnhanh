// Execute the actual game's rank.ts against reconstructed, private local cases.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..');
const ts=require(path.join(root,'work/admin-report-memory-20261030/node_modules/typescript'));
const source=fs.readFileSync(path.join(root,'work/admin-report-memory-20261030/src/engine/rank.ts'),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const mod={exports:{}};vm.runInNewContext(compiled,{module:mod,exports:mod.exports});
const cases=JSON.parse(fs.readFileSync('/private/tmp/nham-content-easy-errors-rank-cases-20261031.json','utf8'));
for(const row of cases){
 const got=mod.exports.titleFor(row.input);
 if(!got||got.index!==row.expected_index||Math.abs(got.rating-row.expected_rating)>1e-9)throw Error('Rank parity failed');
}
const file=path.join(__dirname,'aggregate.json');const result=JSON.parse(fs.readFileSync(file,'utf8'));
const label=`actual rank.ts on ${cases.length} reconstructed first-play cases PASS`;
if(!result.checks.includes(label))result.checks.push(label);
fs.writeFileSync(file,JSON.stringify(result,null,2)+'\n');
console.log(label);
