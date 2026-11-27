import {stagingWeb} from './stagingWeb';
import {requirePublicName} from '../src/engine/publicName';
import {registerSafetySubject,consumeSafetyTicket,safetyConflict,safetySuspended,publicRoomSafety} from './safety';
import {newCombat,stepCombat,tickCombat,VERSUS_EXPERIMENT,type CombatState,type VersusArm} from '../src/engine/versusCombat';
// Live 1v1 returned to classic vs6 on 27/10/2026; combat stays for historical replay/tests.
import { versusHeadline,type VersusCause } from '../src/engine/versusResult';
import type { HistoryPlayer } from './versusHistory';
/**
 * Server đấu 1v1 của Nhẩm Nhanh.
 * Chạy: cd server && npm install && npm start
 *
 * Server là trọng tài: tự chấm mọi đáp án bằng chính luật chơi của app (src/engine/run.ts).
 * App chỉ gửi "tôi gõ số này", không bao giờ gửi điểm.
 */
import { WebSocketServer, WebSocket } from "ws";
import { MAX_SOCKET_PAYLOAD, protectSocket, safeSend } from './socketSafety';
import {onIdentityDeleted} from './identityEvents';
import { attachGroup, handleGroup, closeGroups } from "./groupServer";
import type { GroupClient } from "../src/net/groupProtocol";
import { createServer } from "node:http";
import { accountApi, storageReady, healthStatus, closeStorage, versusRoomPair,measureInviteRoom,measureInvitePair, researchRedirect, versusIdentity, sameVersusOwner, persistVersusMatch, recordVersusReplay, previousVersusResult, persistVersusObservation, startVersusStudy, inputVersusStudy, endVersusStudy, closeVersusStudy, versusStudyHealth } from "./accounts";
import { ADMIN_HTML } from "./researchAdmin";
import { networkInterfaces } from "node:os";
import { newRoomCode } from './roomCodes';
import { randomBytes, randomUUID } from "node:crypto";
import {
  Run,
  applyAnswer,
  attackFor,
  createRun,
  skipQuestion,
} from "../src/engine/run";
import { COUNTDOWN_FROM, COUNTDOWN_STEP_MS, RULESET, VERSUS_RULESET, LEGACY_VERSUS_RULESET } from "../src/engine/modes";
import {
  ClientMsg,
  FinalStat,
  RoomPair,
  LivePlayer,
  SERVER_PORT,
  ServerMsg,
  VERSUS_TARGET,
} from "../src/net/protocol";

const PORT = Number(process.env.PORT ?? SERVER_PORT);
const COUNTDOWN_MS = COUNTDOWN_FROM * COUNTDOWN_STEP_MS;

interface Player {
  id: string;
  owner: string | null;
  resumeToken?: string;
  graceTimer?: ReturnType<typeof setTimeout>;
  disconnectedAt?: number;
  createRequest?: {id:string;code:string};
  safetyOwner?:string;
  visitor?:string|null;
  name: string;
  ws: WebSocket;
  alive: boolean;
  room: Room | null;
  ready: boolean;
  wins: number;
  joinVia?:'link'|'code';
  run: Run | null;
  debt: number;
  sent: number;
  received: number;
  blocked: number;
  lastAnswerAt: number;
  questionId: number;
  inputSeq: number;
  rules: string;
}

interface Room {
  pairKey?:string;pair?:RoomPair;measureId?:string;
  code: string;
  rules?:string; arm?:VersusArm; combat?:CombatState; combatEvent?:number; pending?: {at:number;actions:{i:0|1;ok:boolean;combo:number}[]}; pendingTimer?:ReturnType<typeof setTimeout>;
  players: Player[];
  status: "lobby" | "playing";
  startAt: number;
  assignment?:string; encounter?:string; studyInput?:Set<string>;
  resultId?: string;
  lastResultId?: string;
  matchPlayers?: [HistoryPlayer,HistoryPlayer];
}

