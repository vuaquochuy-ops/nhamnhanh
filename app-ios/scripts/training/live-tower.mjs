// Release smoke on explicitly authorized staging, synthetic guest only.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
const require=createRequire(import.meta.url),{createTower,towerQuestion,loseTowerHeart}=require('../../src/engine/tower.ts'),{parseArithmetic,evaluate}=require('../../server/trainingArithmetic.ts');
const base='https://nham-practice-web-staging.up.railway.app',output=process.argv[2];assert.ok(output);
const fetchSafe=(path,options={})=>fetch(base+path,{redirect:'error',signal:AbortSignal.timeout(30000),...options});
const page=await fetchSafe('/'),html=await page.text(),local=readFileSync(new URL('../../dist/index.html',import.meta.url),'utf8'),bundle=local.match(/src="([^"]*index-[^"]+\.js)"/)[1];assert.equal(html.match(/src="([^"]*index-[^"]+\.js)"/)[1],bundle);
assert.equal((await (await fetchSafe('/health')).json()).environment,'staging');
const first=await fetchSafe('/api/training?hub=1'),cookie=first.headers.get('set-cookie').split(';')[0];let data=await first.json();assert.equal(data.fixture,undefined);assert.deepEqual(data.operationSuggestions.zen,[]);assert.equal(data.towerSelection.policyVersion,'tower-target-selection-v1.1');
async function call(path,body){const r=await fetchSafe('/api/'+path,{method:'POST',headers:{cookie,origin:base,'content-type':'application/json','x-nham-client':'1','x-nham-tower-rules':'t4'},body:JSON.stringify(body)}),d=await r.json();assert.equal(r.status,200,JSON.stringify(d));return d;}
async function read(){const r=await fetchSafe('/api/training?hub=1',{headers:{cookie}});assert.equal(r.status,200);data=await r.json();return data;}
async function act(action,extra={}){const s=data.operationSession,body={policyVersion:'practice-operation-v1',requestId:'tower-release-'+crypto.randomUUID(),action,...(s?{sessionId:s.id,revision:s.revision,questionId:s.question?.id}:{}),...extra};data=await call('training',body);return {body,data};}
const ticket=await call('start',{mode:'zen',rules:'t4'}),tower=createTower(ticket.seed,'t4'),log=[];
for(let i=0;i<3;i++){const q=towerQuestion(tower);log.push({q:q.text,typed:99999999,t:(i+1)*100,ms:100,correct:true});loseTowerHeart(tower);}
const chunk={ticket:ticket.id,seq:0,log,trainingQuestionTiming:[true,true,true]};await call('tower-chunk',chunk);await call('tower-chunk',chunk);await read();
assert.equal(data.operationSuggestions.zen.length,1);const goal=data.operationSuggestions.zen[0];assert.equal(goal.skill,'C1');assert.equal(goal.tower.reasonKind,'heart_loss');assert.equal(goal.tower.L,3);assert.equal(goal.tower.N,3);assert.equal(goal.targetGame,'zen');
await call('tower-finish',{ticket:ticket.id,seq:1,durationMs:301});await read();assert.equal(data.operationSuggestions.zen[0].tower.N,3);
await act('start',{skill:goal.skill,targetGame:'zen',source:'guided'});assert.equal(data.operationSession.targetGame,'zen');assert.equal(data.operationSession.stages.at(-1).integrated,true);await act('begin_stage');
let persisted=false;
for(let i=0;i<20;i++){await act('present');const q=data.operationSession.question;const tree=parseArithmetic(q.prompt);assert.ok(tree);const sent=await act('answer',{answer:i<2?'99999999':String(evaluate(tree)),elapsedMs:100,timingValid:true});if(i===0){assert.deepEqual(await call('training',sent.body),sent.data);await act('leave');const saved=data.operationSaved[0];await read();await act('resume_saved',{sessionId:saved.id,revision:saved.revision});await act('resume');persisted=true;}await act('next');}
assert.equal(data.operationSession.result.qualified,18);assert.equal(data.operationSession.result.passed,true);assert.equal(data.operationSession.targetGame,'zen');await read();assert.equal(data.operationSuggestions.zen.length,0);assert.deepEqual(data.operationProgress.C1.main,['direct']);
const report={checkedAt:new Date().toISOString(),base,bundle,policy:data.towerSelection.policyVersion,tests:{newGuest:true,replayedTowerErrors:3,partialChunkSuggestion:true,idempotentChunk:true,finishDoesNotDuplicate:true,zenGuided:true,qualified:18,total:20,pass:true,savedResume:persisted,commandIdempotency:true,completionSuppressesCoveredScope:true,progressAfterReload:true,returnMode:'zen'},sharedProfilesTouched:false,productionTouched:false,visualQA:'not performed'};writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
