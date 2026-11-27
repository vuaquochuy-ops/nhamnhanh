import {requirePublicName} from '../src/engine/publicName';
import {registerSafetySubject,safetyOwnerForAlias,consumeSafetyTicket,safetyConflict,safetySuspended,publicRoomSafety} from './safety';
import { WebSocket } from 'ws';
import { safeSend } from './socketSafety';
import { newRoomCode } from './roomCodes';
import { createHash,randomBytes } from 'node:crypto';
import { COUNTDOWN_FROM,COUNTDOWN_STEP_MS,GROUP_RULESET } from '../src/engine/modes';
import { GROUP_DURATION_MS,compareRacers,newRacer,racing,raceAnswer,raceAttack,raceLoss,tickRacer,type Racer } from '../src/engine/group';
import { newGroupSession,completeGroupRound,closeGroupSession,type GroupSession } from '../src/engine/groupSession';
import { groupCredential,readGroupRoom,saveGroupRoom,groupArchives,groupRoomExists } from './groupStore';
import type { GroupClient,GroupServer,GroupSnapshot } from '../src/net/groupProtocol';
interface Member{safetyOwner?:string;throne?:boolean;id:string;name:string;ready:boolean;participating:boolean;ws?:WebSocket;room?:GroupRoom;reconnectUntil:number;}
interface GroupRoom{code:string;status:GroupSnapshot['status'];startAt:number;members:Member[];racers:Racer[];reason?:GroupSnapshot['reason'];endAfter:number;session:GroupSession;left:string[];resetVotes:string[];closeVotes?:string[];updated:number;}
const rooms=new Map<string,GroupRoom>(),members=new WeakMap<WebSocket,Member>();
const random=()=>randomBytes(16).toString('hex');
const send=(m:Member,msg:GroupServer)=>{if(m.ws)safeSend(m.ws,publicRoomSafety(msg,'group'));};
function saved(room:GroupRoom){return {...room,members:room.members.map(({id,name,participating})=>({id,name,participating})),resetVotes:[],closeVotes:[]};}
function persist(room:GroupRoom){room.updated=Date.now();saveGroupRoom(room.code,saved(room));}
function snapshot(room:GroupRoom){
 const msg:GroupSnapshot={t:'g_state',throne:true,rules:GROUP_RULESET,code:room.code,status:room.status,startAt:room.startAt,now:Date.now(),
  members:room.members.filter(m=>m.room===room&&(m.ws||m.reconnectUntil>Date.now())).map(({id,name,ready,participating,ws,reconnectUntil,throne})=>({id,name,ready,participating,connected:!!ws,reconnectUntil,throne:!!throne})),
  racers:[...room.racers].sort(compareRacers),reason:room.reason,session:room.session,resetVotes:room.resetVotes,closeVotes:room.closeVotes??[],archives:room.status==='playing'?undefined:groupArchives(room.code,room.session.id)};
 room.members.forEach(m=>{if(m.room===room)send(m,msg);});
}
function load(code:string){
 let room=rooms.get(code);if(room)return room;
 const data=readGroupRoom(code);if(!data)return undefined;
 room={...data,members:data.members.map((m:any)=>({...m,ready:false,reconnectUntil:0,ws:undefined})),resetVotes:[],closeVotes:[]};
 // Sau restart server không dựng lại ván dở; giữ nguyên điểm buổi và chốt huỷ đúng một lần.
 if(room!.status==='playing'){
  room!.session=completeGroupRound(room!.session,room!.racers,room!.left,'cancelled',room!.startAt);
  room!.status='ended';room!.reason='cancelled';room!.endAfter=0;
 }
 rooms.set(code,room!);persist(room!);return room;
}
function finish(room:GroupRoom,now:number){
 const next=completeGroupRound(room.session,room.racers,room.left,room.reason!,room.startAt,now);
 // Chỉ công bố điểm sau khi transaction ghi bền thành công. Retry không nhân điểm.
 saveGroupRoom(room.code,{...saved(room),session:next,status:'ended',endAfter:0});
 room.session=next;room.status='ended';room.endAfter=0;room.updated=now;
 snapshot(room);
}
function settle(room:GroupRoom,now:number){
 if(room.status!=='playing'||now<room.startAt)return;
 if(room.racers.some(p=>p.poolExhausted)){room.reason='cancelled';finish(room,now);return;}
 if(room.endAfter){if(now>=room.endAfter)finish(room,now);return;}
 if(room.racers.some(p=>p.finishedAt!==null))room.reason='finish';
 else if(room.racers.filter(racing).length===1)room.reason='last_alive';
 else if(!room.racers.some(racing))room.reason='all_dead';
 else if(now>=room.startAt+GROUP_DURATION_MS)room.reason='time';
 if(room.reason)room.endAfter=now+950;
}
function detach(m:Member,explicit:boolean){
 const room=m.room;if(!room)return;
 if(explicit){
  m.ready=false;m.participating=false;m.reconnectUntil=0;
  if(room.status==='playing'&&!room.endAfter){
   const p=room.racers.find(p=>p.id===m.id);
   if(p&&p.finishedAt===null){if(!room.left.includes(m.id))room.left.push(m.id);p.hearts=0;p.eliminatedAt=Date.now();}
   settle(room,Date.now());
  }
  m.room=undefined;room.resetVotes=[];room.closeVotes=[];persist(room);snapshot(room);
 }else{room.closeVotes=[];m.ready=false;m.reconnectUntil=Date.now()+15000;snapshot(room);}
}
function startIfReady(room:GroupRoom){
 if(room.status==='playing'||room.session.closed||room.closeVotes?.length)return;
 const playing=room.members.filter(m=>m.room===room&&m.participating&&(m.ws||m.reconnectUntil>Date.now()));
 if(playing.length<2||!playing.every(m=>m.ws&&m.ready))return;
 if(playing.some((a,i)=>safetySuspended(a.safetyOwner??'group:'+a.id)||playing.slice(i+1).some(b=>safetyConflict(a.safetyOwner??'group:'+a.id,b.safetyOwner??'group:'+b.id)))){playing.forEach(m=>{m.ready=false;send(m,{t:'g_error',message:'Không thể bắt đầu do lựa chọn chặn hoặc hạn chế người chơi.'});});return;}
 const seed=randomBytes(4).readUInt32LE(0);
 room.startAt=Math.max(Date.now()+COUNTDOWN_FROM*COUNTDOWN_STEP_MS,room.startAt+1);
 room.status='playing';room.reason=undefined;room.endAfter=0;room.left=[];room.resetVotes=[];
 room.racers=playing.map(m=>newRacer(m.id,m.name,seed,room.startAt));
 room.members.forEach(m=>{if(m.room===room)m.ready=false;});persist(room);
}
function attachTo(m:Member,room:GroupRoom){
 const existing=room.members.find(x=>x.id===m.id);
 if(m.room&&m.room!==room)detach(m,true);
 if(existing&&existing!==m){
  const oldSocket=existing.ws;existing.ws=undefined;
  m.name=existing.name;m.participating=existing.participating;
  room.members=room.members.filter(x=>x!==existing);
  if(oldSocket&&oldSocket!==m.ws)oldSocket.close(4001,'Phòng đã mở ở kết nối mới');
 }
 registerSafetySubject(m.safetyOwner??'group:'+m.id,m.name,'group:'+m.id);
 if(!room.members.includes(m))room.members.push(m);
 m.room=room;m.reconnectUntil=0;m.ready=false;room.resetVotes=[];room.closeVotes=[];
 const standing=room.session.standings.find(r=>r.id===m.id);if(standing&&!room.session.closed)standing.name=m.name;
 persist(room);snapshot(room);
}
export function attachGroup(ws:WebSocket){
 const m:Member={id:random(),name:'Người chơi',ready:false,participating:true,ws,reconnectUntil:0};
 members.set(ws,m);send(m,{t:'g_welcome',id:m.id});
 ws.on('close',()=>{const current=members.get(ws);if(current?.ws!==ws)return;current.ws=undefined;detach(current,false);});
}
export function closeGroups(){
 for(const room of rooms.values()){
  if(room.status==='playing'){room.reason='cancelled';try{finish(room,Date.now());}catch{/* Không phát điểm chưa ghi được. */}}
  for(const m of room.members)if(m.room===room){send(m,{t:'g_error',message:'Máy chủ đang cập nhật. Tổng điểm buổi được giữ; hãy nối lại phòng.'});m.room=undefined;}
 }
 rooms.clear();
}
export function handleGroup(ws:WebSocket,msg:GroupClient){
 const m=members.get(ws);if(!m)return;
 const fail=(message:string,code?:'not_found'|'full'|'blocked')=>send(m,{t:'g_error',message,code});
 if(msg.t==='g_identify'){
  if(m.room)return fail('Hãy rời phòng trước khi đổi danh tính.');
  m.throne=msg.throne===true;
  let token=typeof msg.token==='string'&&/^[a-f0-9]{64}$/.test(msg.token)?msg.token:'';
  let hash=token?createHash('sha256').update(token).digest('hex'):'';
  let id=hash?groupCredential(hash):undefined;
  const ticketOwner=consumeSafetyTicket(msg.safetyTicket),priorOwner=id?safetyOwnerForAlias('group:'+id):null;
  const rotate=!!id&&!!priorOwner&&(priorOwner.startsWith('deleted:')||!!ticketOwner&&priorOwner!==ticketOwner&&!priorOwner.startsWith('group:'));
  if(rotate)id=undefined;
  if(!id){token=randomBytes(32).toString('hex');hash=createHash('sha256').update(token).digest('hex');id=rotate?random():m.id;groupCredential(hash,id);}
  m.id=id;m.safetyOwner=ticketOwner??(!rotate?priorOwner:null)??'group:'+id;registerSafetySubject(m.safetyOwner,m.name,'group:'+id);send(m,{t:'g_identity',id,token});return;
 }
 if(msg.t==='g_leave'){detach(m,true);send(m,{t:'g_left'});return;}
 if(msg.t==='g_create'||msg.t==='g_join'||msg.t==='g_resume'){
  if(msg.t!=='g_resume'&&msg.rules!==GROUP_RULESET)return fail('Luật chơi đã đổi. Tải lại game để đấu nhóm nhé!');
  if(msg.t!=='g_resume'){
   let name:string;try{name=requirePublicName(msg.name);}catch(e){return fail((e as Error).message);}m.name=name;
   m.safetyOwner??='group:'+m.id;registerSafetySubject(m.safetyOwner,name,'group:'+m.id);
  }
  if(safetySuspended(m.safetyOwner??'group:'+m.id))return fail('Tính năng công khai của người chơi này đang bị hạn chế. Xem Hỗ trợ để khiếu nại.');
  if(msg.t==='g_create'){
   detach(m,true);m.participating=true;
   const code=newRoomCode('group',c=>rooms.has(c)||groupRoomExists(c));
   const room:GroupRoom={code,status:'lobby',startAt:0,members:[],racers:[],endAfter:0,session:newGroupSession(random()),left:[],resetVotes:[],updated:Date.now()};
   rooms.set(code,room);attachTo(m,room);return;
  }
  const code=String(msg.code??'').trim();if(!/^\d{6}$/.test(code))return fail('Mã phòng gồm 6 chữ số.');
  const room=load(code);if(!room)return fail('Phòng đã hết hạn hoặc không tồn tại. Hãy xin lời mời mới.','not_found');
  if(m.room===room){snapshot(room);return;}
  if(room.members.some(x=>x.id!==m.id&&(x.ws||x.reconnectUntil>Date.now())&&safetyConflict(m.safetyOwner??'group:'+m.id,x.safetyOwner??'group:'+x.id)))return fail('Không thể vào phòng do lựa chọn chặn người chơi.','blocked');
  const old=room.members.find(x=>x.id===m.id);
  if(msg.t==='g_resume'&&!old)return fail('Không có chỗ cũ để nối lại. Bạn có thể vào như người mới.');
  const connected=room.members.filter(x=>x.id!==m.id&&x.room===room&&(x.ws||x.reconnectUntil>Date.now()));
  if(connected.length>=8)return fail('Phòng đã đủ 8 người. Hãy đợi có chỗ trống.','full');
  // Người đến giữa trận xem trước; không thay roster/racers/kết quả ván đã chốt.
  m.participating=old?old.participating:room.status!=='playing';
  attachTo(m,room);return;
 }
 const room=m.room;if(!room)return;
 if(msg.t==='g_participate'){
  m.participating=!!msg.playing;m.ready=false;
  // Đang đua thì không dùng công tắc ngồi xem để thoát phạt rời trận.
  if(room.status==='playing'&&room.racers.some(p=>p.id===m.id)){m.participating=true;return;}
  persist(room);startIfReady(room);snapshot(room);return;
 }
 if(msg.t==='g_close'){
  if(msg.sessionId!==room.session.id)return fail('Buổi đấu đã thay đổi, hãy xem lại tổng kết.');
  if(room.session.closed){snapshot(room);return;}
  if(room.status==='playing')return fail('Đợi hết ván rồi chốt buổi nhé.');
  if(!room.session.rounds)return fail('Cần ít nhất một ván tính điểm để vinh danh.');
  const present=room.members.filter(p=>p.room===room&&p.ws);
  if(!present.every(p=>p.throne))return fail('Cả phòng cần cập nhật game để cùng chốt buổi và xem vinh danh.');
  const votes=(room.closeVotes??[]).filter(id=>id!==m.id);if(msg.confirm)votes.push(m.id);
  room.resetVotes=[];room.members.forEach(p=>{if(p.room===room)p.ready=false;});
  if(present.length&&present.every(p=>votes.includes(p.id))){
   const next=closeGroupSession(room.session);
   // Chỉ phát lễ sau transaction lưu tổng kết; retry không sinh lễ hoặc cộng điểm lần hai.
   try{saveGroupRoom(room.code,{...saved(room),session:next,status:'ended',closeVotes:[],resetVotes:[]});}
   catch{return fail('Chưa lưu được tổng kết. Điểm vẫn được giữ; hãy thử chốt lại.');}
   room.session=next;room.status='ended';room.closeVotes=[];
  }else room.closeVotes=votes;
  snapshot(room);return;
 }
 if(msg.t==='g_reset'){
  if(room.status==='playing')return fail('Đợi hết ván rồi bắt đầu buổi mới.');
  if(room.closeVotes?.length)return fail('Cả phòng đang chốt buổi. Hủy đề nghị trước khi mở buổi mới.');
  if(msg.sessionId!==room.session.id)return fail('Buổi đấu đã thay đổi, xem lại bảng mới nhé.');
  room.resetVotes=room.resetVotes.filter(id=>id!==m.id);if(msg.confirm)room.resetVotes.push(m.id);
  const present=room.members.filter(p=>p.room===room&&p.ws);
  if(present.length&&present.every(p=>room.resetVotes.includes(p.id))){
   persist(room);
   const next=newGroupSession(random());
   saveGroupRoom(room.code,{...saved(room),session:next,status:'lobby',racers:[],reason:undefined,resetVotes:[]});
   room.session=next;room.status='lobby';room.racers=[];room.reason=undefined;room.resetVotes=[];
   room.members.forEach(p=>{if(p.room===room)p.ready=false;});
  }
  snapshot(room);return;
 }
 if(msg.t==='g_ready'&&room.status!=='playing'){
  if(room.session.closed)return fail('Buổi đã chốt. Mở buổi mới để đấu tiếp nhé.');
  if(room.closeVotes?.length)return fail('Cả phòng đang chốt buổi. Hủy đề nghị để đấu tiếp.');
  m.participating=true;m.ready=!!msg.ready;startIfReady(room);snapshot(room);return;
 }
 if(room.status!=='playing'||room.endAfter)return;
 const now=Date.now();if(now<room.startAt)return;
 if(now>=room.startAt+GROUP_DURATION_MS){settle(room,now);snapshot(room);return;}
 const p=room.racers.find(p=>p.id===m.id);if(!p)return;
 if(msg.t==='g_answer'||msg.t==='g_skip'){
  if(msg.startAt!==undefined&&msg.startAt!==room.startAt)return;
  if(msg.seq!==undefined){if(!Number.isSafeInteger(msg.seq)||msg.seq<1)return;if(msg.seq<=p.inputSeq){snapshot(room);return;}p.inputSeq=msg.seq;}
 }
 if(!racing(p)||((msg.t==='g_answer'||msg.t==='g_skip')&&msg.questionText!==undefined&&msg.questionText!==p.question.text)){snapshot(room);return;}
 if(msg.t==='g_answer'&&/^\d{1,6}$/.test(String(msg.value))){if(raceAnswer(p,String(msg.value),p.questionId===msg.questionId?msg.questionId:-1,now))raceAttack(room.racers,p,now);}
 else if(msg.t==='g_skip'&&msg.questionId===p.questionId)raceLoss(p,now,now>=p.questionAt+p.budget?'timeout':'skip',msg.questionId);
 settle(room,now);if(room.status==='playing')snapshot(room);
}
let lastStoreError=0;
setInterval(()=>{
 const now=Date.now();for(const room of rooms.values()){
  try{
   for(const m of room.members)if(m.room===room&&!m.ws&&m.reconnectUntil&&m.reconnectUntil<=now){m.reconnectUntil=0;detach(m,true);}
   if(room.status!=='playing'){if(!room.members.some(m=>m.room===room&&(m.ws||m.reconnectUntil>now))&&now-room.updated>3600000)rooms.delete(room.code);continue;}
   if(room.endAfter){settle(room,now);continue;}
   let changed=false;if(now<room.startAt+GROUP_DURATION_MS)for(const p of room.racers)changed=tickRacer(p,now)||changed;
   settle(room,now);if(room.status==='playing'&&(changed||room.endAfter))snapshot(room);
  }catch{if(now-lastStoreError>5000){lastStoreError=now;room.members.forEach(m=>{if(m.room===room)send(m,{t:'g_error',message:'Chưa ghi được kết quả. Đang thử lại, tổng điểm chưa bị cộng lại.'});});}}
 }
},100).unref();
