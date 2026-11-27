import {api} from '../account/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {isOff} from '../debug';
import { groupFlow } from '../group/telemetry';
import { inputDiagnostic } from '../engine/engagement';
import { useEffect, useRef, useState } from "react";
import { GroupClient, GroupServer, GroupSnapshot } from "./groupProtocol";
import { GROUP_RULESET } from '../engine/modes';
import { GroupPrediction } from './groupPrediction';
import { InputGuard, InputStamp } from '../engine/inputGuard';
import { GROUP_DURATION_MS, compareRacers } from '../engine/group';
import { serverUrl } from "./serverUrl";
import { InputStore } from "../engine/inputStore";
import { Key, applyKey } from "../engine/useGame";
import { answerFeedback, failureFeedback } from '../audio/feedback';
import { FeedbackGate } from '../engine/feelMetrics';
import { play } from "../audio/sounds";
import { beginGroupPlay, PlayTracking, track,trackResultView, setPlayIntent } from "../account/track";
import type { BoardFeedback } from "../components/QuestionBoard";
const CONNECT_TIMEOUT_MS = 6000;
const MAX_CONNECT_RETRIES = 3;
type PendingJoin = { code: string; name: string };
export function useGroup(name: string) {
  const tracking = useRef<PlayTracking | null>(null);
  const trackedMatch = useRef(0);
  const startTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelPlay = (reason: string) => {
    if (startTimer.current) clearTimeout(startTimer.current);
    startTimer.current = null; tracking.current?.quit(reason); tracking.current = null;
  };
  const ws = useRef<WebSocket | null>(null);
  const [myId, setId] = useState("");
  const idRef = useRef("");
  const [freshFinal,setFreshFinal]=useState<string|null>(null);
  const [room, setRoom] = useState<GroupSnapshot | null>(null);
  // Giữ bản server riêng; render không được ghi đè nó bằng bản dự đoán.
  const roomRef = useRef<GroupSnapshot | null>(null);
  const prediction = useRef(new GroupPrediction()).current;
  const guard = useRef(new InputGuard()).current;
  const [status, setStatus] = useState<"connecting" | "online" | "offline">("connecting");
  const [error, setError] = useState("");
  const [timeoutFx,setTimeoutFx]=useState<string|null>(null);
  const [key, setKey] = useState(0);
  const [joining, setJoining] = useState(false);
  const pendingJoin = useRef<PendingJoin | null>(null);
  const dispatchJoin = useRef<(() => void) | null>(null);
  const attempts = useRef(0);
  const statusRef = useRef(status);
  statusRef.current = status;
  const clearJoin = () => { pendingJoin.current = null; setJoining(false); };
  const offset = useRef(0);
  const reconnectTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const disconnectAt=useRef(0),leaving=useRef(false),identified=useRef(false);
  const savedCode=useRef(''),tokenRef=useRef(''),loadedCredentials=useRef(false),resuming=useRef(false);
  const restoreRoom=useRef(true);
  const resultsSeen=useRef(new Set<string>());
  const [errorCode,setErrorCode]=useState<'not_found'|'full'|'blocked'|undefined>();
  const [credentials]=useState(()=>Promise.all([AsyncStorage.getItem('group:credential:v1'),AsyncStorage.getItem('group:room:v1')]).catch(()=>[null,null]));
  const trackingSnapshot=()=>{const r=roomRef.current,mine=r?.racers.find(x=>x.id===idRef.current);return {correct:mine?.correct,wrong:mine?.wrong,score:mine?.score,skill:mine?.question.skill,questionLevel:mine?.question.diff,questionD:mine?.question.d,groupMeasure:'group-session-v1',groupSession:r?.session?.id,groupRound:r?.session?r.session.id+':'+r.startAt:undefined,groupRoundNo:(r?.session?.rounds??0)+(r?.status==='playing'?1:0)};};
  const trackingKey=(r:GroupSnapshot)=>'group:play:'+r.session?.id+':'+r.startAt+':'+idRef.current;

  const input = useRef("");
  const store = useRef(new InputStore()).current;
  const feedback = useRef<BoardFeedback>({ id: 0, kind: "none", prevCombo: 0, milestone: false, points: 0, tier: -1, pop: null });
  const effects = useRef(new FeedbackGate()).current;
  const confirmedFeedback=useRef<{match:string;id:number}|null>(null);
  const publish = (msg: GroupSnapshot) => {
    const old = prediction.racer && { ...prediction.racer };
    const server = msg.racers.find(p => p.id === idRef.current);
    if(server){
      const match=`${msg.code}:${msg.startAt}`,before=confirmedFeedback.current;
      if(before?.match===match&&server.feedbackId>before.id&&server.feedback==='timeout')setTimeoutFx(`${match}:${server.feedbackId}`);
      if(!before||before.match!==match||server.feedbackId>before.id)confirmedFeedback.current={match,id:server.feedbackId};
    }
    const p = server ? prediction.sync(server, msg.status === 'ended') : null;
    if (p && (p.questionId !== old?.questionId || p.question.text !== old?.question.text)) {
      input.current = ''; store.set(''); guard.advance();
    }
    if (p && old && (p.feedbackId !== old?.feedbackId || p.feedback !== old?.feedback) && (p.feedback === 'none' || effects.accept(`${msg.startAt}:${p.feedbackId}`))) {
      const ok = p.feedback === 'correct';
      if (p.feedback !== 'none') {
        if (ok) answerFeedback({ok:true,combo:p.combo,prevCombo:old?.combo??0,milestone:p.combo%5===0});
        else failureFeedback(old?.combo??0,p.feedback as 'wrong'|'skip'|'timeout',{deferImpact:p.feedback==='timeout'&&!isOff('fx')});
        tracking.current?.answer(ok,p.combo,old?.combo??0,p.feedback !== 'timeout',{outcome:p.feedback as 'correct'|'wrong'|'skip'|'timeout',ms:old?Math.max(0,Date.now()+offset.current-old.questionAt):0,skill:old?.question.skill,level:old?.question.diff,d:old?.question.d});
      }
      feedback.current = {
        id: feedback.current.id + 1,
        kind: ok ? 'correct' : p.feedback === 'none' ? 'none' : p.feedback === 'skip' ? 'skip' : 'wrong',
        reason: p.feedback === 'wrong' || p.feedback === 'skip' || p.feedback === 'timeout' ? p.feedback : undefined, answer: ok ? undefined : p.lastAnswer, penalty: ok ? undefined : '−1 ❤️',
        advanced: p.questionId !== old?.questionId || p.question.text !== old?.question.text,
        prevCombo: old?.combo ?? 0, milestone: ok && p.combo % 5 === 0,
        points: p.points, tier: 1,
        pop: p.feedback === 'none' ? null : { text: ok ? `+${p.points} điểm` : `${p.feedback === 'timeout' ? 'NGU' : p.feedback === 'skip' ? 'Bỏ qua' : 'Sai'} · −1 ❤️ · ${p.lastAnswer}`, bad: !ok },
      };

    }
    const racers = msg.racers.map(x => x.id === p?.id ? p : x).sort(compareRacers);
    setRoom({ ...msg, confirmedOrder:msg.racers.map(p=>p.id),racers });
  };
  useEffect(()=>()=>{
    pendingJoin.current=null;
    cancelPlay('navigation');
    if(ws.current?.readyState===WebSocket.OPEN)ws.current.send(JSON.stringify({t:'g_leave'}));
    void AsyncStorage.removeItem('group:room:v1').catch(()=>{});
  },[]);
  useEffect(() => {
    let disposed = false, failed = false, joinSent = false;
    setStatus("connecting");setError('');setErrorCode(undefined);identified.current=false;leaving.current=false;

    const safetyIdentity=api<{ticket:string}>('safety/socket-ticket',{}, {timeoutMs:2000}).then(r=>r.ticket).catch(()=>undefined);
    const socket = new WebSocket(serverUrl()); ws.current = socket;
    const active = () => !disposed && !failed && ws.current === socket;
    const connectionFailed = (code?: number) => {
      if (!active() || leaving.current) return;
      failed=true;identified.current=false;resuming.current=false;
      ws.current=null;dispatchJoin.current=null;
      clearTimeout(connectTimer);
      socket.close();
      if(code===4001){clearJoin();cancelPlay('disconnect');setStatus('offline');setError('Phòng đang mở ở tab khác.');return;}
      prediction.reset();guard.advance();input.current='';store.set('');
      if(!disconnectAt.current){disconnectAt.current=Date.now();groupFlow('reconnect',roomRef.current);}
      const canRetry = savedCode.current
        ? Date.now()-disconnectAt.current<15000
        : attempts.current<MAX_CONNECT_RETRIES;
      if(canRetry){
        const delay=savedCode.current?1000:1000*(++attempts.current);
        setStatus('connecting');
        setError(roomRef.current?'Đang nối lại phòng… Đồng hồ trận vẫn chạy.':'');
        reconnectTimer.current=setTimeout(()=>setKey(x=>x+1),delay);
      }else{
        cancelPlay('disconnect');setStatus('offline');
        setError(roomRef.current?'Chưa nối lại được. Tổng điểm buổi vẫn được giữ.':'Chưa kết nối được với phòng. Hãy thử lại.');
      }
    };
    // Deadline covers socket open, identity and room acknowledgement, not just TCP open.
    let connectTimer = setTimeout(connectionFailed, CONNECT_TIMEOUT_MS);
    const sendJoin = () => {
      const pending=pendingJoin.current;
      if(!active()||socket.readyState!==WebSocket.OPEN||!identified.current||resuming.current||!pending||joinSent)return;
      joinSent=true;
      clearTimeout(connectTimer);
      connectTimer=setTimeout(connectionFailed,CONNECT_TIMEOUT_MS);
      socket.send(JSON.stringify({t:'g_join',name:pending.name,code:pending.code,rules:GROUP_RULESET}));
    };
    dispatchJoin.current=sendJoin;
    socket.onopen = async () => {
      const [[token,code],safetyTicket]=await Promise.all([credentials,safetyIdentity]);
      if(!active()||socket.readyState!==WebSocket.OPEN)return;
      if(!loadedCredentials.current){savedCode.current=pendingJoin.current||!restoreRoom.current?'':code??'';tokenRef.current=token??'';loadedCredentials.current=true;}
      socket.send(JSON.stringify({t:'g_identify',token:tokenRef.current||undefined,throne:true,safetyTicket}));
    };
    socket.onmessage = e => {
      if (!active()) return;
      let msg: GroupServer;
      try { msg = JSON.parse(String(e.data)); } catch { return; }
      if(msg.t==='g_identity'){
        if(identified.current)return;
        tokenRef.current=msg.token;idRef.current=msg.id;setId(msg.id);identified.current=true;
        setError('');setErrorCode(undefined);
        void AsyncStorage.setItem('group:credential:v1',msg.token).catch(()=>{});
        if(pendingJoin.current)sendJoin();
        else if(savedCode.current){resuming.current=true;socket.send(JSON.stringify({t:'g_resume',code:savedCode.current}));}
        else {clearTimeout(connectTimer);attempts.current=0;disconnectAt.current=0;setStatus('online');}
        return;
      }
      if(msg.t==='g_left'){setRoom(null);roomRef.current=null;savedCode.current='';return;}

      if (msg.t === 'g_error') {
        clearTimeout(connectTimer);
        joinSent=false;
        setError(msg.message);setErrorCode(msg.code);setStatus('online');
        if(resuming.current){resuming.current=false;cancelPlay('disconnect');setRoom(null);roomRef.current=null;groupFlow('reconnect_failed');savedCode.current='';void AsyncStorage.removeItem('group:room:v1').catch(()=>{});if(pendingJoin.current){setError('');setErrorCode(undefined);setStatus('connecting');sendJoin();}}
        else clearJoin();
        attempts.current=0;disconnectAt.current=0;
      }
      if (msg.t !== 'g_state') return;
      if (msg.rules !== GROUP_RULESET) { clearTimeout(connectTimer);clearJoin();setStatus('online');setError('Luật chơi đã đổi. Tải lại game để đấu nhóm nhé!'); return; }
      if(pendingJoin.current&&msg.code!==pendingJoin.current.code){resuming.current=false;sendJoin();return;}
      clearTimeout(connectTimer);clearJoin();joinSent=false;attempts.current=0;
      const wasResuming=resuming.current,wasDisconnected=!!disconnectAt.current;resuming.current=false;
      if(msg.session?.closed&&!roomRef.current?.session?.closed&&roomRef.current?.session?.id===msg.session.id&&!wasResuming&&!wasDisconnected){setFreshFinal(msg.session.closed.id);groupFlow('finalized',msg,{groupFinal:msg.session.closed.id,groupThroneVersion:msg.session.closed.version});}
      if(disconnectAt.current||wasResuming){groupFlow('resumed',msg);disconnectAt.current=0;}
      setStatus('online');savedCode.current=msg.code;
      void AsyncStorage.setItem('group:room:v1',msg.code).catch(()=>{});
      if (!roomRef.current&&!wasResuming){groupFlow('joined',msg,{groupView:msg.status==='playing'&&!msg.racers.some(p=>p.id===idRef.current)?'spectator':'participant'});}
      if(roomRef.current?.session&&msg.session&&roomRef.current.session.id!==msg.session.id)groupFlow('reset',msg);
      if (!roomRef.current || msg.startAt !== roomRef.current.startAt || msg.code !== roomRef.current.code) {
        offset.current = msg.now - Date.now();
        effects.reset(); prediction.reset();confirmedFeedback.current=null;setTimeoutFx(null); input.current = ''; store.set(''); guard.advance();
      }
      const result=msg.session?.last;
      if(msg.status==='ended'&&result&&!resultsSeen.current.has(result.id)){
        resultsSeen.current.add(result.id);
        if(result.winner&&result.reason!=='cancelled'&&result.reason!=='all_dead')play(result.winner===idRef.current?'win':'lose');
        const mine=result.players.find(p=>p.id===idRef.current);
        groupFlow('result',msg,{groupView:mine?'participant':'spectator',groupCopy:result.headline.id,groupPlace:mine?.place??0,groupAward:mine?.award??0,groupTotal:msg.session?.standings.find(p=>p.id===idRef.current)?.points??0});
      }
      if (msg.status === 'playing' && msg.racers.some(p=>p.id===idRef.current) && msg.startAt !== trackedMatch.current && !startTimer.current) {
        startTimer.current = setTimeout(async () => {
          startTimer.current = null;
          const current = roomRef.current;
          if (!current || current.status !== 'playing' || current.startAt !== msg.startAt) return;
          trackedMatch.current = msg.startAt;
          const resumed=await beginGroupPlay(trackingSnapshot,msg.code+':'+msg.startAt,trackingKey(msg));
          if(!disposed&&roomRef.current?.status==='playing'&&roomRef.current.startAt===msg.startAt)tracking.current=resumed;
          else resumed?.quit('navigation');
        }, Math.max(0, msg.startAt - msg.now));
      }
      if (msg.status === 'lobby' && roomRef.current?.status === 'playing') cancelPlay('question_pool_exhausted');
      roomRef.current = msg; publish(msg); setError('');setErrorCode(undefined);
      if (msg.status === 'ended') {
        if (startTimer.current) clearTimeout(startTimer.current); startTimer.current = null;
        const mine = msg.racers.find(x => x.id === idRef.current);
        if(msg.reason==='cancelled')tracking.current?.quit('cancelled');
        else if(msg.session?.last?.players.find(p=>p.id===idRef.current)?.left)tracking.current?.quit('disconnect');
        else tracking.current?.finish({ correct: mine?.correct, wrong: mine?.wrong, score: mine?.score, reason: msg.reason });
        tracking.current = null;
        // Trang tải lại sau khi server chốt ván: khép đúng play cũ, không tạo start giả cho khách xem.
        if(mine&&trackedMatch.current!==msg.startAt){
          trackedMatch.current=msg.startAt;
          void beginGroupPlay(trackingSnapshot,msg.code+':'+msg.startAt,trackingKey(msg),true).then(old=>{
            if(msg.reason==='cancelled')old?.quit('cancelled');
            else if(msg.session?.last?.players.find(p=>p.id===idRef.current)?.left)old?.quit('disconnect');
            else old?.finish({correct:mine.correct,wrong:mine.wrong,score:mine.score,reason:msg.reason});
            if(!disposed)trackResultView('group');
          });
        }
      }
    };
    socket.onclose = event => {
      connectionFailed(event.code);
    };
    return()=>{
      clearTimeout(connectTimer);disposed=true;
      if(reconnectTimer.current)clearTimeout(reconnectTimer.current);
      if(dispatchJoin.current===sendJoin)dispatchJoin.current=null;
      socket.close();if(ws.current===socket)ws.current=null;
    };
  }, [key, store]);
  const send = (msg: GroupClient) => {
    if (ws.current?.readyState !== WebSocket.OPEN) return false;
    ws.current.send(JSON.stringify(msg)); return true;
  };
  const canInput = (stamp?: InputStamp) => {
    const r = roomRef.current, p = prediction.racer;
    return guard.accepts(stamp) && ws.current?.readyState === WebSocket.OPEN && r?.status === 'playing' && Date.now() + offset.current >= r.startAt && Date.now() + offset.current < r.startAt + GROUP_DURATION_MS && !r.reason && !!p?.hearts && !p.poolExhausted && p.finishedAt === null;
  };
  const submit = (value?: string) => {
    const r = roomRef.current!;
    const old = prediction.racer && { ...prediction.racer };
    const c = prediction.enqueue(value, Date.now() + offset.current);
    // publish đối chiếu với câu trước khi dự đoán để xóa ô nhập và phát hiệu ứng đúng một lần.
    prediction.racer = old;
    publish(r);
    send(value === undefined ? { t: 'g_skip', seq: c.seq, questionId: c.questionId, questionText: c.questionText, startAt: r.startAt } : { t: 'g_answer', value, seq: c.seq, questionId: c.questionId, questionText: c.questionText, startAt: r.startAt });
  };
  const press = (key: Key, stamp?: InputStamp) => {
    if (!canInput(stamp)) return;
    const p = prediction.racer!;
    inputDiagnostic('acceptedInputs');
    if (/^[0-9]$/.test(key)) tracking.current?.firstInput();
    const res = applyKey(input.current, key, String(p.question.answer).length);
    input.current = res.input; store.set(res.input);
    if (res.submit !== null) submit(res.submit);
  };
  const skip = (stamp?: InputStamp) => { if (canInput(stamp)) submit(); };
  const retry = () => {
    if(reconnectTimer.current)clearTimeout(reconnectTimer.current);
    // Invalidate synchronously: late events from an old attempt cannot join a cancelled room.
    const socket=ws.current;ws.current=null;identified.current=false;dispatchJoin.current=null;
    socket?.close();resuming.current=false;leaving.current=false;
    disconnectAt.current=0;attempts.current=0;setError('');setErrorCode(undefined);setStatus('connecting');setKey(x=>x+1);
  };
  const join = (code: string) => {
    if(pendingJoin.current||!/^\d{6}$/.test(code)||!name.trim())return;
    leaving.current=false;restoreRoom.current=false;savedCode.current='';
    void AsyncStorage.removeItem('group:room:v1').catch(()=>{});
    pendingJoin.current={code,name};setJoining(true);setError('');setErrorCode(undefined);
    groupFlow('join_attempt');setPlayIntent('group','group');track('room_join','group');
    if(statusRef.current==='offline'||!ws.current||!dispatchJoin.current)retry();
    else {setStatus('connecting');dispatchJoin.current?.();}
  };
  const cancelJoin = () => {
    clearJoin();restoreRoom.current=false;savedCode.current='';
    void AsyncStorage.removeItem('group:room:v1').catch(()=>{});
    if(ws.current?.readyState===WebSocket.OPEN)ws.current.send(JSON.stringify({t:'g_leave'}));
    retry();
  };
  const leave = () => {
    const needsReconnect=!!pendingJoin.current||ws.current?.readyState!==WebSocket.OPEN;
    clearJoin();restoreRoom.current=false;
    leaving.current=true;savedCode.current='';void AsyncStorage.removeItem('group:room:v1').catch(()=>{});
    if(reconnectTimer.current)clearTimeout(reconnectTimer.current);
    cancelPlay('leave'); send({ t: 'g_leave' }); prediction.reset(); guard.advance();
    setTimeoutFx(null);
    setRoom(null); roomRef.current = null; input.current = ''; store.set('');
    if(needsReconnect)retry();
  };
  return {
    myId, room, freshFinal, status, error, joining, cancelJoin, inputStore: store, input: input.current, inputVersion: guard.version,
    feedback: feedback.current,timeoutFx, press, skip, leave, serverOffset: offset.current, now: () => Date.now() + offset.current,
    create: () => { if(pendingJoin.current)return;leaving.current=false;setPlayIntent('group','group');track('room_create', 'group'); send({ t: 'g_create', name, rules: GROUP_RULESET }); },
    join,
    errorCode,
    ready:(ready:boolean)=>{groupFlow(ready?'ready':'unready',roomRef.current);return send({t:'g_ready',ready});},
    participate:(playing:boolean)=>{groupFlow(playing?'queue':'sit_out',roomRef.current);return send({t:'g_participate',playing});},
    closeSession:(confirm:boolean)=>{groupFlow(confirm?'close_vote':'close_cancel',roomRef.current);return roomRef.current?.session&&send({t:'g_close',sessionId:roomRef.current.session.id,confirm});},
    reset:(confirm:boolean)=>{groupFlow('reset_vote',roomRef.current);return roomRef.current?.session&&send({t:'g_reset',sessionId:roomRef.current.session.id,confirm});},
    retry,
  };
}
