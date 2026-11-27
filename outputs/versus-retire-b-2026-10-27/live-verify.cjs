const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {WebSocket}=require('../../work/versus-retire-b-20261027/server/node_modules/ws');
const backend='https://nham-nhanh-giai-doan-1-production.up.railway.app',web='https://nham-nhanh.vercel.app';
const pause=ms=>new Promise(r=>setTimeout(r,ms)),sockets=[],checks=[];
async function peer(rules='vs7',anonymous=false){
 let identity={};if(!anonymous){const r=await fetch(backend+'/api/versus/identity',{method:'POST',headers:{Origin:web,'Content-Type':'application/json','X-Nham-Client':'1'},body:'{}',signal:AbortSignal.timeout(10000)});assert.equal(r.status,200);identity=await r.json();}
 const ws=new WebSocket(backend.replace('https:','wss:'));sockets.push(ws);const queue=[];ws.on('message',d=>queue.push(JSON.parse(String(d))));ws.on('error',()=>{});
 async function wait(pred){for(let i=0;i<500;i++){const n=queue.findIndex(pred);if(n>=0)return queue.splice(n,1)[0];await pause(20);}throw Error('room frame deadline');}
 const send=m=>ws.send(JSON.stringify(m));await wait(m=>m.t==='welcome');send({t:'hello',name:'QA luật 1v1',rules,credential:identity.token,safetyTicket:identity.safetyTicket,entryVersion:1});await wait(m=>m.t==='hello_ack');return {ws,send,wait};
}
(async()=>{
 const health=await (await fetch(backend+'/health',{signal:AbortSignal.timeout(10000)})).json();assert(health.ok&&health.database.ready);assert.equal(health.versusRules,'vs6');assert.equal(health.versusExperiment,null);assert.equal(health.versusStudy.phase,'stopped');assert(health.versusStudy.stoppedAt);
 checks.push({check:'health_vs6_experiment_stopped',ok:true,stoppedAt:health.versusStudy.stoppedAt});
 for(const [label,rules,anonymous] of [['modern_authenticated','vs7',false],['legacy_client','vs6',false],['anonymous_modern','vs7',true]]){
  const a=await peer('vs7',anonymous),b=await peer(rules,anonymous);a.send({t:'create',requestId:'retire-qa-'+Date.now()});const room=await a.wait(m=>m.t==='room');b.send({t:'join',code:room.code});
  const joined=await b.wait(m=>m.t==='room'&&m.players.length===2);assert.equal(joined.rules,'vs6');assert.equal(joined.arm,'legacy');assert(joined.players.every(p=>!p.ready));
  checks.push({check:label,rules:joined.rules,arm:joined.arm,ready:0,games:0});
  a.send({t:'leave'});b.send({t:'leave'});await pause(150);a.ws.close();b.ws.close();
 }
 const response=await fetch(web,{signal:AbortSignal.timeout(15000)});assert.equal(response.status,200);const html=await response.text(),bundlePath=html.match(/src="([^\"]*index-[^\"]+\.js)"/)[1];
 const bundle=Buffer.from(await (await fetch(new URL(bundlePath,web),{signal:AbortSignal.timeout(20000)})).arrayBuffer());
 const local=path.join(__dirname,'../../work/versus-retire-b-20261027/dist',bundlePath.replace(/^\//,''));assert(fs.existsSync(local));
 const sha=crypto.createHash('sha256').update(bundle).digest('hex');assert.equal(sha,crypto.createHash('sha256').update(fs.readFileSync(local)).digest('hex'));
 checks.push({check:'exact_web_bundle',bundle:path.basename(bundlePath),sha256:sha});
 const output={status:'PASS',at:new Date().toISOString(),checks,scope:'Only synthetic guests; no ready/start/game, no player account access, credentials held in memory only.'};fs.writeFileSync(path.join(__dirname,'live-verify.json'),JSON.stringify(output,null,2));console.log(JSON.stringify(output));
})().catch(e=>{fs.writeFileSync(path.join(__dirname,'live-verify-incomplete.json'),JSON.stringify({at:new Date().toISOString(),status:'INCOMPLETE',error:e.message,checks},null,2));console.error(e.message);process.exitCode=1;}).finally(async()=>{for(const ws of sockets){if(ws.readyState===1)ws.send(JSON.stringify({t:'leave'}));ws.close();}await pause(200);});
