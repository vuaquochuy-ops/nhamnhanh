/**
 * Luật chơi thuần logic — không dính gì tới giao diện hay điện thoại.
 * Cả app lẫn server đều dùng file này, nên hai bên luôn chấm giống hệt nhau.
 */
import { isMasterySlot, masteryQuestion, MASTERY_VERSION } from './sprintMastery';
import { Question, QuestionStream } from './questions';
import { RankedPoolStream, type RankedPoolRef } from './rankedPools';
import { RULESET, VERSUS_RULESET, ModeId, PENALTY, levelAfterCorrect, levelAfterWrong, pointsFor, pointsForD, usesSkillLadder, versusUsesUnique } from './modes';
import { tierIndexFor, tierIndexForD, SPEED_TIERS } from './speed';
import { LADDER_MIN } from './skills';
import { isQuestionPoolExhausted } from './questionHistory';

import { newProgression, advanceDifficulty, easeDifficulty, type Progression } from './progression';

export interface Run {
  rules?: string;
  exhausted?: boolean;
  sprintTier?: number;
  masteryVersion?: string;
  masteryQuestionNo?: number;
  pacing: Progression;
  stream: QuestionStream;
  rankedStream?: RankedPoolStream;
  mode: ModeId | 'versus';
  question: Question;
  /** Bậc 1–5 của câu hiện tại (Sprint/Blitz: suy ra từ độ khó của câu) */
  level: number;
  maxLevel: number;
  /** Sprint/Blitz: level thực 1–100 trên thang kỹ năng. */
  ladder: number;
  /** Sprint/Blitz: level cao nhất đã đạt */
  maxLadder: number;
  combo: number;
  bestCombo: number;
  correct: number;
  wrong: number;
  wrongStreak: number;
  score: number;
  skipped: number;
  /** Sprint: tổng ms phạt. Blitz: tổng điểm bị trừ. */
  penalty: number;
}

export interface AnswerOutcome {
  ok: boolean;
  points: number;
  /** combo ngay trước câu này (dùng để biết vừa mất combo bao nhiêu) */
  prevCombo: number;
  combo: number;
  /** Đạt mốc combo 5, 10, 15... */
  milestone: boolean;
  /** Số câu đẩy sang đối thủ (chỉ dùng trong 1v1) */
  attack: number;
  /** Mốc tốc độ của câu vừa trả lời đúng (chỉ số trong SPEED_TIERS), -1 nếu sai */
  tier: number;
  /** Sprint: số ms bị phạt thêm. Blitz: số điểm bị trừ. 0 nếu không bị phạt. */
  penalty: number;
}

export const COMBO_MILESTONE = 5;

export function createRun(seed: number, mode: Run['mode'], sprintTier = 1, masteryVersion = MASTERY_VERSION, rules = mode === 'versus' ? VERSUS_RULESET : RULESET[mode], startLadder = LADDER_MIN, pool?: RankedPoolRef): Run {
  const unique = mode === 'versus' ? versusUsesUnique(rules) : rules === RULESET[mode];
  const stream = new QuestionStream(seed, undefined, unique ? [] : undefined);
  if(rules==='vs6-pool'&&!pool)throw Error('Missing ranked pool');
  const rankedStream=rules==='vs6-pool'?new RankedPoolStream(seed,pool!):undefined;
  const question = rankedStream ? rankedStream.next() : usesSkillLadder(mode) ? stream.nextAt(startLadder) : stream.next(1);
  const level = usesSkillLadder(mode) ? question.diff : 1;
  return {
    rules,
    stream,
    rankedStream,
    ...(mode==='sprint'&&sprintTier>1?{sprintTier,masteryVersion,masteryQuestionNo:0}:{}),
    pacing: { ...newProgression(), ladder:startLadder },
    mode,
    question,
    level,
    maxLevel: level,
    ladder: startLadder,
    maxLadder: startLadder,
    combo: 0,
    bestCombo: 0,
    correct: 0,
    wrong: 0,
    wrongStreak: 0,
    score: 0,
    skipped: 0,
    penalty: 0,
  };
}

