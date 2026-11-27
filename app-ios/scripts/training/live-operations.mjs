// Explicit staging smoke: isolated synthetic guests only; never accepts another origin.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url),{operationContent,surfaceKey}=require('../../server/trainingOperationsContent.ts'),{parseArithmetic,evaluate}=require('../../server/trainingArithmetic.ts');
const base='https://nham-practice-web-staging.up.railway.app',policyVersion='practice-operation-v1',records=[];
const output=process.argv[2];assert.ok(output,'Pass output JSON path');
const localHtml=readFileSync(resolve(fileURLToPath(new URL('../..',import.meta.url)),'dist/index.html'),'utf8'),expected=localHtml.match(/src="([^"]*index-[^"]+\.js)"/)[1];
const safe=(path,options={})=>fetch(new URL(path,base),{signal:AbortSignal.timeout(30000),redirect:'error',...options});
const response=await safe('/'),html=await response.text();assert.equal(response.status,200);assert.equal(html.match(/src="([^"]*index-[^"]+\.js)"/)[1],expected,'Wrong deployed bundle');assert.equal((await safe(expected)).status,200);
const health=await safe('/health');assert.equal(health.status,200);assert.equal((await health.json()).environment,'staging');
const answerMap=new Map();for(const item of operationContent)for(const method of item.methods)for(const target of method.targets){answerMap.set(surfaceKey(target.prompt),target.answer);for(const atom of target.atoms)answerMap.set(surfaceKey(atom.prompt),atom.answer);}
function answer(prompt){const tree=parseArithmetic(prompt),value=tree?evaluate(tree):answerMap.get(surfaceKey(prompt));assert.ok(Number.isSafeInteger(value),prompt);return String(value);}
async function guest(){
 const r=await safe('/api/training?hub=1'),cookie=r.headers.get('set-cookie')?.split(';')[0],data=await r.json();assert.equal(r.status,200);assert.ok(cookie?.startsWith('nham_guest='));assert.equal(data.fixture,undefined);assert.equal(data.operationCatalog.length,60);
 let current=data;
 const request=async body=>{const r=await safe('/api/training',{method:'POST',headers:{cookie,origin:base,'x-nham-client':'1','content-type':'application/json'},body:JSON.stringify(body)});const d=await r.json();assert.equal(r.status,200,JSON.stringify(d));return d;};
 return {get data(){return current;},request,async act(action,extra={}){const s=current.operationSession,body={policyVersion,requestId:'release-op-'+crypto.randomUUID(),action,...(s?{sessionId:s.id,revision:s.revision,questionId:s.question?.id}:{}),...extra};current=await request(body);return {body,data:current};},async read(){const r=await safe('/api/training?hub=1',{headers:{cookie}});assert.equal(r.status,200);current=await r.json();return current;}};
}
async function round(g,{save=false}={}){
 if(g.data.operationSession.phase==='stage_ready')await g.act('begin_stage');
 const prompts=[],id=g.data.operationSession.id;
 for(let i=0;i<20;i++){
  await g.act('present');const s=g.data.operationSession,q=s.question;assert.equal(s.review,undefined);assert.equal(q.answer,undefined);prompts.push(q.prompt);
  const sent=await g.act('answer',{answer:i<2?'99999999':answer(q.prompt),elapsedMs:100,timingValid:true});
  if(i===0){assert.deepEqual(await g.request(sent.body),sent.data);if(save){await g.act('leave');const archived=g.data.operationSaved.find(s=>s.id===id);assert.ok(archived);await g.read();await g.act('resume_saved',{sessionId:archived.id,revision:archived.revision});await g.act('resume');assert.equal(g.data.operationSession.id,id);assert.equal(g.data.operationSession.index,0);}}
  await g.act('next');
 }
 const s=g.data.operationSession;assert.equal(s.phase,'done');assert.equal(s.result.total,20);assert.equal(s.result.qualified,18);assert.equal(s.result.passed,true);assert.equal(s.review.length,20);assert.ok(s.review.every(r=>typeof r.assisted==='boolean'));assert.equal(new Set(prompts.map(surfaceKey)).size,20);
 return prompts;
}
{
 const g=await guest();const m4=g.data.operationCatalog.find(x=>x.id==='M4');assert.deepEqual(m4.methods[0].stages.map(s=>s.targetMs),[2100,3300,3900]);
 await g.act('start',{skill:'M4',source:'free',targetGame:'sprint'});const id=g.data.operationSession.id;
 for(let stage=0;stage<3;stage++){
  const prompts=await round(g,{save:stage===0});records.push({skill:'M4',mode:'sprint',stage,questions:20,qualified:18,passed:true,sameSession:g.data.operationSession.id===id});console.log('PASS live M4 stage '+(stage+1));
  if(stage<2)await g.act('next');else{await g.act('retry_stage');assert.equal(g.data.operationSession.phase,'stage_ready');await g.act('begin_stage');await g.act('present');assert.ok(g.data.operationSession.question);await g.act('leave');records.push({immediateRetry:true,savedResume:true,idempotency:true});}
 }
}
{
 const g=await guest();await g.act('start',{skill:'S3',source:'free',targetGame:'blitz'});assert.equal(g.data.operationSession.skill,'G_POWER_RECALL');await round(g);records.push({skill:'G_POWER_RECALL',mode:'blitz',questions:20,qualified:18,passed:true});console.log('PASS live grouped recall / Blitz');
}
for(const config of [{skill:'C2'},{skill:'P2',methodId:'percent-20'},{skill:'M5',methodId:'times25'}]){
 const g=await guest();await g.act('start',{...config,source:'free',targetGame:'blitz'});assert.equal(g.data.operationSession.total,20);assert.equal(g.data.operationSession.minQualified,18);assert.equal(g.data.operationSession.phase,'stage_ready');await g.act('begin_stage');await g.act('present');const s=g.data.operationSession;await g.act('answer',{answer:answer(s.question.prompt),elapsedMs:100,timingValid:true});assert.equal(g.data.operationSession.feedback.correct,true);await g.act('leave');records.push({...config,started20of18:true,firstQuestionCorrect:true});
}
const report={checkedAt:new Date().toISOString(),base,bundle:expected,records,sharedProfilesTouched:false,productionTouched:false,browserVisualQA:'blocked; HTTP checks only'};
writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
