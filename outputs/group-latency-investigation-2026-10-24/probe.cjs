const https=require('node:https'),fs=require('node:fs'),path=require('node:path');
const {WebSocket}=require('../../game-staging/server/node_modules/ws');
const {performance}=require('node:perf_hooks');
const base='https://nham-nhanh.vercel.app',direct='https://nham-nhanh-giai-doan-1-production.up.railway.app';
const out=__dirname,samples=[],cookies=new Map(),agents=new Map();
const stamp=()=>new Date().toISOString(),round=v=>Math.round(v*10)/10;
async function request(origin,pathname,post=false){
 const began=performance.now(),times={};let agent=agents.get(origin);if(!agent){agent=new https.Agent({keepAlive:true});agents.set(origin,agent);}
 return new Promise(resolve=>{const req=https.request(origin+pathname,{agent,method:post?'POST':'GET',headers:{'X-Nham-Client':'1','Content-Type':'application/json','Origin':base,...(cookies.has(origin)?{Cookie:cookies.get(origin)}:{})}},res=>{
 times.headers=round(performance.now()-began);let body='';res.setEncoding('utf8');res.on('data',b=>body+=b);res.on('end',()=>{let value;try{value=JSON.parse(body);}catch{}const set=res.headers['set-cookie'];if(set)cookies.set(origin,set.map(x=>x.split(';')[0]).join('; '));resolve({timing:{...times,total:round(performance.now()-began),status:res.statusCode,reusedSocket:req.reusedSocket,serverTiming:res.headers['server-timing']??null,vercel:res.headers['x-vercel-id']??null},value});});
 });req.on('socket',s=>{if(req.reusedSocket)return;s.once('lookup',()=>times.dns=round(performance.now()-began));s.once('connect',()=>times.tcp=round(performance.now()-began));s.once('secureConnect',()=>times.tls=round(performance.now()-began));});req.on('error',e=>resolve({timing:{...times,total:round(performance.now()-began),error:e.code},value:null}));req.setTimeout(8000,()=>req.destroy(Error('deadline')));if(post)req.write('{}');req.end();});
}
function socketProbe(ticketPromise,token){const began=performance.now(),timing={};let ticket;const ws=new WebSocket(direct.replace('https','wss'));const q=[],waiters=[];
 const wait=type=>new Promise((resolve,reject)=>{const found=q.find(m=>m.t===type);if(found)return resolve(found);const w={type,resolve};w.timer=setTimeout(()=>{waiters.splice(waiters.indexOf(w),1);reject(Error('socket deadline'));},9000);waiters.push(w);});
 ws.on('message',b=>{const m=JSON.parse(String(b));q.push(m);if(m.t==='g_welcome')timing.welcome=round(performance.now()-began);for(const w of [...waiters])if(w.type===m.t){clearTimeout(w.timer);waiters.splice(waiters.indexOf(w),1);w.resolve(m);}});ws.on('error',()=>{});
 return new Promise(resolve=>{const deadline=setTimeout(()=>{ws.terminate();resolve({timing:{...timing,total:round(performance.now()-began),error:'deadline'}});},10000);
 ws.on('open',async()=>{timing.open=round(performance.now()-began);ticket=await ticketPromise;timing.ticketReadyAtSend=round(performance.now()-began);timing.identifySent=round(performance.now()-began);ws.send(JSON.stringify({t:'g_identify',token,safetyTicket:ticket,throne:true}));try{const id=await wait('g_identity');timing.identity=round(performance.now()-began);timing.identityRtt=round(timing.identity-timing.identifySent);clearTimeout(deadline);resolve({timing,token:id.token,ws,wait});}catch(e){clearTimeout(deadline);ws.terminate();resolve({timing:{...timing,error:e.message}});}});
 });}
(async()=>{
 let sharedToken,host,room;
 for(let i=0;i<8;i++){
  const at=stamp();let ticketResult;const ticketStarted=performance.now();const ticketOrigin=i<4?base:direct;
  const ticketPromise=request(ticketOrigin,'/api/safety/socket-ticket',true).then(r=>{ticketResult=r;return r.value?.ticket;});
  const s=await socketProbe(ticketPromise,sharedToken);await ticketPromise;if(s.token&&i>0)sharedToken=s.token;
  const directTicket=await request(direct,'/api/safety/socket-ticket',true);
  const health=await request(direct,'/health');
  const meProxy=await request(base,'/api/me');const meDirect=await request(direct,'/api/me');
  const row={i,at,ticketRoute:i<4?'vercel':'direct',gatingTicket:ticketResult.timing,directTicket:directTicket.timing,profileProxy:meProxy.timing,profileDirect:meDirect.timing,socket:s.timing,health:{...health.timing,eventLoopMaxMs:health.value?.database?.eventLoopMaxMs,databaseError:health.value?.database?.error}};
  if(s.ws){if(!host){host=s;const createStart=performance.now();host.ws.send(JSON.stringify({t:'g_create',name:'QA latency',rules:'g3'}));const r=await s.wait('g_state');room=r.code;row.createMs=round(performance.now()-createStart);}else{const t=performance.now();s.ws.send(JSON.stringify({t:'g_join',name:'QA latency',rules:'g3',code:room}));await s.wait('g_state');row.joinMs=round(performance.now()-t);s.ws.send(JSON.stringify({t:'g_leave'}));s.ws.close();}}
  samples.push(row);fs.writeFileSync(path.join(out,'comparison.json'),JSON.stringify({startedAt:samples[0].at,lastAt:stamp(),samples},null,2)+'\n');console.log(JSON.stringify(row));
 }
 host?.ws.send(JSON.stringify({t:'g_leave'}));host?.ws.close();for(const a of agents.values())a.destroy();
})().catch(e=>{console.error(e.message);process.exit(1);});
