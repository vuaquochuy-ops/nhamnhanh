import { TITLES, computeRating, titleIndexFor } from './rank';
import type { RunResult } from './modes';
import { tierConfig, type MasteryResult, type SprintMasteryState } from './sprintMastery';
import type { Position } from './sprintField';
import { getLanguage } from '../i18n/core';

const decimal = (n: number) => { const v = n.toFixed(1); return getLanguage() === 'en' ? v : v.replace('.', ','); };

/**
 * Nội dung màn kết quả Nước Rút: câu khịa, hai ô mục tiêu và lịch sử ngắn trên máy.
 * Thuần, tính ngay khi kết thúc ván; không chờ mạng.
 */

/** Lịch sử Nước Rút trên máy, đủ để chọn câu khịa theo diễn biến */
export interface SprintHistory {
  bestTitle?: number;
  /** Số ván Nước Rút đã hoàn thành trước ván này (mọi bậc) */
  plays: number;
  /** Thời gian ván trước theo bậc */
  last: Record<string, number>;
  /** Số ván liền không kỷ lục, không lên lớp theo bậc */
  stale: Record<string, number>;
}
export const STALE_RUNS = 5;
export interface Roast { lead: string; punch: string; id: string }

/** Câu khịa đã chốt với Huy 31/10. Câu theo diễn biến ưu tiên hơn câu theo mức; ván đầu chỉ dùng câu theo mức. */
export function roastFor(input: { titleIndex: number; firstRun: boolean; titleUp: boolean; worse: boolean; newRecordSameTitle: boolean; stale: number }): Roast {
  const { titleIndex: i } = input;
  if (i >= 14) return { id: 'machine', lead: 'Bạn nhập đáp án', punch: 'hay xuất dữ liệu?' };
  if (i === 13) return { id: 'prodigy', lead: 'Khịa không nổi.', punch: 'Cay thật.' };
  if (i === 12) return { id: 'valedictorian', lead: 'Được.', punch: 'Cho gáy một ván.' };
  if (!input.firstRun) {
    if (input.titleUp) return { id: 'title_up', lead: 'Ơ,', punch: 'tưởng chỉ được thế thôi.' };
    if (input.worse) return { id: 'worse', lead: 'Ủa,', punch: 'tiến bộ ngược à?' };
    if (input.newRecordSameTitle) return { id: 'record_same', lead: 'Nhanh hơn rồi.', punch: 'Vẫn ở lại lớp.' };
    if (input.stale >= STALE_RUNS) return { id: 'stale', lead: 'Quen lớp quá', punch: 'không nỡ đi à?' };
  }
  if (i >= 10) return { id: 'good', lead: 'Bắt đầu có quyền', punch: 'tự tin.' };
  if (i >= 7) return { id: 'middle', lead: 'Cũng biết nhẩm.', punch: 'Chưa biết nhanh.' };
  return input.firstRun
    ? { id: 'first_low', lead: 'Khởi đầu khiêm tốn.', punch: 'Rất khiêm tốn.' }
    : { id: 'never_give_up', lead: 'Hệ Never Give Up.', punch: 'Nhanh thì chưa, lì thì có.' };
}

/** Ước tính giây cần bớt để lên danh hiệu kế, giữ nguyên trọng số câu và độ đúng. */
export function secondsToNextTitle(r: RunResult): { next: number; seconds: number } | null {
  const rating = computeRating(r);
  if (rating === null || rating <= 0) return null;
  const index = titleIndexFor(rating);
  const next = TITLES[index + 1];
  if (!next) return null;
  // Chỉ số tỷ lệ nghịch với số phút: thời gian cần = thời gian × chỉ số / ngưỡng.
  const needed = r.durationMs * rating / next.min;
  // Làm tròn lên 0,1s để không hứa con số nhỏ hơn thực tế.
  return { next: index + 1, seconds: Math.max(0.1, Math.ceil((r.durationMs - needed) / 100) / 10) };
}

export const shortTitle = (name: string) => name.replace(/^Học sinh /, '');

/** name tách riêng để lớp dịch dịch được tên lớp/danh hiệu */
export interface Goal { label: string; value: string; name?: string; near: boolean }

