import {AppState} from 'react-native';
import {capture,attachReview,type Attempt} from '../practice/model';
import {questionKey} from './questionHistory';
import {MASTERY_VERSION,MASTERY_MEASURE_VERSION,type MasteryPlayContext} from './sprintMastery';
import {api} from '../account/api';
import { inputDiagnostic } from './engagement';
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { haptic } from '../audio/haptics';
import { randomSeed } from './rng';
import { AnswerLog, COUNTDOWN_FROM, COUNTDOWN_STEP_MS, MODES, ModeId, RunResult, RULESET, usesSkillLadder } from './modes';
import { Run, applyAnswer, createRun, skipQuestion } from './run';
import { InputStore } from './inputStore';
import { useZen } from './useZen';
import type { BoardFeedback } from '../components/QuestionBoard';
import { failureFeedback, answerFeedback } from '../audio/feedback';
import { play } from '../audio/sounds';
import { InputGuard, InputStamp } from './inputGuard';
import { budgetMsForD } from './speed';
import { beginPlay, PlayTracking, trackSkills } from '../account/track';

export type Phase = 'countdown' | 'playing' | 'done';



const NO_FEEDBACK: BoardFeedback = { id: 0, kind: 'none', prevCombo: 0, milestone: false, points: 0, tier: -1, pop: null };

/** Chữ hậu quả hiện ngay tại chỗ: "+2s" (Sprint), "−20" (Blitz)... */
export function penaltyText(mode: ModeId | 'versus', penalty: number): string | null {
  if (penalty <= 0) return null;
  if (mode === 'sprint') return `+${Math.round(penalty / 1000)}s`;
  if (mode === 'blitz') return `−${penalty}`;
  return null;
}

export { applyKey } from './input';
export type { Key } from './input';
import { Key, applyKey } from './input';

/** Variant fingerprint is analytics-only; source generation and replay are frozen. */
export function towerMeasureMeta(q:Run['question']){
 if(!q.tower)return undefined;let hash=2166136261;
 for(const c of questionKey(q.text)){hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;}
 return {...q.tower,variant:hash.toString(16).padStart(8,'0')};
}

