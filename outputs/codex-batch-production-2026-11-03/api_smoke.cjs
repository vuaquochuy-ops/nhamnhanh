// Isolated QA guests. Exact QA identities remain in a private file for exclusion.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const repo=path.resolve(__dirname,'../../work/sprint-result-20261031');
const {WebSocket}=require(path.join(repo,'server/node_modules/ws'));
const stateFile=path.resolve(__dirname,'../../work/private/tracking-production-20261103/qa-state.json');
const state=JSON.parse(fs.readFileSync(stateFile,'utf8'));
assert.equal(state.qaMarker,'qa-production-20261103');
const base='https://nham-nhanh.vercel.app/api/';
const rows=[],sockets=[];const id=()=>crypto.randomBytes(16).toString('hex');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
class Guest{
 constructor(){this.jar=new Map();this.session=id();}
 async call(p,data){const r=await fetch(base+p,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Origin:'https://nham-nhanh.vercel.app',Cookie:[...this.jar].map(([k,v])=>k+'='+v).join('; ')},body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(30000)});for(const c of r.headers.getSetCookie()){const p=c.split(';')[0],i=p.indexOf('=');this.jar.set(p.slice(0,i),p.slice(i+1));}return {status:r.status,data:await r.json(),headers:r.headers};}
 async event(type,action,extra={}){const event=id();state.events.push(event);const r=await this.call('research/events',{events:[{event,visitor:state.visitor,session:this.session,play:null,type,mode:type==='versus_invite'?'versus':null,occurred:Date.now(),version:'distribution-v1',source:{campaign:'qa-production-20261103'},device:'desktop',data:{schema:'engagement-v1',app:'2026-11-03-tracking-versus-invite-v1',action,fromApp:0,browserContext:'other',hsRounds:'0',...extra}}]});assert.equal(r.status,200);}
}
function pass(name,extra={}){rows.push({name,pass:true,...extra});}
async function bot(guest,name){const cred=await guest.call('versus/identity',{visitor:state.visitor});assert.equal(cred.status,200);const ws=new WebSocket('wss://nham-nhanh-giai-doan-1-production.up.railway.app/');sockets.push(ws);const q=[];ws.on('message',d=>q.push(JSON.parse(String(d))));const wait=async pred=>{for(let i=0;i<600;i++){const n=q.findIndex(pred);if(n>=0)return q.splice(n,1)[0];await pause(50);}throw Error('Missing QA socket frame');};const send=m=>ws.send(JSON.stringify(m));await wait(m=>m.t==='welcome');send({t:'hello',name,rules:'vs6',credential:cred.data.token,safetyTicket:cred.data.safetyTicket,entryVersion:1});const ack=await wait(m=>m.t==='hello_ack');return {q,ws,send,wait,id:ack.id,async action(m,pred=x=>x.t==='room'){q.length=0;send(m);return wait(pred);}};}
(async()=>{try{
 const a=new Guest(),b=new Guest(),c=new Guest();
 assert.equal((await a.call('me')).data.user,null);pass('auth guest me');
 const login=await a.call('login',{username:'qa_nonexistent_20261103',password:'Invalid-for-QA-only!'});assert.equal(login.status,401);pass('auth invalid login 401, no account created');
 const snap={'pb:b8:blitz':'14','pb:t4:zen':'0','pb:s7:sprint':'42000'};
 const cap=await a.call('escape/create',{inApp:'threads',escapeMethod:'prompt',visitor:state.visitor,snapshot:snap,completed:1,pb:14,mode:'blitz'});assert.equal(cap.status,200);
 const redeem=await b.call('escape/redeem',{code:cap.data.code,visitor:state.visitor});assert.equal(redeem.status,200);assert.deepEqual(redeem.data.snapshot,snap);assert(!('guestToken'in redeem.data));assert.equal((await c.call('escape/redeem',{code:cap.data.code,visitor:state.visitor})).status,410);pass('escape create/redeem snapshot and one-use 410');
 const hs=await a.call('homescreen/create',{snapshot:snap,visitor:state.visitor});assert.equal(hs.status,200);assert.equal((await a.call('homescreen/ready',{code:hs.data.code})).status,200);assert.equal((await c.call('homescreen/ready',{code:hs.data.code})).status,410);
 const start='/?hs='+hs.data.code+'&utm_source=qa&vs=123456#qa';const manifest=await a.call('homescreen/manifest?'+new URLSearchParams({start}));assert.equal(manifest.status,200);const u=new URL(manifest.data.start_url,base);assert.equal(u.searchParams.get('vs'),'123456');assert.equal(u.searchParams.get('utm_source'),'qa');assert.equal(manifest.headers.get('cache-control'),'no-store');const icon=new Guest();const installed=await icon.call('homescreen/redeem',{code:hs.data.code,visitor:state.visitor});assert.equal(installed.status,200);assert.deepEqual(installed.data.snapshot,snap);assert.equal((await icon.call('homescreen/redeem',{code:hs.data.code,visitor:state.visitor})).status,410);assert.equal((await a.call('homescreen/status')).data.installed,true);pass('homescreen source check/manifest query/no-store/redeem/reuse/install status');
 await a.event('homescreen_flow','guide_ready',{source:'account',installPlatform:'other'});await a.event('escape_flow','handoff_redeemed',{fromApp:1,escapeMethod:'prompt',sourceInApp:'threads'});
 // Fresh guests for the two duel owners; escape intentionally merges a/b above.
 const ga=new Guest(),gb=new Guest(),gc=new Guest();const A=await bot(ga,'QA Release A'),B=await bot(gb,'QA Release B'),C=await bot(gc,'QA Release C');
 const missing=await C.action({t:'join',code:'000000',joinVia:'link'},m=>m.t==='error');assert.equal(missing.code,'not_found');
 const room=await A.action({t:'create',requestId:id()});assert(!room.pair);const joined=await B.action({t:'join',code:room.code,joinVia:'link'});assert.equal(joined.players.length,2);assert(!joined.pair);const full=await C.action({t:'join',code:room.code,joinVia:'link'},m=>m.t==='error');assert.equal(full.code,'full');pass('production invite sockets: first pair, link joinVia, not_found/full');
 await ga.event('versus_invite','invite_shown');await gb.event('versus_invite','invite_open');await gb.event('versus_invite','invite_join_ok',{joinVia:'link'});
 A.q.length=0;B.q.length=0;A.send({t:'ready',ready:true});B.send({t:'ready',ready:true});const begin=await A.wait(m=>m.t==='start');await B.wait(m=>m.t==='start');await pause(2300);
 const {createRun,applyAnswer}=await import(path.join(repo,'src/engine/run.ts'));const run=createRun(begin.seed,'versus');
 for(let seq=1;seq<=20;seq++){const value=String(run.question.answer);A.send({t:'answer',value,seq,questionId:seq,matchId:begin.matchId,questionText:run.question.text});applyAnswer(run,value,500);await pause(150);}
 const end=await A.wait(m=>m.t==='end');await B.wait(m=>m.t==='end');assert.equal(end.cause,'finish');state.matches.push(end.resultId);for(const guest of [ga,gb])state.guestOwners.push('g:'+crypto.createHash('sha256').update(guest.jar.get('nham_guest')).digest('hex'));const after=await A.action({t:'ready',ready:false});assert.equal(after.pair.total,1);assert.equal(after.pair.wins[A.id],1);assert.deepEqual(after.pair.recent[B.id],['loss']);pass('production complete 20-question socket match and pair 1-0/history perspectives');
 assert.equal(end.history.total,1);const history=await ga.call('versus/history?pair='+end.history.pairId);assert.equal(history.status,200);assert.equal(history.data.total,1);pass('history API readable');
 A.send({t:'leave'});B.send({t:'leave'});pass('QA room leave');
 }finally{for(const ws of sockets)ws.close();fs.writeFileSync(stateFile,JSON.stringify(state),{mode:0o600});fs.writeFileSync(path.join(__dirname,'qa/api-smoke.json'),JSON.stringify({atVN:new Date().toLocaleString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}),method:'API and real WebSocket automation, not browser taps',flagged:state.flagged,checks:rows},null,2));}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
