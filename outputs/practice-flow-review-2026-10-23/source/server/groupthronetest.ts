import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {DatabaseSync} from 'node:sqlite';
import type {WebSocket} from 'ws';
import {newRacer} from '../src/engine/group';
import {newGroupSession,completeGroupRound,closeGroupSession} from '../src/engine/groupSession';
import type {GroupClient} from '../src/net/groupProtocol';
import {attachGroup,handleGroup,closeGroups} from './groupServer';
import {initGroupStore,saveGroupRoom,readGroupRoom,groupArchives} from './groupStore';
import {groupSessionReport} from './groupSessionReport';
import {runThroneTimeline} from '../src/group/throneTimeline';
class Socket extends EventEmitter{
 readyState=1;bufferedAmount=0;frames:any[]=[];
 send(value:string,done?:()=>void){this.frames.push(JSON.parse(value));done?.();}
 close(){this.readyState=3;this.emit('close');}terminate(){this.close();}
 get ws(){return this as unknown as WebSocket;}
 action(msg:GroupClient){this.frames=[];handleGroup(this.ws,msg);return this.frames.at(-1);}
 constructor(token?:string,throne=true){super();attachGroup(this.ws);this.action({t:'g_identify',token,throne});}
 get identity(){return this.frames.find(f=>f.t==='g_identity');}
}
const db=new DatabaseSync(':memory:');initGroupStore(db);
try{
 const a=new Socket(),old=new Socket(undefined,false),aId=a.identity.id,bId=old.identity.id,bToken=old.identity.token;
 const start=Date.now()-5000,ra=newRacer(aId,'Nguyễn Huy',42,start),rb=newRacer(bId,'Bạn lâu năm',42,start);ra.correct=30;ra.finishedAt=start+1000;
 const session=completeGroupRound(newGroupSession('a'.repeat(32)),[ra,rb],[],'finish',start);
 const before=JSON.stringify(session),closed=closeGroupSession(session,1000);assert.equal(JSON.stringify(session),before);assert.equal(closeGroupSession(closed,2000),closed);assert.equal(completeGroupRound(closed,[ra,rb],[],'finish',start+10000),closed);
 const tie=closeGroupSession({...session,standings:session.standings.map(p=>({...p,points:10,places:[1,0,0,0,0,0,0,0]}))});assert.equal(tie.closed!.leaders.length,2);assert(tie.closed!.standings.every(p=>p.rank===1));tie.standings[0].places[0]=99;assert.equal(tie.closed!.standings[0].places[0],1);assert.throws(()=>closeGroupSession(newGroupSession('empty')));
 saveGroupRoom('777777',{code:'777777',status:'ended',startAt:start,members:[{id:aId,name:ra.name,participating:true},{id:bId,name:rb.name,participating:true}],racers:[ra,rb],session,resetVotes:[],left:[],endAfter:0,updated:Date.now()});
 a.action({t:'g_resume',code:'777777'});old.action({t:'g_resume',code:'777777'});
 assert.equal(a.action({t:'g_close',sessionId:session.id,confirm:true}).t,'g_error','Client cũ không nhận khóa buổi bất ngờ');
 old.action({t:'g_leave'});old.action({t:'g_identify',token:bToken,throne:true});old.action({t:'g_resume',code:'777777'});
 a.action({t:'g_ready',ready:true});let state=a.action({t:'g_close',sessionId:session.id,confirm:true});assert.equal(state.throne,true);assert.equal(state.closeVotes.length,1);assert(state.members.every((p:any)=>!p.ready));assert(!state.session.closed);
 assert.equal(old.action({t:'g_ready',ready:true}).t,'g_error');assert.equal(old.action({t:'g_reset',sessionId:session.id,confirm:true}).t,'g_error');
 old.close();state=a.action({t:'g_resume',code:'777777'});assert.equal(state.closeVotes.length,0,'Mất kết nối hủy đồng thuận cũ');
 const b=new Socket(bToken);assert.equal(b.identity.id,bId);b.action({t:'g_resume',code:'777777'});
 a.action({t:'g_close',sessionId:session.id,confirm:true});a.action({t:'g_close',sessionId:session.id,confirm:false});state=b.action({t:'g_resume',code:'777777'});assert.equal(state.closeVotes.length,0);
 a.action({t:'g_close',sessionId:session.id,confirm:true});
 db.exec("CREATE TRIGGER fail_close BEFORE UPDATE ON group_rooms BEGIN SELECT RAISE(ABORT,'test full disk'); END");
 const priorFrames=a.frames.length;assert.equal(b.action({t:'g_close',sessionId:session.id,confirm:true}).t,'g_error');assert.equal(a.frames.length,priorFrames,'Chưa lưu được thì không phát lễ');assert(!readGroupRoom('777777').session.closed);db.exec('DROP TRIGGER fail_close');
 state=b.action({t:'g_close',sessionId:session.id,confirm:true});assert(state.session.closed);assert.equal(state.session.closed.rounds,1);assert(state.session.standings.every((p:any)=>/^[a-f0-9]{64}$/.test(p.moderationId)));assert.deepEqual(state.session.standings.map(({moderationId,...p}:any)=>p),session.standings);const final=JSON.stringify(state.session.closed);
 state=a.action({t:'g_close',sessionId:session.id,confirm:true});assert.equal(JSON.stringify(state.session.closed),final);assert.equal(a.action({t:'g_ready',ready:true}).t,'g_error');
 closeGroups(); // Load lại phòng để kiểm tra bản cuối sau restart.
 const fresh=new Socket(bToken);state=fresh.action({t:'g_resume',code:'777777'});assert.equal(JSON.stringify(state.session.closed),final);assert.equal(state.closeVotes.length,0);
 const friend=new Socket();state=friend.action({t:'g_join',code:'777777',name:'Người mới',rules:'g3'});assert.equal(JSON.stringify(state.session.closed),final);
 fresh.action({t:'g_reset',sessionId:session.id,confirm:true});state=friend.action({t:'g_reset',sessionId:session.id,confirm:true});assert.notEqual(state.session.id,session.id);assert.equal(state.session.rounds,0);assert.deepEqual(groupArchives('777777',state.session.id)[0].closed,JSON.parse(final, (key,value)=>key==='moderationId'?undefined:value));assert.equal(groupSessionReport(db,0,Date.now()+1000).finalizedBouts,1);
 friend.action({t:'g_ready',ready:true});state=fresh.action({t:'g_ready',ready:true});assert.equal(state.status,'playing');assert.equal(friend.action({t:'g_close',sessionId:state.session.id,confirm:true}).t,'g_error');
 const phases:string[]=[],sounds:string[]=[],impacts:number[]=[],timers=new Map<number,{ms:number;fn:()=>void}>();let seq=0;
 const options={count:7,reduced:false,phase:(p:string)=>phases.push(p),sound:(p:string)=>sounds.push(p),impact:()=>impacts.push(1),after:(ms:number,fn:()=>void)=>{const id=++seq;timers.set(id,{ms,fn});return id as any;},cancel:(id:any)=>{timers.delete(id);}};
 let stop=runThroneTimeline(options);for(const [id,t] of [...timers].sort((a,b)=>a[1].ms-b[1].ms)){timers.delete(id);t.fn();}assert.deepEqual(phases,['intro','kneel','impact','done']);assert.equal(sounds.filter(s=>s==='stamp').length,7);assert.equal(impacts.length,1);stop();
 sounds.length=0;impacts.length=0;stop=runThroneTimeline(options);stop();for(const t of timers.values())t.fn();assert.equal(impacts.length,0);assert.deepEqual(sounds,['levelup']);sounds.length=0;runThroneTimeline({...options,reduced:true});assert.equal(timers.size,0);assert.equal(sounds.length,0);assert.equal(impacts.length,0);
 console.log('PASS: chốt buổi đồng thuận, client cũ, hủy/mất mạng, transaction thất bại, retry, đồng hạng, restart, archive và lịch cinematic/skip/reduced.');
}finally{closeGroups();db.close();}
