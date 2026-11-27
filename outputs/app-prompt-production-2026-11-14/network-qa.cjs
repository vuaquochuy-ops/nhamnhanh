const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const hub=path.resolve(__dirname,'../..'),repo=path.join(hub,'work/app-prompt-production-20261114');
const {WebSocket}=require(path.join(repo,'server/node_modules/ws'));
const base='https://nham-nhanh-giai-doan-1-production.up.railway.app',url=base.replace('https:','wss:');
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),sockets=[],checks=[];
const record=id=>fs.appendFileSync(path.join(hub,'work/analytics/qa-test-identities.txt'),'\n# 2026-11-14 app-prompt production network QA\n'+id+'\n');
const pass=s=>{checks.push(s);console.log('PASS '+s);};
class Guest{
 constructor(){this.jar=new Map();this.visitor=crypto.randomBytes(16).toString('hex');record(this.visitor);}
 async identity(){const r=await fetch(base+'/api/versus/identity',{method:'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Origin:'https://nhamnhanh.com',Cookie:[...this.jar].map(([k,v])=>k+'='+v).join('; ')},body:JSON.stringify({visitor:this.visitor}),signal:AbortSignal.timeout(15000)});assert.equal(r.status,200);for(const cookie of r.headers.getSetCookie()){const p=cookie.split(';')[0],i=p.indexOf('=');this.jar.set(p.slice(0,i),p.slice(i+1));}return r.json();}
}
async function bot(guest=new Guest(),name='QA UAT'){
 const id=await guest.identity(),ws=new WebSocket(url),q=[];sockets.push(ws);ws.on('message',d=>q.push(JSON.parse(String(d))));
 const wait=async(pred,since=0)=>{const until=Date.now()+15000;while(Date.now()<until){const x=q.slice(since).find(pred);if(x)return x;await sleep(30);}throw Error('Missing protocol response');};
 const send=m=>ws.send(JSON.stringify(m));await wait(m=>m.t==='welcome');send({t:'hello',name,rules:'vs7',credential:id.token,safetyTicket:id.safetyTicket,entryVersion:1});const ack=await wait(m=>m.t==='hello_ack');record(ack.id);
 return {guest,ws,q,id:ack.id,send,wait,async action(msg,pred=m=>m.t==='room'){const since=q.length;send(msg);return wait(pred,since);}};
}
(async()=>{try{
 let a=await bot(undefined,'QA UAT A');const b=await bot(undefined,'QA UAT B'),c=await bot(undefined,'QA UAT C');
 const r=await a.action({t:'create'});const room=await b.action({t:'join',code:r.code,joinVia:'link'});assert.equal(room.players.length,2);pass('Tạo và vào phòng đúng hai người');
 const full=await c.action({t:'join',code:r.code,joinVia:'link'},m=>m.t==='error');assert.equal(full.code,'full');assert.equal(full.failDetail,'other_person');assert.deepEqual(full.playerNames,['QA UAT A','QA UAT B']);pass('Phòng đầy phân biệt người thứ ba và có tên hai người');
 const old=a,a2=await bot(a.guest,'QA UAT tab mới');const movedAt=old.q.length;const moved=await a2.action({t:'join',code:r.code,joinVia:'link'});assert.equal(moved.players[0].id,old.id);await old.wait(m=>m.t==='moved',movedAt);a={...a2,id:old.id};pass('Cùng browser credential nhận lại ghế, tab cũ được báo chuyển');
 const awayAt=b.q.length;a.ws.close();const away=await b.wait(m=>m.t==='room'&&m.players.some(p=>p.connected===false),awayAt);const offline=away.players.find(p=>!p.connected);assert(Math.abs(offline.holdUntil-offline.awayAt-600000)<100);pass('Mất mạng ở phòng chờ giữ đúng 10 phút');
 const resumed=await bot(a.guest,'QA UAT A trở lại');const returned=await resumed.action({t:'join',code:r.code,joinVia:'link'});assert.equal(returned.players.length,2);assert(returned.players.every(p=>p.connected));a={...resumed,id:old.id};pass('Chủ phòng trở lại nhận đúng ghế');
 await b.action({t:'warmup',active:true});await a.action({t:'ready',ready:true});b.send({t:'ready',ready:true});await sleep(400);assert(!a.q.some(m=>m.t==='start'));await b.action({t:'warmup',active:false});await b.action({t:'ready',ready:true},m=>m.t==='start');await a.wait(m=>m.t==='start');pass('Khởi động giữ ghế và chặn vào trận đến khi trở lại');
 await sleep(2600);const endAt=b.q.length;a.ws.close();const end=await b.wait(m=>m.t==='end',endAt);assert.equal(end.cause,'disconnect');assert.deepEqual(end.history.players.map(p=>p.wins),[0,0]);pass('Kết quả mất mạng giữ tỷ số đối đầu 0–0');
 b.send({t:'leave'});const next=await bot(a.guest,'QA UAT A');const r2=await next.action({t:'create'});const h=await b.action({t:'join',code:r2.code,joinVia:'link'});assert(Object.values(h.pair.wins).every(w=>w===0));assert(Object.values(h.pair.recent).every(items=>items[0]==='disconnect'));pass('Phòng mới giữ lịch sử mất mạng riêng, không tính thua');
 next.send({t:'leave'});await sleep(150);const closed=await c.action({t:'join',code:r2.code,joinVia:'link'},m=>m.t==='error');assert.equal(closed.closeReason,'host_left');assert.equal(closed.hostName,'QA UAT A');pass('Rời phòng chủ động trả đúng tên và lý do phòng đóng');
 const unknown=await c.action({t:'join',code:'000000',joinVia:'link'},m=>m.t==='error');assert.equal(unknown.code,'not_found');assert.equal(unknown.closeReason,'unknown');pass('Link không tồn tại trả đúng trạng thái');
 }finally{for(const ws of sockets)if(ws.readyState===WebSocket.OPEN)ws.close();fs.writeFileSync(path.join(__dirname,'network-qa.json'),JSON.stringify({at:new Date().toISOString(),checks},null,2)+'\n');}})().catch(e=>{console.error(e);process.exitCode=1;});
