import assert from 'node:assert/strict';
import {WebSocket} from 'ws';
import {DatabaseSync} from 'node:sqlite';
const url=process.env.TEST_SERVER_URL??'ws://127.0.0.1:3001';
if(!['127.0.0.1','localhost'].includes(new URL(url).hostname)||!process.env.DB_PATH)throw Error('Chỉ thử bằng server/DB tạm cục bộ.');
const base=url.replace(/^ws/,'http'),headers={'Content-Type':'application/json','X-Nham-Client':'1'};
class Peer{
 ws!:WebSocket;messages:any[]=[];cookie='';visitor='';
 async connect(visitor:string){
  this.visitor=visitor;const r=await fetch(base+'/api/versus/identity',{method:'POST',headers,body:JSON.stringify({visitor})});assert.equal(r.status,200);
  this.cookie=r.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');const credential=(await r.json() as any).token;
  this.ws=new WebSocket(url);this.ws.on('message',m=>this.messages.push(JSON.parse(String(m))));await this.wait(m=>m.t==='welcome');this.send({t:'hello',rules:'vs7',name:'Thử cặp',credential});
 }
 send(m:unknown){this.ws.send(JSON.stringify(m));}
 async wait(fn:(m:any)=>boolean){for(let i=0;i<800;i++){const m=this.messages.find(fn);if(m)return m;await new Promise(r=>setTimeout(r,10));}throw Error('Hết giờ chờ thử cặp');}
}
const db=new DatabaseSync(process.env.DB_PATH),a=new Peer(),b=new Peer();
try{
 await a.connect('a1'.repeat(16));await b.connect('b2'.repeat(16));
 // An existing B assignment must never force a returning pair back into combat.
 const owners=[a,b].map(p=>String(db.prepare('SELECT owner FROM versus_study_devices WHERE visitor=?').get(p.visitor)!.owner));
 const snapshot=JSON.stringify({owners,visitors:[[a.visitor],[b.visitor]],missingDevice:false,priorVs7:[false,false],priorMatches:[0,0],pairHistory:'new',priorPairMatches:0,reasons:[]});
 db.prepare('INSERT INTO versus_study_assignments VALUES(?,?,?,?,?,?,?,?,?)').run('retired-old-b','pilot','retired-test-pair',...owners.slice().sort(),'combat','vs7',Number(db.prepare("SELECT value FROM versus_study_meta WHERE key='stopped-at'").get()!.value)-1000,snapshot);
 const counts=()=>['assignments','encounters','matches'].map(t=>Number(db.prepare('SELECT COUNT(*) n FROM versus_study_'+t).get()!.n));
 const before=counts();
 a.send({t:'create'});const room=await a.wait(m=>m.t==='room');b.send({t:'join',code:room.code});const joined=await b.wait(m=>m.t==='room'&&m.players.length===2);
 assert.equal(joined.arm,'legacy');assert.equal(joined.rules,'vs6');assert.deepEqual(counts(),before);
 a.send({t:'ready',ready:true});b.send({t:'ready',ready:true});const start=await a.wait(m=>m.t==='start');assert.equal(start.rules,'vs6');assert.equal(start.arm,'legacy');
 await new Promise(r=>setTimeout(r,Math.max(0,start.matchId-Date.now())+30));a.send({t:'skip',matchId:start.matchId,seq:1,questionId:1});await a.wait(x=>x.t==='answer_ack'&&x.accepted);
 a.send({t:'leave'});const end=await b.wait(x=>x.t==='end');assert.equal(end.rules,'vs6');assert.deepEqual(counts(),before);
 assert.equal(db.prepare("SELECT arm FROM versus_study_assignments WHERE id='retired-old-b'").get()!.arm,'combat');
 const unauth=await fetch(base+'/api/admin/versus-study/start',{method:'POST',headers,body:'{}'});assert.equal(unauth.status,404);
 const auth={...headers,Authorization:'Bearer '+process.env.ADMIN_TOKEN};
 const blocked=await fetch(base+'/api/admin/versus-study/start',{method:'POST',headers:auth,body:'{}'});assert.equal(blocked.status,400);assert.match((await blocked.json() as any).error,/đã dừng/);
 const result=await fetch(base+'/api/admin/research',{headers:auth});assert.equal(result.status,200);const data=await result.json() as any;
 assert.equal(data.pairStudy.available,true);assert(data.pairStudy.status.includes('stopped'));assert(data.pairStudy.stoppedAt);assert.equal(data.pairStudy.planning,null);
 const health=await (await fetch(base+'/health')).json() as any;assert.equal(health.versusRules,'vs6');assert.equal(health.versusExperiment,null);assert.equal(health.versusStudy.phase,'stopped');
 const event='c3'.repeat(16),now=Date.now();const ingest=await fetch(base+'/api/research/events',{method:'POST',headers:{...headers,Cookie:a.cookie},body:JSON.stringify({events:[{event,visitor:a.visitor,session:'d4'.repeat(16),play:null,type:'visit',mode:null,occurred:now,version:'distribution-v1',account:null,source:{},device:'desktop',data:{}}]})});assert.equal(ingest.status,200);assert(db.prepare('SELECT owner FROM versus_study_event_owners WHERE event=?').get(event));
 console.log('✓ Old B pair uses vs6, no new study rows, old assignment preserved, main blocked, report frozen, health stopped, verified telemetry intact');
}finally{a.ws?.close();b.ws?.close();db.close();}
