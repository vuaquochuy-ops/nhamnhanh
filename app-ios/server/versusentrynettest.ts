import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {WebSocket} from 'ws';
const folder=await mkdtemp(join(tmpdir(),'nham-vs-entry-'));
const sockets:WebSocket[]=[];
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));
let port=0,logs='';
const child=spawn(process.execPath,['--import','tsx','index.ts'],{cwd:process.cwd(),env:{...process.env,DB_PATH:join(folder,'test.sqlite'),PORT:'0',NODE_ENV:'test',VERSUS_LOBBY_GRACE_MS:'700',ADMIN_TOKEN:'entry-test-only'},stdio:['ignore','pipe','pipe']});
child.stdout!.on('data',d=>{logs+=String(d);const m=logs.match(/Kiểm thử ở cổng (\d+)/);if(m)port=Number(m[1]);});
child.stderr!.on('data',d=>{logs+=String(d);});
class Guest{
 jar=new Map<string,string>();
 async credential(){
  const res=await fetch(`http://127.0.0.1:${port}/api/versus/identity`,{method:'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Cookie:[...this.jar].map(([k,v])=>k+'='+v).join('; ')},body:'{}'});
  assert.equal(res.status,200);
  for(const c of res.headers.getSetCookie()){const pair=c.split(';')[0],i=pair.indexOf('=');this.jar.set(pair.slice(0,i),pair.slice(i+1));}
  return res.json() as Promise<{token:string;safetyTicket:string}>;
 }
}
async function bot(guest=new Guest(),token?:string,anonymous=false){
 const credential=await guest.credential(),ws=new WebSocket(`ws://127.0.0.1:${port}`);sockets.push(ws);
 const q:any[]=[];ws.on('message',d=>q.push(JSON.parse(String(d))));
 const wait=async(pred:(m:any)=>boolean)=>{for(let i=0;i<200;i++){const n=q.findIndex(pred);if(n>=0)return q.splice(n,1)[0];await sleep(10);}throw Error('Thiếu frame trong QA entry');};
 const send=(msg:unknown)=>ws.send(JSON.stringify(msg));
 await wait(m=>m.t==='welcome');send({t:'hello',name:'Thử vào phòng',rules:'vs7',credential:anonymous?undefined:credential.token,safetyTicket:anonymous?undefined:credential.safetyTicket,entryVersion:1,resumeToken:token});
 const ack=await wait(m=>m.t==='hello_ack');
 return {guest,ws,q,ack,id:ack.id,token:ack.resumeToken,wait,send,async action(msg:unknown,pred=(m:any)=>m.t==='room'){q.length=0;send(msg);return wait(pred);}};
}
try{
 for(let i=0;i<500&&!port;i++)await sleep(20);assert(port,'Server must start on isolated ephemeral port');
 const a=await bot();const created=await a.action({t:'create',requestId:'idempotent_12345'}),code=created.code;
 assert.equal((await a.action({t:'create',requestId:'idempotent_12345'})).code,code,'Repeated create keeps room code');
 a.ws.close();await sleep(60);
 const b=await bot();const joined=await b.action({t:'join',code});assert.equal(joined.players.length,2);assert.equal(joined.players.find((p:any)=>p.id===a.id).connected,false,'Host slot survives disconnect');
 await b.action({t:'ready',ready:true});await sleep(50);assert(!b.q.some(m=>m.t==='start'),'Disconnected host cannot start a match');
 const c=await bot();assert.match((await c.action({t:'join',code},m=>m.t==='error')).message,/đủ 2/,'An outsider cannot steal the reserved slot');
 const wrong=await bot(c.guest,a.token);assert(wrong.ack.resumeRejected);assert.equal(wrong.ack.resumed,false,'Another owner cannot resume even with a copied token');
 const restored=await bot(a.guest,a.token);assert(restored.ack.resumed);assert.equal(restored.id,a.id);const state=await restored.wait(m=>m.t==='room');assert.equal(state.code,code);assert.equal(state.players.length,2);assert(state.players.every((p:any)=>p.connected&&!p.ready));
 assert.equal((await restored.action({t:'create',requestId:'idempotent_12345'})).code,code);
 const takeover=await bot(a.guest,restored.token);assert(takeover.ack.resumed);await takeover.wait(m=>m.t==='room');await sleep(70);
 const peer=await b.action({t:'ready',ready:true});assert(peer.players.find((p:any)=>p.id===a.id).connected,'Old socket close cannot disconnect replacement');
 takeover.send({t:'leave'});await sleep(50);
 const left=await b.action({t:'ready',ready:false});assert.equal(left.players.length,1,'Explicit leave releases the slot immediately');
 b.send({t:'leave'});await sleep(50);const expired=await c.action({t:'join',code},m=>m.t==='error');assert.match(expired.message,/Không có phòng/);
 const owner=await bot();const waiting=await owner.action({t:'create',requestId:'expiry_123456'});owner.ws.close();await sleep(850);
 assert.match((await c.action({t:'join',code:waiting.code},m=>m.t==='error')).message,/Không có phòng/,'Waiting room expires');
 const stale=await bot(owner.guest,owner.token);assert(stale.ack.resumeRejected,'Expired capability cannot recreate a deleted room');
 // A greeting whose create was never delivered can recover its session too.
 const uncreated=await bot();uncreated.ws.close();await sleep(40);const continued=await bot(uncreated.guest,uncreated.token);assert(continued.ack.resumed);assert.equal(continued.ack.roomCode,undefined);await continued.action({t:'create',requestId:'pending_123456'});
 // First entry can fall back anonymously when its HTTP identity times out.
 const anonymous=await bot(new Guest(),undefined,true);const anonRoom=await anonymous.action({t:'create',requestId:'anonymous_123456'});anonymous.ws.close();await sleep(50);
 const upgraded=await bot(anonymous.guest,anonymous.token);assert(upgraded.ack.resumed,'Anonymous capability may bind a verified owner without losing the waiting room');assert.equal((await upgraded.wait(m=>m.t==='room')).code,anonRoom.code);
 // A started match retains the existing disconnect/forfeit behavior.
 const x=await bot(),y=await bot();const match=await x.action({t:'create',requestId:'match_123456'});await y.action({t:'join',code:match.code});
 x.send({t:'ready',ready:true});y.send({t:'ready',ready:true});await x.wait(m=>m.t==='start');await y.wait(m=>m.t==='start');await sleep(2100);y.ws.close();const end=await x.wait(m=>m.t==='end');assert.equal(end.cause,'disconnect');
 const noMatchResume=await bot(y.guest,y.token);assert(noMatchResume.ack.resumeRejected);
 console.log('✓ Real sockets: host grace, same code/id, expiry, reserved slots, correct owner, stale transport, idempotent create, explicit leave, pre-entry resume and unchanged midmatch forfeit');
}catch(e){console.error(logs.slice(-4000));throw e;}finally{
 for(const ws of sockets)ws.close();
 if(child.exitCode===null&&child.signalCode===null){child.kill('SIGKILL');await new Promise(r=>child.once('exit',r));}await rm(folder,{recursive:true,force:true});
}
