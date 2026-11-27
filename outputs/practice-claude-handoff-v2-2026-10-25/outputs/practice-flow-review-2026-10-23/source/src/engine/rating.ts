import type { AnswerLog } from './modes';
import { tierIndexForD } from './speed';

/**
 * NQ — CHỈ SỐ NHẨM (thiết kế: docs/LEVEL_DESIGN_NQ.md). Đây là chỉ số CỦA TRÒ CHƠI, không phải IQ.
 *
 * Mỗi câu Blitz (chỉ tính lần thử ĐẦU TIÊN của câu) cho một điểm hiệu suất s ∈ [0,1] từ độ đúng và mốc tốc độ:
 *   Thần đồng 1 · Cấp 3 0.75 · Cấp 2 0.5 · đúng nhưng quá thanh (NGU) 0.25 · sai hoặc bỏ qua 0.
 * Người chơi có một rating ρ (đơn vị: ln của giây) = "độ khó d mà điểm kỳ vọng là 0.5", cập nhật kiểu Elo:
 *   ρ ← ρ + K · (s − E),   E = 1 / (1 + exp((ln d − ρ) / τ))
 * Rating không có trần. NQ chỉ là phép quy đổi tuyến tính cố định (có số phiên bản) từ ρ, trung bình 100,
 * mỗi 15 NQ ứng với độ khó ×1.5. Luôn lưu ρ (không chỉ NQ) để đổi bảng quy đổi sau này vẫn tính lại được.
 *
 * Vì NQ tính từ độ khó TỪNG CÂU và kết quả, đổi tốc độ leo của Blitz (BLITZ_LADDER) không làm NQ cũ mất giá trị.
 * Đổi các hằng số d của dạng câu hoặc bảng quy đổi này thì phải tăng NQ_VERSION.
 */

export const NQ_VERSION = 'nq1';

/** Dưới số câu này NQ còn "đang ước lượng" và chưa được xếp hạng phần trăm */
export const PROVISIONAL_BELOW = 60;
/** Dưới số người có NQ ổn định này, "top %" chỉ là ước tính theo thang (không phải xếp hạng người chơi thật) */
export const MIN_POPULATION = 200;

export interface RatingState {
  /** ln(giây) */
  rho: number;
  /** số câu (lần thử đầu) đã tính */
  n: number;
}

/**
 * Bảng quy đổi nq1 (TẠM — giả định ban đầu, chưa hiệu chỉnh bằng người chơi thật):
 * NQ 100 ứng với người có "giới hạn" ở dạng câu khoảng 3 giây (level ≈ 41); mỗi 15 NQ ứng với độ khó ×1.5.
 * Hằng số lấy từ mô phỏng người chơi giả (server/ratingtest.ts): ρ ≈ 0.124 + 0.895 · ln(giới hạn, giây).
 */
export const RHO_MEAN = 1.1;
export const RHO_SD = 0.36;
export const NQ_MIN = 40;

/** Người mới bắt đầu ở đúng mức NQ 100 */
export const START_RHO = RHO_MEAN;
export const NEW_RATING: RatingState = { rho: START_RHO, n: 0 };

const TAU = 0.4;
const K0 = 0.25;
const N0 = 40;
const K_MIN = 0.03;
const TIER_SCORE = [1, 0.75, 0.5, 0.25];

export interface Attempt {
  /** độ khó ước lượng (giây) của dạng câu */
  d: number;
  correct: boolean;
  /** thời gian từ lúc câu hiện ra tới lần gõ đầu tiên (ms) */
  ms: number;
}

/**
 * Mỗi dòng của luật hiện tại là một câu mới (`retries = false`), kể cả sau sai.
 * `retries = true` chỉ dùng để đọc nhật ký luật cũ có nhập lại cùng câu.
 * Chỉ những dòng có `d` mới được tính.
 */
