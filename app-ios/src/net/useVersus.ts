import {RANKED_RULESET,LEGACY_RANKED_RULESET,type RankedCard} from '../engine/ranked';
import {readEntrySession, loadEntrySession, saveEntrySession, onEntrySessionInvalidated} from './versusEntrySession';
import {AppState, Platform} from 'react-native';
import {combatImpactText} from '../engine/combatFeedback';
import {energyGain, VERSUS_EXPERIMENT, type CombatEvent, type VersusArm} from '../engine/versusCombat';
import {duelAnswer, duelImpact} from '../audio/duel';
import {api} from '../account/api';
import {inputDiagnostic} from '../engine/engagement';
import {useCallback, useEffect, useReducer, useRef, useState} from 'react';
import {haptic} from '../audio/haptics';
import {Run} from '../engine/run';
import {COUNTDOWN_FROM, COUNTDOWN_STEP_MS, VERSUS_RULESET, LEGACY_VERSUS_RULESET} from '../engine/modes';
import {InputGuard, InputStamp} from '../engine/inputGuard';
import {VersusPrediction} from './versusPrediction';
import {Key, applyKey} from '../engine/useGame';
import {type BoardFeedback} from '../components/QuestionBoard';
import {InputStore} from '../engine/inputStore';
import {failureFeedback, answerFeedback} from '../audio/feedback';
import {play} from '../audio/sounds';
import {type ClientMsg, type LivePlayer, type ServerMsg} from './protocol';
import {serverUrl} from './serverUrl';
import {beginPlay, PlayTracking, track, trackEngagement, setPlayIntent, optionalVisitorId, trackingDevice} from '../account/track';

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
const ENTRY_TIMEOUT_MS=6000;
type EntryIntent={kind:'create';requestId:string;name:string;sent?:boolean}|{kind:'join';code:string;name:string;joinVia:'link'|'code'};

const NO_FEEDBACK: BoardFeedback = { id: 0, kind: 'none', prevCombo: 0, milestone: false, points: 0, tier: -1, pop: null };