const rooms = new Map<string, Room>();
const expiredRooms=new Map<string,number>();
const players = new Set<Player>();
// Chỉ client hỗ trợ khôi phục mới giữ chỗ; không đổi hành vi binary cũ.
const lobbySessions = new Map<string, Player>();
const LOBBY_GRACE_MS = process.env.NODE_ENV==='test' ? Number(process.env.VERSUS_LOBBY_GRACE_MS ?? 60000) : 60000;
function forgetSession(p:Player){
 if(p.graceTimer)clearTimeout(p.graceTimer);
 p.graceTimer=undefined;p.disconnectedAt=undefined;
 if(p.resumeToken)lobbySessions.delete(p.resumeToken);
 p.resumeToken=undefined;
}
function disconnectPlayer(p:Player){
 if(p.room?.status!=='playing'&&p.resumeToken){
  p.disconnectedAt=Date.now();
  if(p.room){for(const member of p.room.players)member.ready=false;roomSnapshot(p.room);}
  p.graceTimer=setTimeout(()=>{forgetSession(p);leaveRoom(p,'disconnect');},LOBBY_GRACE_MS);
 }else{forgetSession(p);leaveRoom(p,'disconnect');}
}
function identifyPlayer(p:Player,msg:Extract<ClientMsg,{t:'hello'}>):Player{
 if(p.room){send(p,{t:'error',message:'Hãy rời phòng trước khi đổi danh tính.'});return p;}
 let name:string;
 try{name=requirePublicName(msg.name);}catch(e){send(p,{t:'error',message:(e as Error).message});return p;}
 const identity=msg.credential?versusIdentity(msg.credential):null;
 p.owner=identity?.owner??p.owner;p.visitor=identity?.visitor??p.visitor;
 p.name=name;p.rules=msg.rules??'';
 p.safetyOwner=consumeSafetyTicket(msg.safetyTicket)??p.owner??p.safetyOwner??'versus:'+p.id;
 registerSafetySubject(p.safetyOwner,p.name,'versus:'+p.id);
 if(msg.entryVersion!==1)return p;
 const previous=typeof msg.resumeToken==='string'?lobbySessions.get(msg.resumeToken):undefined;
 const canResume=previous&&previous!==p&&previous.room?.status!=='playing'
  &&(!previous.disconnectedAt||Date.now()-previous.disconnectedAt<LOBBY_GRACE_MS)
  &&(previous.owner===p.owner||previous.owner===null);
 let resumed=false;
 if(canResume){
  const fresh=p,oldSocket=previous.ws;
  if(previous.graceTimer)clearTimeout(previous.graceTimer);
  previous.graceTimer=undefined;previous.disconnectedAt=undefined;
  previous.ws=fresh.ws;previous.alive=true;previous.owner=fresh.owner;previous.visitor=fresh.visitor;
  previous.safetyOwner=previous.safetyOwner??fresh.safetyOwner;previous.name=fresh.name;previous.rules=fresh.rules;
  registerSafetySubject(previous.safetyOwner!,previous.name,'versus:'+previous.id);
  players.delete(fresh);players.add(previous);p=previous;resumed=true;
  // Close của transport cũ không được gỡ kết nối mới.
  oldSocket.close(1000,'Kết nối đã được thay thế');
  if(p.room)for(const member of p.room.players)member.ready=false;
 }
 if(!p.resumeToken){p.resumeToken=randomBytes(32).toString('hex');lobbySessions.set(p.resumeToken,p);}
 send(p,{t:'hello_ack',id:p.id,resumeToken:p.resumeToken,resumed,roomCode:p.room?.code,resumeRejected:!!msg.resumeToken&&!resumed&&msg.resumeToken!==p.resumeToken});
 if(resumed&&p.room)roomSnapshot(p.room);
 return p;
}
onIdentityDeleted(owners=>{
 for(const p of new Set([...players,...lobbySessions.values()]))if(p.owner&&owners.includes(p.owner)){
  forgetSession(p);
  const room=p.room;
  if(room){if(room.resultId)studyWrite(()=>endVersusStudy(room.resultId!,'account_deleted'));if(room.encounter)studyWrite(()=>closeVersusStudy(room.encounter!,'account_deleted'));broadcast(room,{t:'cancelled',reason:'account_deleted',message:'Một người chơi đã xóa tài khoản. Trận này không tính thắng thua.'});for(const member of room.players){member.room=null;member.run=null;}rooms.delete(room.code);}
  p.owner=null;p.ws.close(1008,'Tài khoản đã xóa');
 }
});

