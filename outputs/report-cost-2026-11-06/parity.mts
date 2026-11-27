import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
const root=process.cwd(),repo=root+'/work/report-cost-20261106';
const baseline=await import('/private/tmp/nham-report-cost-baseline-20261106/server/research.ts');
const candidate=await import(repo+'/server/research.ts');
const {reportFixture,fixtureBase,fixtureUntil,fixtureDay}=await import(repo+'/server/reportoptimizationfixture.ts');
const db=reportFixture(':memory:','mixed');db.exec('PRAGMA query_only=ON');
let checks=0;const hashes=[];
for(const options of [{},{auth:'guest'},{auth:'account'},{mode:'sprint'},{device:'mobile'},{browser:'safari'},{layout:'phone'},{source:'fixture_a'},{audience:'new'},{channelSince:String(fixtureBase+fixtureDay)}]){
 for(const after of [false,true])for(const scope of ['summary','gameplay','full']){
  const since=after?fixtureBase+fixtureDay:0;
  const old=JSON.stringify(baseline.scopedResearchReport(db,since,fixtureUntil,after,options,scope));
  const current=JSON.stringify(candidate.scopedResearchReport(db,since,fixtureUntil,after,options,scope));
  assert.equal(current,old,JSON.stringify({options,after,scope}));checks++;
  hashes.push(createHash('sha256').update(current).digest('hex'));
 }
}
assert.equal(db.prepare('SELECT total_changes() n').get()!.n,db.prepare('SELECT total_changes() n').get()!.n);db.close();
const result={checks,allSerializedOutputsEqual:true,combinedHash:createHash('sha256').update(hashes.join('\n')).digest('hex')};
writeFileSync(root+'/outputs/report-cost-2026-11-06/qa/parity.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
