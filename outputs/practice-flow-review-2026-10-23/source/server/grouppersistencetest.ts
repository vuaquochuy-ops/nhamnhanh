import assert from 'node:assert/strict';
import {spawn,type ChildProcess} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {WebSocket} from 'ws';
import {GROUP_RULESET} from '../src/engine/modes';
const folder=await mkdtemp(join(tmpdir(),'nham-group-restart-')),port=39161;
let child:ChildProcess|undefined;const sockets:WebSocket[]=[];
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));
async function boot(){child=spawn(process.execPath,['--import','tsx','index.ts'],{cwd:process.cwd(),env:{...process.env,DB_PATH:join(folder,'test.sqlite'),PORT:String(port),ADMIN_TOKEN:'restart-test-only'},stdio:'ignore'});for(let i=0;i<100;i++){try{const r=await fetch(`http://127.0.0.1:${port}/health`);if(r.ok)return;}catch{}await sleep(50);}throw Error('Không khởi động được server kiểm thử restart');}
async function stop(){if(child&&!child.killed){child.kill('SIGKILL');await new Promise(r=>child!.once('exit',r));}}
async function bot(token?:string){const ws=new WebSocket(`ws://127.0.0.1:${port}`);sockets.push(ws);const q:any[]=[];ws.on('message',d=>q.push(JSON.parse(String(d))));const wait=async(pred:(m:any)=>boolean)=>{for(let i=0;i<300;i++){const n=q.findIndex(pred);if(n>=0)return q.splice(n,1)[0];await sleep(20);}throw Error('Thiếu frame trong kiểm thử restart');};await wait((m:any)=>m.t==='g_welcome');ws.send(JSON.stringify({t:'g_identify',token}));const identity=await wait((m:any)=>m.t==='g_identity');return {ws,...identity,wait,async action(msg:any,pred=(m:any)=>m.t==='g_state'){q.length=0;ws.send(JSON.stringify(msg));return wait(pred);}};}
try{
 await boot();const a=await bot(),b=await bot();const room=await a.action({t:'g_create',name:'Huy',rules:GROUP_RULESET}),code=room.code;
 await b.action({t:'g_join',code,name:'Minh',rules:GROUP_RULESET});await a.action({t:'g_ready',ready:true});const playing=await b.action({t:'g_ready',ready:true},(m:any)=>m.t==='g_state'&&m.status==='playing');await sleep(Math.max(0,playing.startAt-Date.now()+20));await b.action({t:'g_leave'},(m:any)=>m.t==='g_left');const ended=await a.wait((m:any)=>m.t==='g_state'&&m.status==='ended');assert.equal(ended.session.standings.find((s:any)=>s.id===a.id).points,10);
 await b.action({t:'g_join',code,name:'Minh',rules:GROUP_RULESET});await a.action({t:'g_ready',ready:true});await b.action({t:'g_ready',ready:true},(m:any)=>m.t==='g_state'&&m.status==='playing');
 // Mất process đột ngột, không chạy closeGroups: tổng điểm đã commit phải sống qua restart.
 await stop();await boot();const resumed=await bot(a.token);const state=await resumed.action({t:'g_resume',code});assert.equal(state.status,'ended');assert.equal(state.reason,'cancelled');assert.equal(state.session.rounds,1);assert.equal(state.session.standings.find((s:any)=>s.id===a.id).points,10);assert.equal(resumed.id,a.id);
 const again=await resumed.action({t:'g_resume',code});assert.equal(again.session.last.id,state.session.last.id);assert.equal(again.session.rounds,1);
 console.log('PASS: SIGKILL/restart giữ danh tính/điểm buổi, huỷ ván dở không cộng điểm, không chốt lại lần hai.');
}finally{for(const ws of sockets)ws.close();await stop();await rm(folder,{recursive:true,force:true});}