// ---------- tiện ích ----------
function send(p: Player, msg: ServerMsg) {
  safeSend(p.ws, publicRoomSafety(msg,'versus'));
}
function broadcast(room: Room, msg: ServerMsg) {
  room.players.forEach((p) => send(p, msg));
}
function newCode(): string { return newRoomCode('versus', code => rooms.has(code)); }
function remaining(p: Player): number {
  return VERSUS_TARGET + p.debt - (p.run?.correct ?? 0);
}
function opponentOf(room: Room, p: Player): Player | undefined {
  return room.players.find((x) => x !== p);
}
function log(...args: unknown[]) {
  console.log(new Date().toISOString().slice(11, 19), ...args);
}

function studyWrite(write:()=>void){try{write();return true;}catch{log('Chưa lưu được trạng thái đo 1v1');return false;}}

// ---------- phòng ----------
function roomSnapshot(room: Room) {
  const key=room.players.map(p=>p.id+':'+p.owner).join('|')+':'+room.rules+':'+room.lastResultId;
  if(room.pairKey!==key){room.pairKey=key;room.pair=undefined;if(room.players.length===2)try{room.pair=versusRoomPair(room.players as [Player,Player],room.rules??LEGACY_VERSUS_RULESET);}catch{/* History is optional; entry never waits for it. */}}
  broadcast(room, {
    t: "room",
    code: room.code,
    status: room.status,
    rules:room.rules,arm:room.arm,...(room.pair?{pair:room.pair}:{}),
    players: room.players.map((p) => ({
      id: p.id,
      name: p.name,
      ready: p.ready,
      connected: !p.disconnectedAt && p.ws.readyState===WebSocket.OPEN,
      wins: p.wins,
      ...(p.joinVia?{joinVia:p.joinVia}:{}),
    })),
  });
}

function livePlayers(room:Room):LivePlayer[] {
  return room.players.map((p,i) => ({
    id: p.id,
    correct: p.run?.correct ?? 0,
    remaining: remaining(p),
    debt: p.debt,
    combo: p.run?.combo ?? 0,
    inputSeq:p.inputSeq,
    ...(room.combat?{combat:{...room.combat.players[i]}}:{}),
  }));
}
function liveSnapshot(room:Room){broadcast(room,{t:"state",players:livePlayers(room)});}

function leaveRoom(p: Player, cause: 'leave' | 'disconnect' = 'leave') {
  const room = p.room;
  if (!room) return;
  if(p.graceTimer)clearTimeout(p.graceTimer);
  p.graceTimer=undefined;p.disconnectedAt=undefined;
  if(room.encounter)studyWrite(()=>closeVersusStudy(room.encounter!,cause));
  flushCombat(room);
  if(room.status==='playing'){const other=opponentOf(room,p);if(other)endMatch(room,other,'opponent_left',Date.now()<room.startAt?'cancelled':cause);}
  room.players = room.players.filter((x) => x !== p);
  room.assignment=undefined;room.encounter=undefined;
  p.room = null;
  p.ready = false;
  p.wins = 0;
  p.run = null;

  if (room.players.length === 0) {
    if(cause==='disconnect'){for(const [code,at]of expiredRooms)if(at<Date.now())expiredRooms.delete(code);if(expiredRooms.size>=1000)expiredRooms.delete(expiredRooms.keys().next().value!);expiredRooms.set(room.code,Date.now()+300000);}
    rooms.delete(room.code);
    log(`phòng ${room.code} đã đóng`);
    return;
  }
  const other = room.players[0];
  other.ready = false;
  other.wins = 0;
  roomSnapshot(room);
}

