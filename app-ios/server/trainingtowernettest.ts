import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createTower,towerQuestion,loseTowerHeart} from '../src/engine/tower';
const folder=mkdtempSync(join(tmpdir(),'training-tower-net-'));process.env.APP_ENV='staging';process.env.DB_PATH=join(folder,'test.sqlite');
const {accountApi,closeStorage}=await import('./accounts');const server=createServer((req,res)=>void accountApi(req,res));await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${(server.address() as any).port}/api/`;
const db=new DatabaseSync(process.env.DB_PATH);
class Guest {cookie='';async call(path:string,body?:unknown){const r=await fetch(base+path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-nham-client':'1','x-nham-tower-rules':'t4',cookie:this.cookie},body:body?JSON.stringify(body):undefined});if(r.headers.getSetCookie().length)this.cookie=r.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');return {status:r.status,data:await r.json()};}}
function log(seed:number,n=2){const tower=createTower(seed,'t4'),rows=[];for(let i=0;i<n;i++){const q=towerQuestion(tower);rows.push({q:q.text,typed:99999999,correct:true,t:(i+1)*100,ms:100});loseTowerHeart(tower);}return rows;}
try{
 const a=new Guest(),b=new Guest(),ticket=(await a.call('start',{mode:'zen',rules:'t4'})).data,rows=log(ticket.seed);
 assert.equal((await b.call('tower-chunk',{ticket:ticket.id,seq:0,log:rows})).status,400);
 const body={ticket:ticket.id,seq:0,log:rows,trainingQuestionTiming:[true,false]};assert.equal((await a.call('tower-chunk',body)).status,200);
 const read=()=>JSON.parse(String(db.prepare('SELECT result FROM training_game_evidence WHERE id=?').get(ticket.id)!.result));
 let r=read();assert.equal(r.log.length,2);assert.ok(r.log.every((q:any)=>!q.correct&&q.tower.profile==='add-0'));assert.deepEqual(r.trainingQuestionTiming,[true,false]);
 assert.equal((await a.call('tower-chunk',{...body,trainingQuestionTiming:[false,true]})).status,200);assert.deepEqual(read(),r,'first accepted metadata is immutable');
 const hub=(await a.call('training?hub=1')).data;assert.equal(hub.towerSelection.policyVersion,'tower-target-selection-v1.1');assert.equal(hub.operationSuggestions.zen.length,1,'unfinished accepted chunk contributes');assert.equal((await b.call('training?hub=1')).data.operationSuggestions.zen.length,0);
 assert.equal((await a.call('tower-finish',{ticket:ticket.id,seq:1,durationMs:201})).status,200);assert.deepEqual(read(),r,'finish does not duplicate observations');
 const partial=(await a.call('start',{mode:'zen',rules:'t4'})).data;
 const result={mode:'zen',rules:'t4',seed:partial.seed,log:log(partial.seed),durationMs:201,correct:999,score:999,wrong:0,skipped:0,penalty:0,bestCombo:0,maxLevel:1,trainingQuestionTiming:[true,true]};
 assert.equal((await b.call('training-game',{ticket:partial.id,result})).status,403);
 assert.equal((await a.call('training-game',{ticket:partial.id,result})).status,200);assert.equal(JSON.parse(String(db.prepare('SELECT result FROM training_game_evidence WHERE id=?').get(partial.id)!.result)).correct,0);
 assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 console.log('PASS Tower staging HTTP: ownership; replay-derived outcome/profile; immutable chunk metadata; partial accepted evidence; no duplicate at finish; partial abandon verification; isolated guests.');
}finally{server.closeAllConnections();await new Promise<void>(r=>server.close(()=>r()));db.close();closeStorage();rmSync(folder,{recursive:true,force:true});}
