import { computeRating, TITLES, titleIndexFor } from './rank';
import { RULESET, type RunResult } from './modes';
import { positionFor, type SprintField, type Position } from './sprintField';
import { roastFor, STALE_RUNS, shortTitle, type SprintHistory, type Roast, type Goal, type SprintInsight } from './sprintResult';
import { localeTag } from '../i18n/core';
import type { SprintResultMeasure } from './sprintResultTracking';

export type ScoreMode = 'blitz' | 'zen';
export const resultScope = (mode: ScoreMode) => `${mode}:${RULESET[mode]}`;
export interface ScoreInsight extends SprintInsight { goals: [Goal, Goal]; shareUp: boolean }

export function towerRoast(input: { floor: number; firstRun: boolean; timedOut: number; wrong: number; skipped: number; newRecord: boolean; worse: boolean; stale: number }): Roast {
  const { floor, firstRun } = input;
  if (floor >= 10) return { id: 'tower_top', lead: 'Tháp này', punch: 'nhỏ quá rồi.' };
  if (!firstRun) {
    if (input.timedOut > 0 && input.wrong === 0 && input.skipped === 0) return { id: 'tower_timeout', lead: 'Không sai câu nào.', punch: 'Chỉ đứng hình đến chết.' };
    if (input.newRecord) return { id: 'tower_record', lead: 'Leo cao hơn rồi.', punch: 'Nóc vẫn còn xa.' };
    if (input.worse) return { id: 'tower_worse', lead: 'Ủa,', punch: 'tháp thấp đi à?' };
    if (input.stale >= STALE_RUNS) return { id: 'tower_stale', lead: 'Quen tầng này quá', punch: 'không nỡ leo à?' };
  }
  if (floor >= 7) return { id: 'tower_wind', lead: 'Gió trên này mạnh.', punch: 'Giữ tim cho chắc.' };
  if (floor >= 5) return { id: 'tower_high', lead: 'Cao rồi đấy.', punch: 'Đừng nhìn xuống.' };
  if (floor >= 3) return { id: 'tower_stairs', lead: 'Leo được nửa cầu thang.', punch: 'Thở đi rồi leo tiếp.' };
  if (!firstRun) return { id: 'tower_again', lead: 'Hệ Never Give Up.', punch: 'Ngã nhiều, vẫn leo.' };
  return floor === 2 ? { id: 'tower_library', lead: 'Mới tới thư viện', punch: 'đã hết hơi.' }
    : { id: 'tower_classroom', lead: 'Mới ra khỏi lớp học', punch: 'đã hết hơi.' };
}

/** Average of the actual correct-question weights; the first-question weight is the zero-correct fallback. */
function meanWeight(r: RunResult): number {
  if (!r.correct) return 0.9;
  return (computeRating({ ...r, correct: Math.max(4, r.correct), wrong: 0, durationMs: 60_000 }) ?? 0) / r.correct || 0.9;
}

/** Minimum added correct answers at 60s and fixed errors. Does not alter scoring/rank rules. */
export function questionsToNextTitle(r: RunResult): { next: number; questions: number } | null {
  const rating = computeRating(r);
  const next = TITLES[(rating === null ? 0 : titleIndexFor(rating)) + 1];
  if (!next) return null;
  const weight = meanWeight(r);
  const reaches = (k: number) => {
    const n = r.correct + k;
    return n >= 4 && weight * n * (n / (n + r.wrong)) ** 2 >= next.min;
  };
  let hi = 1;
  while (!reaches(hi)) hi *= 2;
  let lo = 1;
  while (lo < hi) { const mid = Math.floor((lo + hi) / 2); if (reaches(mid)) hi = mid; else lo = mid + 1; }
  return { next: TITLES.indexOf(next), questions: lo };
}

/** t4 advances after nine correct answers; the ninth is the boss. Errors do not advance. */
export const towerQuestionsLeft = (r: RunResult) => 9 - (r.correct % 9);
export const meanCorrectPoints = (r: RunResult) => r.correct > 0 ? (r.score + r.penalty) / r.correct : 0;

