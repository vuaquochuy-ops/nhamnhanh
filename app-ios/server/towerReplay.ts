import { createTower, towerQuestion, towerBudget, climb, loseTowerHeart, type Tower } from '../src/engine/tower';
import { TOWER_RULES, TOWER_CHUNK_SIZE } from '../src/engine/tower';
import type { AnswerLog, RunResult } from '../src/engine/modes';

export { TOWER_CHUNK_SIZE };
type Snapshot = Pick<Tower, 'floor' | 'progress' | 'hearts' | 'score' | 'bosses' | 'content' | 'question' | 'attempt' | 'issuedFor'>;
export interface TowerReplay {
  seed: number;
  tower: Snapshot;
  questionAt: number;
  previousAt: number;
  correct: number;
  wrong: number;
  skipped: number;
  timedOut: number;
  combo: number;
  bestCombo: number;
  maxLevel: number;
}
const snapshot = (t: Tower): Snapshot => ({ floor: t.floor, progress: t.progress, hearts: t.hearts, score: t.score, bosses: t.bosses, content: t.content, question: t.question, attempt:t.attempt,issuedFor:t.issuedFor });
export function newTowerReplay(seed: number): TowerReplay {
  const t = createTower(seed, TOWER_RULES); towerQuestion(t);
  return { seed, tower: snapshot(t), questionAt: 0, previousAt: 0, correct: 0, wrong: 0, skipped: 0, timedOut: 0, combo: 0, bestCombo: 0, maxLevel: t.question!.diff };
}
export function replayTowerChunk(prior: TowerReplay, log: AnswerLog[], durationMs: number): { state: TowerReplay; log: AnswerLog[] } {
  const fail = () => { throw new Error('Nhật ký leo tháp không hợp lệ.'); };
  if (!Array.isArray(log) || log.length > TOWER_CHUNK_SIZE || !Number.isSafeInteger(durationMs) || durationMs < prior.previousAt) fail();
  // Never mutate a previously accepted checkpoint when a subsequent entry is invalid.
  const state: TowerReplay = JSON.parse(JSON.stringify(prior));
  const t: Tower = Object.assign(createTower(state.seed, TOWER_RULES), state.tower);
  const trusted: AnswerLog[] = [];
  for (const e of log) {
    const q = towerQuestion(t), budget = towerBudget(t);
    if (!e || !t.hearts || e.q !== q.text || !Number.isSafeInteger(e.typed)
      || !Number.isSafeInteger(e.t) || !Number.isSafeInteger(e.ms) || e.ms! < 0
      || e.t < state.previousAt || e.t > durationMs
      || Math.abs(e.ms! - (e.t - state.questionAt)) > 120
      || (e.skipped !== undefined && typeof e.skipped !== 'boolean')
      || (e.timedOut !== undefined && typeof e.timedOut !== 'boolean')
      || (e.skipped && e.timedOut)
      || (e.timedOut ? e.ms! < budget - 120 : e.ms! >= budget)) fail();
    const ok = !e.skipped && !e.timedOut && e.typed === q.answer;
    const meta = q.tower!;
    if (ok) {
      state.correct++; state.combo++;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      climb(t, q.diff, state.combo, e.ms!, budget);
    } else {
      if (e.skipped) state.skipped++; else state.wrong++;
      if (e.timedOut) state.timedOut++;
      state.combo = 0; loseTowerHeart(t);
    }
    trusted.push({ q: q.text, typed: e.typed, t: e.t, ms: e.ms, correct: ok, skipped: !!e.skipped, timedOut: !!e.timedOut,
      level: q.diff, score: t.score, skill: q.skill, d: q.d, budgetMs: budget, tower:meta });
    state.questionAt = e.t; state.previousAt = e.t;
    if (t.hearts) { towerQuestion(t); state.maxLevel = Math.max(state.maxLevel, t.question!.diff); }
  }
  state.tower = snapshot(t);
  return { state, log: trusted };
}
export function towerReplayResult(state: TowerReplay, durationMs: number, log: AnswerLog[] = []): RunResult {
  if (!Number.isSafeInteger(durationMs) || durationMs <= 0 || durationMs < state.previousAt) throw new Error('Thời gian leo tháp không hợp lệ.');
  return { mode: 'zen', seed: state.seed, rules: TOWER_RULES, durationMs, correct: state.correct, wrong: state.wrong,
    skipped: state.skipped, bestCombo: state.bestCombo, score: state.tower.score, maxLevel: state.maxLevel, penalty: 0, log,
    zen: { floor: state.tower.floor, bosses: state.tower.bosses, hearts: state.tower.hearts, timedOut: state.timedOut } };
}
