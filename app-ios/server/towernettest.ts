import assert from 'node:assert/strict';import {randomBytes} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {createServer} from 'node:http';import {DatabaseSync} from 'node:sqlite';
import {createTower,towerQuestion,towerBudget,climb} from '../src/engine/tower';
import {startTicket,appendTowerChunk,finishTowerRun} from './runStorage';
import {exportAnalytics} from './analyticsExport';
import {applyRatedRun,currentRating} from './ratings';
import {sendQueuedRun} from '../src/account/sendRun';
import type {AnswerLog,RunResult} from '../src/engine/modes';
const dir=mkdtempSync(join(tmpdir(),'tower-net-'));process.env.DB_PATH=join(dir,'test.sqlite');
const {accountApi,closeStorage}=await import('./accounts');const server=createServer((req,res)=>void accountApi(req,res));await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${(server.address() as any).port}/api/`;
const db=new DatabaseSync(process.env.DB_PATH);db.exec('PRAGMA foreign_keys=ON');
class Browser{cookies=new Map<string,string>();async call(path:string,body?:unknown,modern=true){const r=await fetch(base+path,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',...(modern?{'X-Nham-Tower-Rules':'t4'}:{}),Cookie:[...this.cookies].map(([k,v])=>k+'='+v).join('; ')},body:body===undefined?undefined:JSON.stringify(body)});for(const c of r.headers.getSetCookie()){const[k,v]=c.split(';')[0].split('=');this.cookies.set(k,v);}return{status:r.status,data:await r.json()};}async send(path:string,body:unknown){const r=await this.call(path,body);if(r.status!==200)throw Object.assign(Error(JSON.stringify(r.data)),{status:r.status});return r.data;}}
function result(seed:number,n=600):RunResult{const t=createTower(seed),log:AnswerLog[]=[];let at=0;for(let i=0;i<n;i++){const q=towerQuestion(t);at+=100;log.push({q:q.text,typed:q.answer,t:at,ms:100,correct:true});climb(t,q.diff,i+1,100,towerBudget(t));}return{telemetryPlay:randomBytes(16).toString('hex'),mode:'zen',seed,rules:'t4',durationMs:at+1,log,score:999999,correct:n,wrong:0,skipped:0,penalty:0,bestCombo:n,maxLevel:1};}
function age(id:string,ms=100000){for(const table of ['tickets','guest_tickets'])db.prepare(`UPDATE ${table} SET started=? WHERE id=?`).run(Date.now()-ms,id);}
try{
 const a=new Browser(),b=new Browser();const legacy=await a.call('start',{mode:'zen'},false);assert.equal(legacy.data.rules,'t3');
 const ticket=(await a.call('start',{mode:'zen',rules:'t4'})).data,r=result(ticket.seed);age(ticket.id);
 assert.equal((await b.call('tower-chunk',{ticket:ticket.id,seq:0,log:r.log.slice(0,250)})).status,400);
 assert.equal((await a.call('tower-chunk',{ticket:ticket.id,seq:1,log:[]})).status,400);
 const corrupt=structuredClone(r.log.slice(0,250));corrupt[249].q='1 + 1';assert.equal((await a.call('tower-chunk',{ticket:ticket.id,seq:0,log:corrupt})).status,400);assert.equal(db.prepare('SELECT COUNT(*) n FROM tower_streams').get()?.n,0);
 assert.equal((await a.call('tower-chunk',{ticket:ticket.id,seq:0,log:r.log.slice(0,250)})).status,200);
 assert.equal((await a.call('tower-chunk',{ticket:ticket.id,seq:0,log:r.log.slice(0,250)})).status,200);
 assert.equal((await a.call('tower-chunk',{ticket:ticket.id,seq:0,log:[{...r.log[0],typed:-2}]})).status,400);
 assert.equal((await a.call('tower-finish',{ticket:ticket.id,seq:3,durationMs:r.durationMs})).status,400);
 const receipt=await sendQueuedRun(a.send.bind(a),{id:ticket.id,ticket:ticket.id,result:r});assert.equal(receipt.status,'guest');assert.equal(db.prepare('SELECT play FROM tower_receipts WHERE ticket=?').get(ticket.id)?.play,r.telemetryPlay);assert.equal(db.prepare('SELECT COUNT(*) n FROM runs').get()?.n,0);
 const registered=await a.call('register',{username:'tower_new',password:'test-password-123',name:'Tower',email:'tower@example.com'});assert.equal(registered.status,200);const user=registered.data.user.id;assert.equal(registered.data.claimed,1);assert.equal(db.prepare('SELECT user_id FROM tower_receipts WHERE ticket=?').get(ticket.id)?.user_id,registered.data.user.id);const n=registered.data.rating.n;assert(n>0);
 const saved=db.prepare('SELECT * FROM runs WHERE id=?').get(ticket.id)!;assert.notEqual(saved.score,r.score);assert.equal(saved.rules,'t4');
 assert.equal((await sendQueuedRun(a.send.bind(a),{id:ticket.id,ticket:ticket.id,result:r})).status,'account');assert.equal(currentRating(db,user)!.n,n);
 assert.equal((await a.call('tower-finish',{ticket:ticket.id,seq:3,durationMs:r.durationMs+1})).status,400);
 const anotherPlay=randomBytes(16).toString('hex');assert.equal((await a.call('tower-finish',{ticket:ticket.id,seq:3,durationMs:r.durationMs,play:anotherPlay})).status,200);assert.equal(db.prepare('SELECT 1 FROM tower_receipts WHERE play=?').get(anotherPlay),undefined);
 db.prepare('INSERT INTO users(id,username,name,salt,hash) VALUES(?,?,?,?,?)').run('reference','reference','Ref','','');
 const chunks=db.prepare('SELECT log FROM tower_chunks WHERE ticket=? ORDER BY seq').all(ticket.id).flatMap(x=>JSON.parse(String(x.log)));
 applyRatedRun(db,'reference','ref-run',chunks,'zen',Date.now(),'t4');assert.equal(currentRating(db,'reference')!.n,n);assert.equal(currentRating(db,'reference')!.nq,currentRating(db,user)!.nq);
 db.prepare('INSERT INTO runs(id,user_id,mode,value,score,correct,duration,floor,created,rules,ranked) VALUES(?,?,?,?,?,?,?,?,?,?,?)').run('old-record',user,'zen',9999999,9999999,100,10000,222,Date.now(),'t3',1);
 assert.equal((await a.call('me')).data.records.find((x:any)=>x.mode==='zen').value,saved.value);assert.equal((await a.call('me',undefined,false)).data.records.find((x:any)=>x.mode==='zen').value,9999999);
 assert.equal((await a.call('leaderboard?mode=zen')).data.rows[0].value,saved.value);assert.equal((await a.call('leaderboard?mode=zen&rules=t3')).data.rows[0].value,9999999);
 const pending=(await b.call('start',{mode:'zen',rules:'t4'})).data,p=result(pending.seed,12);age(pending.id);await b.send('tower-chunk',{ticket:pending.id,seq:0,log:p.log});
 const breg=await b.call('register',{username:'tower_pending',password:'test-password-123',name:'Pending',email:'pending@example.com'});assert.equal(breg.status,200);assert.equal((await b.call('tower-finish',{ticket:pending.id,seq:1,durationMs:p.durationMs})).status,200);
 await sendQueuedRun(a.send.bind(a),{id:'offline-tower-123',ticket:null,result:result(42,25)});assert.equal(currentRating(db,user)!.n,n);assert.equal(db.prepare("SELECT ranked FROM runs WHERE id LIKE 'local:%'").get()?.ranked,0);
 const long=startTicket(db,user,'owner','zen',undefined,undefined,'t4'),lr=result(long.seed,10500);age(long.id,lr.durationMs+1000);
 for(let seq=0;seq<42;seq++)appendTowerChunk(db,user,null,long.id,seq,lr.log.slice(seq*250,(seq+1)*250));finishTowerRun(db,user,null,long.id,42,lr.durationMs);assert.equal(db.prepare('SELECT correct FROM runs WHERE id=?').get(long.id)?.correct,10500);
 const exported=join(dir,'analytics.sqlite');exportAnalytics(process.env.DB_PATH!,exported);const snapshot=new DatabaseSync(exported,{readOnly:true});
 assert.equal(snapshot.prepare('SELECT play FROM tower_receipts WHERE play=?').get(r.telemetryPlay!)?.play,r.telemetryPlay);
 assert(!snapshot.prepare('PRAGMA table_info(tower_receipts)').all().some(c=>['ticket','seed','state'].includes(String(c.name))));assert.equal(snapshot.prepare("SELECT 1 FROM sqlite_master WHERE name='tower_streams'").get(),undefined);snapshot.close();
 assert.equal((await b.call('delete-account',{password:'test-password-123',confirmation:'XOA TAI KHOAN'})).status,200);assert.equal(db.prepare('SELECT 1 FROM tower_streams WHERE ticket=?').get(pending.id),undefined);assert.equal(db.prepare('SELECT 1 FROM tower_chunks WHERE ticket=?').get(pending.id),undefined);assert.equal(db.prepare('SELECT 1 FROM tower_receipts WHERE ticket=?').get(pending.id),undefined);assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 console.log('PASS tower HTTP/storage: ownership, atomic rejection, idempotent chunks, guest claim, NQ parity, versioned PB, offline, 10,500 answers, delete cascade.');
}finally{server.closeAllConnections();await new Promise<void>(r=>server.close(()=>r()));db.close();closeStorage();rmSync(dir,{recursive:true,force:true});}
