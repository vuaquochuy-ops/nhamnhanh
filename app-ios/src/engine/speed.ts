/**
 * Thanh tốc độ cho TỪNG CÂU: thanh chạy lùi, đi qua các mốc
 * Thần đồng → Học sinh cấp 3 → Học sinh cấp 2 → (hết giờ) NGU.
 *
 * Thời gian cho mỗi câu tuỳ theo ĐỘ KHÓ của câu (Dễ → Siêu khó) và số chữ số phải gõ,
 * để câu "3 + 4" và câu "70 × 36" đều công bằng.
 */

export interface SpeedTier {
  /** Tên đầy đủ (hiện khi bật lên, ở màn kết quả) */
  name: string;
  /** Tên ngắn hiện trên thanh */
  short: string;
  /** Mốc kết thúc, tính theo phần thời gian đã trôi qua (0..1). Mốc cuối không có giới hạn. */
  until: number;
  /** Hệ số điểm thưởng ở Blitz */
  mult: number;
}

// ⚠️ Muốn đổi nhãn mức chậm nhất (ví dụ thành "Rùa bò 🐢") thì sửa ở dòng cuối cùng bên dưới.
export const SPEED_TIERS: SpeedTier[] = [
  { name: 'Thần đồng', short: 'Thần đồng', until: 0.35, mult: 1.5 },
  { name: 'Học sinh cấp 3', short: 'Cấp 3', until: 0.6, mult: 1.25 },
  { name: 'Học sinh cấp 2', short: 'Cấp 2', until: 1, mult: 1 },
  { name: 'NGU', short: 'NGU', until: Infinity, mult: 1 },
];

/** Thời gian cơ bản (giây) cho mỗi độ khó: Dễ, Vừa, Khó, Rất khó, Siêu khó */
const BASE_SECONDS = [3.0, 4.2, 5.5, 7.0, 8.5];
/** Thêm thời gian cho mỗi chữ số phải gõ */
const PER_DIGIT_SECONDS = 0.3;

export function budgetMs(diff: number, answerLength: number): number {
  const base = BASE_SECONDS[Math.min(Math.max(diff, 1), BASE_SECONDS.length) - 1];
  return (base + PER_DIGIT_SECONDS * answerLength) * 1000;
}

export function tierIndexFor(answerMs: number, diff: number, answerLength: number): number {
  const f = answerMs / budgetMs(diff, answerLength);
  for (let i = 0; i < SPEED_TIERS.length; i++) if (f < SPEED_TIERS[i].until) return i;
  return SPEED_TIERS.length - 1;
}

/**
 * Thanh tốc độ cho câu thuộc THANG KỸ NĂNG: thời gian tính thẳng từ độ khó ước lượng `d` (giây,
 * đã gồm thời gian gõ). Khoảng 2.6 lần `d`, tối thiểu 3 giây — tương đương các bậc cũ.
 */
export function budgetMsForD(d: number): number {
  return Math.max(3000, Math.round(2600 * d));
}

export function tierIndexForD(answerMs: number, d: number): number {
  const f = answerMs / budgetMsForD(d);
  for (let i = 0; i < SPEED_TIERS.length; i++) if (f < SPEED_TIERS[i].until) return i;
  return SPEED_TIERS.length - 1;
}
