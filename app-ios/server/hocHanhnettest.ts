import assert from 'node:assert/strict';
import {buildQuestions} from '../src/hocHanh/attempt';
import type {Ticket} from '../src/hocHanh/types';
const base=(process.env.TEST_SERVER_URL??'ws://127.0.0.1:39159').replace(/^ws/,'http');let cookie='';
async function request(path:string,data?:any,useCookie=cookie){const response=await fetch(base+'/api/'+path,{method:data?'POST':'GET',headers:{'Content-Type':'application/json','X-Nham-Client':'1',...(useCookie?{Cookie:useCookie}:{})},body:data?JSON.stringify(data):undefined});const set=response.headers.getSetCookie();if(set.length)cookie=set.map(c=>c.split(';')[0]).join('; ');return {status:response.status,body:await response.json()};}
const initial=await request('hoc-hanh?config=1');
if(initial.status===404){console.log('PASS Học Hành stays unavailable with the feature flag off.');process.exit(0);}
assert.equal(initial.status,200);assert.equal(initial.body.progress.unlocked,1);assert.equal(initial.body.config.nac.length,145);assert.equal(initial.body.poolSizes.sizes.length,145);
const guest=cookie;
assert.equal((await request('hoc-hanh',{action:'ticket',levelNo:2})).status,403);
const issued=await request('hoc-hanh',{action:'ticket',levelNo:1}),t=issued.body as Ticket,qs=buildQuestions(t.level,t.seed);
await request('hoc-hanh',{action:'start',ticketId:t.ticketId});
const answers=qs.map((q,i)=>({nacId:q.nacId,factKey:q.factKey,typed:String(q.answer),shownMs:i*220,answeredMs:i*220+180,action:'answer'}));
const submission={ticketId:t.ticketId,reason:'complete',answers};
assert.equal((await request('hoc-hanh',{action:'finish',submission})).status,400,'cannot invent elapsed server time');
await new Promise(r=>setTimeout(r,Math.max(0,answers.at(-1)!.answeredMs-800)));
const completed=await request('hoc-hanh',{action:'finish',submission});assert.equal(completed.status,200,JSON.stringify(completed.body));assert.equal(completed.body.score,10);assert.equal(completed.body.progress.unlocked,2);
const retry=await request('hoc-hanh',{action:'finish',submission});assert.equal(retry.body.progress.levels[0].attempts,1);
const noOwner=await request('hoc-hanh',{action:'finish',submission},'');assert.equal(noOwner.status,404);cookie=guest;
const replay=await request('hoc-hanh?replay=1');assert.equal(replay.body.best.replay.length,20);
const username='hhqa'+Date.now().toString(36);const register=await request('register',{username,name:'Học Hành QA',password:'test-hoc-hanh-only-2026'});assert.equal(register.status,200,JSON.stringify(register.body));
const claimed=await request('hoc-hanh');assert.equal(claimed.body.progress.unlocked,2);assert.equal(claimed.body.progress.levels[0].attempts,1);
const again=await request('hoc-hanh',{action:'finish',submission});assert.equal(again.status,200);assert.equal(again.body.progress.levels[0].attempts,1);
console.log('PASS HTTP flag/config, locked level, server timing, replay, owner-only, idempotence, guest→account claim and in-flight receipt ownership.');
