import { MAX_LEVEL } from './questions';
import { SPEED_TIERS, tierIndexFor, tierIndexForD } from './speed';

export type ModeId = 'sprint' | 'blitz' | 'zen';

export interface ModeConfig {
  id: ModeId;
  name: string;
  description: string;
  /** Sprint: số câu đúng cần đạt */
  target?: number;
  /** Blitz: thời lượng (ms) */
  durationMs?: number;
  /** Kỷ lục tốt hơn là số nhỏ hơn (thời gian) hay lớn hơn (điểm)? */
  better: 'lower' | 'higher' | 'none';
}

export const MODES: Record<ModeId, ModeConfig> = {
  sprint: {
    id: 'sprint',
    name: 'Nước Rút',
    description: '20 câu khó dần, nhẩm nhanh về đích!',
    target: 20,
    better: 'lower',
  },
  blitz: {
    id: 'blitz',
    name: 'Cháy Não',
    description: '60 giây cháy hết mình! Khó lên từ từ, nhanh và đúng để nhân điểm',
    durationMs: 60_000,
    better: 'higher',
  },
  zen: {
    id: 'zen',
    name: 'Leo Tới Nóc',
    description: '3 tim, leo tầng hạ trùm. Não còn tỉnh, tháp còn cao!',
    better: 'higher',
  },
};

/** Mỗi luật có bảng riêng; dữ liệu cũ vẫn xem được ở mục kỷ lục bản cũ. */
export const PREVIOUS_RULESET: Record<ModeId, string> = { sprint: 's6', blitz: 'b7', zen: 't3' };
export const RULESET: Record<ModeId, string> = { sprint: 's7', blitz: 'b8', zen: 't4' };
export const LEGACY_VERSUS_RULESET = 'vs6';
export const VERSUS_RULESET = 'vs7';
export const versusUsesUnique = (rules?:string) => rules === VERSUS_RULESET || rules === LEGACY_VERSUS_RULESET || rules === 'vs6-tier' || rules === 'vs6-pool';
export const GROUP_RULESET = 'g3';
export const supportedRules = (mode: ModeId, rules: string) => rules === RULESET[mode] || rules === PREVIOUS_RULESET[mode] || mode === 'zen' && rules === 't2';

/** Độ khó mục tiêu tăng đều tám câu đầu; sau đó bước tăng giảm liên tục. */
export const PACE_LADDER = { earlyQuestions: 8, initialDifficultyGain: 0.15, slowdown: 2.5 };
export function pacedProgress(correct: number): number {
  const n = Math.max(0, correct), early = PACE_LADDER.earlyQuestions - 1;
  const extra = Math.max(0, n - early);
  const d = 1.2 + PACE_LADDER.initialDifficultyGain * (Math.min(n, early)
    + PACE_LADDER.slowdown * Math.log1p(extra / PACE_LADDER.slowdown));
  // Quy đổi về thước level hiện có; không chặn ở đây để Blitz vẫn leo lại sau khi sai ở trần.
  return 99 * Math.log10(d / 1.2);
}
export function pacedLevel(correct: number, scale = 1): number {
  return Math.min(100, 1 + scale * pacedProgress(correct));
}
/** Bước leo phụ thuộc số câu đã giải, không phụ thuộc tốc độ chạm bàn phím. */
export function blitzGain(correct: number): number {
  return pacedProgress(correct + 1) - pacedProgress(correct);
}
export function sprintLevel(correct: number): number {
  return pacedLevel(Math.min(Math.max(correct, 0), (MODES.sprint.target ?? 20) - 1));
}
export function usesSkillLadder(mode: ModeId | 'versus'): boolean {
  return mode === 'blitz' || mode === 'sprint' || mode === 'versus';
}

/** Kỷ lục theo phiên bản; kho cũ được giữ lại khi đổi luật. */
export function storageRules(mode: ModeId): string {
  return mode === 'zen' ? 'tower-v4' : RULESET[mode];
}

/** Chỉ luật Sprint trước s6 / Blitz trước b7 cho nhập lại câu sai. */
export function retriesInRules(mode: ModeId, rules?: string): boolean {
  if (mode === 'zen') return false;
  const version = new RegExp(mode === 'sprint' ? '^s(\\d+)$' : '^b(\\d+)$').exec(rules ?? '');
  return !version || Number(version[1]) < (mode === 'sprint' ? 6 : 7);
}

/** Đếm ngược trước mỗi ván: 3, 2, 1 */
export const COUNTDOWN_FROM = 3;
export const COUNTDOWN_STEP_MS = 650;

/**
 * Luật bậc cũ cho phần engine dự phòng của Zen.
 * Sprint, Blitz và 1v1 dùng thang kỹ năng riêng trong run.ts; Zen dùng tower.ts.
 */
export const CORRECT_PER_LEVEL: Record<ModeId | 'versus', number> = {
  sprint: 4,
  versus: 4,
  blitz: 3,
  zen: 5,
};

export function levelAfterCorrect(level: number, correctTotal: number, mode: ModeId | 'versus'): number {
  return correctTotal % CORRECT_PER_LEVEL[mode] === 0 ? Math.min(MAX_LEVEL, level + 1) : level;
}

/** Luật dự phòng cũ. Leo Tới Nóc hiện dùng progression.ts qua tower.ts. */
export function levelAfterWrong(level: number, _wrongStreak: number, _mode: ModeId | 'versus'): number {
  return level;
}