/** Hai ô mục tiêu cạnh nút Chơi lại: lớp kế | bậc kế. Ô gần hơn được tô. */
export function goalsFor(r: RunResult, state: SprintMasteryState | undefined, outcome: MasteryResult | undefined, bestTitle: number | null): [Goal, Goal] {
  const tier = r.sprintTier ?? 1;
  const cfg = tierConfig(tier, r.masteryVersion);
  const cls = secondsToNextTitle(r);
  const tierGap = Math.max(0, (r.durationMs - cfg.seconds * 1000) / 1000);
  const passed = outcome ? outcome.passed : r.durationMs <= cfg.seconds * 1000;
  const passesBefore = state && state.tier === tier ? Math.min(2, state.passes) : 0;
  const passes = outcome ? Math.min(2, outcome.state.tier === tier ? outcome.state.passes : passesBefore + (passed ? 1 : 0)) : passesBefore + (passed ? 1 : 0);
  const classNear = !passed && cls !== null && cls.seconds <= tierGap;

  let classGoal: Goal;
  if (!cls) classGoal = { label: 'Danh hiệu', value: 'Đỉnh thang rồi. Còn mỗi kỷ lục.', near: false };
  else {
    const name = TITLES[cls.next].name;
    const regain = bestTitle !== null && cls.next <= bestTitle;
    classGoal = {
      label: regain ? 'Lấy lại lớp' : cls.next >= 12 ? 'Lên danh hiệu' : 'Lên lớp',
      value: `Nhanh thêm ~${decimal(cls.seconds)}s →`,
      name: shortTitle(name),
      near: classNear,
    };
  }

  let tierGoal: Goal;
  const done = outcome?.completedNow || (state?.completed && tier === 5);
  if (done) tierGoal = { label: 'Đã chinh phục 5 bậc', value: `Kỷ lục Bậc 5 · chuẩn ≤${cfg.seconds}s`, near: !classNear };
  else if (outcome?.promoted) {
    const nextCfg = tierConfig(outcome.state.tier, r.masteryVersion);
    tierGoal = { label: `Bậc ${outcome.state.tier} vừa mở`, value: `20 câu ≤${nextCfg.seconds}s · đạt 0/2`, near: !classNear };
  } else {
    const label = tier >= 5 ? 'Chinh phục Bậc 5' : `Lên Bậc ${tier + 1}`;
    tierGoal = passed
      ? { label, value: `✓ Đạt chuẩn ${passes}/2 · thêm ${Math.max(1, 2 - passes)} lượt`, near: !classNear }
      : { label, value: `Chuẩn ≤${cfg.seconds}s · còn ${decimal(tierGap)}s · đạt ${passes}/2`, near: !classNear };
  }
  return [classGoal, tierGoal];
}

/** Có nên đưa nút Khoe lên mặt chính */
export function showShareUp(titleUp: boolean, p: Position): boolean {
  return titleUp || p.kind === 'fastest' || p.kind === 'first' || (p.kind === 'percent' && p.abovePct >= 90);
}

/** Phần tính sẵn cho màn kết quả Nước Rút, dựng trong App trước khi hiện màn. */
export interface SprintInsight { fieldSource?: 'ticket' | 'cache' | 'bundle' | 'none'; fieldAgeMs?: number; insightMs?: number; position: Position; roast: Roast; titleUp: boolean; bestTitle: number | null }

/** Gom mọi thứ cần cho màn kết quả từ dữ liệu đã có trên máy. */
export function buildSprintInsight(r: RunResult, input: { position: Position; history: SprintHistory; bestTitle: number | null; record: { isNew: boolean; previous: number | null }; hadMastery: boolean }): SprintInsight {
  const rating = computeRating(r);
  const titleIndex = rating === null ? 0 : titleIndexFor(rating);
  const tier = String(r.sprintTier ?? 1);
  const firstRun = input.history.plays === 0 && !input.hadMastery;
  const titleUp = input.bestTitle !== null && titleIndex > input.bestTitle;
  const last = input.history.last[tier];
  const roast = roastFor({
    titleIndex, firstRun, titleUp,
    worse: last !== undefined && r.durationMs > last && !input.record.isNew,
    newRecordSameTitle: input.record.isNew && input.record.previous !== null && !titleUp,
    stale: (input.history.stale[tier] ?? 0) + (input.record.isNew || titleUp ? 0 : 1),
  });
  return { position: input.position, roast, titleUp, bestTitle: input.bestTitle };
}


/** Metadata of the initial result layout, with the same goal/share rules as ResultScreen. */
export function sprintResultMeasure(r: RunResult, sprint: SprintInsight, mastery?: SprintMasteryState, outcome?: MasteryResult): import('./sprintResultTracking').SprintResultMeasure {
  const p = sprint.position;
  return {
    resultLayout: 'sprint-v1', positionKind: p.kind,
    ...(p.kind === 'percent' ? { behindPct: p.behindPct, abovePct: p.abovePct } : {}),
    ...(p.kind === 'count' ? { faster: p.faster } : {}),
    ...('total' in p ? { fieldTotal: p.total } : { fieldTotal: 0 }),
    fieldSource: sprint.fieldSource ?? 'none', fieldAgeMs: sprint.fieldAgeMs,
    roastId: sprint.roast.id, goalNear: goalsFor(r, mastery, outcome, sprint.bestTitle)[0].near ? 'class' : 'tier',
    shareUp: showShareUp(sprint.titleUp, p), titleUp: sprint.titleUp, insightMs: sprint.insightMs ?? 0,
  };
}
