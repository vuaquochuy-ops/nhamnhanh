const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const repo=path.resolve(__dirname,'..'),esbuild=require('esbuild');
(async()=>{
const build=await esbuild.build({entryPoints:[path.join(repo,'src/net/useVersus.ts')],write:false,bundle:true,platform:'node',format:'cjs',plugins:[{name:'audit-host',setup(b){
b.onResolve({filter:/^(react|react-native)$/},a=>({path:a.path,namespace:'audit'}));const mocks=['../account/api','../audio/haptics','../audio/duel','../audio/feedback','../audio/sounds','../account/track','../engine/useGame','./serverUrl'];
b.onResolve({filter:/.*/},a=>a.importer.endsWith('/net/useVersus.ts')&&mocks.includes(a.path)?{path:a.path,namespace:'audit'}:null);
b.onLoad({filter:/.*/,namespace:'audit'},a=>({loader:'js',contents:a.path==='react'?`export const {useRef,useState,useReducer,useCallback,useEffect,useSyncExternalStore}=__ctx.hooks;`:a.path==='react-native'?`export const AppState={currentState:'active',addEventListener:()=>({remove(){}})};export const Platform={OS:'web'};`:a.path==='../account/api'?`export const api=()=>__ctx.api();`:a.path==='../account/track'?`export const optionalVisitorId=async()=>undefined,trackingDevice=()=>'mobile';export const visitorId=()=>__ctx.visitor(),track=()=>{},trackEngagement=()=>{},setPlayIntent=()=>{},beginPlay=()=>null;`:a.path==='../engine/useGame'?`export const applyKey=()=>({input:'',submit:null});`:a.path==='./serverUrl'?`export const serverUrl=()=>'ws://audit';`:`export const haptic=()=>{},duelAnswer=()=>{},duelImpact=()=>{},answerFeedback=()=>{},failureFeedback=()=>{},play=()=>{};`}));}}]});
function host(options={}){let now=10000,cursor=0,seq=0;const slots=[],effects=[],timers=new Map(),sockets=[];const equal=(a,b)=>a&&b&&a.length===b.length&&a.every((x,i)=>x===b[i]);
const hooks={useRef:v=>{const i=cursor++;slots[i]??={current:v};return slots[i];},useState:v=>{const i=cursor++;if(!(i in slots))slots[i]=typeof v==='function'?v():v;return[slots[i],v=>slots[i]=typeof v==='function'?v(slots[i]):v];},useReducer:(fn,v)=>{const i=cursor++;slots[i]??=v;return[slots[i],a=>slots[i]=fn(slots[i],a)];},useCallback:(fn,deps)=>{const i=cursor++;if(!equal(slots[i]?.deps,deps))slots[i]={fn,deps};return slots[i].fn;},useEffect:(fn,deps)=>{const i=cursor++;if(!equal(slots[i]?.deps,deps)){slots[i]?.cleanup?.();slots[i]={deps};effects.push(()=>slots[i].cleanup=fn());}}};
class WS{static OPEN=1;readyState=0;sent=[];constructor(){sockets.push(this);}send(m){this.sent.push(JSON.parse(m));}close(){if(this.readyState===3)return;this.readyState=3;this.onclose?.();}open(){this.readyState=1;this.onopen?.();}message(m){this.onmessage?.({data:JSON.stringify(m)});}}
class Clock extends Date{static now(){return now;}}const ctx={hooks,api:options.api??(async()=>({token:'test'})),visitor:options.visitor??(async()=> 'a'.repeat(32))};const store=new Map(Object.entries(options.storage??{}));const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
const box={window:{sessionStorage:storage},module:{exports:{}},exports:null,__ctx:ctx,WebSocket:WS,Date:Clock,Math,performance,console,setTimeout:(fn,ms)=>{const id=++seq;timers.set(id,{fn,at:now+ms});return id;},clearTimeout:id=>timers.delete(id),setInterval:()=>++seq,clearInterval(){}};box.exports=box.module.exports;vm.runInNewContext(build.outputFiles[0].text,box);
const h={sockets,timers,store,render(){cursor=0;h.v=box.module.exports.useVersus(()=> 'QA');while(effects.length)effects.shift()();return h.v;},async flush(){for(let i=0;i<12;i++)await Promise.resolve();h.render();},advance(ms){const end=now+ms;for(;;){const n=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!n)break;now=n[1].at;timers.delete(n[0]);n[1].fn();h.render();}now=end;h.render();},close(){for(const s of slots)s?.cleanup?.();},get socket(){return sockets.at(-1);}};h.render();return h;}
let count=0;
async function test(label,fn){await fn();count++;console.log('PASS '+label);}
const ack=(h,resumed=false,rejected=false)=>{h.socket.message({t:'hello_ack',id:'qa',resumeToken:'a'.repeat(64),resumed,roomCode:resumed?'123456':undefined,resumeRejected:rejected});h.render();};
const identify=async h=>{await h.flush();h.socket.open();ack(h);};
const room=h=>{h.socket.message({t:'room',code:'123456',status:'lobby',players:[{id:'qa',name:'QA',connected:true}]});h.render();};
await test('join queued before open dispatches once after identity',async()=>{
 const h=host();h.v.join('123456');h.v.join('123456');h.render();assert(h.v.entering);await h.flush();h.socket.open();assert.equal(h.socket.sent.filter(m=>m.t==='join').length,0);ack(h);ack(h);assert.equal(h.socket.sent.filter(m=>m.t==='join').length,1);room(h);assert(!h.v.entering);h.close();
});
await test('handshake timeout retries with a finite budget',async()=>{
 const h=host();await h.flush();for(const wait of [1200,2400,3600,4800]){h.advance(6000+wait);await h.flush();}
 assert.equal(h.sockets.length,5);h.advance(6000);assert.equal(h.v.status,'offline');h.advance(60000);assert.equal(h.sockets.length,5);h.close();
});
await test('open socket without hello ack retries',async()=>{
 const h=host();await h.flush();h.socket.open();assert.equal(h.v.status,'connecting');h.advance(7200);assert.equal(h.sockets.length,2);h.close();
});
await test('stalled visitor storage cannot block greeting',async()=>{
 const h=host({visitor:()=>new Promise(()=>{})});assert.equal(h.sockets.length,1);h.socket.open();h.advance(1000);await h.flush();assert(h.socket.sent.some(m=>m.t==='hello'));ack(h);assert.equal(h.v.status,'online');h.close();
});
await test('stalled HTTP respects total connection deadline',async()=>{
 const h=host({api:()=>new Promise(()=>{})});await h.flush();h.socket.open();h.advance(7200);assert.equal(h.sockets.length,2);h.close();
});
await test('join survives drop and ignores old frames',async()=>{
 const h=host();h.v.join('123456');await identify(h);const old=h.socket;old.close();h.render();h.advance(1200);await identify(h);old.message({t:'room',code:'999999',status:'lobby',players:[]});h.render();assert.equal(h.v.room,null);assert.equal(h.socket.sent.filter(m=>m.t==='join').length,1);room(h);assert.equal(h.v.room.code,'123456');h.close();
});
await test('lost create reply resumes without creating twice',async()=>{
 const h=host();await identify(h);h.v.create();h.render();assert.equal(h.socket.sent.filter(m=>m.t==='create').length,1);
 h.advance(7200);await h.flush();h.socket.open();assert.equal(h.socket.sent[0].resumeToken,'a'.repeat(64));ack(h,true);assert(!h.socket.sent.some(m=>m.t==='create'));room(h);assert.equal(h.v.room.code,'123456');h.close();
});
await test('create retries retain idempotency key',async()=>{
 const h=host();await identify(h);h.v.create();h.render();const id=h.socket.sent.find(m=>m.t==='create').requestId;
 h.socket.close();h.render();h.advance(1200);await identify(h);assert.equal(h.socket.sent.find(m=>m.t==='create').requestId,id);h.close();
});
await test('uncertain create cannot replay under rejected session',async()=>{
 const h=host();await identify(h);h.v.create();h.render();h.socket.close();h.render();h.advance(1200);await h.flush();h.socket.open();ack(h,false,true);assert(!h.socket.sent.some(m=>m.t==='create'));assert(!h.v.entering);assert(h.v.error);h.close();
});
await test('room retained during reconnect and old close ignored',async()=>{
 const h=host();await identify(h);room(h);const old=h.socket;old.close();h.render();assert.equal(h.v.room.code,'123456');h.advance(1200);await h.flush();h.socket.open();ack(h,true);room(h);old.onclose();h.render();assert.equal(h.v.status,'online');assert.equal(h.v.room.code,'123456');h.close();
});
await test('cancel suppresses late ack and permits another code',async()=>{
 const h=host();await identify(h);h.v.join('123456');h.render();const old=h.socket;h.v.cancelEntry();h.render();old.message({t:'room',code:'123456',status:'lobby',players:[]});h.render();assert.equal(h.v.room,null);h.v.join('654321');await identify(h);assert.equal(h.socket.sent.find(m=>m.t==='join').code,'654321');h.close();
});
await test('cancel before identity prevents entry',async()=>{
 const h=host();h.v.join('123456');h.render();h.v.cancelEntry();h.render();await identify(h);assert(!h.socket.sent.some(m=>m.t==='join'));assert(!h.v.entering);h.close();
});
await test('room error clears pending without retrying invalid code',async()=>{
 const h=host();await identify(h);h.v.join('000000');h.render();h.socket.message({t:'error',message:'Không có phòng 000000. Kiểm tra lại mã.'});h.render();assert(!h.v.entering);assert(h.v.error);h.advance(20000);assert.equal(h.sockets.length,1);h.close();
});
await test('expired stored room explains failure',async()=>{
 const h=host({storage:{'versus:waiting-session:v1':JSON.stringify({token:'a'.repeat(64),code:'123456',at:10000})}});await h.flush();h.socket.open();ack(h,false,true);assert.equal(h.v.room,null);assert(h.v.error.includes('hết hạn'));h.close();
});
await test('reload reuses tab capability and waits for server membership',async()=>{
 const h=host();await identify(h);room(h);const saved=Object.fromEntries(h.store);h.close();const next=host({storage:saved});assert.equal(next.v.room,null);await next.flush();next.socket.open();assert.equal(next.socket.sent[0].resumeToken,'a'.repeat(64));ack(next,true);room(next);assert.equal(next.v.room.code,'123456');next.close();
});
await test('exhausted retry retains pending join for Retry without a second Join click',async()=>{
 const h=host();h.v.join('123456');h.render();await h.flush();for(const wait of [1200,2400,3600,4800]){h.advance(6000+wait);await h.flush();}h.advance(6000);assert.equal(h.v.status,'offline');assert(h.v.entering);h.v.retry();h.render();await identify(h);assert.equal(h.socket.sent.find(m=>m.t==='join').code,'123456');room(h);assert(!h.v.entering);h.close();
});
await test('explicit new code ignores snapshot of resumed old room',async()=>{
 const h=host({storage:{'versus:waiting-session:v1':JSON.stringify({token:'a'.repeat(64),code:'123456',at:10000})}});h.v.join('654321');await h.flush();h.socket.open();ack(h,true);room(h);assert.equal(h.v.room,null);assert(h.v.entering);h.socket.message({t:'room',code:'654321',status:'lobby',players:[]});h.render();assert.equal(h.v.room.code,'654321');h.close();
});
await test('explicit create overrides saved room but lost create ack still resumes',async()=>{
 const h=host({storage:{'versus:waiting-session:v1':JSON.stringify({token:'a'.repeat(64),code:'123456',at:10000})}});h.v.create();await h.flush();h.socket.open();ack(h,true);assert.equal(h.socket.sent.filter(m=>m.t==='create').length,1);room(h);assert.equal(h.v.room,null);h.socket.message({t:'room',code:'654321',status:'lobby',players:[]});h.render();assert.equal(h.v.room.code,'654321');h.close();
});
await test('failed identity while restoring must retry instead of downgrading the saved owner',async()=>{
 const h=host({api:async()=>{throw Error('timeout');},storage:{'versus:waiting-session:v1':JSON.stringify({token:'a'.repeat(64),code:'123456',at:10000})}});h.socket.open();await h.flush();assert(!h.socket.sent.some(m=>m.t==='hello'));h.advance(1200);await h.flush();assert.equal(h.sockets.length,2);h.close();
});
console.log('✓ '+count+' 1v1 entry/recovery journeys');
})().catch(e=>{console.error(e);process.exitCode=1;});