/**
 * Luật phạt — hiện rõ con số ngay khi xảy ra:
 *   Sprint: sai +2 giây, bỏ qua +3 giây (cộng thẳng vào thời gian)
 *   Blitz:  sai −20 điểm, bỏ qua −30 điểm (không xuống dưới 0), và mất combo
 *   Zen / 1v1: sai hay bỏ qua chỉ mất combo
 */
export const PENALTY = {
  sprintWrongMs: 2000,
  sprintSkipMs: 3000,
  blitzWrongPoints: 20,
  blitzSkipPoints: 30,
};

/** Điểm gốc theo độ khó: Dễ → Siêu khó */
const BASE_POINTS = [10, 20, 35, 55, 80];

/** Điểm cho một câu đúng: điểm gốc theo độ khó × hệ số combo × thưởng theo mốc tốc độ */
export function pointsFor(diff: number, combo: number, answerMs: number, answerLength: number): number {
  const base = BASE_POINTS[Math.min(Math.max(diff, 1), MAX_LEVEL) - 1];
  const comboMult = 1 + Math.min(combo, 20) * 0.1; // tối đa x3
  const speedMult = SPEED_TIERS[tierIndexFor(answerMs, diff, answerLength)].mult;
  return Math.round(base * comboMult * speedMult);
}

/**
 * Điểm cho câu thuộc thang kỹ năng: điểm gốc tăng liên tục theo độ khó `d` (giây),
 * 10·d^1.4 (d=1.2 → 13 điểm, d=3 → 46, d=4.2 → 75, d=7 → 152, d=12 → 324),
 * nhân hệ số combo và thưởng theo mốc tốc độ như cũ.
 */
export function pointsForD(d: number, combo: number, answerMs: number): number {
  const base = 10 * Math.pow(d, 1.4);
  const comboMult = 1 + Math.min(combo, 20) * 0.1;
  const speedMult = SPEED_TIERS[tierIndexForD(answerMs, d)].mult;
  return Math.round(base * comboMult * speedMult);
}

/** Nhật ký từng lần trả lời: giai đoạn 2 sẽ gửi lên server để chấm lại */
export interface AnswerLog {
  tower?: import('./questions').TowerQuestionMeta;
  q: string;
  typed: number;
  correct: boolean;
  /** ms tính từ lúc bắt đầu ván */
  t: number;
  /** Độ khó của câu hỏi (1 Dễ → 5 Siêu khó) */
  level?: number;
  /** Tổng điểm sau câu này (Blitz) */
  score?: number;
  /** Thời gian nghĩ cho câu này (ms, tính từ lúc câu hiện ra) */
  ms?: number;
  /** Câu này bị bỏ qua */
  skipped?: boolean;
  timedOut?: boolean;
  budgetMs?: number;
  /** Mã dạng câu trên thang kỹ năng (Sprint/Blitz). Số liệu phân tích, server không dựa vào. */
  skill?: string;
  /** Độ khó ước lượng (giây) của câu (Sprint/Blitz) */
  d?: number;
}

export interface RunResult {
  /** Staging practice evidence; absence never certifies timing. */
  trainingTimingValid?: boolean;
  /** Staging only: per answered question; excludes just the interrupted measurements. */
  trainingQuestionTiming?: boolean[];
  /** Optional analytics correlation only; never used to score a run. */
  telemetryPlay?:string;
  sprintTier?: number;
  masteryVersion?: string;
  mode: ModeId;
  seed: number;
  /** Phiên bản luật đã dùng để tạo và chấm ván, tránh trộn kết quả khi deploy. */
  rules?: string;
  durationMs: number;
  correct: number;
  wrong: number;
  bestCombo: number;
  score: number;
  maxLevel: number;
  /** Sprint/Blitz: level cao nhất (thực, 1–100) đạt được trên thang kỹ năng */
  maxLadder?: number;
  /** Số câu đã bỏ qua */
  skipped: number;
  /** Sprint: tổng thời gian phạt (đã cộng vào durationMs). Blitz: tổng điểm bị trừ. */
  penalty: number;
  log: AnswerLog[];
  /** Zen: tổng kết Hành trình của phiên chơi */
  zen?: { floor: number; bosses: number; hearts: number; timedOut: number };
}

export function accuracy(r: RunResult): number {
  const total = r.correct + r.wrong;
  return total === 0 ? 0 : r.correct / total;
}

/** Số câu đúng mỗi phút */
export function perMinute(r: RunResult): number {
  return r.durationMs === 0 ? 0 : (r.correct / r.durationMs) * 60_000;
}

/** Độ dài của một chế độ, ví dụ "20 câu" hoặc "1 phút" */
export function modeLengthLabel(mode: ModeId): string {
  const m = MODES[mode];
  if (m.target) return `${m.target} câu`;
  if (m.durationMs) return `${Math.round(m.durationMs / 60_000)} phút`;
  return '3 tim';
}

export function formatTime(ms: number): string {
  const totalCs = Math.floor(ms / 10);
  const m = Math.floor(totalCs / 6000);
  const s = Math.floor((totalCs % 6000) / 100);
  const cs = totalCs % 100;
  return `${m}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

/** Giá trị dùng để so kỷ lục của một chế độ */
export function recordValue(r: RunResult): number {
  return r.mode === 'sprint' ? r.durationMs : r.score;
}

export function formatRecord(mode: ModeId, value: number): string {
  return mode === 'sprint' ? formatTime(value) : value.toLocaleString('vi-VN');
}