export function useVersus(getName: () => string, options?:{ranked?:boolean}) {
  const tracking = useRef<PlayTracking | null>(null);
  const match = useRef('');
  const leftRoom=useRef(false);
  // Bỏ cuộc trong 1v1 bạn bè (Huy 17/11): rời trận để chịu thua, nhận kết quả rồi vào lại đúng phòng để còn Chơi lại.
  const forfeitCode=useRef(''),forfeitTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const [forfeiting,setForfeiting]=useState(false);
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
  const [errorCode,setErrorCode]=useState<import('./protocol').InviteError|undefined>();
  const [live, setLive] = useState<LivePlayer[]>([]);
  const [rankedQueue,setRankedQueue]=useState<{joined:number;lockUntil?:number}|null>(null);
  const [rankedFound,setRankedFound]=useState<{bot:boolean;players:RankedCard[];difficulty:string;startsAt:number}|null>(null);
  const [rankedNotice,setRankedNotice]=useState(''),[friendlyCode,setFriendlyCode]=useState('');
  const [rankedLock,setRankedLock]=useState(0);
  const [end, setEnd] = useState<EndMsg | null>(null);
  const [phase, setPhase] = useState<MatchPhase>('none');
  const phaseRef = useRef<MatchPhase>('none');
  const [countdown, setCountdown] = useState(COUNTDOWN_FROM);
  const [target, setTarget] = useState(20);
  const [attackFx, setAttackFx] = useState<AttackFx>({ id: 0, kind: 'sent', amount: 0, blocked: 0 });
  const [connectKey, setConnectKey] = useState(0);
  const [entrySession]=useState(()=>options?.ranked?{token:'',code:''}:readEntrySession());
  const session=useRef(entrySession);
  const roomRef=useRef<RoomMsg|null>(null);
  const pending=useRef<EntryIntent|null>(null);
  const [entering,setEntering]=useState(false);
  const dispatchEntry=useRef<(()=>void)|null>(null);
  const requestTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const clearRequestTimer=()=>{if(requestTimer.current)clearTimeout(requestTimer.current);requestTimer.current=null;};
  const clearEntry=()=>{pending.current=null;setEntering(false);clearRequestTimer();};
  const remember=(code:string)=>{session.current={...session.current,code};if(!options?.ranked)saveEntrySession(session.current);};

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
        case 'ranked_notice':setRankedNotice(msg.message);return;
        case 'ranked_friendly':setFriendlyCode(msg.code);return;
        case 'ranked_queued':setRankedFound(null);setRankedQueue({joined:msg.joined});setEnd(null);setRoom(null);setMatchPhase('none');setError(null);return;
        case 'ranked_found':setRankedQueue(null);setRankedFound(msg);return;
        case 'ranked_cancelled':setRankedQueue(null);setRankedFound(null);setRankedLock(msg.lockUntil??0);setError(msg.message);return;
        case 'welcome':
          myIdRef.current = msg.id;
          setMyId(msg.id);
          return;
        case 'room':
          if(pending.current?.kind==='join'&&pending.current.joinVia==='link')trackEngagement('versus_invite','versus',{action:'invite_join_ok',joinVia:'link'});
          setErrorCode(undefined);
          if(forfeitCode.current&&msg.code===forfeitCode.current){forfeitCode.current='';if(forfeitTimer.current)clearTimeout(forfeitTimer.current);setForfeiting(false);}
          roomRef.current=msg;remember(msg.code);clearEntry();
          setEnd(current=>current&&msg.players.length===2&&msg.players.some(p=>!current.stats.some(s=>s.id===p.id))?null:current);
          setRoom(msg);
          setError(null);
          return;
        case 'start':
          clearEntry();remember('');
          if (![VERSUS_RULESET,LEGACY_VERSUS_RULESET,RANKED_RULESET,LEGACY_RANKED_RULESET].includes(msg.rules??'')) { setError('Luật 1v1 đã đổi. Tải lại trang để đấu nhé.'); return; }
          match.current=msg.resultId??String(msg.seed);matchRules.current=msg.rules!;arm.current=msg.arm??'legacy';energyPending.current=[];energyBase.current=0;setEnergy(0);combatEventId.current=0;setCombatFx({id:0,events:[]});
          prediction.current = new VersusPrediction(msg.seed, msg.matchId ?? msg.seed,msg.rules,msg.startLadder,msg.pool);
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
          setRankedFound(null);setEnd(msg);
          setMatchPhase('ended');
          if(forfeitCode.current)send({t:'join',code:forfeitCode.current,joinVia:'code'});
          const won = msg.winner === myIdRef.current;
          play(msg.ranked?.placedNow||msg.ranked?.promoted||won ? 'win' : 'lose',msg.ranked?.demoted?{volume:.6}:undefined);
          if(!msg.ranked)haptic(won ? 'success' : 'warning');
          return;
        }
        case 'cancelled':
          setRankedFound(null);setRankedQueue(null);
          if (countdownTimer.current) clearInterval(countdownTimer.current);
          tracking.current?.quit(msg.reason??'server_cancelled'); tracking.current=null;
          prediction.current=null; run.current=null;
          input.current=''; inputStore.set(''); guard.advance();
          roomRef.current=null;clearEntry();remember('');
          setRoom(null); setEnd(null); setMatchPhase('none'); setError(msg.message);
          return;
        case 'error':
          if(pending.current?.kind==='join'&&pending.current.joinVia==='link')trackEngagement('versus_invite','versus',{action:'invite_join_failed',inviteError:msg.code,joinVia:'link'});
          if(forfeitCode.current){forfeitCode.current='';if(forfeitTimer.current)clearTimeout(forfeitTimer.current);setForfeiting(false);roomRef.current=null;setRoom(null);setEnd(null);setMatchPhase('none');setError('Trận đã tính thua. Chưa vào lại được phòng, hãy tạo phòng mới để chơi tiếp.');return;}
          setErrorCode(msg.code);clearEntry();
          setError(msg.message);
          return;
      }
    },
    [beginCountdown],
  );

  // One deadline covers storage, HTTP, socket open and hello acknowledgement.
  const attempts = useRef(0);
  useEffect(() => {
    let disposed=false,finished=false,identified=false,helloSent=false,resumedSocket=false;
    let helloName='',ignoreRoomCode='';
    let retryTimer:ReturnType<typeof setTimeout>|null=null;
    let visitorTimer:ReturnType<typeof setTimeout>|null=null;
    let storageTimer:ReturnType<typeof setTimeout>|null=null;
    let socket:WebSocket|null=null;
    let identity:{token?:string;safetyTicket?:string}|null=null;
    setStatus('connecting');setError(null);
    const failed=()=>{
      if(disposed||finished)return;
      setRankedQueue(null);setRankedFound(null);finished=true;identified=false;dispatchEntry.current=null;clearRequestTimer();
      clearTimeout(connectTimer);
      if(visitorTimer)clearTimeout(visitorTimer);if(storageTimer)clearTimeout(storageTimer);
      if(wsRef.current===socket)wsRef.current=null;
      socket?.close();
      tracking.current?.quit('disconnect');tracking.current=null;
      if(countdownTimer.current)clearInterval(countdownTimer.current);
      // Waiting rooms can recover. A started match keeps the existing forfeit rule.
      if(phaseRef.current==='playing'||phaseRef.current==='countdown'){
        roomRef.current=null;setRoom(null);remember('');setEnd(null);
      }
      setMatchPhase('none');
      if(attempts.current<MAX_AUTO_RETRIES){
        attempts.current++;setStatus('connecting');
        retryTimer=setTimeout(()=>setConnectKey(k=>k+1),1200*attempts.current);
      }else{
        setStatus('offline');setError('Chưa kết nối được server. Bấm Thử lại để tiếp tục.');
      }
    };
    const connectTimer=setTimeout(failed,ENTRY_TIMEOUT_MS);
    const dispatch=()=>{
      if(disposed||finished||!identified||!pending.current||socket?.readyState!==WebSocket.OPEN)return;
      const intent=pending.current;
      if(!resumedSocket&&intent.name!==helloName){
        send({t:'hello',name:intent.name,rules:Platform.OS==='web'?VERSUS_RULESET:LEGACY_VERSUS_RULESET});
        helloName=intent.name;
      }
      if(intent.kind==='create')intent.sent=true;
      send(intent.kind==='join'?{t:'join',code:intent.code,joinVia:intent.joinVia}:{t:'create',requestId:intent.requestId});
      clearRequestTimer();requestTimer.current=setTimeout(failed,ENTRY_TIMEOUT_MS);
    };
    dispatchEntry.current=dispatch;
    const greet=()=>{
      if(disposed||finished||helloSent||!identity||socket?.readyState!==WebSocket.OPEN)return;
      helloSent=true;
      helloName=pending.current?.name??getNameRef.current();
      socket.send(JSON.stringify({t:'hello',name:helloName,
        rules:Platform.OS==='web'?VERSUS_RULESET:LEGACY_VERSUS_RULESET,
        credential:identity.token,safetyTicket:identity.safetyTicket,entryVersion:1,
        resumeToken:session.current.token||undefined} satisfies ClientMsg));
    };
    try{
      socket=new WebSocket(serverUrl());wsRef.current=socket;
      const ws=socket;
      ws.onopen=greet;
      ws.onmessage=e=>{
        if(disposed||finished||wsRef.current!==ws)return;
        try{
          const msg=JSON.parse(String(e.data)) as ServerMsg;
          if(msg.t==='hello_ack'){
            if(identified)return;
            identified=true;resumedSocket=msg.resumed;clearTimeout(connectTimer);
            myIdRef.current=msg.id;setMyId(msg.id);
            const oldCode=session.current.code;
            session.current={token:msg.resumeToken,code:msg.resumed?oldCode:''};if(!options?.ranked)saveEntrySession(session.current);
            setStatus('online');setError(null);
            if(msg.resumeRejected&&oldCode&&!pending.current){
              roomRef.current=null;setRoom(null);setEnd(null);
              setError('Phiên phòng chờ đã hết hạn. Hãy tạo phòng mới hoặc nhập lại mã.');
            }
            if(msg.resumeRejected&&pending.current?.kind==='create'&&pending.current.sent){
              clearEntry();setError('Chưa xác nhận được phòng đã tạo. Hãy thử lại hoặc tạo phòng mới.');
              return;
            }
            // The resumed snapshot acknowledges a create whose reply was lost.
            if(msg.roomCode&&pending.current?.kind==='join'&&pending.current.code!==msg.roomCode)send({t:'leave'});
            if(msg.roomCode&&pending.current?.kind==='create'&&!pending.current.sent)ignoreRoomCode=msg.roomCode;
            if(!msg.roomCode||pending.current?.kind==='join'||ignoreRoomCode)dispatch();
            if(msg.roomCode){clearRequestTimer();requestTimer.current=setTimeout(failed,ENTRY_TIMEOUT_MS);}
            else if(!pending.current)attempts.current=0;
            return;
          }
          if(msg.t==='room'){
            if(msg.code===ignoreRoomCode||(pending.current?.kind==='join'&&msg.code!==pending.current.code))return;
            ignoreRoomCode='';clearRequestTimer();attempts.current=0;
          }
          // Rejected hello must not wait indefinitely or appear authenticated.
          if(msg.t==='error'&&!identified){
            finished=true;clearTimeout(connectTimer);clearRequestTimer();clearEntry();
            dispatchEntry.current=null;wsRef.current=null;ws.close();setStatus('offline');
          }
          if(msg.t==='error')ignoreRoomCode='';
          handle(msg);
        }catch{/* Malformed frames cannot break a match. */}
      };
      ws.onclose=failed;
      ws.onerror=failed;
    }catch{failed();}
    void (async()=>{
      try{
        const visitorRequest=Promise.race([optionalVisitorId(),new Promise<undefined>(resolve=>{
          visitorTimer=setTimeout(()=>resolve(undefined),1000);
        })]).catch(()=>undefined);
        // Bound native restoration; late reads cannot replace a newer cancel/session.
        const restored=await Promise.race([loadEntrySession(),new Promise<typeof entrySession>(resolve=>{
          storageTimer=setTimeout(()=>resolve(readEntrySession()),1000);
        })]);
        if(storageTimer)clearTimeout(storageTimer);
        if(disposed||finished)return;
        session.current=restored;
        const visitor=await visitorRequest;
        if(visitorTimer)clearTimeout(visitorTimer);if(storageTimer)clearTimeout(storageTimer);
        if(disposed||finished)return;
        identity=await api<{token:string;safetyTicket?:string}>('versus/identity',{visitor},{timeoutMs:2000});
      }catch{
        // A transient HTTP failure must not change the owner of a saved room.
        if(session.current.token){failed();return;}
        identity={};
      } // Guest fallback is safe only before a waiting session exists.
      greet();
    })();
    return()=>{
      disposed=true;dispatchEntry.current=null;
      clearTimeout(connectTimer);clearRequestTimer();
      if(visitorTimer)clearTimeout(visitorTimer);if(storageTimer)clearTimeout(storageTimer);
      if(retryTimer)clearTimeout(retryTimer);
      if(wsRef.current===socket)wsRef.current=null;
      socket?.close();
      if(countdownTimer.current)clearInterval(countdownTimer.current);
      tracking.current?.quit('navigation');tracking.current=null;
    };
  },[connectKey,handle]);

  const requestEntry=(intent:EntryIntent)=>{
    if(pending.current||roomRef.current)return false;
    leftRoom.current=false;pending.current=intent;setEntering(true);setError(null);setErrorCode(undefined);
    setPlayIntent('versus','versus');track(intent.kind==='create'?'room_create':'room_join','versus',intent.kind==='join'?{joinVia:intent.joinVia}:{});
    if(status==='offline'){attempts.current=0;setConnectKey(k=>k+1);}
    else dispatchEntry.current?.();
    return true;
  };
  const create=()=>requestEntry({kind:'create',requestId:`entry_${Date.now()}_${Math.random().toString(36).slice(2)}`,name:getNameRef.current()});
  const join=(code:string,joinVia:'link'|'code'='code')=>/^\d{6}$/.test(code)&&requestEntry({kind:'join',code,joinVia,name:getNameRef.current()});
  const setReady=useCallback((ready:boolean)=>{setError(null);send({t:'ready',ready});},[send]);
  const leave = useCallback(() => {
    setRankedQueue(null);setRankedFound(null);leftRoom.current=true;clearEntry();
    forfeitCode.current='';if(forfeitTimer.current)clearTimeout(forfeitTimer.current);setForfeiting(false);
    tracking.current?.quit('leave');tracking.current=null;
    if(countdownTimer.current)clearInterval(countdownTimer.current);
    send({t:'leave'});
    roomRef.current=null;setRoom(null);setEnd(null);
    session.current={token:'',code:''};if(!options?.ranked)saveEntrySession(session.current);
    prediction.current=null;run.current=null;input.current='';inputStore.set('');guard.advance();
    setMatchPhase('none');setError(null);
    // Invalidate replies from the socket carrying the cancelled intent.
    attempts.current=0;setConnectKey(k=>k+1);
  },[send]);
  // Bỏ cuộc 1v1 bạn bè: server chấm thua và gửi kết quả cho cả người rời, rồi vào lại đúng phòng để màn kết quả có Chơi lại như thua thường.
  // Đấu hạng không dùng đường này. Không nhận được kết quả trong 6 s thì rời hẳn và báo đã tính thua.
  const forfeit=useCallback(()=>{
    const code=roomRef.current?.code;
    if(options?.ranked||!code){leave();return;}
    tracking.current?.quit('leave');tracking.current=null;
    if(countdownTimer.current)clearInterval(countdownTimer.current);
    forfeitCode.current=code;setForfeiting(true);
    send({t:'leave'});
    if(forfeitTimer.current)clearTimeout(forfeitTimer.current);
    forfeitTimer.current=setTimeout(()=>{if(!forfeitCode.current)return;leave();setError('Trận đã tính thua. Chưa vào lại được phòng, hãy tạo phòng mới để chơi tiếp.');},6000);
  },[leave,send]);
  useEffect(()=>()=>{if(forfeitTimer.current)clearTimeout(forfeitTimer.current);},[]);
  const retry=useCallback(()=>{attempts.current=0;setConnectKey(k=>k+1);},[]);
  useEffect(()=>onEntrySessionInvalidated(leave),[leave]);
  useEffect(()=>{
    if(Platform.OS==='web')return;
    let wasBackground=AppState.currentState==='background';
    const listener=AppState.addEventListener('change',state=>{
      if(state==='background')wasBackground=true;
      if(state==='active'&&wasBackground){
        wasBackground=false;
        // Only waiting rooms recover; never extend/resume a live match.
        if(phaseRef.current==='none'){attempts.current=0;setConnectKey(k=>k+1);}
      }
    });
    return()=>listener.remove();
  },[]);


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
    rankedQueue,rankedFound,rankedLock,rankedNotice,friendlyCode,currentResultId:()=>match.current,requestRankedRematch:(resultId:string)=>send({t:'ranked_rematch',resultId}),
    rankedJoin:()=>{setRankedNotice('');setFriendlyCode('');leftRoom.current=false;roomRef.current=null;setRoom(null);setEnd(null);setRankedFound(null);setError(null);send({t:'ranked_queue',name:getNameRef.current(),device:trackingDevice()});},
    rankedCancel:()=>{send({t:'ranked_cancel'});setRankedQueue(null);setRankedFound(null);},
    skip,
    status,
    entering,
    cancelEntry:leave,
    myId,
    room,
    error,errorCode,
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
    forfeit,
    forfeiting,
    retry,
    press,
  };
}