/** Cứ 3 câu đúng liên tiếp thì đẩy 1 câu sang đối thủ; từ combo 9 trở lên đẩy 2. */
/**
 * Luật tấn công 1v1:
 *   Bình thường: cứ 3 câu đúng liên tiếp → đẩy 1 câu phạt sang đối thủ (combo từ 9: đẩy 2).
 *   PHẢN ĐÒN — khi đang bị dẫn trước (còn nhiều câu hơn đối thủ): chỉ cần 2 câu đúng liên tiếp là đẩy được 1 câu.
 * Câu phạt đã nhận thì phải giải đủ (không có chuyện tự triệt tiêu) — bị đẩy bao nhiêu làm bấy nhiêu.
 */
export const ATTACK_EVERY = 3;
export const COUNTER_EVERY = 2;

export function attackEvery(pressured: boolean) {
  return pressured ? COUNTER_EVERY : ATTACK_EVERY;
}

export function attackFor(combo: number, pressured = false): number {
  const every = attackEvery(pressured);
  if (combo === 0 || combo % every !== 0) return 0;
  return !pressured && combo >= 9 ? 2 : 1;
}

/**
 * Chấm một đáp án đã gõ đủ chữ số. Thay đổi `run` tại chỗ.
 * Đúng: sang câu mới. Sai: mất combo, hạ độ khó và sang câu mới trong chế độ dùng thang kỹ năng.
 */
export function applyAnswer(run: Run, typed: string, answerMs: number): AnswerOutcome {
  if (run.exhausted) return {ok:false,points:0,prevCombo:run.combo,combo:run.combo,milestone:false,attack:0,tier:-1,penalty:0};
  const prevCombo = run.combo;
  const answerLength = String(run.question.answer).length;
  const ok = typed === String(run.question.answer);

  if (ok) {
    run.correct += 1;
    run.combo += 1;
    run.bestCombo = Math.max(run.bestCombo, run.combo);
    run.wrongStreak = 0;
    let tier: number;
    let points: number;
    if (usesSkillLadder(run.mode)) {
      // Điểm và thanh tốc độ tính từ d; mỗi chế độ có lộ trình leo riêng.
      const d = run.question.d ?? 3;
      tier = tierIndexForD(answerMs, d);
      points = pointsForD(d, run.combo, answerMs);
      run.score += points;
      run.pacing.ladder = run.ladder;
      if (!run.rankedStream && (run.mode !== 'sprint' || run.correct < 20)) advanceDifficulty(run.pacing);
      run.ladder = run.pacing.ladder;
      run.maxLadder = Math.max(run.maxLadder, run.ladder);
      run.question = nextRunQuestion(run);
      run.level = run.question.diff;
      run.maxLevel = Math.max(run.maxLevel, run.level);
    } else {
      tier = run.mode==='zen'&&run.rules==='t4'&&run.question.tower ? SPEED_TIERS.findIndex(t=>answerMs/run.question.tower!.budgetMs<t.until) : tierIndexFor(answerMs, run.level, answerLength);
      points = pointsFor(run.level, run.combo, answerMs, answerLength);
      run.score += points;
      // t4's floor controller supplies the next question. Consuming this legacy
      // stream as well would impose a second, finite question pool on long runs.
      if (!(run.mode === 'zen' && run.rules === 't4')) {
        run.level = levelAfterCorrect(run.level, run.correct, run.mode);
        run.maxLevel = Math.max(run.maxLevel, run.level);
        run.question = run.stream.next(run.level);
      }
    }
    return {
      ok,
      points,
      prevCombo,
      combo: run.combo,
      milestone: run.combo % COMBO_MILESTONE === 0,
      attack: run.mode === 'versus' ? attackFor(run.combo) : 0,
      tier,
      penalty: 0,
    };
  }

  run.wrong += 1;
  run.combo = 0;
  run.wrongStreak += 1;
  const penalty = applyPenalty(run, PENALTY.sprintWrongMs, PENALTY.blitzWrongPoints);
  if (usesSkillLadder(run.mode)) {
    run.pacing.ladder = run.ladder;
    if(!run.rankedStream)easeDifficulty(run.pacing);
    run.ladder = run.pacing.ladder;
    run.question = nextRunQuestion(run);
    run.level = run.question.diff;
  } else if (run.mode === 'zen' && run.rules !== 't4') {
    const lowered = levelAfterWrong(run.level, run.wrongStreak, run.mode);
    if (lowered !== run.level) {
      run.level = lowered;
      run.wrongStreak = 0;
      run.question = run.stream.next(run.level);
    }
  }
  return { ok, points: 0, prevCombo, combo: 0, milestone: false, attack: 0, tier: -1, penalty };
}

