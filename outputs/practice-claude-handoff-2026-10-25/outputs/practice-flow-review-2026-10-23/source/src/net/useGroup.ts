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
  const offset = useRef(0);
  const reconnectTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const disconnectAt=useRef(0),leaving=useRef(false),identified=useRef(false);
  const savedCode=useRef(''),tokenRef=useRef(''),loadedCredentials=useRef(false),resuming=useRef(false);
  const resultsSeen=useRef(new Set<string>());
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
    cancelPlay('navigation');
    if(ws.current?.readyState===WebSocket.OPEN)ws.current.send(JSON.stringify({t:'g_leave'}));
    void AsyncStorage.removeItem('group:room:v1').catch(()=>{});
  },[]);
  useEffect(() => {
    let disposed = false;
    setStatus("connecting");identified.current=false;leaving.current=false;

    const safetyIdentity=api<{ticket:string}>('safety/socket-ticket',{}, {timeoutMs:2000}).then(r=>r.ticket).catch(()=>undefined);
    const socket = new WebSocket(serverUrl()); ws.current = socket;
    const connectTimer = setTimeout(() => socket.close(), 6000);
    socket.onopen = async () => {
      clearTimeout(connectTimer);
      const [[token,code],safetyTicket]=await Promise.all([credentials,safetyIdentity]);
      if(disposed||socket.readyState!==WebSocket.OPEN)return;
      if(!loadedCredentials.current){savedCode.current=code??'';tokenRef.current=token??'';loadedCredentials.current=true;}
      if(disposed||socket.readyState!==WebSocket.OPEN)return;
      socket.send(JSON.stringify({t:'g_identify',token:tokenRef.current||undefined,throne:true,safetyTicket}));
    };
    socket.onmessage = e => {
      if (disposed) return;
      let msg: GroupServer;
      try { msg = JSON.parse(String(e.data)); } catch { return; }
      if(msg.t==='g_identity'){
        tokenRef.current=msg.token;idRef.current=msg.id;setId(msg.id);identified.current=true;
        void AsyncStorage.setItem('group:credential:v1',msg.token).catch(()=>{});
        if(savedCode.current){resuming.current=true;socket.send(JSON.stringify({t:'g_resume',code:savedCode.current}));}
        else setStatus('online');
        return;
      }
      if(msg.t==='g_left'){setRoom(null);roomRef.current=null;savedCode.current='';return;}

      if (msg.t === 'g_error') {
        setError(msg.message);setStatus('online');
        if(resuming.current){resuming.current=false;cancelPlay('disconnect');setRoom(null);roomRef.current=null;groupFlow('reconnect_failed');savedCode.current='';void AsyncStorage.removeItem('group:room:v1').catch(()=>{});}
      }
      if (msg.t !== 'g_state') return;
      if (msg.rules !== GROUP_RULESET) { setError('Luật chơi đã đổi. Tải lại game để đấu nhóm nhé!'); return; }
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
      roomRef.current = msg; publish(msg); setError('');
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
      clearTimeout(connectTimer);
      if(disposed||leaving.current)return;
      if(event.code===4001){cancelPlay('disconnect');setStatus('offline');setError('Phòng đang mở ở tab khác.');return;}
      prediction.reset();guard.advance();input.current='';store.set('');
      if(!disconnectAt.current){disconnectAt.current=Date.now();groupFlow('reconnect',roomRef.current);}
      if(Date.now()-disconnectAt.current<15000&&savedCode.current){
        setStatus('connecting');setError('Đang nối lại phòng… Đồng hồ trận vẫn chạy.');
        reconnectTimer.current=setTimeout(()=>setKey(x=>x+1),1000);
      }else{
        cancelPlay('disconnect');setStatus('offline');setError('Chưa nối lại được. Tổng điểm buổi vẫn được giữ.');
      }
    };
    return()=>{
      clearTimeout(connectTimer);disposed=true;
      if(reconnectTimer.current)clearTimeout(reconnectTimer.current);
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
  const leave = () => {
    leaving.current=true;savedCode.current='';void AsyncStorage.removeItem('group:room:v1').catch(()=>{});
    if(reconnectTimer.current)clearTimeout(reconnectTimer.current);
    cancelPlay('leave'); send({ t: 'g_leave' }); prediction.reset(); guard.advance();
    setTimeoutFx(null);
    setRoom(null); roomRef.current = null; input.current = ''; store.set('');
  };
  return {
    myId, room, freshFinal, status, error, inputStore: store, input: input.current, inputVersion: guard.version,
    feedback: feedback.current,timeoutFx, press, skip, leave, serverOffset: offset.current, now: () => Date.now() + offset.current,
    create: () => { leaving.current=false;setPlayIntent('group','group');track('room_create', 'group'); send({ t: 'g_create', name, rules: GROUP_RULESET }); },
    join: (code: string) => { leaving.current=false;groupFlow('join_attempt');setPlayIntent('group','group');track('room_join', 'group'); send({ t: 'g_join', name, code, rules: GROUP_RULESET }); },
    ready:(ready:boolean)=>{groupFlow(ready?'ready':'unready',roomRef.current);return send({t:'g_ready',ready});},
    participate:(playing:boolean)=>{groupFlow(playing?'queue':'sit_out',roomRef.current);return send({t:'g_participate',playing});},
    closeSession:(confirm:boolean)=>{groupFlow(confirm?'close_vote':'close_cancel',roomRef.current);return roomRef.current?.session&&send({t:'g_close',sessionId:roomRef.current.session.id,confirm});},
    reset:(confirm:boolean)=>{groupFlow('reset_vote',roomRef.current);return roomRef.current?.session&&send({t:'g_reset',sessionId:roomRef.current.session.id,confirm});},
    retry:()=>{disconnectAt.current=0;setKey(x=>x+1);},
  };
}
