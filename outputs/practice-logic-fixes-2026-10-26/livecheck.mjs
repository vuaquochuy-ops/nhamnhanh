import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as E from '../../work/practice-logic-fixes-20261026/src/training/library/engine.js';
const data=JSON.parse(await fs.readFile(new URL('../../work/practice-logic-fixes-20261026/src/training/library/learning-library.json',import.meta.url),'utf8'));
const base='https://nham-practice-web-staging.up.railway.app',commit='2810f7bc094ab2db7a29be5e798aab0a80853a5c';
const html=await (await fetch(base+'/')).text(),bundle=html.match(/src="([^"]*index-[^"]+\.js)"/)?.[1];
assert.ok(bundle?.endsWith('index-07928768aefc0ede18d0521ecd719079.js'),'Unexpected bundle: '+bundle);
const asset=await fetch(new URL(bundle,base));assert.equal(asset.status,200);await asset.arrayBuffer();
const healthResponse=await fetch(base+'/health');assert.equal(healthResponse.status,200);
const health=await healthResponse.json();assert.equal(health.ok,true);assert.equal(health.environment,'staging');assert.equal(health.database.ready,true);
const first=await fetch(base+'/api/training?hub=1'),cookie=first.headers.get('set-cookie')?.split(';')[0];assert.ok(cookie);
const initial=await first.json();assert.equal(initial.environment,'staging');assert.deepEqual(initial.libraryV2.completion,{});
let seq=0,record;
const command=async(action,extra={})=>{
 const body={policyVersion:'practice-library-v2',requestId:`logic-release-2810f7b-${++seq}`,courseId:'D6',action,...(record?{revision:record.revision,epoch:record.epoch,token:record.state.runId}:{}),...extra};
 const response=await fetch(base+'/api/training',{method:'POST',headers:{cookie,origin:base,'x-nham-client':'1','content-type':'application/json'},body:JSON.stringify(body)});
 assert.equal(response.status,200,await response.clone().text());const json=await response.json();record=json.libraryV2.sessions.D6;return record.state;
};
await command('OPEN');
const previousState={...record.state},firstOrders=[];
// Only real server STARTs of a new synthetic QA guest; no fixture or player state is injected.
// Each exposed first question becomes seen, so630 must be first before the unseen pool is exhausted.
for(let i=0;i<43;i++){
 await command('START',{phase:'practice'});
 const order=record.state.questionOrder;assert.equal(order.length,10);assert.equal(new Set(order).size,10);
 firstOrders.push([...order]);
 if(E.question(data,record.state).prompt==='630 ÷ 21')break;
}
assert.equal(E.question(data,record.state).prompt,'630 ÷ 21');
while(E.task(data,record.state).role==='trial')await command('SUBMIT',{answer:String(E.task(data,record.state).value)});
const option=E.task(data,record.state).options.find(x=>x.value===630);assert.equal(option.valid,true);
await command('CHOOSE_MULTIPLE',{id:option.id});
assert.equal(record.state.solved,true);assert.equal(record.state.values.final,30);assert.equal(record.state.mistakes,0);
assert.equal(record.state.values.left,undefined);assert.equal(record.state.values.tail,undefined);
const pinned=[...record.state.questionOrder],accepted={...record.state.values};
await command('PREP');await command('OPEN');await command('RESUME_RUN');
assert.deepEqual(record.state.questionOrder,pinned);assert.deepEqual(record.state.values,accepted);
await command('START',{phase:'practice'});assert.notDeepEqual(record.state.questionOrder,pinned);
assert.equal(record.state.completion.D6?.exam,undefined);
const other=await (await fetch(base+'/api/training?hub=1')).json();assert.deepEqual(other.libraryV2.completion,{});
const result={status:'PASS',timeUtc:new Date().toISOString(),timeVn:new Date().toLocaleString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'})+' VN',commit,base,bundle,requests:seq,practiceStarts:firstOrders.length+1,checks:['exact exported bundle served','health200/staging','unique ten-fact practice batches','fresh START order changes','630 option accepted/finishes30/no zero tasks/no mistake','PREP/OPEN/RESUME pins accepted steps and question list','no master granted/guest owner isolation'],scope:'Dedicated fresh synthetic staging guests, normal API commands only; no shared fixture reset, player account, production or native mutation',limits:'Input-slot layout verified locally and exact client bundle matched; no new phone/Safari/audio acceptance'};
await fs.writeFile(new URL('./live.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
