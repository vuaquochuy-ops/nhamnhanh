import { Question, QuestionStream } from "./questions";
import { survivalBudget, survivalPoints } from "./tower";
import { newProgression, advanceDifficulty, easeDifficulty, type Progression } from './progression';
import { isQuestionPoolExhausted } from './questionHistory';
import type { SkillPacing } from './skills';
export const GROUP_TARGET = 30;
export const GROUP_DURATION_MS = 180000;
export interface Racer {
  pacing: Progression;
  history: SkillPacing;
  asked?: string[];
  poolExhausted?: boolean;
  id: string;
  name: string;
  seed: number;
  hearts: number;
  correct: number;
  wrong: number;
  skipped: number;
  combo: number;
  bestCombo: number;
  score: number;
  debt: number;
  sent: number;
  received: number;
  question: Question;
  questionId: number;
  questionAt: number;
  budget: number;
  recoveryUntil: number;
  eliminatedAt: number | null;
  finishedAt: number | null;
  graceUntil: number;
  feedbackId: number;
  feedback: "none" | "correct" | "wrong" | "skip" | "timeout";
  points: number;
  lastAnswer: string;
  penaltyQuestion: boolean;
  attempts: number;
  /** Số thao tác của chính người chơi đã được server xử lý. */
  inputSeq: number;
}
export function raceRemaining(p: Racer) {
  return Math.max(0, GROUP_TARGET - p.correct) + p.debt;
}
export function racing(p: Racer) {
  return p.hearts > 0 && p.finishedAt === null && !p.poolExhausted;
}
function pick(p: Racer, now: number) {
  const stage = Math.floor(p.correct / 6) + 1;
  const stream = new QuestionStream(
    (p.seed ^
      Math.imul(p.correct + 1, 73856093) ^
      Math.imul(p.attempts, 19349663)) >>>
      0,
    p.history,
    p.asked,
  );
  try { p.question = stream.nextAt(p.pacing.ladder); }
  catch (error) {
    if (!isQuestionPoolExhausted(error)) throw error;
    p.poolExhausted = true;
    return;
  }
  p.history = stream.pacingSnapshot();
  p.asked = stream.askedSnapshot();
  p.questionId++;
  p.questionAt = now;
  p.budget = survivalBudget(p.question.diff, String(p.question.answer).length, stage);
  p.penaltyQuestion = p.debt > 0;
  p.recoveryUntil = 0;
}
export function newRacer(
  id: string,
  name: string,
  seed: number,
  startAt: number,
): Racer {
  const p: Racer = {
    pacing: newProgression(),
    history: { step: 0, previous: null, level: null, recent: [] },
    asked: [],
    id,
    name,
    seed,
    hearts: 3,
    correct: 0,
    wrong: 0,
    skipped: 0,
    combo: 0,
    bestCombo: 0,
    score: 0,
    debt: 0,
    sent: 0,
    received: 0,
    question: new QuestionStream(seed).next(1),
    questionId: 0,
    questionAt: startAt,
    budget: 0,
    recoveryUntil: 0,
    eliminatedAt: null,
    finishedAt: null,
    graceUntil: 0,
    feedbackId: 0,
    feedback: "none",
    points: 0,
    lastAnswer: "",
    penaltyQuestion: false,
    attempts: 0,
    inputSeq: 0,
  };
  pick(p, startAt);
  return p;
}
export function raceLoss(
  p: Racer,
  now: number,
  reason: "wrong" | "skip" | "timeout",
  questionId = p.questionId,
) {
  if (!racing(p) || p.recoveryUntil || questionId !== p.questionId) return false;
  p.hearts--;
  easeDifficulty(p.pacing);
  p.combo = 0;
  p.points = 0;
  p.feedback = reason;
  p.feedbackId++;
  p.lastAnswer = `${p.question.text} = ${p.question.answer}`;
  if (reason === "skip") p.skipped++;
  else p.wrong++;
  if (p.hearts === 0) p.eliminatedAt = now;
  else { p.attempts++; pick(p, now); }
  return true;
}
export function tickRacer(p: Racer, now: number) {
  if (!racing(p) || now < p.questionAt) return false;
  if (p.recoveryUntil) {
    if (now < p.recoveryUntil) return false;
    p.attempts++;
    pick(p, now);
    return true;
  }
  if (now >= p.questionAt + p.budget) return raceLoss(p, now, "timeout");
  return false;
}
export function raceAnswer(
  p: Racer,
  value: string,
  questionId: number,
  now: number,
) {
  if (
    !racing(p) ||
    p.recoveryUntil ||
    now < p.questionAt ||
    questionId !== p.questionId
  )
    return false;
  if (now >= p.questionAt + p.budget) {
    raceLoss(p, now, "timeout");
    return false;
  }
  if (value !== String(p.question.answer)) {
    raceLoss(p, now, "wrong");
    return false;
  }
  advanceDifficulty(p.pacing);
  p.combo++;
  p.bestCombo = Math.max(p.bestCombo, p.combo);
  p.points = p.penaltyQuestion
    ? 0
    : survivalPoints(p.question.diff, p.combo, now - p.questionAt, p.budget);
  p.score += p.points;
  p.feedback = "correct";
  p.feedbackId++;
  p.lastAnswer = "";
  const attack = !p.penaltyQuestion && p.combo % 5 === 0;
  if (p.penaltyQuestion) p.debt--;
  else {
    p.correct++;
    p.attempts = 0;
  }
  if (raceRemaining(p) === 0) p.finishedAt = now;
  else pick(p, now);
  return attack;
}
export function compareRacers(a: Racer, b: Racer) {
  if (a.finishedAt !== null || b.finishedAt !== null)
    return a.finishedAt === null
      ? 1
      : b.finishedAt === null
        ? -1
        : a.finishedAt - b.finishedAt;
  if (a.hearts > 0 !== b.hearts > 0) return a.hearts > 0 ? -1 : 1;
  if (a.hearts === 0)
    return (b.eliminatedAt ?? 0) - (a.eliminatedAt ?? 0) || b.score - a.score;
  return (
    raceRemaining(a) - raceRemaining(b) ||
    b.score - a.score ||
    a.id.localeCompare(b.id)
  );
}
export function raceAttack(players: Racer[], sender: Racer, now: number) {
  const order = players.filter(racing).sort(compareRacers);
  const index = order.indexOf(sender);
  const candidates = [
    ...order.slice(0, index).reverse(),
    ...order.slice(index + 1),
  ];
  const target = candidates.find((p) => p.graceUntil <= now);
  if (!target) return null;
  target.debt++;
  target.received++;
  target.graceUntil = now + 3000;
  sender.sent++;
  return target;
}