/** Cộng thời gian phạt (Sprint) hoặc trừ điểm (Blitz). Trả về con số phạt thực tế. */
function applyPenalty(run: Run, sprintMs: number, blitzPoints: number): number {
  if (run.mode === 'sprint') {
    run.penalty += sprintMs;
    return sprintMs;
  }
  if (run.mode === 'blitz') {
    const lost = Math.min(run.score, blitzPoints);
    run.score -= lost;
    run.penalty += lost;
    return lost;
  }
  return 0;
}

/** Bỏ qua: hạ độ khó như sai, sang câu mới ngay; giữ phạt điểm/thời gian. */
export function skipQuestion(run: Run): { prevCombo: number; penalty: number } {
  if (run.exhausted) return {prevCombo:run.combo,penalty:0};
  const prevCombo = run.combo;
  run.combo = 0;
  run.wrongStreak = 0;
  run.skipped += 1;
  const penalty = applyPenalty(run, PENALTY.sprintSkipMs, PENALTY.blitzSkipPoints);
  if (usesSkillLadder(run.mode)) {
    run.pacing.ladder = run.ladder;
    if(!run.rankedStream)easeDifficulty(run.pacing);
    run.ladder = run.pacing.ladder;
    run.question = nextRunQuestion(run);
    run.level = run.question.diff;
  } else {
    run.question = run.stream.next(run.level);
  }
  return { prevCombo, penalty };
}

function nextRunQuestion(run:Run):Question {
 const unique = (run.mode === 'versus' ? versusUsesUnique(run.rules) : run.rules === RULESET[run.mode]);
 if (unique && run.mode === 'sprint' && run.correct >= 20) return run.question;
 try {
  if(run.rankedStream)return run.rankedStream.next();
  if (unique && run.sprintTier && run.sprintTier > 1) {
   run.masteryQuestionNo=(run.masteryQuestionNo??0)+1;
   // Chỉ thay ở vị trí mastery; câu nền ở các vị trí còn lại dùng chống lặp thông thường.
   if (isMasterySlot(run.sprintTier,run.correct,run.masteryVersion))
    return run.stream.nextAt(run.ladder,(base,retry)=>masteryQuestion(base,run.stream.seed,run.sprintTier!,run.correct,run.masteryQuestionNo!,run.masteryVersion,retry));
   return run.stream.nextAt(run.ladder);
  }
  const base=run.stream.nextAt(run.ladder);
  if(!run.sprintTier||run.sprintTier<=1)return base;
  run.masteryQuestionNo=(run.masteryQuestionNo??0)+1;
  return masteryQuestion(base,run.stream.seed,run.sprintTier,run.correct,run.masteryQuestionNo,run.masteryVersion);
 } catch (error) {
  if (!isQuestionPoolExhausted(error)) throw error;
  run.exhausted=true;
  return run.question;
 }
}
