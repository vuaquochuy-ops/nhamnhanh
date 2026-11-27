import {Platform} from 'react-native';
import {combatImpactText} from '../engine/combatFeedback';
import {energyGain,VERSUS_EXPERIMENT,type CombatEvent,type VersusArm} from '../engine/versusCombat';
import {duelAnswer,duelImpact} from '../audio/duel';
import { api } from '../account/api';
import { inputDiagnostic } from '../engine/engagement';
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { haptic } from '../audio/haptics';
import { Run } from '../engine/run';
import { COUNTDOWN_FROM, COUNTDOWN_STEP_MS, VERSUS_RULESET, LEGACY_VERSUS_RULESET } from '../engine/modes';
import { InputGuard, InputStamp } from '../engine/inputGuard';
import { VersusPrediction } from './versusPrediction';
import { Key, applyKey } from '../engine/useGame';
import type { BoardFeedback } from '../components/QuestionBoard';
import { InputStore } from '../engine/inputStore';
import { failureFeedback, answerFeedback } from '../audio/feedback';
import { play } from '../audio/sounds';
import type { ClientMsg, LivePlayer, ServerMsg } from './protocol';
import { serverUrl } from './serverUrl';
import { beginPlay, PlayTracking, track, setPlayIntent, visitorId } from '../account/track';

export type NetStatus = 'connecting' | 'online' | 'offline';
export type MatchPhase = 'none' | 'countdown' | 'playing' | 'ended';
export type RoomMsg = Extract<ServerMsg, { t: 'room' }>;
export type EndMsg = Extract<ServerMsg, { t: 'end' }>;

/** Hiệu ứng khi đẩy câu đi / bị đẩy câu sang / dùng đòn để trả nợ */
export interface AttackFx {
  id: number;
  /** sent: mình đẩy câu phạt sang · hit: mình bị đẩy · blocked: mình dùng đòn để đỡ hết câu phạt đang có */
  kind: 'sent' | 'hit' | 'blocked';
  amount: number;
  /** Khi mình tấn công: số câu phạt của chính mình được đỡ (triệt tiêu) trong cùng đòn */
  blocked: number;
}

/** Số lần tự kết nối lại trước khi hỏi người chơi */
const MAX_AUTO_RETRIES = 4;

const NO_FEEDBACK: BoardFeedback = { id: 0, kind: 'none', prevCombo: 0, milestone: false, points: 0, tier: -1, pop: null };