function assignRoom(room:Room){
 // All clients, old B pairs and the former preview owner use classic rules.
 // No experiment assignment/encounter is created after retirement.
 room.rules=LEGACY_VERSUS_RULESET;room.arm='legacy';
 room.assignment=undefined;room.encounter=undefined;
 return true;
}
function startMatch(room: Room) {
  let previous=room.lastResultId;
  const identities=room.players.map(p=>p.owner);
  if(identities.every(Boolean))try{previous=previousVersusResult(identities as [string,string]);}catch{/* Thiếu lịch sử không chặn bắt đầu trận. */}
  const seed = randomBytes(4).readUInt32LE(0) & 0x7fffffff;
  if(!assignRoom(room))return;
  const scheduled=Date.now()+COUNTDOWN_MS,resultId=randomUUID();
  if(room.assignment&&room.encounter&&!studyWrite(()=>startVersusStudy(resultId,room.assignment!,room.encounter!,scheduled))){broadcast(room,{t:'error',message:'Chưa lưu được lượt bắt đầu. Hãy thử lại.'});return;}
  room.combat=room.rules===VERSUS_RULESET?newCombat():undefined;room.combatEvent=0;
  room.status = "playing";
  room.startAt = scheduled;
  room.resultId=resultId;
  room.studyInput=new Set();
  room.matchPlayers=room.players.map(p=>({id:p.id,name:p.name,owner:p.owner})) as [HistoryPlayer,HistoryPlayer];
  const thisResult=room.resultId;
  if(previous)setTimeout(()=>{if(room.status!=='playing'||room.resultId!==thisResult)return;const owners=room.matchPlayers?.map(p=>p.owner);if(owners?.length===2&&owners.every(Boolean))try{recordVersusReplay(previous,owners as [string,string],room.startAt);}catch{log('Chưa ghi được lượt đấu lại',previous);}},COUNTDOWN_MS);
  for (const p of room.players) {
    p.run = createRun(seed, "versus",1,undefined,room.rules);
    p.debt = 0;
    p.sent = 0;
    p.received = 0;
    p.blocked = 0;
    p.ready = false;
    p.lastAnswerAt = room.startAt;
    p.questionId = 1; p.inputSeq = 0;
  }
  broadcast(room, { t: "start", seed, target: VERSUS_TARGET, matchId: room.startAt, rules: room.rules, resultId:room.resultId,arm:room.arm,experiment:VERSUS_EXPERIMENT });
  roomSnapshot(room);
  liveSnapshot(room);
  log(`phòng ${room.code}: bắt đầu trận, seed ${seed}`);
}

function endMatch(
  room: Room,
  winner: Player | null,
  reason: "finish" | "opponent_left",
  cause: VersusCause = reason==='finish'?'finish':'disconnect',
) {
  if(room.status!=='playing'||!room.matchPlayers)return;
  room.status = "lobby";
  if(room.resultId)studyWrite(()=>endVersusStudy(room.resultId!,cause));
  if(winner&&cause!=='cancelled')winner.wins += 1;
  if(room.combat)tickCombat(room.combat,Math.max(0,Date.now()-room.startAt));
  const stats: FinalStat[] = room.players.map((p,i) => ({
    id: p.id,
    name: room.matchPlayers!.find(x=>x.id===p.id)?.name??p.name,
    correct: p.run?.correct ?? 0,
    wrong: p.run?.wrong ?? 0,
    bestCombo: p.run?.bestCombo ?? 0,
    sent: p.sent,
    received: p.received,
    blocked: p.blocked,skipped:p.run?.skipped??0,
    ...(room.combat?{combat:{...room.combat.players[i]}}:{}),
  }));
  const durationMs=Math.max(0,Date.now()-room.startAt);
  let saved:ReturnType<typeof persistVersusMatch>=null;
  try{saved=persistVersusMatch({id:room.resultId!,players:room.matchPlayers,winner:winner?.id??"",cause,durationMs,rules:room.rules??LEGACY_VERSUS_RULESET,combat:stats.map(p=>p.combat)});}
  catch{log('Chưa lưu được lịch sử 1v1 của trận',room.resultId);}
  try{persistVersusObservation({id:room.resultId!,started:room.startAt,rules:room.rules??LEGACY_VERSUS_RULESET,arm:room.arm??'legacy',cause,duration:durationMs,players:stats.map((stat,i)=>({...stat,owner:room.matchPlayers![i].owner,won:winner?stat.id===winner.id:null}))});}catch{log('Chưa ghi được đo lường server',room.resultId);}
  const winnerName=stats.find(p=>p.id===winner?.id)?.name??winner?.name??'';
  const loserName=stats.find(p=>p.id!==winner?.id)?.name??'đối thủ';
  const ended:Extract<ServerMsg,{t:"end"}> = {
    t: "end",
    resultId:room.resultId,cause,
    headline:saved?.headline??versusHeadline({winner:winnerName,loser:loserName,cause,draw:!winner}),
    history:saved?.history,
    winner: winner?.id??"",rules:room.rules,arm:room.arm,experiment:VERSUS_EXPERIMENT,
    reason,
    durationMs,
    stats,
  };
  for(const p of room.players)send(p,p.rules===LEGACY_VERSUS_RULESET&&ended.history?{...ended,history:{...ended.history,rows:ended.history.rows.filter(r=>r.winner!==null)}}:ended);
  room.lastResultId=room.resultId;
  room.players.forEach((p) => (p.ready = false));
  roomSnapshot(room);
  log(`phòng ${room.code}: ${winner?.name??"Hòa"} thắng (${reason})`);
}