export function scoreGoals(r: RunResult, record: { isNew: boolean; previous: number | null }): [Goal, Goal] {
  const cls = r.mode === 'blitz' ? questionsToNextTitle(r) : null;
  const floor = r.zen?.floor ?? 1;
  const n = r.mode === 'zen' ? towerQuestionsLeft(r) : cls?.questions;
  const gap = record.previous === null ? 0 : Math.max(1, Math.floor(record.previous - r.score) + 1);
  const average = meanCorrectPoints(r);
  const recordQuestions = average > 0 ? Math.ceil(gap / average) : null;
  const classNear = !record.isNew && n !== undefined && (recordQuestions === null || n <= recordQuestions);
  const first: Goal = r.mode === 'zen'
    ? { label: `Lên tầng ${floor + 1}`, value: `Còn ${n} câu, câu cuối là trùm 👑`, near: classNear }
    : cls ? { label: cls.next >= 12 ? 'Lên danh hiệu' : 'Lên lớp', value: `Đúng thêm ~${cls.questions} câu →`, name: shortTitle(TITLES[cls.next].name), near: classNear }
    : { label: 'Danh hiệu', value: 'Đỉnh thang rồi. Còn mỗi kỷ lục.', near: false };
  const second: Goal = record.isNew
    ? { label: 'Phá kỷ lục', value: `${r.score.toLocaleString(localeTag())} điểm · vừa lập, giữ nhé`, near: true }
    : { label: 'Phá kỷ lục', value: recordQuestions === null ? `Thêm ${gap.toLocaleString(localeTag())} điểm · đúng câu đầu để ước tính` : `Thêm ${gap.toLocaleString(localeTag())} điểm (~${recordQuestions} câu đúng)`, near: !classNear };
  return [first, second];
}

export function buildScoreInsight(r: RunResult, input: { field: SprintField | null; history: SprintHistory; bestTitle: number | null; record: { isNew: boolean; previous: number | null } }): ScoreInsight {
  const rating = computeRating(r), index = rating === null ? 0 : titleIndexFor(rating);
  const titleUp = r.mode === 'blitz' && rating !== null && input.bestTitle !== null && index > input.bestTitle;
  const firstRun = input.history.plays === 0 && input.record.previous === null;
  const prior = input.history.last['0'];
  const worse = prior !== undefined && r.score < prior && !input.record.isNew;
  const newRecord = input.record.isNew && input.record.previous !== null;
  const stale = (input.history.stale['0'] ?? 0) + (input.record.isNew || titleUp ? 0 : 1);
  let roast = r.mode === 'zen' ? towerRoast({ floor: r.zen?.floor ?? 1, firstRun, timedOut: r.zen?.timedOut ?? 0, wrong: Math.max(0,r.wrong-(r.zen?.timedOut ?? 0)), skipped: r.skipped, newRecord, worse, stale })
    : roastFor({ titleIndex: index, firstRun, titleUp, worse, newRecordSameTitle: newRecord && !titleUp, stale });
  if (r.mode === 'blitz' && roast.id === 'worse') roast = { ...roast, punch: 'cháy ngược à?' };
  const position = positionFor(input.field, 0, r.score, true);
  // A first run or a top tie alone does not imply beating >=90% of players.
  const above90 = position.kind === 'percent' ? position.abovePct >= 90
    : position.kind === 'count' ? position.slower / position.total >= 0.9
    : position.kind === 'fastest' && input.field ? strictlyBelowShare(input.field, r.score) >= 0.9 : false;
  return { position, roast, titleUp, bestTitle: input.bestTitle, goals: scoreGoals(r, input.record), shareUp: (r.mode === 'blitz' ? titleUp : newRecord) || above90 };
}
function strictlyBelowShare(field: SprintField, score: number) {
  const p: Position = positionFor(field, 0, score, false);
  // Here "faster" means strictly smaller scores. Preserve tie semantics at the top.
  return p.kind === 'count' ? p.faster / p.total : p.kind === 'percent' ? p.behindPct / 100 : 0;
}

export function scoreResultMeasure(r: RunResult, insight: ScoreInsight): SprintResultMeasure {
  const p = insight.position;
  return { resultLayout: r.mode === 'blitz' ? 'blitz-v1' : 'tower-v1', positionKind: p.kind,
    ...(p.kind === 'percent' ? { behindPct: p.behindPct, abovePct: p.abovePct } : {}),
    ...(p.kind === 'count' ? { faster: p.faster } : {}), fieldTotal: 'total' in p ? p.total : 0,
    fieldSource: insight.fieldSource ?? 'none', fieldAgeMs: insight.fieldAgeMs,
    roastId: insight.roast.id, goalNear: insight.goals[0].near ? (r.mode === 'blitz' ? 'class' : 'floor') : 'record',
    shareUp: insight.shareUp, titleUp: insight.titleUp, insightMs: insight.insightMs ?? 0 };
}
