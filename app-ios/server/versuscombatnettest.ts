import assert from 'node:assert/strict';
import {WebSocket} from 'ws';
import {createRun,applyAnswer,skipQuestion,type Run} from '../src/engine/run';
const url=process.env.TEST_SERVER_URL??'ws://127.0.0.1:3001';
class Bot{
 ws!:WebSocket;id='';messages:any[]=[];seq=0;run!:Run;start:any;
 async connect(credential?:string,name='Thử chiến đấu'){this.ws=new WebSocket(url);this.ws.on('message',d=>this.messages.push(JSON.parse(String(d))));this.id=(await this.wait(m=>m.t==='welcome')).id;this.send({t:'hello',name,rules:'vs7',credential});}
 send(m:unknown){this.ws.send(JSON.stringify(m));}
 async wait(pred:(m:any)=>boolean){const until=Date.now()+8000;while(Date.now()<until){const m=this.messages.find(pred);if(m)return m;await new Promise(r=>setTimeout(r,5));}throw Error('Hết giờ chờ chiến đấu');}
 async action(ok=true,skip=false){const seq=++this.seq,question=this.run.question;const value=ok?String(question.answer):'999999';const req={t:skip?'skip':'answer',seq,questionId:seq,questionText:question.text,matchId:this.start.matchId,...(!skip?{value}:{})};this.send(req);if(skip)skipQuestion(this.run);else applyAnswer(this.run,value,1);await this.wait(m=>m.t==='answer_ack'&&m.seq===seq&&m.accepted);return req;}
}
const a=new Bot(),b=new Bot(),preview=new Bot(),friend=new Bot();
try{
 await a.connect();await b.connect();a.send({t:'create'});const room=await a.wait(m=>m.t==='room');b.send({t:'join',code:room.code});await a.wait(m=>m.t==='room'&&m.players.length===2);
 a.send({t:'ready',ready:true});b.send({t:'ready',ready:true});a.start=b.start=await a.wait(m=>m.t==='start');assert.equal(a.start.rules,'vs6');assert.equal(a.start.arm,'legacy');assert(a.start.resultId);
 a.run=createRun(a.start.seed,'versus',1,undefined,'vs6');b.run=createRun(a.start.seed,'versus',1,undefined,'vs6');
 a.send({t:'answer',seq:1,questionId:1,matchId:a.start.matchId,value:String(a.run.question.answer)});await a.wait(m=>m.t==='answer_ack'&&!m.accepted);
 await new Promise(r=>setTimeout(r,Math.max(0,a.start.matchId-Date.now())+10));
 for(let n=1;n<=20;n++){
  const req=await a.action();
  if(n===5){a.send(req);await a.wait(m=>m.t==='answer_ack'&&m.seq===5&&!m.accepted);}
 }
 const end=await a.wait(m=>m.t==='end');assert.equal(end.winner,a.id);assert.equal(end.rules,'vs6');assert.equal(end.arm,'legacy');
 assert.equal(end.stats[0].correct,20);assert(end.stats[0].sent>0,'Classic sends penalty questions');
 assert(end.stats.every((p:any)=>p.combat===undefined),'No combat HUD or HP payload');
 const count=a.messages.filter(m=>m.t==='end').length;a.send({t:'answer',value:'1',matchId:a.start.matchId,seq:++a.seq,questionId:a.seq});await new Promise(r=>setTimeout(r,30));assert.equal(a.messages.filter(m=>m.t==='end').length,count);
 const base=url.replace(/^ws/,'http'),headers={'Content-Type':'application/json','X-Nham-Client':'1'};
 const register=await fetch(base+'/api/register',{method:'POST',headers,body:JSON.stringify({username:'huydepzai',password:'preview-test-password',name:'Tên khác',email:'preview-test@example.com'})});assert.equal(register.status,200,JSON.stringify(await register.json()));
 const cookie=register.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');
 const identity=await fetch(base+'/api/versus/identity',{method:'POST',headers:{...headers,Cookie:cookie},body:'{}'});assert.equal(identity.status,200);const credential=(await identity.json() as any).token;
 await preview.connect(credential,'Không dùng tên đăng nhập');await friend.connect(undefined,'huydepzai');preview.send({t:'create'});const previewRoom=await preview.wait(m=>m.t==='room');friend.send({t:'join',code:previewRoom.code});const assigned=await friend.wait(m=>m.t==='room'&&m.players.length===2);assert.equal(assigned.rules,'vs6');assert.equal(assigned.arm,'legacy');
 preview.send({t:'ready',ready:true});friend.send({t:'ready',ready:true});const previewStart=await preview.wait(m=>m.t==='start'),friendStart=await friend.wait(m=>m.t==='start');assert.equal(previewStart.arm,'legacy');assert.equal(friendStart.rules,'vs6');assert.equal(friendStart.arm,'legacy','Former preview also returns to classic');preview.send({t:'leave'});
 const previewEnd=await friend.wait(m=>m.t==='end');assert.equal(previewEnd.arm,'legacy');assert.equal(previewEnd.rules,'vs6');
 console.log('✓ Live vs7-capable guests and former preview owner both use vs6: 20 correct wins, penalty questions, no HP, duplicate/pre-countdown/late input rejected');
}finally{a.ws?.close();b.ws?.close();preview.ws?.close();friend.ws?.close();}