/** Mã câu và thứ tự thao tác chống gửi trùng; không bỏ đáp án chỉ vì nhập nhanh. */
function flushCombat(room:Room){
 if(room.pendingTimer)clearTimeout(room.pendingTimer);room.pendingTimer=undefined;
 const batch=room.pending;room.pending=undefined;
 if(!batch||!room.combat||room.status!=='playing')return;
 const events=stepCombat(room.combat,batch.at,batch.actions);
 broadcast(room,{t:'combat',eventId:++room.combatEvent!,events,players:livePlayers(room)});
 liveSnapshot(room);
 if(room.combat.over)endMatch(room,room.combat.winner===null?null:room.players[room.combat.winner],'finish');
 else if(room.players.some(p=>p.run?.exhausted))cancelExhausted(room);
}
function combatAction(room:Room,p:Player,ok:boolean,now:number){
 const at=Math.max(0,now-room.startAt),i=room.players.indexOf(p) as 0|1;
 if(room.pending&&(room.pending.at!==at||room.pending.actions.some(a=>a.i===i)))flushCombat(room);
 if(room.status!=='playing')return;
 room.pending??={at,actions:[]};room.pending.actions.push({i,ok,combo:p.run?.combo??0});
 room.pendingTimer??=setTimeout(()=>flushCombat(room),0);
}
function inputAck(p: Player, msg: Extract<ClientMsg, { t: 'answer' | 'skip' }>, accepted: boolean) {
  if (msg.seq !== undefined && Number.isSafeInteger(msg.seq)) send(p, { t: 'answer_ack', seq: msg.seq, accepted, questionId: p.questionId, matchId: p.room?.startAt ?? 0 });
}
function acceptInput(p: Player, msg: Extract<ClientMsg, { t: 'answer' | 'skip' }>) {
  const room = p.room;
  if(room?.pending&&(room.pending.at!==Math.max(0,Date.now()-room.startAt)||room.pending.actions.some(a=>room.players[a.i]===p)))flushCombat(room);
  if (!room || room.status !== 'playing' || Date.now() < room.startAt || (msg.matchId !== undefined && msg.matchId !== room.startAt)) {
    inputAck(p, msg, false); return false;
  }
  if (msg.seq !== undefined) {
    if (!Number.isSafeInteger(msg.seq) || msg.seq < 1 || msg.seq <= p.inputSeq) { inputAck(p, msg, false); return false; }
    p.inputSeq = msg.seq;
  }
  if ((msg.questionId !== undefined && msg.questionId !== p.questionId) || (msg.questionText !== undefined && msg.questionText !== p.run?.question.text)) { inputAck(p, msg, false); return false; }
  if(room.resultId&&p.owner&&!room.studyInput?.has(p.owner)){
    if(studyWrite(()=>inputVersusStudy(room.resultId!,p.owner)))room.studyInput?.add(p.owner);
  }
  return true;
}

