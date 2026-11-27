import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import * as E from '../../work/practice-production-20261026/src/training/library/engine.js';
const base=process.argv[2],label=process.argv[3];
if(!['https://nham-nhanh-giai-doan-1-production.up.railway.app','https://nham-nhanh.vercel.app'].includes(base)||!['backend','web-proxy'].includes(label))throw Error('Explicit production QA origin required');
const bank=JSON.parse(readFileSync('work/practice-production-20261026/src/training/library/learning-library.json','utf8'));
const course=bank.courses.find(c=>c.id==='ROOT13-19');let cookie='',record,seq=0,requests=0;
async function call(route,body,as=cookie){requests++;const r=await fetch(base+route,{method:body?'POST':'GET',headers:{cookie:as,origin:'https://nham-nhanh.vercel.app','x-nham-client':'1','content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});if(!cookie&&r.headers.getSetCookie().length)cookie=r.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');return {status:r.status,data:await r.json()};}
const first=await call('/api/training?hub=1');assert.equal(first.status,200);assert.equal(first.data.environment,'production');assert.equal(first.data.libraryV2.assessmentPolicyVersion,'small-domains-20261026-v1');assert.equal(first.data.fixture,undefined);assert.deepEqual(first.data.libraryV2.completion,{});
const id='prod-release-qa-'+Date.now();
const body=(action,extra={})=>({policyVersion:'practice-library-v2',requestId:id+'-'+(++seq),courseId:course.id,action,...(record?{revision:record.revision,epoch:record.epoch,token:record.state.runId}:{}),...extra});
async function act(action,extra={}){const r=await call('/api/training',body(action,extra));assert.equal(r.status,200,JSON.stringify(r.data));record=r.data.libraryV2.sessions[course.id];return r;}
const open=body('OPEN',{source:'free'}),opened=await call('/api/training',open);assert.equal(opened.status,200);assert.deepEqual((await call('/api/training',open)).data,opened.data);record=opened.data.libraryV2.sessions[course.id];
await act('START',{phase:'exam'});assert.equal(record.state.assessment.minQualified,7);assert.equal(record.state.questionOrder.length,7);assert.equal(new Set(record.state.questionOrder).size,7);
while(record.state.view==='run'){await act('BEGIN');const q=course.questions[record.state.questionOrder[record.state.index]];await act('SUBMIT',{answer:String(q.answer),elapsed:1});await act('EXAM_NEXT');}
assert.equal(record.state.examRows.filter(r=>r.qualified).length,7);assert.equal(record.state.completion[course.id].exam,true);const saved=await call('/api/training?hub=1');assert.equal(saved.data.libraryV2.completion[course.id].assessmentPolicy,'small-domains-20261026-v1');assert.equal(saved.data.libraryHome.directions.length,0);
const second=await call('/api/training?hub=1',undefined,'');assert.deepEqual(second.data.libraryV2.completion,{});
const fixtureGet=await call('/api/training-fixtures'),fixturePost=await call('/api/training-fixtures',{action:'reset'}),fixtureImport=await call('/api/training-fixtures/import',{id:'release-qa-denied'});for(const r of [fixtureGet,fixturePost,fixtureImport])assert.equal(r.status,404);
// Verify the deployed division engine accepts the whole without zero-tail tasks.
let divisionRecord;const division=bank.courses.find(c=>c.id==='D6');
async function divide(action,extra={}){const r=await call('/api/training',{policyVersion:'practice-library-v2',requestId:id+'-division-'+(++seq),courseId:'D6',action,...(divisionRecord?{revision:divisionRecord.revision,epoch:divisionRecord.epoch,token:divisionRecord.state.runId}:{}),...extra});assert.equal(r.status,200,JSON.stringify(r.data));divisionRecord=r.data.libraryV2.sessions.D6;}
await divide('OPEN',{source:'free'});await divide('START',{phase:'practice'});const data={courses:[division]},question=E.question(data,divisionRecord.state);let guard=0;
while(!divisionRecord.state.solved){const task=E.task(data,divisionRecord.state);assert.ok(task);await divide('SUBMIT',{answer:String(task.role==='multiple'?question.config.a:task.value)});assert.ok(++guard<12);}
assert.equal(divisionRecord.state.values.final,question.answer);assert.equal(divisionRecord.state.mistakes,0);assert.equal(divisionRecord.state.values.tail,undefined);
const report={timeUtc:new Date().toISOString(),base,requests,status:'PASS',environment:'production',assessmentPolicy:first.data.libraryV2.assessmentPolicyVersion,checks:['fresh synthetic guest','OPEN idempotency','fresh full 7/7 small-domain Master','persisted completion','owner isolation','fixture/reset/import closed','whole-amount division without zero tail'],division:{prompt:question.prompt,answer:question.answer,mistakes:divisionRecord.state.mistakes},qualified:7,questionCount:7,rankedGameWrites:0,limitation:'API QA only; no seeded production goals or player data; no browser/device acceptance'};
writeFileSync('outputs/practice-production-release-2026-10-26/live-'+label+'.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
