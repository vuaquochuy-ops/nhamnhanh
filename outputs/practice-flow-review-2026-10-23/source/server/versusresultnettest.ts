import assert from 'node:assert/strict';
import { WebSocket } from 'ws';
import { createRun,applyAnswer } from '../src/engine/run';
import { LEGACY_VERSUS_RULESET as VERSUS_RULESET } from '../src/engine/modes';
import type { ClientMsg,ServerMsg } from '../src/net/protocol';
type End=Extract<ServerMsg,{t:'end'}>;
const wsUrl=process.env.TEST_SERVER_URL??'ws://localhost:3001',base=wsUrl.replace(/^ws/,'http');
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));
class Bot {
  ws!:WebSocket;id='';code='';queue:ServerMsg[]=[];jar=new Map<string,string>();
  waiting:{pred:(m:ServerMsg)=>boolean;res:(m:ServerMsg)=>void}[]=[];
  constructor(public name:string){}
  async request(path:string,data?:unknown){
    const r=await fetch(base+'/api/'+path,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Cookie:[...this.jar].map(([k,v])=>k+'='+v).join('; ')},body:data===undefined?undefined:JSON.stringify(data)});
    for(const raw of r.headers.getSetCookie()){const [part]=raw.split(';');const split=part.indexOf('=');this.jar.set(part.slice(0,split),part.slice(split+1));}
    return {status:r.status,data:await r.json()};
  }
  wait(pred:(m:ServerMsg)=>boolean):Promise<ServerMsg>{
    const index=this.queue.findIndex(pred);if(index>=0)return Promise.resolve(this.queue.splice(index,1)[0]);
    return new Promise((res,rej)=>{const timer=setTimeout(()=>rej(new Error(this.name+': hết giờ')),10000);this.waiting.push({pred,res:m=>{clearTimeout(timer);res(m);}});});
  }
  async connect(){
    this.queue=[];this.waiting=[];
    const identity=await this.request('versus/identity',{});assert.equal(identity.status,200);
    this.ws=new WebSocket(wsUrl);this.ws.on('message',d=>{const m=JSON.parse(String(d)) as ServerMsg;const i=this.waiting.findIndex(w=>w.pred(m));if(i>=0)this.waiting.splice(i,1)[0].res(m);else this.queue.push(m);});
    const w=await this.wait(m=>m.t==='welcome');assert.equal(w.t,'welcome');this.id=(w as any).id;
    this.send({t:'hello',name:this.name,rules:VERSUS_RULESET,credential:identity.data.token});
  }
  send(m:ClientMsg){this.ws.send(JSON.stringify(m));}
}
async function pair(a:Bot,b:Bot){await a.connect();await b.connect();a.send({t:'create'});const room=await a.wait(m=>m.t==='room');a.code=(room as any).code;b.send({t:'join',code:a.code});await a.wait(m=>m.t==='room'&&m.players.length===2);}
async function start(a:Bot,b:Bot){a.send({t:'ready',ready:true});b.send({t:'ready',ready:true});const [x]=await Promise.all([a.wait(m=>m.t==='start'),b.wait(m=>m.t==='start')]);return x as Extract<ServerMsg,{t:'start'}>;}
async function finish(a:Bot,b:Bot,winner:Bot){const s=await start(a,b);await sleep(2100);const run=createRun(s.seed,'versus');for(let i=1;i<=20;i++){const value=String(run.question.answer);winner.send({t:'answer',value,seq:i,questionId:i,matchId:s.matchId,questionText:run.question.text});applyAnswer(run,value,500);await sleep(8);}const [x,y]=await Promise.all([a.wait(m=>m.t==='end'),b.wait(m=>m.t==='end')]);assert.deepEqual(x,y);return x as End;}
const a=new Bot('Huy'),b=new Bot('Minh');
try{
 await pair(a,b);const first=await finish(a,b,a);assert.equal(first.headline?.id,'lead-1');assert.equal(first.history?.completed,1);
 const oldPair=first.history!.pairId;a.ws.close();b.ws.close();await sleep(100);
 b.name='Minh mới';await pair(a,b);const second=await finish(a,b,b);assert.equal(second.headline?.id,'tied');assert.equal(second.history?.completed,2);assert.deepEqual(second.history?.players.map(p=>p.wins),[1,1]);
 const username='vs'+Date.now();const registration=await a.request('register',{username,password:'test-password-only',email:username+'@example.com',name:'Huy'});assert.equal(registration.status,200);
 a.ws.close();b.ws.close();await sleep(100);await pair(a,b);const third=await finish(a,b,a);assert.equal(third.history?.completed,3);assert.equal(third.headline?.id,'lead-1');
 const historical=await a.request('versus/history?pair='+oldPair);assert.equal(historical.status,200);assert.equal(historical.data.completed,3);
 const outsider=new Bot('Ngoài cuộc');await outsider.request('versus/identity',{});assert.equal((await outsider.request('versus/history?pair='+oldPair)).status,404);
 await start(a,b);await sleep(2100);b.send({t:'leave'});const [left]=await Promise.all([a.wait(m=>m.t==='end'),b.wait(m=>m.t==='end')]);assert.equal((left as End).cause,'leave');assert.equal((left as End).stats.length,2);assert.equal((left as End).history?.completed,3);
 b.send({t:'join',code:a.code});await a.wait(m=>m.t==='room'&&m.players.length===2);await start(a,b);await sleep(2100);b.ws.close();const drop=await a.wait(m=>m.t==='end') as End;assert.equal(drop.cause,'disconnect');assert.equal(drop.stats.length,2);assert.equal(drop.history?.completed,3);a.ws.close();await sleep(100);
 await pair(a,b);a.send({t:'ready',ready:true});await sleep(100);assert.equal(a.queue.some(m=>m.t==='start'),false);b.send({t:'ready',ready:true});await Promise.all([a.wait(m=>m.t==='start'),b.wait(m=>m.t==='start')]);b.send({t:'leave'});const cancel=await a.wait(m=>m.t==='end') as End;assert.equal(cancel.cause,'cancelled');assert.equal(cancel.history?.completed,3);
 console.log('✓ Hai màn nhận cùng kết quả; lịch sử qua phòng mới/đổi tên/đăng ký; quyền đọc; chỉ hai người sẵn sàng mới đấu');
 console.log('✓ Bỏ cuộc/mất kết nối/hủy được tách riêng, đủ hai thống kê và không cộng tỷ số đối đầu');
}finally{a.ws?.close();b.ws?.close();}