export function useVersus(getName: () => string) {
  const tracking = useRef<PlayTracking | null>(null);
  const match = useRef('');
  const leftRoom=useRef(false);
  const matchRules=useRef<string>(LEGACY_VERSUS_RULESET),arm=useRef<VersusArm>('legacy');
  const [combatFx,setCombatFx]=useState<{id:number;events:CombatEvent[];text?:string;noticeId?:number}>({id:0,events:[]});
  const combatEventId=useRef(0);
  const [energy,setEnergy]=useState(0);
  const energyPending=useRef<{seq:number;ok:boolean;combo:number}[]>([]);
  const energyBase=useRef(0);
  const updateEnergy=()=>{let e=energyBase.current;for(const c of energyPending.current)e=c.ok?(e+energyGain(c.combo))%100:Math.max(0,e-10);setEnergy(e);return e;};
  const meta=()=>({rules:matchRules.current,versusMeasure:VERSUS_EXPERIMENT,versusArm:arm.current,versusMatch:match.current});
  const lastResult = useRef('');
  const wsRef = useRef<WebSocket | null>(null);
  const myIdRef = useRef('');
  const [status, setStatus] = useState<NetStatus>('connecting');
  const [myId, setMyId] = useState('');
  const [room, setRoom] = useState<RoomMsg | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState<LivePlayer[]>([]);
  const [end, setEnd] = useState<EndMsg | null>(null);
  const [phase, setPhase] = useState<MatchPhase>('none');
  const phaseRef = useRef<MatchPhase>('none');
  const [countdown, setCountdown] = useState(COUNTDOWN_FROM);
  const [target, setTarget] = useState(20);
  const [attackFx, setAttackFx] = useState<AttackFx>({ id: 0, kind: 'sent', amount: 0, blocked: 0 });
  const [connectKey, setConnectKey] = useState(0);

  // Trạng thái ván đấu của chính mình được dự đoán ngay trên máy (không đợi server) cho mượt
  const run = useRef<Run | null>(null);
  const prediction = useRef<VersusPrediction | null>(null);
  const guard = useRef(new InputGuard()).current;
  const input = useRef('');
  const inputStore = useRef(new InputStore()).current;
  const feedback = useRef<BoardFeedback>(NO_FEEDBACK);
  const questionStartAt = useRef(0);
  const countdownTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [, force] = useReducer((x: number) => x + 1, 0);
  const getNameRef = useRef(getName);
  getNameRef.current = getName;

  const send = useCallback((msg: ClientMsg) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
  }, []);

  const setMatchPhase = (p: MatchPhase) => {
    phaseRef.current = p;
    setPhase(p);
  };

  const beginCountdown = useCallback(() => {
    if (countdownTimer.current) clearInterval(countdownTimer.current);
    let n = COUNTDOWN_FROM;
    setCountdown(n);
    setMatchPhase('countdown');
    countdownTimer.current = setInterval(() => {
      n -= 1;
      if (n > 0) {
        setCountdown(n);
        return;
      }
      if (countdownTimer.current) clearInterval(countdownTimer.current);
      questionStartAt.current = Date.now();
      tracking.current = beginPlay('versus',()=>({...meta(),correct:run.current?.correct,wrong:run.current?.wrong,skill:run.current?.question.skill,questionLevel:run.current?.level,questionD:run.current?.question.d}),match.current);
      setMatchPhase('playing');
      play('go');
      haptic('heavy');
    }, COUNTDOWN_STEP_MS);
  }, []);

  const handle = useCallback(
    (msg: ServerMsg) => {
      // Gói kết quả/phòng đã gửi trước khi rời có thể tới sau thao tác Bỏ cuộc.
      if(leftRoom.current&&['room','start','state','combat','attack','answer_ack','end','cancelled'].includes(msg.t))return;
      switch (msg.t) {
        case 'welcome':
          myIdRef.current = msg.id;
          setMyId(msg.id);
          return;
        case 'room':
          setEnd(current=>current&&msg.players.length===2&&msg.players.some(p=>!current.stats.some(s=>s.id===p.id))?null:current);
          setRoom(msg);
          setError(null);
          return;
        case 'start':
          if (![VERSUS_RULESET,LEGACY_VERSUS_RULESET].includes(msg.rules??'')) { setError('Luật 1v1 đã đổi. Tải lại trang để đấu nhé.'); return; }
          match.current=msg.resultId??String(msg.seed);matchRules.current=msg.rules!;arm.current=msg.arm??'legacy';energyPending.current=[];energyBase.current=0;setEnergy(0);combatEventId.current=0;setCombatFx({id:0,events:[]});
          prediction.current = new VersusPrediction(msg.seed, msg.matchId ?? msg.seed,msg.rules);
          run.current = prediction.current.run; guard.advance();
          input.current = '';
          inputStore.set('');
          feedback.current = NO_FEEDBACK;
          setTarget(msg.target);
          setLive([]);
          setEnd(null);
          beginCountdown();
          return;
        case 'answer_ack': {
          if(msg.matchId!==prediction.current?.matchId)return;
          if(!msg.accepted){energyPending.current=energyPending.current.filter(c=>c.seq!==msg.seq);updateEnergy();}
          if (prediction.current?.acknowledge(msg.seq, msg.accepted, msg.matchId)) {
            run.current = prediction.current.run;
            input.current = ''; inputStore.set(''); guard.advance(); force();
          }
          return;
        }
        case 'state': {
          setLive(msg.players);const mine=msg.players.find(p=>p.id===myIdRef.current);
          if(mine?.combat){energyBase.current=mine.combat.energy;energyPending.current=energyPending.current.filter(c=>c.seq>(mine.inputSeq??0));updateEnergy();}return;
        }
        case 'combat': {
          if(msg.eventId<=combatEventId.current)return;combatEventId.current=msg.eventId;
          const index=msg.players.findIndex(p=>p.id===myIdRef.current);
          const text=combatImpactText(msg.events,index,msg.players[index]?.combat?.hp??100,msg.players.find(p=>p.id!==myIdRef.current)?.combat?.hp??100);
          setCombatFx(old=>({id:msg.eventId,events:msg.events,text:text||old.text,noticeId:text?msg.eventId:old.noticeId}));setLive(msg.players);
          for(const e of msg.events){if(e.i===index){if(e.attack)duelImpact('shot',e.combo);if(e.heal)duelImpact('heal',e.combo);}else if(e.attack){duelImpact('hit',e.combo);haptic('heavy');}}
          return;
        }
        case 'attack': {
          const through = msg.amount - msg.cancelled;
          const mine = msg.from === myIdRef.current;
          if (mine) {
            play('attack');
            setAttackFx((f) => ({ id: f.id + 1, kind: 'sent', amount: through, blocked: 0 }));
          } else if (through > 0) {
            play('alarm');
            haptic('heavy');
            setAttackFx((f) => ({ id: f.id + 1, kind: 'hit', amount: through, blocked: 0 }));
          }
          return;
        }
        case 'end': {
          if(msg.resultId&&lastResult.current===msg.resultId)return;
          lastResult.current=msg.resultId??'';
          if (countdownTimer.current) clearInterval(countdownTimer.current);
          const mine=msg.stats.find(p=>p.id===myIdRef.current);
          if(msg.reason==='finish') tracking.current?.finish({...meta(),correct:mine?.correct,wrong:mine?.wrong,reason:msg.reason,versusHp:mine?.combat?.hp,versusDamage:mine?.combat?.damage,versusSelfDamage:mine?.combat?.selfDamage,versusHealed:mine?.combat?.healed,versusDangerMs:mine?.combat?.dangerMs,versusEscapes:mine?.combat?.escapes,versusDeficit:mine?.combat?.maxDeficit});
          else tracking.current?.quit('opponent_left');
          tracking.current=null;
          setEnd(msg);
          setMatchPhase('ended');
          const won = msg.winner === myIdRef.current;
          play(won ? 'win' : 'lose');
          haptic(won ? 'success' : 'warning');
          return;
        }
        case 'cancelled':
          if (countdownTimer.current) clearInterval(countdownTimer.current);
          tracking.current?.quit(msg.reason??'server_cancelled'); tracking.current=null;
          prediction.current=null; run.current=null;
          input.current=''; inputStore.set(''); guard.advance();
          setRoom(null); setEnd(null); setMatchPhase('none'); setError(msg.message);
          return;
        case 'error':
          setError(msg.message);
          return;
      }
    },
    [beginCountdown],
  );

  // Kết nối tới server. Mất kết nối thì tự thử lại vài lần (ví dụ lúc server vừa cập nhật),
  // quá số lần đó mới hiện nút "Thử lại".
  const attempts = useRef(0);
  useEffect(() => {
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let disposed = false;
    setStatus('connecting');
    const began=Date.now();
    let socket:WebSocket|null=null;
    let connectTimer:ReturnType<typeof setTimeout>|null=null;
    const connect=async()=>{
      let credential:string|undefined,safetyTicket:string|undefined;
      try{const identity=await api<{token:string;safetyTicket?:string}>('versus/identity',{visitor:await visitorId()}, {timeoutMs:2000});credential=identity.token;safetyTicket=identity.safetyTicket;}catch{/* Lịch sử tạm thiếu không chặn vào chơi. */}
      if(disposed)return;
      const ws=new WebSocket(serverUrl());socket=ws;wsRef.current=ws;
      connectTimer=setTimeout(()=>{attempts.current=MAX_AUTO_RETRIES;ws.close();},Math.max(1000,6000-(Date.now()-began)));
      ws.onopen=()=>{
        if(connectTimer)clearTimeout(connectTimer);
        if(disposed)return;
        attempts.current=0;
        ws.send(JSON.stringify({t:'hello',name:getNameRef.current(),rules:Platform.OS==='web'?VERSUS_RULESET:LEGACY_VERSUS_RULESET,credential,safetyTicket} satisfies ClientMsg));
        setStatus('online');
      };
      ws.onmessage=e=>{try{handle(JSON.parse(String(e.data)) as ServerMsg);}catch{/* Tin nhắn hỏng không làm ngắt trận. */}};
      ws.onclose=()=>{
        if(connectTimer)clearTimeout(connectTimer);
        if(disposed||wsRef.current!==ws)return;
        tracking.current?.quit('disconnect');tracking.current=null;
        setRoom(null);setMatchPhase('none');
        if(countdownTimer.current)clearInterval(countdownTimer.current);
        if(attempts.current<MAX_AUTO_RETRIES){attempts.current++;setStatus('connecting');retryTimer=setTimeout(()=>setConnectKey(k=>k+1),1200*attempts.current);}
        else setStatus('offline');
      };
    };
    void connect().catch(()=>{if(!disposed)setStatus('offline');});
    return () => {
      tracking.current?.quit('navigation');tracking.current=null;
      disposed = true;
      if(connectTimer)clearTimeout(connectTimer);
      wsRef.current = null;
      if (retryTimer) clearTimeout(retryTimer);
      socket?.close();
      if (countdownTimer.current) clearInterval(countdownTimer.current);
    };
  }, [connectKey, handle]);

  const hello = () => send({ t: 'hello', name: getNameRef.current(), rules: Platform.OS==='web'?VERSUS_RULESET:LEGACY_VERSUS_RULESET });

  const create = useCallback(() => {
    leftRoom.current=false;
    hello();
    setPlayIntent('versus','versus');send({ t: 'create' });track('room_create','versus');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [send]);

  const join = useCallback(
    (code: string) => {
      leftRoom.current=false;
      hello();
      setPlayIntent('versus','versus');send({ t: 'join', code });track('room_join','versus');
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [send],
  );

  const setReady = useCallback((ready: boolean) => send({ t: 'ready', ready }), [send]);

  const leave = useCallback(() => {
    leftRoom.current=true;
    tracking.current?.quit('leave');tracking.current=null;
    if(countdownTimer.current)clearInterval(countdownTimer.current);
    send({ t: 'leave' });
    setRoom(null);
    setEnd(null);
    prediction.current=null;run.current=null;input.current='';inputStore.set('');guard.advance();
    setMatchPhase('none');
  }, [send]);

  const retry = useCallback(() => {
    attempts.current = 0;
    setConnectKey((k) => k + 1);
  }, []);

  const press = useCallback(
    (key: Key, stamp?: InputStamp) => {
      if (!guard.accepts(stamp)) return;
      const r = run.current;
      if (phaseRef.current !== 'playing' || !r || r.exhausted || !prediction.current || wsRef.current?.readyState !== WebSocket.OPEN) return;
      inputDiagnostic('acceptedInputs');
      if (/^[0-9]$/.test(key)) tracking.current?.firstInput();
      const res = applyKey(input.current, key, String(r.question.answer).length);
      input.current = res.input;
      inputStore.set(res.input);
      if (res.submit === null) return; // chỉ ô đáp án vẽ lại
      {
        const question={...r.question},level=r.level;
        const now = Date.now(), answerText = `${r.question.text} = ${r.question.answer}`;
        const { outcome: o, command: c } = prediction.current.answer(res.submit, now - questionStartAt.current);
        const energyDelta=o.ok?energyGain(o.combo):-Math.min(10,updateEnergy());
        if(matchRules.current===VERSUS_RULESET){duelAnswer(o);energyPending.current.push({seq:c.seq,ok:o.ok,combo:o.combo});updateEnergy();}else answerFeedback(o); tracking.current?.answer(o.ok,o.combo,o.prevCombo,true,{ms:now-questionStartAt.current,skill:question.skill,level,d:question.d});
        send({ t: 'answer', value: res.submit, seq: c.seq, questionId: c.questionId, questionText: c.questionText, matchId: prediction.current.matchId });
        feedback.current = {
          id: feedback.current.id + 1,
          kind: o.ok ? 'correct' : 'wrong', reason: o.ok ? undefined : 'wrong', answer: o.ok ? undefined : answerText, penalty: o.ok ? undefined : matchRules.current===VERSUS_RULESET?`−4 máu${energyDelta<0?` · −${-energyDelta} lực`:''}`:'MẤT CHUỖI',
          advanced: true,
          prevCombo: o.prevCombo,
          milestone: o.milestone,
          points: 0,energyDelta,
          tier: o.tier,
          pop: null,
        };
        questionStartAt.current = now; guard.advance();
      }
      force();
    },
    [send],
  );

  /** Bỏ qua câu: sang câu mới, mất combo (và năng lượng tấn công), không được tính là đã giải */
  const skip = useCallback((stamp?: InputStamp) => {
    if (!guard.accepts(stamp)) return;
    const r = run.current;
    if (phaseRef.current !== 'playing' || !r || r.exhausted || !prediction.current || wsRef.current?.readyState !== WebSocket.OPEN) return;
    const question={...r.question},level=r.level;
    const { outcome: o, command: c } = prediction.current.skip();
    const energyDelta=-Math.min(10,updateEnergy());
    if(matchRules.current===VERSUS_RULESET){duelAnswer({ok:false,combo:0,prevCombo:o.prevCombo,milestone:false},'skip');energyPending.current.push({seq:c.seq,ok:false,combo:0});updateEnergy();}else failureFeedback(o.prevCombo,'skip'); tracking.current?.answer(false,0,o.prevCombo,true,{outcome:'skip',ms:Date.now()-questionStartAt.current,skill:question.skill,level,d:question.d});
    input.current = '';
    inputStore.set('');
    send({ t: 'skip', seq: c.seq, questionId: c.questionId, questionText: c.questionText, matchId: prediction.current.matchId });
    feedback.current = {
      id: feedback.current.id + 1,
      kind: 'skip', reason: 'skip', penalty: matchRules.current===VERSUS_RULESET?`−4 máu${energyDelta<0?` · −${-energyDelta} lực`:''}`:'MẤT CHUỖI',
      prevCombo: o.prevCombo,
      milestone: false,
      points: 0,energyDelta,
      tier: -1,
      pop: null,
    };
    questionStartAt.current = Date.now(); guard.advance();
    force();
  }, [send]);

  return {
    skip,
    status,
    myId,
    room,
    error,
    clearError: () => setError(null),
    live,
    end,
    phase,
    countdown,
    target,
    energy,combatFx,rules:matchRules.current,
    attackFx,
    run: run.current,
    input: input.current,
    inputVersion: guard.version,
    inputStore,
    feedback: feedback.current,
    create,
    join,
    setReady,
    leave,
    retry,
    press,
  };
}