/** Hết kho câu: hủy trận, không ghi một chiến thắng giả vào lịch sử. */
function cancelExhausted(room: Room) {
  if(room.resultId)studyWrite(()=>endVersusStudy(room.resultId!,'question_pool_exhausted'));
  if(room.encounter)studyWrite(()=>closeVersusStudy(room.encounter!,'question_pool_exhausted'));
  room.status = 'lobby';
  broadcast(room,{t:'cancelled',reason:'question_pool_exhausted',message:'Hết câu mới ở mức hiện tại. Trận đã dừng và không tính thắng thua. Hãy tạo hoặc vào phòng để chơi lại nhé!'});
  for (const player of room.players) { player.room = null; player.run = null; player.ready = false; }
  room.players = [];
  rooms.delete(room.code);
}

// ---------- xử lý tin nhắn ----------
function handle(p: Player, msg: ClientMsg) {
  switch (msg.t) {
    case "create": {
      if(safetySuspended(p.safetyOwner??p.owner??'versus:'+p.id)){send(p,{t:'error',message:'Tính năng công khai của người chơi này đang bị hạn chế. Xem Hỗ trợ để khiếu nại.'});return;}
      if(msg.requestId!==undefined&&(!/^[a-zA-Z0-9_-]{8,96}$/.test(msg.requestId)))return send(p,{t:'error',message:'Yêu cầu tạo phòng không hợp lệ.'});
      if(msg.requestId&&p.createRequest?.id===msg.requestId){
       if(p.room?.code===p.createRequest.code)return roomSnapshot(p.room);
       return send(p,{t:'error',message:'Phòng chờ đã hết hạn. Hãy tạo phòng mới.'});
      }
      leaveRoom(p);
      const room: Room = {
        code: newCode(),measureId:measureInviteRoom(p.owner,p.visitor),
        players: [p],
        rules: LEGACY_VERSUS_RULESET, arm: 'legacy',
        status: "lobby",
        startAt: 0,
      };
      rooms.set(room.code, room);
      p.room = room;
      if(msg.requestId)p.createRequest={id:msg.requestId,code:room.code};
      roomSnapshot(room);
      log(`${p.name} tạo phòng ${room.code}`);
      return;
    }
    case "join": {
      if(safetySuspended(p.safetyOwner??p.owner??'versus:'+p.id))return send(p,{t:'error',code:'suspended',message:'Tính năng công khai của người chơi này đang bị hạn chế. Xem Hỗ trợ để khiếu nại.'});
      const code = String(msg.code ?? "")
        .trim()
        .toUpperCase();
      const room = rooms.get(code);
      if (!room)
        return send(p, {
          t: "error",code:(expiredRooms.get(code)??0)>Date.now()?'expired':'not_found',
          message: `Không có phòng ${code}. Kiểm tra lại mã.`,
        });
      if(room.players.some(x=>safetyConflict(p.safetyOwner??p.owner??'versus:'+p.id,x.safetyOwner??x.owner??'versus:'+x.id)))return send(p,{t:'error',code:'blocked',message:'Không thể vào phòng do lựa chọn chặn người chơi.'});
      if (room.players.includes(p)) return roomSnapshot(room);
      if (room.players.length >= 2)
        return send(p, { t: "error", code: "full", message: "Phòng đã đủ 2 người." });
      if(room.players.some(x=>sameVersusOwner(x.owner,p.owner)))return send(p,{t:'error',code:'same_owner',message:'Hai người cần dùng hai tài khoản khác nhau để đấu.'});
      leaveRoom(p);
      p.joinVia=msg.joinVia==='link'?'link':'code';
      room.players.push(p);
      if(!assignRoom(room)){room.players=room.players.filter(x=>x!==p);room.encounter=undefined;return;}
      p.room = room;measureInvitePair(room.measureId,p.joinVia??'code',p.owner,p.visitor);
      roomSnapshot(room);
      log(`${p.name} vào phòng ${code}`);
      return;
    }
    case "ready": {
      const room = p.room;
      if (!room || room.status !== "lobby") return;
      if (![VERSUS_RULESET,LEGACY_VERSUS_RULESET].includes(p.rules)) return send(p, { t: "error", message: "Luật 1v1 đã đổi. Tải lại trang để đấu nhé." });
      if(room.players.length===2&&sameVersusOwner(room.players[0].owner,room.players[1].owner))return send(p,{t:'error',message:'Hai người cần dùng hai tài khoản khác nhau để đấu.'});
      if(room.players.some((a,i)=>safetySuspended(a.safetyOwner??a.owner??'versus:'+a.id)||room.players.slice(i+1).some(b=>safetyConflict(a.safetyOwner??a.owner??'versus:'+a.id,b.safetyOwner??b.owner??'versus:'+b.id))))return send(p,{t:'error',message:'Không thể bắt đầu do lựa chọn chặn hoặc hạn chế người chơi.'});
      p.ready = !!msg.ready;
      roomSnapshot(room);
      if (room.players.length === 2 && room.players.every((x) => x.ready && !x.disconnectedAt && x.ws.readyState===WebSocket.OPEN))
        startMatch(room);
      return;
    }
    case "answer": {
      const room = p.room;
      const run = p.run;
      if (!run || !acceptInput(p, msg) || !room) return;
      const now = Date.now();
      const value = String(msg.value ?? "");
      if (!/^\d{1,6}$/.test(value)) { inputAck(p, msg, false); return; }

      // PHẢN ĐÒN: ai đang bị dẫn trước (còn nhiều câu hơn đối thủ) thì chỉ cần 2 câu đúng liên tiếp để tấn công
      const rival = opponentOf(room, p);
      const pressured = !!rival && remaining(p) > remaining(rival);
      const o = applyAnswer(run, value, now - p.lastAnswerAt);
      p.lastAnswerAt = now;
      p.questionId++;
      inputAck(p, msg, true);
      if(room.combat){combatAction(room,p,o.ok,now);return;}
      const attack = o.ok ? attackFor(o.combo, pressured) : 0;

      if (attack > 0) {
        const opp = opponentOf(room, p);
        // Câu phạt luôn sang đối thủ; câu phạt của mình không tự mất đi
        if (opp) {
          opp.debt += attack;
          opp.received += attack;
        }
        p.sent += attack;
        broadcast(room, {
          t: "attack",
          from: p.id,
          amount: attack,
          cancelled: 0,
        });
      }

      if (remaining(p) <= 0) {
        liveSnapshot(room);
        endMatch(room, p, "finish");
        return;
      }
      if (run.exhausted) { cancelExhausted(room); return; }
      liveSnapshot(room);
      return;
    }
    case "skip": {
      const room = p.room;
      const run = p.run;
      if (!run || !acceptInput(p, msg) || !room) return;
      const now = Date.now();
      skipQuestion(run); // sang câu mới cùng độ khó, mất combo, không tiến thêm câu nào
      if (!room.combat&&run.exhausted) { cancelExhausted(room); return; }
      p.lastAnswerAt = now; p.questionId++;
      inputAck(p, msg, true);
      if(room.combat){combatAction(room,p,false,now);return;}
      liveSnapshot(room);
      return;
    }
    case "leave": {
      leaveRoom(p);
      return;
    }
  }
}

