const https=require('node:https'),fs=require('node:fs'),path=require('node:path'),{performance}=require('node:perf_hooks');
const {WebSocket}=require('../../game-staging/server/node_modules/ws');
const origin='https://nham-nhanh-giai-doan-1-production.up.railway.app';
const agent=new https.Agent({keepAlive:true});
function get(endpoint){const started=performance.now(),epoch=Date.now();return new Promise(resolve=>{const r=https.get(origin+endpoint,{agent},res=>{const headersMs=performance.now()-started;let body='';res.on('data',d=>body+=d);res.on('end',()=>{let value;try{value=JSON.parse(body);}catch{}resolve({endpoint,status:res.statusCode,headersMs:Math.round(headersMs),totalMs:Math.round(performance.now()-started),serverTiming:res.headers['server-timing']??null,serverDate:res.headers.date,clientStart:epoch,...(endpoint==='/health'?{eventLoopMaxMs:value?.database?.eventLoopMaxMs,databaseError:value?.database?.error}:{})});});});r.setTimeout(8000,()=>r.destroy(Error('deadline')));r.on('error',()=>resolve({endpoint,totalMs:Math.round(performance.now()-started),error:'request-failed'}));});}
(async()=>{
 const ws=new WebSocket(origin.replace('https','wss'));ws.on('error',()=>{});await new Promise((resolve,reject)=>{ws.once('open',resolve);ws.once('error',reject);});
 const rows=[];for(let i=0;i<10;i++){
 const started=performance.now();const pong=new Promise(resolve=>{const fn=()=>{clearTimeout(t);resolve(Math.round(performance.now()-started));};const t=setTimeout(()=>{ws.off('pong',fn);resolve('timeout');},8000);ws.once('pong',fn);ws.ping();});
 const [pingMs,profile,health]=await Promise.all([pong,get('/api/me'),get('/health')]);rows.push({at:new Date().toISOString(),pingMs,profile,health});fs.writeFileSync(path.join(__dirname,'correlation.json'),JSON.stringify(rows,null,2)+'\n');console.log(JSON.stringify(rows.at(-1)));await new Promise(r=>setTimeout(r,750));}
 ws.close();agent.destroy();
})().catch(e=>{console.error(e.message);process.exit(1);});
