import assert from 'node:assert/strict';
import { WebSocket } from 'ws';
import { GROUP_RULESET } from '../src/engine/modes';
import type { GroupClient,GroupSnapshot } from '../src/net/groupProtocol';
class Bot{
 ws!:WebSocket;id='';token='';state?:GroupSnapshot;messages:any[]=[];
 async connect(token?:string){this.ws=new WebSocket(process.env.TEST_SERVER_URL??'ws://localhost:3002');this.ws.on('message',d=>{const m=JSON.parse(String(d));this.messages.push(m);if(m.t==='g_identity'){this.id=m.id;this.token=m.token;}if(m.t==='g_state')this.state=m;});await this.wait(m=>m.t==='g_welcome');this.send({t:'g_identify',token});await this.wait(m=>m.t==='g_identity');}
 send(m:GroupClient){this.ws.send(JSON.stringify(m));}
 async wait(pred:(m:any)=>boolean,ms=5000){const until=Date.now()+ms;while(Date.now()<until){const index=this.messages.findIndex(pred);if(index>=0)return this.messages.splice(index,1)[0];await new Promise(r=>setTimeout(r,10));}throw new Error('Chưa nhận trạng thái kiểm thử');}
 async action(m:GroupClient,pred:(m:any)=>boolean=(m:any)=>m.t==='g_state'){this.messages=[];this.send(m);return this.wait(pred);}
}
const bots:Bot[]=[];const create=async(token?:string)=>{const b=new Bot();bots.push(b);await b.connect(token);return b;};
try{
 const a=await create(),b=await create();
 await a.action({t:'g_create',name:'Huy',rules:GROUP_RULESET});const code=a.state!.code;
 await b.action({t:'g_join',name:'Minh',code,rules:GROUP_RULESET});
 await a.action({t:'g_ready',ready:true});await b.action({t:'g_ready',ready:true},m=>m.t==='g_state'&&m.status==='playing');await a.wait(m=>m.t==='g_state'&&m.status==='playing');
 const start=a.state!.startAt,session=a.state!.session!.id;
 const late=await create();await late.action({t:'g_join',name:'Tuấn',code,rules:GROUP_RULESET});assert.equal(late.state!.status,'playing');assert(!late.state!.racers.some(p=>p.id===late.id));assert.equal(late.state!.members.find(p=>p.id===late.id)!.participating,false);
 const oldId=b.id,oldToken=b.token;b.ws.close();await new Promise(r=>setTimeout(r,50));const rejoined=await create(oldToken);await rejoined.action({t:'g_resume',code});assert.equal(rejoined.id,oldId);assert.equal(rejoined.state!.startAt,start);assert.equal(rejoined.state!.session!.id,session);
 const stranger=await create('f'.repeat(64));assert.notEqual(stranger.id,oldId);await stranger.action({t:'g_resume',code},m=>m.t==='g_error');
 assert.equal(rejoined.state!.racers.length,2);
 const delay=start-Date.now()+30;if(delay>0)await new Promise(r=>setTimeout(r,delay));
 await rejoined.action({t:'g_leave'},m=>m.t==='g_left');
 await a.wait(m=>m.t==='g_state'&&m.status==='ended');assert.equal(a.state!.session!.rounds,1);assert.equal(a.state!.session!.last!.players.find(p=>p.id===oldId)!.award,0);
 const result=a.state!.session!.last!.id,points=a.state!.session!.standings.find(p=>p.id===a.id)!.points;
 await late.action({t:'g_ready',ready:false});assert.equal(late.state!.session!.last!.id,result);assert.equal(late.state!.session!.standings.find(p=>p.id===a.id)!.points,points);
 await late.action({t:'g_participate',playing:false});
 await a.action({t:'g_reset',sessionId:session,confirm:true});assert.equal(a.state!.session!.id,session);
 await late.action({t:'g_reset',sessionId:session,confirm:true});assert.notEqual(late.state!.session!.id,session);assert.equal(late.state!.session!.rounds,0);assert(late.state!.archives?.some(s=>s.id===session));
 await a.action({t:'g_ready',ready:true});assert.equal(a.state!.status,'lobby','Một người không tự bắt đầu');
 const third=await create();await third.action({t:'g_join',name:'Linh',code,rules:GROUP_RULESET});
 await third.action({t:'g_ready',ready:true},m=>m.t==='g_state'&&m.status==='playing');assert.equal(third.state!.racers.length,2,'Khán giả không giữ người sẵn sàng chờ');
 const thirdToken=third.token,thirdId=third.id;third.ws.close();
 await a.wait(m=>m.t==='g_state'&&m.status==='ended',20000);
 const dropped=a.state!.session!.last!.players.find(p=>p.id===thirdId)!;assert(dropped.left);assert.equal(dropped.award,0,'Hết grace không trả điểm ván rời');
 const expired=await create(thirdToken);await expired.action({t:'g_resume',code});assert.equal(expired.id,thirdId);assert.equal(expired.state!.racers.find(p=>p.id===thirdId)!.hearts,0,'Nối lại sau grace không hồi sinh');
 // Thành viên lịch sử còn trong buổi cũ không được làm đổi ready ở phòng mới.
 await late.action({t:'g_create',name:'Tuấn',rules:GROUP_RULESET});const otherCode=late.state!.code;
 const friend=await create();await friend.action({t:'g_join',name:'Bạn mới',code:otherCode,rules:GROUP_RULESET});await late.action({t:'g_ready',ready:true});
 const oldFriend=await create();await oldFriend.action({t:'g_join',name:'Bạn phòng cũ',code,rules:GROUP_RULESET});await a.action({t:'g_ready',ready:true});await oldFriend.action({t:'g_ready',ready:true},m=>m.t==='g_state'&&m.status==='playing');
 await friend.action({t:'g_ready',ready:true},m=>m.t==='g_state'&&m.status==='playing');assert.equal(friend.state!.racers.length,2,'Phòng cũ không sửa trạng thái người đã chuyển phòng');
 console.log('PASS: vào muộn xem/chờ, nối lại đúng người, chặn giả credential, leave +0, giữ kết quả, reset đồng thuận và archive.');
}finally{for(const b of bots)b.ws?.close();}
