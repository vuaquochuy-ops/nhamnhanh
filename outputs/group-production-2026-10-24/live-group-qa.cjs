// Creates only synthetic QA room members; never starts a game or reads other rooms.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {WebSocket}=require('../../game/server/node_modules/ws');
const base='wss://nham-nhanh-giai-doan-1-production.up.railway.app';
const bots=[];
class Bot {
 constructor(){this.q=[];this.waiters=[];bots.push(this);}
 async connect(token){const began=Date.now();this.ws=new WebSocket(base);this.ws.on('error',()=>{});this.ws.on('message',d=>{const m=JSON.parse(String(d));this.q.push(m);for(const w of [...this.waiters])if(w.pred(m)){this.waiters.splice(this.waiters.indexOf(w),1);clearTimeout(w.timer);w.resolve(m);}});await this.wait(m=>m.t==='g_welcome');this.ws.send(JSON.stringify({t:'g_identify',token,throne:true}));const id=await this.wait(m=>m.t==='g_identity');this.token=id.token;this.id=id.id;this.ms=Date.now()-began;return this;}
 wait(pred){const existing=this.q.find(pred);if(existing)return Promise.resolve(existing);return new Promise((resolve,reject)=>{const w={pred,resolve};w.timer=setTimeout(()=>{this.waiters=this.waiters.filter(x=>x!==w);reject(Error('QA response timeout'));},12000);this.waiters.push(w);});}
 async action(msg,pred=m=>m.t==='g_state'){this.q=[];this.ws.send(JSON.stringify(msg));return this.wait(pred);}
 close(){if(this.ws?.readyState===1)this.ws.send(JSON.stringify({t:'g_leave'}));this.ws?.close();}
}
(async()=>{
 const host=await new Bot().connect();const initial=await host.action({t:'g_create',name:'QA web release',rules:'g3'});const code=initial.code;
 const guest=await new Bot().connect();await guest.action({t:'g_join',name:'QA lặp yêu cầu',rules:'g3',code});
 for(let i=0;i<3;i++){const s=await guest.action({t:'g_join',name:'QA lặp yêu cầu',rules:'g3',code});assert.equal(s.members.length,2);assert.equal(s.session.rounds,0);}
 const token=guest.token,oldId=guest.id;guest.ws.close();
 const resumed=await new Bot().connect(token);const state=await resumed.action({t:'g_join',name:'QA lặp yêu cầu',rules:'g3',code});assert.equal(resumed.id,oldId);assert.equal(state.members.length,2);assert.equal(state.session.rounds,0);
 await resumed.action({t:'g_leave'},m=>m.t==='g_left');resumed.close();
 const result={checkedAt:new Date().toISOString(),roomCode:code,steps:['create','join','repeat-join-three-times','new-connection-same-identity-join','leave'],sameIdentityAfterReconnect:true,maxMembers:2,rounds:0,identityMs:{host:host.ms,guest:guest.ms,reconnected:resumed.ms}};
 fs.writeFileSync(path.join(__dirname,'live-qa.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
 for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{for(const b of bots)b.close();setTimeout(()=>process.exit(0),200);});
 setInterval(()=>{},30000);
})().catch(e=>{for(const b of bots)b.close();console.error(e.message);process.exitCode=1;});
