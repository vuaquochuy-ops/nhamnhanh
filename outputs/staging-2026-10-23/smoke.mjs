import assert from 'node:assert/strict';
const base='https://nham-practice-web-staging.up.railway.app';
const health=await fetch(base+'/health');
assert.equal(health.status,200);
const h=await health.json();
assert.equal(h.environment,'staging');assert.equal(h.storageReady,true);assert.equal(h.database.writable,true);
const page=await fetch(base+'/');assert.equal(page.status,200);assert.match(page.headers.get('x-robots-tag'),/noindex/);
const first=await fetch(base+'/api/training');assert.equal(first.status,200);
const cookie=first.headers.get('set-cookie');assert.match(cookie,/Secure/i);assert.match(cookie,/HttpOnly/i);
const state=await first.json();assert.equal(state.environment,'staging');assert.equal(state.catalog.length,29);
const request=async(body)=>{const r=await fetch(base+'/api/training',{method:'POST',headers:{cookie:cookie.split(';')[0],origin:base,'x-nham-client':'1','content-type':'application/json'},body:JSON.stringify(body)});return {status:r.status,data:await r.json()}};
const start={action:'start',requestId:'deploy-smoke-'+Date.now(),source:'free',skill:'C8',mode:'accuracy',stage:'B'};
const a=await request(start);assert.equal(a.status,200);assert.equal(a.data.session.stage,'B');assert.deepEqual(a.data.session.completed,[]);assert.equal(a.data.session.question.answer,undefined);
const duplicate=await request(start);assert.deepEqual(duplicate,a);
const s=a.data.session;
const leave=await request({action:'leave',requestId:start.requestId+'-leave',sessionId:s.id,revision:s.revision,questionId:s.question.id});assert.equal(leave.status,200);assert.equal(leave.data.session,null);assert.equal(leave.data.saved.length,1);
const resume=await request({...start,requestId:start.requestId+'-resume'});assert.equal(resume.status,200);assert.equal(resume.data.session.id,s.id);
const other=await(await fetch(base+'/api/training')).json();assert.equal(other.session,null);assert.deepEqual(other.completions,{});
for (const [skill,total,minCorrect,targetMs] of [['C8',8,7,3670],['P2',12,11,3340]]) {
 const seed=await fetch(base+'/api/training');const own=seed.headers.get('set-cookie').split(';')[0];
 const r=await fetch(base+'/api/training',{method:'POST',headers:{cookie:own,origin:base,'x-nham-client':'1','content-type':'application/json'},body:JSON.stringify({action:'start',requestId:'speed-smoke-'+skill+'-'+Date.now(),source:'free',skill,mode:'speed'})});
 assert.equal(r.status,200);const d=await r.json();assert.equal(d.session.total,total);assert.equal(d.session.benchmark.minCorrect,minCorrect);assert.equal(d.session.benchmark.targetMs,targetMs);
}
console.log(JSON.stringify({at:new Date().toISOString(),base,health:{environment:h.environment,storageReady:h.storageReady,writable:h.database.writable},catalog:state.catalog.length,checks:['HTTPS HTML/noindex','secure owner cookie','free arbitrary entry/no credit','server hides answer','idempotent start','save/resume','guest isolation']},null,2));