export function useGame(mode: ModeId, onFinish: (r: RunResult) => void, seed?: number, mastery?: MasteryPlayContext, onAbandon?: (r:RunResult)=>void) {
  const cfg = MODES[mode];
  const masteryContext=mastery?{masteryMeasure:MASTERY_MEASURE_VERSION,masteryTicket:mastery.ticket,sprintTier:mastery.tier,masteryVersion:MASTERY_VERSION,masteryPassesBefore:mastery.passes,masteryCompletedBefore:mastery.completed==null?undefined:+mastery.completed,masteryVerified:+!!mastery.verified}:{};

  const runRef = useRef<Run | null>(null);
  if (runRef.current === null) runRef.current = createRun(seed ?? randomSeed(), mode,mastery?.tier??1);
  const run = runRef.current;

  // Dữ liệu game nằm trong ref để bấm dồn dập không mất ký tự; force() chỉ để vẽ lại.
  const [, force] = useReducer((x: number) => x + 1, 0);
  const [phase, setPhase] = useState<Phase>('countdown');
  const [poolExhausted, setPoolExhausted] = useState(false);
  const [countdown, setCountdown] = useState(COUNTDOWN_FROM);
  const phaseRef = useRef<Phase>('countdown');
  const input = useRef('');
  const inputStoreRef = useRef<InputStore | null>(null);
  if (inputStoreRef.current === null) inputStoreRef.current = new InputStore();
  const inputStore = inputStoreRef.current;
  const feedback = useRef<BoardFeedback>(NO_FEEDBACK);
  const zen = useZen(mode === 'zen', run, () => force());
  const guard = useRef(new InputGuard()).current;
  const recovering = false;
  const [questionVersion, nextVersion] = useReducer((n: number) => n + 1, 0);
  const tracking = useRef<PlayTracking | null>(null);
  useEffect(() => () => { tracking.current?.quit(); trackSkills(mode, log.current); }, []);
  const elapsed = useRef(0);
  const startAt = useRef(0);
  const questionStartAt = useRef(0);
  const log = useRef<AnswerLog[]>([]);
  const reviewRows=useRef<Attempt[]>([]);
  const reviewInterrupted=useRef(false);
  const reviewBackground=useRef(false);
  useEffect(()=>{const interrupt=()=>{reviewInterrupted.current=true;};const sub=AppState.addEventListener('change',state=>{reviewBackground.current=state!=='active';if(reviewBackground.current)interrupt();});const hidden=()=>{if(typeof document!=='undefined'&&document.hidden)interrupt();};if(typeof document!=='undefined')document.addEventListener('visibilitychange',hidden);return()=>{sub.remove();if(typeof document!=='undefined')document.removeEventListener('visibilitychange',hidden);};},[]);
  const reviewSession=useRef(`${mode}:${run.stream.seed}:${Date.now()}`);
  const captureReview=(status:Attempt['status'],typed:number|null,ms:number)=>{const at=Date.now();reviewRows.current.push(capture(run.question,mode,RULESET[mode],{id:`${reviewSession.current}:${reviewRows.current.length}`,session:reviewSession.current,at,ms,status,typed}));if(reviewInterrupted.current||reviewBackground.current||typeof document!=='undefined'&&document.hidden)reviewRows.current[reviewRows.current.length-1].interrupted=true;reviewInterrupted.current=false;};
  const onAbandonRef=useRef(onAbandon);onAbandonRef.current=onAbandon;
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  /** Thời gian của ván: Sprint tính cả thời gian phạt; các chế độ khác là thời gian thật */
  const gameTime = (now: number) => now - startAt.current + (mode === 'sprint' ? run.penalty : 0);

  const finish = useCallback(
    (ms: number,cause='manual') => {
      if (phaseRef.current === 'done') return;
      tracking.current?.finish({...(mode==='zen'?{towerMeasure:'tower-measure-v2',towerContent:'tower-content-v1',towerEnd:cause}:{}),resultValue:ms, ...masteryContext,skipped:run.skipped,penalty:run.penalty,skill:run.question.skill,questionLevel:run.level,questionD:run.question.d,score: run.score, correct: run.correct, wrong: run.wrong, floor: mode === 'zen' ? zen.summary().floor : undefined, level: usesSkillLadder(mode) ? run.maxLadder : undefined });
      phaseRef.current = 'done';
      elapsed.current = ms;
      setPhase('done');
      if(mode==='blitz'||mode==='zen'&&cause==='manual')captureReview('unanswered',input.current?Number(input.current):null,Math.max(0,Date.now()-questionStartAt.current));
      const result:RunResult={
        mode,
        ...(mode==='zen'?{telemetryPlay:tracking.current?.playId}:{}),
        ...(mastery?{sprintTier:mastery.tier,masteryVersion:MASTERY_VERSION}:{}),
        seed: run.stream.seed,
        rules: RULESET[mode],
        durationMs: ms,
        correct: run.correct,
        wrong: run.wrong,
        bestCombo: run.bestCombo,
        score: run.score,
        maxLevel: run.maxLevel,
        maxLadder: usesSkillLadder(mode) ? run.maxLadder : undefined,
        skipped: run.skipped,
        penalty: run.penalty,
        log: log.current,
        zen: mode === 'zen' ? zen.summary() : undefined,
      };
      attachReview(result,reviewRows.current);
      onFinishRef.current(result);
    },
    [mode, run],
  );

  // Đếm ngược 3, 2, 1
  useEffect(() => {
    let n = COUNTDOWN_FROM;
    const id = setInterval(() => {
      n -= 1;
      if (n > 0) {
        setCountdown(n);
        return;
      }
      clearInterval(id);
      startAt.current = Date.now();
      questionStartAt.current = startAt.current;
      tracking.current = beginPlay(mode, () => ({ ...masteryContext,skipped:run.skipped,penalty:run.penalty,skill:run.question.skill,questionLevel:run.level,questionD:run.question.d,score: run.score, correct: run.correct, wrong: run.wrong, floor: mode === 'zen' ? zen.summary().floor : undefined, level: usesSkillLadder(mode) ? run.maxLadder : undefined }));
      if(mode==='zen'&&run.question.tower)tracking.current?.present?.(towerMeasureMeta(run.question)!);
      if(mastery?.ticket)void api('sprint-mastery-activate',{ticket:mastery.ticket},{timeoutMs:5000}).catch(()=>{});
      phaseRef.current = 'playing';
      setPhase('playing');
      play('go');
      haptic('heavy');
    }, COUNTDOWN_STEP_MS);
    return () => clearInterval(id);
  }, []);

  // Blitz: hẹn giờ kết thúc. Không còn vẽ lại cả màn hình theo nhịp đồng hồ —
  // các con số thời gian tự cập nhật trong component riêng (xem components/live.tsx).
  useEffect(() => {
    if (phase !== 'playing' || !cfg.durationMs) return;
    const left = Math.max(0, cfg.durationMs - (Date.now() - startAt.current));
    const id = setTimeout(() => finish(cfg.durationMs!), left);
    return () => clearTimeout(id);
  }, [phase, cfg.durationMs, finish]);

  /** Thời gian đã chơi (Sprint gồm cả thời gian phạt). Gọi lúc nào cũng được, không gây vẽ lại. */
  const getElapsed = useCallback(() => {
    if (phaseRef.current === 'countdown') return 0;
    if (phaseRef.current === 'done') return elapsed.current;
    return gameTime(Date.now());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Hết kho ở mức hiện tại không được sinh câu lặp hoặc tính là hoàn thành. */
  const stopIfExhausted = () => {
    if (!run.exhausted) return false;
    elapsed.current = gameTime(Date.now());
    phaseRef.current = 'done';
    tracking.current?.quit('question_pool_exhausted');
    setPoolExhausted(true);
    setPhase('done');
    return true;
  };

  const lose = (reason: 'wrong' | 'timeout' | 'skip', typed = -1) => {
    if (mode !== 'zen' || phaseRef.current !== 'playing') return;
    const now = Date.now(); const prevCombo = run.combo;
    if (reason === 'skip') run.skipped++; else run.wrong++;
    captureReview(reason==='timeout'?'timedOut':reason==='skip'?'skipped':'wrong',typed<0?null:typed,now-questionStartAt.current);
    const dead = zen.loseHeart(reason === 'timeout');
    const answerText = `${run.question.text} = ${run.question.answer}`;
    const text = `${reason === 'timeout' ? 'NGU' : reason === 'skip' ? 'Bỏ qua' : 'Sai'} · −1 ❤️ · ${run.question.text} = ${run.question.answer}`;
    log.current.push({ q: run.question.text, typed, correct: false, skipped: reason === 'skip', timedOut: reason === 'timeout', t: gameTime(now), ms: now - questionStartAt.current, level: run.level, score: run.score, budgetMs: zen.budget(), d: run.question.d,tower:run.question.tower });
    input.current = ''; inputStore.set('');
    feedback.current = { id: feedback.current.id + 1, kind: 'wrong', prevCombo, milestone: false, points: 0, tier: -1, pop: { text, bad: true }, advanced: true, reason, answer: answerText, penalty: '−1 ❤️' };
    failureFeedback(prevCombo, reason); tracking.current?.answer(false, 0, prevCombo, reason !== 'timeout', {outcome:reason,ms:now-questionStartAt.current,skill:run.question.skill,level:run.level,d:run.question.d,tower:towerMeasureMeta(run.question)});
    if (dead) { finish(gameTime(now),'hearts'); return; }
    zen.pickNext();
    if(run.question.tower)tracking.current?.present?.(towerMeasureMeta(run.question)!);
    if (stopIfExhausted()) return;
    questionStartAt.current = now;
    guard.advance(); nextVersion(); force();
  };
  const loseRef = useRef(lose); loseRef.current = lose;
  // Hết giờ được chấm bởi luật chơi, không phụ thuộc hoạt ảnh.
  useEffect(() => {
    if (mode !== 'zen' || phase !== 'playing' || recovering) return;
    const left = questionStartAt.current + zen.budget() - Date.now();
    const version = guard.version;
    const id = setTimeout(() => { if (guard.version === version) loseRef.current('timeout'); }, Math.max(0, left));
    return () => clearTimeout(id);
  }, [mode, phase, recovering, questionVersion]);

  const press = useCallback(
    (key: Key, stamp?: InputStamp) => {
      if (!guard.accepts(stamp)) return;
      if (phaseRef.current !== 'playing') return;
      if (cfg.durationMs && Date.now() - startAt.current >= cfg.durationMs) { finish(cfg.durationMs); return; }
      if (mode === 'zen' && Date.now() >= questionStartAt.current + zen.budget()) { loseRef.current('timeout'); return; }
      inputDiagnostic('acceptedInputs');
      if (/^[0-9]$/.test(key)) tracking.current?.firstInput();
      const res = applyKey(input.current, key, String(run.question.answer).length);
      input.current = res.input;
      inputStore.set(res.input);
      // Chỉ gõ thêm/xoá số: chỉ ô đáp án vẽ lại, không vẽ lại cả màn hình
      if (res.submit === null) return;

      const now = Date.now();
      const q = run.question.text, answerText = `${run.question.text} = ${run.question.answer}`;
      const level = run.level;
      const thinkMs = now - questionStartAt.current;
      const qDiff = run.question.diff;
      const qD = run.question.d;
      const qSkill = run.question.skill;
      const qTower=towerMeasureMeta(run.question);
      const allowed = mode === 'zen' ? zen.budget() : undefined;
      // Sprint/Blitz: thanh tốc độ tính từ d của câu thuộc thang kỹ năng.
      const skillBudget = usesSkillLadder(mode) && qD !== undefined ? budgetMsForD(qD) : undefined;
      if (mode === 'zen' && res.submit !== String(run.question.answer)) { loseRef.current('wrong', Number(res.submit)); return; }
      captureReview(res.submit===String(run.question.answer)?'correct':'wrong',Number(res.submit),thinkMs);
      const o = applyAnswer(run, res.submit, thinkMs);
      const z = zen.afterAnswer(o, qDiff, thinkMs, allowed ?? 1);
      answerFeedback(o);
      tracking.current?.answer(o.ok, o.combo, o.prevCombo,true,{ms:thinkMs,skill:qSkill,level,d:qD,tower:qTower});
      if(mode==='zen'&&run.question.tower)tracking.current?.present?.(towerMeasureMeta(run.question)!);
      log.current.push({
        ms: thinkMs,
        budgetMs: allowed ?? skillBudget,
        q,
        typed: Number(res.submit),
        correct: o.ok,
        t: gameTime(now),
        level,
        score: run.score,
        skill: qSkill,
        d: qD,
        tower:qTower,
      });
      feedback.current = {
        id: feedback.current.id + 1,
        kind: o.ok ? 'correct' : 'wrong',
        reason: o.ok ? undefined : 'wrong', answer: o.ok ? undefined : answerText, penalty: o.ok ? undefined : penaltyText(mode, o.penalty) ?? '',
        advanced: usesSkillLadder(mode),
        prevCombo: o.prevCombo,
        milestone: o.milestone,
        points: o.points,
        tier: o.tier,
        levelUp: z.levelUp,
        pop: o.ok
          ? mode === 'blitz'
            ? { text: `+${o.points}`, bad: false }
            : z.pop
              ? { text: z.pop, bad: false }
              : null
          : penaltyText(mode, o.penalty)
            ? { text: penaltyText(mode, o.penalty)!, bad: true }
            : null,
      };
      if (o.ok || usesSkillLadder(mode)) { questionStartAt.current = now; guard.advance(); nextVersion(); }

      if (stopIfExhausted()) return;
      if (cfg.target && run.correct >= cfg.target) {
        finish(gameTime(now));
        return;
      }
      force();
    },
    [cfg.target, finish, run],
  );

  /** Bỏ qua câu hiện tại (Sprint +3s, Blitz −30 điểm, Leo tháp −1 tim) */
  const skip = useCallback((stamp?: InputStamp) => {
    if (!guard.accepts(stamp)) return;
    if (phaseRef.current !== 'playing') return;
    if (cfg.durationMs && Date.now() - startAt.current >= cfg.durationMs) { finish(cfg.durationMs); return; }
    if (mode === 'zen') { loseRef.current(Date.now() >= questionStartAt.current + zen.budget() ? 'timeout' : 'skip'); return; }
    const now = Date.now();
    const q = run.question.text;
    const level = run.level;
    const skipD = run.question.d;
    const skipSkill = run.question.skill;
    const thinkMs = now - questionStartAt.current;
    captureReview('skipped',null,thinkMs);
    const o = skipQuestion(run);

    failureFeedback(o.prevCombo, 'skip'); tracking.current?.answer(false,0,o.prevCombo,true,{outcome:'skip',ms:thinkMs,skill:skipSkill,level,d:skipD});
    input.current = '';
    inputStore.set('');
    log.current.push({ ms: thinkMs, q, typed: -1, correct: false, skipped: true, t: gameTime(now), level, score: run.score, skill: skipSkill, d: skipD });
    const text = penaltyText(mode, o.penalty);
    feedback.current = {
      id: feedback.current.id + 1,
      kind: 'skip', reason: 'skip', penalty: penaltyText(mode,o.penalty) ?? '',
      prevCombo: o.prevCombo,
      milestone: false,
      points: 0,
      tier: -1,
      pop: text ? { text, bad: true } : null,
    };
    if (stopIfExhausted()) return;
    questionStartAt.current = now; guard.advance(); nextVersion();
    force();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, run]);

  /** Dừng ngay trước khi xin ván mới; không chấm ván dở thành kết quả hoàn thành. */
  const abandon = useCallback((reason = 'navigation') => {
    if (phaseRef.current === 'done') return false;
    elapsed.current = phaseRef.current === 'playing' ? gameTime(Date.now()) : 0;
    if(onAbandonRef.current&&log.current.length&&elapsed.current>0){onAbandonRef.current({mode,seed:run.stream.seed,rules:RULESET[mode],...(mastery?{sprintTier:mastery.tier,masteryVersion:MASTERY_VERSION}:{}),durationMs:elapsed.current,correct:run.correct,wrong:run.wrong,bestCombo:run.bestCombo,score:run.score,maxLevel:run.maxLevel,skipped:run.skipped,penalty:run.penalty,log:log.current,trainingTimingValid:reviewRows.current.length===log.current.length&&reviewRows.current.every(r=>!r.interrupted&&!r.speedExcluded&&Number.isFinite(r.ms))});}
    phaseRef.current = 'done';
    tracking.current?.quit(reason);
    setPhase('done');
    return true;
  }, [mode, run]);

  const endNow = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    finish(gameTime(Date.now()));
  }, [finish]);

  return {
    poolExhausted,
    masteryTier:mastery?.tier,
    run,
    recovering,
    inputVersion: guard.version,
    questionVersion,
    questionBudgetMs:
      mode === 'zen' ? zen.budget() : usesSkillLadder(mode) && run.question.d !== undefined ? budgetMsForD(run.question.d) : undefined,
    input: input.current,
    inputStore,
    zen: zen.view(),
    feedback: feedback.current,
    elapsed: elapsed.current,
    getElapsed,
    phase,
    countdown,
    press,
    skip,
    endNow,
    abandon,
    config: cfg,
    log: log.current,
    /** Thời điểm câu hiện tại bắt đầu (để vẽ thanh tốc độ) */
    questionStartAt: questionStartAt.current,
  };
}