// ---------- khởi động ----------
// Một cổng duy nhất phục vụ cả hai việc: trang /health (để Railway kiểm tra server còn sống)
// và kết nối WebSocket của người chơi.
const http = createServer((req, res) => {
  if (researchRedirect(req,res)) return;
  if (req.url?.startsWith("/api/")) {
    void accountApi(req, res).catch(() => {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
    return;
  }
  if (req.url === "/admin") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(process.env.APP_ENV==='staging'?ADMIN_HTML.replace("'https://nham-nhanh.vercel.app/r/'","location.origin+'/r/'"):ADMIN_HTML);
    return;
  }
  if (req.url === "/health") {
    const database=healthStatus();
    res.writeHead(database.ready?200:503, { "content-type": "application/json",'cache-control':'no-store' });
    res.end(
      JSON.stringify({
        ok: true,
        environment:process.env.APP_ENV==='staging'?'staging':'production',
        storageReady,
        towerRules:RULESET.zen,
        versusRules:LEGACY_VERSUS_RULESET,versusExperiment:null,versusStudy:versusStudyHealth(),
        database,
        rooms: rooms.size,
        players: players.size,
      }),
    );
    return;
  }
  if(stagingWeb(req,res))return;
  res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
  res.end("Server Nhẩm Nhanh đang chạy.");
});
const wss = new WebSocketServer({ server: http, maxPayload: MAX_SOCKET_PAYLOAD, perMessageDeflate: false });
http.listen(PORT,()=>{if(PORT===0)console.log(`Kiểm thử ở cổng ${(http.address() as {port:number}).port}`);});

wss.on("connection", (ws) => {
  const acceptMessage = protectSocket(ws);
  attachGroup(ws);
  let p: Player = {
    id: randomBytes(6).toString("hex"),
    name: "Người chơi",
    owner: null,
    ws,
    alive: true,
    room: null,
    ready: false,
    wins: 0,
    run: null,
    debt: 0,
    sent: 0,
    received: 0,
    blocked: 0,
    lastAnswerAt: 0,
    questionId: 1, inputSeq: 0, rules: "",
  };
  players.add(p);
  send(p, { t: "welcome", id: p.id });

  ws.on("pong", () => (p.alive = true));
  ws.on("message", (data) => {
    if (!acceptMessage()) return;
    let msg: ClientMsg;
    try {
      msg = JSON.parse(String(data));
    } catch {
      return;
    }
    try {
      if (!msg || typeof msg !== "object" || typeof msg.t !== "string") return;
      if (msg.t.startsWith("g_")) {
        handleGroup(ws, msg as unknown as GroupClient);
        return;
      }
      if(p.ws!==ws)return;
      if(msg.t==='hello')p=identifyPlayer(p,msg);else handle(p, msg);
    } catch (err) {
      log("lỗi xử lý tin nhắn", err);
    }
  });
  ws.on("close", () => {
    if(p.ws!==ws)return;
    players.delete(p);
    disconnectPlayer(p);
  });
});

// Ngắt những kết nối đã chết (điện thoại mất mạng, tắt app...)
const heartbeat = setInterval(() => {
  for (const p of players) {
    if (!p.alive) {
      p.ws.terminate();
      continue;
    }
    p.alive = false;
    if (p.ws.readyState === WebSocket.OPEN) {
      try { p.ws.ping(); } catch { p.ws.terminate(); }
    }
  }
}, 15_000);

let stopping=false;
const shutdown=()=>{
 if(stopping)return;stopping=true;clearInterval(heartbeat);
 // Deploy không được biến một trận đang chơi thành chiến thắng do đối thủ rời.
 for(const room of rooms.values()){
  if(room.pendingTimer)clearTimeout(room.pendingTimer);room.pending=undefined;
  if(room.resultId)studyWrite(()=>endVersusStudy(room.resultId!,'server_update'));
  if(room.encounter)studyWrite(()=>closeVersusStudy(room.encounter!,'server_update'));
  broadcast(room,{t:'cancelled',reason:'server_update',message:'Máy chủ đang cập nhật. Trận này không tính thắng thua; hãy vào lại phòng.'});
  for(const player of room.players){player.room=null;player.run=null;}
 }
 for(const p of lobbySessions.values())forgetSession(p);
 rooms.clear();closeGroups();
 for(const p of players)p.ws.close(1012,'Máy chủ đang cập nhật');
 const force=setTimeout(()=>{for(const p of players)p.ws.terminate();closeStorage();process.exit(0);},8000);force.unref();
 http.close(()=>{clearTimeout(force);closeStorage();process.exit(0);});
};
process.once('SIGTERM',shutdown);process.once('SIGINT',shutdown);

const lanIps = Object.values(networkInterfaces())
  .flat()
  .filter((i) => i && i.family === "IPv4" && !i.internal)
  .map((i) => i!.address);

console.log(`\nServer Nhẩm Nhanh đang chạy ở cổng ${PORT}`);
lanIps.forEach((ip) => console.log(`  ws://${ip}:${PORT}`));
console.log("Để server chạy trong lúc chơi. Nhấn Ctrl + C để dừng.\n");
