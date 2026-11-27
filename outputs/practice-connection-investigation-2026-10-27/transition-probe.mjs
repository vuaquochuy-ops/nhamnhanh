import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const rows=[];
for(const [route,base] of [['web','https://nham-nhanh.vercel.app'],['direct','https://nham-nhanh-giai-doan-1-production.up.railway.app']]){
 let cookie='';
 const call=async(path,body)=>{const at=performance.now();let r,data;const row={route,action:body?.action??'HUB',atUtc:new Date().toISOString()};try{r=await fetch(base+'/api/'+path,{method:body?'POST':'GET',headers:{cookie,origin:'https://nham-nhanh.vercel.app','content-type':'application/json','x-nham-client':'1'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(25000)});row.headersMs=+(performance.now()-at).toFixed(1);row.status=r.status;row.serverTiming=r.headers.get('server-timing');row.encoding=r.headers.get('content-encoding');const set=r.headers.getSetCookie();if(set.length)cookie=set.map(c=>c.split(';')[0]).join('; ');const raw=await r.text();row.decodedBytes=new TextEncoder().encode(raw).length;row.totalMs=+(performance.now()-at).toFixed(1);data=JSON.parse(raw);assert.equal(r.status,200);rows.push(row);return data;}catch(e){row.error=e.name;row.totalMs=+(performance.now()-at).toFixed(1);rows.push(row);throw e;}};
 const h=await call('training?hub=1');assert.equal(h.libraryHome.directions.length,0);
 const open={policyVersion:'practice-library-v2',requestId:'connection-investigation-'+Date.now()+'-'+route,courseId:'M4',action:'OPEN',source:'free'};
 const opened=await call('training',open);const r=opened.libraryV2.sessions.M4;
 const started=await call('training',{policyVersion:'practice-library-v2',requestId:open.requestId+'-start',courseId:'M4',action:'START',phase:'learn',revision:r.revision,epoch:r.epoch,token:r.state.runId});assert.equal(started.libraryV2.sessions.M4.state.view,'run');
 await call('training?hub=1');
}
writeFileSync('outputs/practice-connection-investigation-2026-10-27/transition-samples.json',JSON.stringify({status:'PASS',scope:'two synthetic guests; OPEN and learn START only; no ranked game, player-account access or Master',rows},null,2)+'\n');console.log(JSON.stringify(rows));
