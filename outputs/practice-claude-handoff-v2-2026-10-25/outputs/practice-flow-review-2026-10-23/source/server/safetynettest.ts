import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {WebSocket} from 'ws';
import {GROUP_RULESET,VERSUS_RULESET} from '../src/engine/modes';
const dir=mkdtempSync(join(tmpdir(),'nham-safety-')),file=join(dir,'db.sqlite');
const child=spawn(process.execPath,['--import','tsx','index.ts'],{cwd:import.meta.dirname,env:{...process.env,DB_PATH:file,NODE_ENV:'development',PORT:'0',ADMIN_TOKEN:'safety-local-test-only'},stdio:['ignore','pipe','pipe']});
let log='',base='';child.stdout.on('data',v=>log+=v);child.stderr.on('data',v=>log+=v);
const sockets:WebSocket[]=[];
class Http {
 cookies=new Map<string,string>();
 async call(path:string,body?:any,admin=false){const response=await fetch(base+'/api/'+path,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Cookie:[...this.cookies].map(([k,v])=>k+'='+v).join('; '),...(admin?{Authorization:'Bearer safety-local-test-only'}:{})},body:body===undefined?undefined:JSON.stringify(body)});
  for(const value of response.headers.getSetCookie()){const first=value.split(';')[0],at=first.indexOf('=');this.cookies.set(first.slice(0,at),first.slice(at+1));}return {status:response.status,data:await response.json()};
 }
}
class Bot {
 socket!:WebSocket;messages:any[]=[];id='';
 async open(http:Http,group:boolean,name:string,oldToken?:string){const identity=await http.call(group?'safety/socket-ticket':'versus/identity',group?{}:{visitor:'a'.repeat(32)});assert.equal(identity.status,200);this.socket=new WebSocket(base.replace('http','ws'));sockets.push(this.socket);this.socket.on('message',m=>this.messages.push(JSON.parse(String(m))));const welcome=await this.wait(m=>m.t===(group?'g_welcome':'welcome'));this.id=welcome.id;
  this.send(group?{t:'g_identify',token:oldToken,safetyTicket:identity.data.ticket}:{t:'hello',name,rules:VERSUS_RULESET,credential:identity.data.token,safetyTicket:identity.data.safetyTicket});
  if(group){const m=await this.wait(m=>m.t==='g_identity');this.id=m.id;return m.token;}
  return '';
 }
 send(data:any){this.socket.send(JSON.stringify(data));}
 async wait(test:(m:any)=>boolean){for(let i=0;i<160;i++){const at=this.messages.findIndex(test);if(at>=0)return this.messages.splice(at,1)[0];await new Promise(r=>setTimeout(r,20));}throw Error('Timed out: '+JSON.stringify(this.messages));}
}
try{
 for(let i=0;i<150;i++){const m=log.match(/Kiểm thử ở cổng (\d+)/);if(m){base='http://127.0.0.1:'+m[1];break;}await new Promise(r=>setTimeout(r,30));}assert(base,log);
 const a=new Http(),b=new Http(),admin=new Http();const ga=new Bot(),gb=new Bot();await ga.open(a,true,'Huy');const oldBToken=await gb.open(b,true,'Minh');
 ga.send({t:'g_create',name:'Vãi fuck',rules:GROUP_RULESET});const first=await ga.wait(m=>m.t==='g_state');assert.equal(first.members.find((m:any)=>m.id===ga.id).name,'Vãi fuck','Group permits ordinary profanity');gb.send({t:'g_join',code:first.code,name:'Minh',rules:GROUP_RULESET});const room=await ga.wait(m=>m.t==='g_state'&&m.members.length===2);const peer=room.members.find((m:any)=>m.id!==ga.id);assert.match(peer.moderationId,/^[a-f0-9]{64}$/);
 const report=await a.call('safety/action',{action:'report',subject:peer.moderationId,reason:'name',detail:'Xem lại tên thử nghiệm.'});assert.equal(report.status,200);assert.equal((await a.call('admin/safety')).status,404);let inbox=await admin.call('admin/safety',undefined,true);assert.equal(inbox.data.reports.length,1);
 assert.equal((await a.call('safety/action',{action:'block',subject:peer.moderationId})).status,200);gb.send({t:'g_leave'});await gb.wait(m=>m.t==='g_left');gb.send({t:'g_join',code:first.code,name:'Minh',rules:GROUP_RULESET});assert.match((await gb.wait(m=>m.t==='g_error')).message,/chặn/);
 const reconnect=new Bot();reconnect.socket=new WebSocket(base.replace('http','ws'));sockets.push(reconnect.socket);reconnect.socket.on('message',m=>reconnect.messages.push(JSON.parse(String(m))));await reconnect.wait(m=>m.t==='g_welcome');reconnect.send({t:'g_identify',token:oldBToken});await reconnect.wait(m=>m.t==='g_identity');reconnect.send({t:'g_join',code:first.code,name:'Minh',rules:GROUP_RULESET});assert.match((await reconnect.wait(m=>m.t==='g_error')).message,/chặn/,'Omitting a safety ticket cannot evade a block with the same room credential');
 assert.equal((await a.call('safety')).data.blocked.length,1);assert.equal((await b.call('safety')).data.blocked.length,0);
 await a.call('safety/action',{action:'unblock',subject:peer.moderationId});gb.send({t:'g_join',code:first.code,name:'Minh',rules:GROUP_RULESET});await gb.wait(m=>m.t==='g_state'&&m.members.length===2);
 const va=new Bot(),vb=new Bot();await va.open(a,false,'fuck');await vb.open(b,false,'Minh');va.send({t:'create'});const vroom=await va.wait(m=>m.t==='room');assert.equal(vroom.players.find((p:any)=>p.id===va.id).name,'fuck','Versus permits ordinary profanity');vb.send({t:'join',code:vroom.code});const joined=await va.wait(m=>m.t==='room'&&m.players.length===2);assert.equal(joined.players.find((p:any)=>p.id===vb.id).moderationId,peer.moderationId);
 await a.call('safety/action',{action:'block',subject:peer.moderationId});vb.send({t:'leave'});await new Promise(r=>setTimeout(r,40));vb.send({t:'join',code:vroom.code});assert.match((await vb.wait(m=>m.t==='error')).message,/chặn/);
 await admin.call('admin/safety/resolve',{id:report.data.id,action:'suspend'},true);vb.send({t:'create'});assert.match((await vb.wait(m=>m.t==='error')).message,/hạn chế/);
 gb.send({t:'g_leave'});await gb.wait(m=>m.t==='g_left');gb.send({t:'g_create',name:'Minh',rules:GROUP_RULESET});assert.match((await gb.wait(m=>m.t==='g_error')).message,/hạn chế/);
 const switched=new Bot();await switched.open(new Http(),true,'Other',oldBToken);assert.notEqual(switched.id,gb.id,'A different account/device gets a new group identity instead of rewriting old reports and archives');
 const freeName=new Http(),registered=await freeName.call('register',{username:'free_name',name:'fuck',email:'free-name@example.com',password:'local-test-password'});assert.equal(registered.status,200);assert.equal(registered.data.user.name,'fuck','Registration permits ordinary profanity');
 const invalid=new Http();const bad=await invalid.call('register',{name:'nigger',email:'bad-name@example.com',password:'local-test-password'});assert.equal(bad.status,400);assert.match(bad.data.error,/Tên/);
 const support=new Http(),request=await support.call('support',{kind:'data',message:'Tôi muốn hỏi về dữ liệu thử nghiệm.',email:'private@example.com',website:''});assert.equal(request.status,200);const receipt=request.data.id;let status=await support.call('support/status',{id:receipt});assert.deepEqual(Object.keys(status.data).sort(),['answeredAt','reply','status']);assert.equal(status.data.reply,null);
 assert.equal((await support.call('admin/support/resolve',{id:receipt,reply:'not authorized'})).status,404);
 await admin.call('admin/support/resolve',{id:receipt,reply:'Đã xem yêu cầu thử nghiệm, cảm ơn bạn.'},true);status=await support.call('support/status',{id:receipt});assert.equal(status.data.status,'answered');assert.match(status.data.reply,/cảm ơn/);assert(!JSON.stringify(status.data).includes('private@example.com'));
 for(let i=0;i<4;i++)assert.equal((await support.call('support',{kind:'bug',message:'Một yêu cầu hỗ trợ thử nghiệm nữa.',website:''})).status,200);
 assert.equal((await support.call('support',{kind:'bug',message:'Vượt giới hạn thử nghiệm.',website:''})).status,429);
 console.log('✓ HTTP/WS safety: private admin inbox, stable cross-mode identities, symmetric room blocks, suspension, name filtering, support replies, no private data in receipt responses, rate limits');
}finally{
 for(const s of sockets)s.terminate();child.kill('SIGTERM');await new Promise<void>(r=>child.once('exit',()=>r()));rmSync(dir,{recursive:true,force:true});
}
