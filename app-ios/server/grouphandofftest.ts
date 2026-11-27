import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash,randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {WebSocket} from 'ws';
import {GROUP_RULESET} from '../src/engine/modes';
import {recordVersusMatch} from './versusHistory';
const folder=mkdtempSync(join(tmpdir(),'nham-lobby-handoff-')),file=join(folder,'test.sqlite');
const child=spawn(process.execPath,['--import','tsx','index.ts'],{cwd:import.meta.dirname,env:{...process.env,PORT:'0',DB_PATH:file},stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>output+=b);
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));let base='';const sockets:WebSocket[]=[];let db:DatabaseSync|undefined;
class Browser{
 cookies=new Map<string,string>();
 async req(path:string,data?:unknown){const res=await fetch(base+'/api/'+path,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Cookie:[...this.cookies].map(([k,v])=>k+'='+v).join('; ')},body:data===undefined?undefined:JSON.stringify(data)});for(const cookie of res.headers.getSetCookie()){const [key,value]=cookie.split(';')[0].split('=');this.cookies.set(key,value);}return {status:res.status,data:await res.json() as any};}
}
async function bot(browser:Browser,token?:string){const ws=new WebSocket(base.replace('http','ws'));sockets.push(ws);const queue:any[]=[];ws.on('message',data=>queue.push(JSON.parse(String(data))));const wait=async(pred:(m:any)=>boolean)=>{for(let i=0;i<1000;i++){const n=queue.findIndex(pred);if(n>=0)return queue.splice(n,1)[0];await sleep(10);}throw Error('Missing group state');};await wait(m=>m.t==='g_welcome');const ticket=await browser.req('safety/socket-ticket',{});ws.send(JSON.stringify({t:'g_identify',token,safetyTicket:ticket.data.ticket,throne:true}));const identity=await wait(m=>m.t==='g_identity');return {ws,identity,wait,async action(msg:any,pred=(m:any)=>m.t==='g_state'){queue.length=0;ws.send(JSON.stringify(msg));return wait(pred);}};}
try{
 for(let i=0;i<1000;i++){const match=output.match(/Kiểm thử ở cổng (\d+)/);if(match){base='http://127.0.0.1:'+match[1];break;}await sleep(20);}assert(base,'Temporary server startup');
 const a=new Browser(),b=new Browser(),dest=new Browser();
 const source=await bot(a),other=await bot(b),initial=await source.action({t:'g_create',name:'Huy QA',rules:GROUP_RULESET});
 await other.action({t:'g_join',code:initial.code,name:'Lan QA',rules:GROUP_RULESET});await source.action({t:'g_ready',ready:true});const playing=await other.action({t:'g_ready',ready:true},m=>m.t==='g_state'&&m.status==='playing');await sleep(Math.max(0,playing.startAt-Date.now()+30));await other.action({t:'g_leave'},m=>m.t==='g_left');const ended=await source.wait(m=>m.t==='g_state'&&m.status==='ended');const points=ended.session.standings.find((p:any)=>p.id===source.identity.id).points;assert(points>0);
 const snapshot={'profile:name':'Huy QA','group:credential:v1':source.identity.token,'group:room:v1':initial.code};
 const created=await a.req('escape/create',{inApp:'facebook',surface:'group',mode:'group',snapshot});assert.equal(created.status,200);assert(!JSON.stringify(created.data).includes(source.identity.token));
 const arrival=await dest.req('escape/redeem',{code:created.data.code,visitor:randomBytes(16).toString('hex'),session:randomBytes(16).toString('hex')});assert.equal(arrival.status,200);assert.equal(arrival.data.surface,'group');assert.deepEqual(arrival.data.snapshot,snapshot);
 const oldClosed=new Promise<number>(r=>source.ws.once('close',r));const resumed=await bot(dest,arrival.data.snapshot['group:credential:v1']);const state=await resumed.action({t:'g_resume',code:arrival.data.snapshot['group:room:v1']});assert.equal(resumed.identity.id,source.identity.id);assert.equal(state.members.find((p:any)=>p.id===source.identity.id).name,'Huy QA');assert.equal(state.session.standings.find((p:any)=>p.id===source.identity.id).points,points);assert.equal(await oldClosed,4001);
 assert.equal((await dest.req('escape/redeem',{code:created.data.code})).status,410);
 db=new DatabaseSync(file);const hash=(value:string)=>createHash('sha256').update(value).digest('hex');const owner='g:'+hash(a.cookies.get('nham_guest')!);
 const match=recordVersusMatch(db,{id:'qa-escape-history',players:[{id:'a',owner,name:'Huy QA'},{id:'b',owner:'g:'+hash(b.cookies.get('nham_guest')!),name:'Lan QA'}],winner:'a',cause:'finish',durationMs:1000,rules:'vs6'})!;
 const createVs=await a.req('escape/create',{inApp:'instagram',surface:'versus',mode:'versus',snapshot:{'profile:name':'Huy QA'}});const safari=new Browser();await safari.req('start',{mode:'sprint'});const transfer=await safari.req('escape/redeem',{code:createVs.data.code});assert.equal(transfer.status,200);assert.equal(transfer.data.snapshot['profile:name'],'Huy QA');const history=await safari.req('versus/history?draw=1&pair='+match.history.pairId);assert.equal(history.status,200);assert(history.data.rows.some((r:any)=>r.id==='qa-escape-history'));
 assert.equal((await a.req('escape/create',{inApp:'zalo',surface:'versus',snapshot})).status,400);
 const events=['safari_note_shown','safari_note_open','safari_note_copy','safari_note_later'];const session=randomBytes(16).toString('hex'),visitor=randomBytes(16).toString('hex');
 const {TRACKING_VERSION}=await import('../src/engine/research');const {APP_VERSION,ENGAGEMENT_VERSION}=await import('../src/engine/engagement');
 const ids=events.map(()=>randomBytes(16).toString('hex'));await a.req('research/events',{events:events.map((action,i)=>({event:ids[i],visitor,session,play:null,type:i%2?'versus_invite':'group_flow',mode:i%2?'versus':'group',occurred:Date.now(),version:TRACKING_VERSION,source:{},device:'mobile',data:{schema:ENGAGEMENT_VERSION,app:APP_VERSION,groupMeasure:'group-session-v1',groupAction:action,action,noteSurface:'lobby',inApp:'facebook',inviteSurface:'card',inviteKind:'link',credential:'never-store',code:'123456',name:'private'}}))});
 for(const id of ids){const row=JSON.parse(String(db.prepare('SELECT data FROM research_events WHERE event=?').get(id)!.data));assert.equal(row.noteSurface,'lobby');assert.equal(row.inviteSurface,'card');assert(!('credential'in row));assert(!('name'in row));assert(!('code'in row));}
 // A signed-in Safari destination keeps its account and resumes the transferred room.
 const signed=new Browser();const registration=await signed.req('register',{username:'handoff_qa',email:'handoff-qa@example.test',password:'Pass123456!',name:'Safari QA'});assert.equal(registration.status,200);
 const signedCapsule=await a.req('escape/create',{inApp:'facebook',surface:'group',mode:'group',snapshot});const signedArrival=await signed.req('escape/redeem',{code:signedCapsule.data.code});assert.equal(signedArrival.status,200);
 const signedResume=await bot(signed,snapshot['group:credential:v1']);assert.equal(signedResume.identity.id,source.identity.id);const signedRoom=await signedResume.action({t:'g_resume',code:initial.code});assert.equal(signedRoom.session.standings.find((p:any)=>p.id===source.identity.id).points,points);
 const signedVs=await a.req('escape/create',{inApp:'instagram',surface:'versus',mode:'versus',snapshot:{'profile:name':'Huy QA'}});await signed.req('escape/redeem',{code:signedVs.data.code});const signedHistory=await signed.req('versus/history?draw=1&pair='+match.history.pairId);assert.equal(signedHistory.status,200);assert(signedHistory.data.rows.some((r:any)=>r.id==='qa-escape-history'));
 // A 24-hour-old persisted room is not loaded; the one-use transfer still preserves the name.
 const stored=db.prepare('SELECT state FROM group_rooms WHERE code=?').get(initial.code)!;
 db.prepare('INSERT INTO group_rooms(code,state,updated) VALUES(?,?,?)').run('987654',String(stored.state),Date.now()-86400001);
 const oldRoomTransfer=await a.req('escape/create',{inApp:'zalo',surface:'group',mode:'group',snapshot:{...snapshot,'group:room:v1':'987654'}});
 const oldArrival=await dest.req('escape/redeem',{code:oldRoomTransfer.data.code});assert.equal(oldArrival.data.snapshot['profile:name'],'Huy QA');
 const expired=await bot(dest,oldArrival.data.snapshot['group:credential:v1']);const notFound=await expired.action({t:'g_resume',code:'987654'},m=>m.t==='g_error');assert.equal(notFound.code,'not_found');
 // A capsule created by another guest cannot rebind an unrelated group credential.
 const alias='group:'+source.identity.id;
 const priorOwner=String(db.prepare('SELECT s.owner FROM safety_aliases a JOIN safety_subjects s ON s.subject=a.subject WHERE a.alias=?').get(alias)!.owner);
 const stranger=new Browser();const foreignCapsule=await stranger.req('escape/create',{inApp:'zalo',surface:'group',snapshot});await stranger.req('escape/redeem',{code:foreignCapsule.data.code});
 assert.equal(db.prepare('SELECT s.owner FROM safety_aliases a JOIN safety_subjects s ON s.subject=a.subject WHERE a.alias=?').get(alias)!.owner,priorOwner);
 // Existing suspended identities must not gain a clean safety subject through a transfer.
 db.prepare("UPDATE safety_subjects SET status='suspended' WHERE owner=?").run(priorOwner);
 const suspendedCapsule=await signed.req('escape/create',{inApp:'zalo',surface:'group',snapshot});await stranger.req('escape/redeem',{code:suspendedCapsule.data.code});
 assert.equal(db.prepare('SELECT s.owner FROM safety_aliases a JOIN safety_subjects s ON s.subject=a.subject WHERE a.alias=?').get(alias)!.owner,priorOwner);
 console.log('PASS F1 HTTP + real WS: same room/player/name/session points, source closes 4001, one-use capsule; F2 HTTP versus/history retained; signed-in Safari room/history retention, expired-room/name retention, scoped rejection and telemetry allowlist/privacy');
}finally{for(const ws of sockets)ws.close();db?.close();child.kill('SIGTERM');await new Promise<void>(r=>child.once('exit',()=>r()));rmSync(folder,{recursive:true,force:true});}
