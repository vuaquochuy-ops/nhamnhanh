import assert from 'node:assert/strict';
import {WebSocket} from 'ws';
import {DatabaseSync} from 'node:sqlite';
const url=process.env.TEST_SERVER_URL??'ws://127.0.0.1:3001';
if(!['127.0.0.1','localhost'].includes(new URL(url).hostname)||!process.env.DB_PATH)throw Error('Chỉ thử bằng server/DB tạm cục bộ.');
const base=url.replace(/^ws/,'http'),headers={'Content-Type':'application/json','X-Nham-Client':'1'};
class Peer{
 ws!:WebSocket;messages:any[]=[];cookie='';visitor='';owner='';
 async identity(visitor:string){this.visitor=visitor;const r=await fetch(base+'/api/versus/identity',{method:'POST',headers:{...headers,Cookie:this.cookie},body:JSON.stringify({visitor})});assert.equal(r.status,200);const set=r.headers.getSetCookie();if(set.length)this.cookie=set.map(c=>c.split(';')[0]).join('; ');return (await r.json() as any).token;}
 async connect(visitor:string){const credential=await this.identity(visitor);this.ws=new WebSocket(url);this.ws.on('message',m=>this.messages.push(JSON.parse(String(m))));await this.wait(m=>m.t==='welcome');this.send({t:'hello',rules:'vs7',name:'Thử cặp',credential});}
 send(m:unknown){this.ws.send(JSON.stringify(m));}
 async wait(fn:(m:any)=>boolean){for(let i=0;i<800;i++){const m=this.messages.find(fn);if(m)return m;await new Promise(r=>setTimeout(r,10));}throw Error('Hết giờ chờ thử cặp');}
}
const db=new DatabaseSync(process.env.DB_PATH),a=new Peer(),b=new Peer();
try{
 await a.connect('a1'.repeat(16));await b.connect('b2'.repeat(16));
 a.send({t:'create'});const room=await a.wait(m=>m.t==='room');b.send({t:'join',code:room.code});const joined=await b.wait(m=>m.t==='room'&&m.players.length===2);
 const row=db.prepare('SELECT a.* FROM versus_study_assignments a JOIN versus_study_encounters e ON e.assignment=a.id ORDER BY e.joined DESC LIMIT 1').get()!;
 assert(['control','combat'].includes(String(row.arm)));assert.equal(row.arm,joined.arm);assert.equal(row.rules,joined.rules);
 const snapshot=JSON.parse(String(row.snapshot));assert.deepEqual(snapshot.reasons,[]);assert(snapshot.visitors.flat().includes(a.visitor));assert.equal(db.prepare('SELECT COUNT(*) n FROM versus_study_matches WHERE assignment=?').get(row.id)!.n,0);
 b.send({t:'leave'});await new Promise(r=>setTimeout(r,40));assert(db.prepare('SELECT closed FROM versus_study_encounters WHERE assignment=?').get(row.id)!.closed);
 b.messages=[];a.messages=[];b.send({t:'join',code:room.code});await b.wait(m=>m.t==='room'&&m.players.length===2);assert.equal(db.prepare('SELECT COUNT(*) n FROM versus_study_assignments WHERE id=?').get(row.id)!.n,1);
 a.send({t:'ready',ready:true});b.send({t:'ready',ready:true});const start=await a.wait(m=>m.t==='start');const m=db.prepare('SELECT * FROM versus_study_matches WHERE id=?').get(start.resultId)!;assert.equal(m.assignment,row.id);assert.equal(m.ended,null);
 await new Promise(r=>setTimeout(r,Math.max(0,start.matchId-Date.now())+30));a.send({t:'skip',matchId:start.matchId,seq:1,questionId:1});await a.wait(x=>x.t==='answer_ack'&&x.accepted);assert.equal(JSON.parse(String(db.prepare('SELECT inputs FROM versus_study_matches WHERE id=?').get(start.resultId)!.inputs)).length,1);
 a.send({t:'leave'});await b.wait(x=>x.t==='end');assert.equal(db.prepare('SELECT cause FROM versus_study_matches WHERE id=?').get(start.resultId)!.cause,'leave');
 const unauth=await fetch(base+'/api/admin/versus-study/start',{method:'POST',headers,body:'{}'});assert.equal(unauth.status,404);
 const result=await fetch(base+'/api/admin/research',{headers:{...headers,Authorization:'Bearer '+process.env.ADMIN_TOKEN}});assert.equal(result.status,200);const data=await result.json() as any;assert.equal(data.pairStudy.available,true);assert.equal(data.pairStudy.plan.phase,'pilot');assert(data.pairStudy.groups.some((g:any)=>g.pending>0));
 // Gắn owner cho đo khách bằng cookie đã xác minh; không thu nội dung số nhập.
 const event='c3'.repeat(16),now=Date.now();const ingest=await fetch(base+'/api/research/events',{method:'POST',headers:{...headers,Cookie:a.cookie},body:JSON.stringify({events:[{event,visitor:a.visitor,session:'d4'.repeat(16),play:null,type:'visit',mode:null,occurred:now,version:'distribution-v1',account:null,source:{},device:'desktop',data:{}}]})});assert.equal(ingest.status,200);assert(db.prepare('SELECT owner FROM versus_study_event_owners WHERE event=?').get(event));
 console.log('✓ HTTP/WS thật: gán trước sẵn sàng, giữ cặp 0 trận, đấu lại cùng nhánh, lưu start/input/leave, bảo vệ admin và nối tracking khách');
}finally{a.ws?.close();b.ws?.close();db.close();}
