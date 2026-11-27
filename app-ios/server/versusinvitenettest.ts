import {DatabaseSync} from 'node:sqlite';
import {createRun,applyAnswer} from '../src/engine/run';
import {recordVersusMatch} from './versusHistory';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {WebSocket} from 'ws';
const folder=await mkdtemp(join(tmpdir(),'nham-vs-entry-'));
const sockets:WebSocket[]=[];
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));
let port=0,logs='';
const child=spawn(process.execPath,['--import','tsx','index.ts'],{cwd:process.cwd(),env:{...process.env,DB_PATH:join(folder,'test.sqlite'),PORT:'0',NODE_ENV:'test',VERSUS_LOBBY_GRACE_MS:'700',ADMIN_TOKEN:'entry-test-only'},stdio:['ignore','pipe','pipe']});
child.stdout!.on('data',d=>{logs+=String(d);const m=logs.match(/Kiểm thử ở cổng (\d+)/);if(m)port=Number(m[1]);});
child.stderr!.on('data',d=>{logs+=String(d);});
class Guest{
 jar=new Map<string,string>();
 async credential(){
  const res=await fetch(`http://127.0.0.1:${port}/api/versus/identity`,{method:'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Cookie:[...this.jar].map(([k,v])=>k+'='+v).join('; ')},body:'{}'});
  assert.equal(res.status,200);
  for(const c of res.headers.getSetCookie()){const pair=c.split(';')[0],i=pair.indexOf('=');this.jar.set(pair.slice(0,i),pair.slice(i+1));}
  return res.json() as Promise<{token:string;safetyTicket:string}>;
 }
}
async function bot(guest=new Guest(),token?:string,anonymous=false){
 const credential=await guest.credential(),ws=new WebSocket(`ws://127.0.0.1:${port}`);sockets.push(ws);
 const q:any[]=[];ws.on('message',d=>q.push(JSON.parse(String(d))));
 const wait=async(pred:(m:any)=>boolean)=>{for(let i=0;i<200;i++){const n=q.findIndex(pred);if(n>=0)return q.splice(n,1)[0];await sleep(10);}throw Error('Thiếu frame trong QA entry');};
 const send=(msg:unknown)=>ws.send(JSON.stringify(msg));
 await wait(m=>m.t==='welcome');send({t:'hello',name:'Thử vào phòng',rules:'vs7',credential:anonymous?undefined:credential.token,safetyTicket:anonymous?undefined:credential.safetyTicket,entryVersion:1,resumeToken:token});
 const ack=await wait(m=>m.t==='hello_ack');
 return {guest,ws,q,ack,id:ack.id,token:ack.resumeToken,wait,send,async action(msg:unknown,pred=(m:any)=>m.t==='room'){q.length=0;send(msg);return wait(pred);}};
}
try{
 for(let i=0;i<500&&!port;i++)await sleep(20);assert(port);
 const a=await bot(),b=await bot(),c=await bot(),db=new DatabaseSync(join(folder,'test.sqlite'));
 const subject=(id:string)=>db.prepare('SELECT s.owner,s.subject FROM safety_subjects s JOIN safety_aliases a ON a.subject=s.subject WHERE a.alias=?').get('versus:'+id)!;
 const pa={id:a.id,name:'A',owner:String(subject(a.id).owner)},pb={id:b.id,name:'B',owner:String(subject(b.id).owner)};
 const error=(guest:any,code:string)=>guest.action({t:'join',code,joinVia:'link'},(m:any)=>m.t==='error');
 assert.deepEqual(await error(c,'000000'),{t:'error',code:'not_found',message:'Không có phòng 000000. Kiểm tra lại mã.'});
 const r=await a.action({t:'create',requestId:'invite_123456'});assert(!r.pair);assert.equal(r.rules,'vs6');assert.equal(r.arm,'legacy');const waitingReady=await a.action({t:'ready',ready:true});assert.equal(waitingReady.rules,'vs6');assert.equal(waitingReady.players.length,1);await a.action({t:'ready',ready:false});
 const own=await bot(a.guest);assert.deepEqual(await error(own,r.code),{t:'error',code:'same_owner',message:'Hai người cần dùng hai tài khoản khác nhau để đấu.'});
 db.prepare('INSERT INTO safety_blocks VALUES(?,?,?)').run(subject(a.id).owner,subject(b.id).subject,Date.now());assert.deepEqual(await error(b,r.code),{t:'error',code:'blocked',message:'Không thể vào phòng do lựa chọn chặn người chơi.'});db.prepare('DELETE FROM safety_blocks').run();
 db.prepare("UPDATE safety_subjects SET status='suspended' WHERE owner=?").run(subject(b.id).owner);assert.deepEqual(await error(b,r.code),{t:'error',code:'suspended',message:'Tính năng công khai của người chơi này đang bị hạn chế. Xem Hỗ trợ để khiếu nại.'});db.prepare("UPDATE safety_subjects SET status='active'").run();
 const first=await b.action({t:'join',code:r.code,joinVia:'link'});assert(!first.pair);assert.equal(first.players.find((p:any)=>p.id===b.id).joinVia,'link');assert.deepEqual(await error(c,r.code),{t:'error',code:'full',message:'Phòng đã đủ 2 người.'});
 recordVersusMatch(db,{id:'fixture-first',players:[pa,pb],winner:a.id,cause:'finish',durationMs:1000,rules:'vs6',created:Date.now()-1000});
 assert(!(await a.action({t:'ready',ready:false})).pair,'Ready-only broadcast reuses pair cache');
 b.send({t:'leave'});await sleep(40);const history=await b.action({t:'join',code:r.code,joinVia:'link'});assert.equal(history.pair.total,1);assert.equal(history.pair.wins[a.id],1);assert.deepEqual(history.pair.recent[b.id],['loss']);assert(!JSON.stringify(history.pair).includes(pa.owner));
 a.q.length=0;b.q.length=0;a.send({t:'ready',ready:true});b.send({t:'ready',ready:true});const start=await a.wait(m=>m.t==='start');await b.wait(m=>m.t==='start');await sleep(2100);const run=createRun(start.seed,'versus');for(let i=1;i<=20;i++){const value=String(run.question.answer);a.send({t:'answer',value,seq:i,questionId:i,matchId:start.matchId,questionText:run.question.text});applyAnswer(run,value,500);await sleep(10);}const end=await a.wait(m=>m.t==='end');await b.wait(m=>m.t==='end');assert.equal(end.cause,'finish');const after=await a.action({t:'ready',ready:false});assert.equal(after.pair.total,2);assert.equal(after.pair.wins[a.id],2);assert.deepEqual(after.pair.recent[b.id],['loss','loss']);
 a.send({t:'leave'});b.send({t:'leave'});await sleep(40);const waiting=await a.action({t:'create',requestId:'expiry_invite_123'});a.ws.close();await sleep(850);assert.deepEqual(await error(c,waiting.code),{t:'error',code:'expired',message:`Không có phòng ${waiting.code}. Kiểm tra lại mã.`});
 db.close();console.log('PASS real invite sockets: six codes/unchanged messages; pair omission/cache/membership/after complete match; perspectives; no owner; joinVia');
}catch(e){console.error(logs.slice(-4000));throw e;}finally{for(const ws of sockets)ws.close();if(child.exitCode===null&&child.signalCode===null){child.kill('SIGKILL');await new Promise(r=>child.once('exit',r));}await rm(folder,{recursive:true,force:true});}