export function firstAttempts(log: AnswerLog[], retries = true): Attempt[] {
  const out: Attempt[] = [];
  let lastQ = '';
  for (const e of log) {
    const first = !retries || e.q !== lastQ;
    lastQ = e.q;
    // Sau khi đúng, bỏ qua hoặc hết giờ, dòng kế tiếp là câu mới
    if (e.correct || e.skipped || e.timedOut) lastQ = '';
    if (!first || e.d === undefined || !(e.d > 0)) continue;
    out.push({ d: e.d, correct: !!e.correct && !e.skipped, ms: e.ms ?? Number.POSITIVE_INFINITY });
  }
  return out;
}

/** Điểm hiệu suất của một câu */
export function attemptScore(a: Attempt): number {
  if (!a.correct) return 0;
  return TIER_SCORE[tierIndexForD(a.ms, a.d)];
}

/** Điểm kỳ vọng của người có rating rho với câu độ khó d */
export function expectedScore(rho: number, d: number): number {
  return 1 / (1 + Math.exp((Math.log(d) - rho) / TAU));
}

/** Mức điều chỉnh mỗi câu: lớn khi mới chơi, nhỏ dần (nhưng không về 0, để theo kịp người đang tiến bộ) */
export function learningRate(n: number): number {
  return Math.max(K_MIN, K0 / (1 + n / N0));
}

export function updateRating(state: RatingState, attempts: Attempt[]): RatingState {
  let { rho, n } = state;
  for (const a of attempts) {
    rho += learningRate(n) * (attemptScore(a) - expectedScore(rho, a.d));
    n += 1;
  }
  return { rho, n };
}

/** Quy đổi rho sang NQ (số thực). Không có trần; sàn NQ_MIN. */
export function nqOf(rho: number): number {
  return Math.max(NQ_MIN, 100 + (15 * (rho - RHO_MEAN)) / RHO_SD);
}

export function isProvisional(n: number): boolean {
  return n < PROVISIONAL_BELOW;
}

function erf(x: number): number {
  // Abramowitz & Stegun 7.1.26 (sai số < 1.5e-7)
  const s = x < 0 ? -1 : 1;
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}

/** Phần trăm người chơi có NQ cao hơn, NẾU NQ phân phối chuẩn (trung bình 100, độ lệch 15). Chỉ là ước tính theo thang. */
export function theoreticalTop(nq: number): number {
  const z = (nq - 100) / 15;
  return 100 * (1 - 0.5 * (1 + erf(z / Math.SQRT2)));
}

/** "Top 6%" khi nằm nửa trên; nửa dưới nói theo hướng tích cực: "Hơn 16% người chơi" */
export function formatTop(top: number): string {
  if (top <= 50) return top < 1 ? 'Top <1%' : `Top ${Math.round(top)}%`;
  return `Hơn ${Math.max(1, Math.round(100 - top))}% người chơi`;
}

/** Thông tin NQ gửi cho giao diện (cả từ server lẫn tính trên máy) */
export interface RatingView {
  /** NQ đã làm tròn */
  nq: number;
  /** thay đổi so với ván trước, null nếu đây là ván đầu */
  delta: number | null;
  /** phần trăm "top", null nếu chưa xếp hạng (đang ước lượng, hoặc khách) */
  top: number | null;
  /** 'players' = tính từ người chơi thật; 'estimate' = ước tính theo thang */
  topKind: 'players' | 'estimate' | null;
  provisional: boolean;
  /** số câu đã tính */
  n: number;
  /** 'server' = tính từ ván đã xác thực; 'local' = ước tính trên máy */
  source: 'server' | 'local';
  /** Chỉ có ở hồ sơ tài khoản: thay đổi NQ so với ~1 tuần trước, null nếu chưa đủ lịch sử */
  weekDelta?: number | null;
  /** Hạng trên bảng xếp hạng NQ (1 = cao nhất) và số người trên bảng; null khi còn "đang ước lượng" */
  rank?: number | null;
  rankTotal?: number | null;
}
