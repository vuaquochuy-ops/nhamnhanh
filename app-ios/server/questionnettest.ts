import assert from 'node:assert/strict';
import {WebSocket} from 'ws';
import {createRun,skipQuestion} from '../src/engine/run';
import {LEGACY_VERSUS_RULESET as VERSUS_RULESET} from '../src/engine/modes';
import type {ServerMsg} from '../src/net/protocol';
class Bot {
 ws!:WebSocket; messages:ServerMsg[]=[];waiters:{pred:(m:ServerMsg)=>boolean;resolve:(m:ServerMsg)=>void}[]=[];
 async connect(){this.ws=new WebSocket(process.env.TEST_SERVER_URL??'ws://127.0.0.1:3001');this.ws.on('message',d=>{const m=JSON.parse(String(d));this.messages.push(m);this.waiters=this.waiters.filter(w=>{if(w.pred(m)){w.resolve(m);return false;}return true;});});await this.wait(m=>m.t==='welcome');this.send({t:'hello',name:'Thử chống lặp',rules:VERSUS_RULESET});}
 send(m:unknown){this.ws.send(JSON.stringify(m));}
 wait(pred:(m:ServerMsg)=>boolean):Promise<any>{return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Hết thời gian đợi')),8000);this.waiters.push({pred,resolve:m=>{clearTimeout(timer);resolve(m);}});});}
}
const a=new Bot(),b=new Bot();
try{
 await a.connect();await b.connect();a.send({t:'create'});const room=await a.wait(m=>m.t==='room');b.send({t:'join',code:room.code});await a.wait(m=>m.t==='room'&&m.players.length===2);
 const starting=a.wait(m=>m.t==='start');a.send({t:'ready',ready:true});b.send({t:'ready',ready:true});const start=await starting;await new Promise(ok=>setTimeout(ok,2100));
 const r=createRun(start.seed,'versus',1,undefined,VERSUS_RULESET),cancelA=a.wait(m=>m.t==='cancelled'),cancelB=b.wait(m=>m.t==='cancelled');
 for(let n=1;n<=54;n++){
  const ack=n<54?a.wait(m=>m.t==='answer_ack'&&m.seq===n):null;
  a.send({t:'skip',seq:n,questionId:n,questionText:r.question.text,matchId:start.matchId});skipQuestion(r);
  if(ack)assert.equal((await ack).accepted,true);
 }
 assert(r.exhausted);const cancelled=await Promise.all([cancelA,cancelB]);assert(cancelled.every(m=>/không tính thắng thua/.test(m.message)));
 assert(!a.messages.some(m=>m.t==='end'));assert(!b.messages.some(m=>m.t==='end'));
 a.send({t:'create'});const again=await a.wait(m=>m.t==='room');assert.equal(again.status,'lobby');
 b.send({t:'join',code:again.code});await a.wait(m=>m.t==='room'&&m.players.length===2);
 console.log('✓ 1v1 hết kho sau 54 phép tính khác nhau: cả hai nhận hủy trận, không phát kết quả thắng giả, có thể vào phòng mới');
}finally{a.ws?.close();b.ws?.close();}
