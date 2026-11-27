import { Rng, randInt } from './rng';
import { QuestionPoolExhausted } from './questionHistory';

/**
 * THANG KỸ NĂNG — độ khó tăng liên tục (thiết kế: docs/SKILL_LADDER.md).
 *
 * Mỗi "dạng câu" (skill) có mã (C1, M10, S8…), một độ khó ước lượng `d` (giây một người trưởng thành
 * thạo cần để giải, tính cả thời gian gõ) và một hàm sinh câu. Hàm sinh luôn chọn ĐÁP ÁN trước rồi dựng
 * đề, nên đáp án luôn là số nguyên không âm (bàn phím chỉ có chữ số).
 *
 * Người chơi có một "level" L thực từ 1 đến 100. Mỗi level có độ khó mục tiêu
 *   d(L) = 1.2 · 10^((L−1)/99)   (level 100 khó gấp 10 lần level 1, mỗi level khó hơn ~2.35%)
 * và bộ chọn có lịch sử dùng cửa sổ Gauss làm trọng số, chặn đề vượt mục tiêu, tránh tụt d khi đúng liên tục.
 * Mỗi đường kỹ năng (C, M, D…) mở dần ở một level riêng để vẫn có khoảnh khắc "dạng mới xuất hiện".
 *
 * Mọi con số `d` là GIẢ THUYẾT ban đầu — chỉnh bằng log theo kỹ năng (xem /admin).
 */

export type Track = 'C' | 'M' | 'D' | 'P' | 'S' | 'X' | 'T';
type Gen = (rng: Rng) => { text: string; answer: number };

export interface Skill {
  id: string;
  track: Track;
  /** Độ khó ước lượng (giây) */
  d: number;
  /** Mô tả ngắn (hiện trong /admin) */
  name: string;
  gen: Gen;
}

const R = randInt;
const q = (text: string, answer: number) => ({ text, answer });
const pick = <T>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number) => String(n).replace(/\d/g, (c) => SUP[Number(c)]);

/** Số a có chữ số hàng đơn vị là u, phần còn lại ngẫu nhiên trong [lo, hi] (tức a = k·10 + u) */
const withUnit = (rng: Rng, lo: number, hi: number, u: number) => R(rng, lo, hi) * 10 + u;

/** (ua, ub) có nhớ: ua + ub ≥ 10 */
const carryUnits = (rng: Rng): [number, number] => {
  const ua = R(rng, 1, 9);
  return [ua, R(rng, Math.max(1, 10 - ua), 9)];
};
/** (ua, ub) có mượn: ua < ub */
const borrowUnits = (rng: Rng): [number, number] => {
  const ub = R(rng, 1, 9);
  return [R(rng, 0, ub - 1), ub];
};
/** Số gần 100 nhưng khác 100 */
const near100 = (rng: Rng) => {
  let x = 100;
  while (x === 100) x = R(rng, 91, 109);
  return x;
};
/** Số hai chữ số không tròn chục */
const notRound = (rng: Rng, lo: number, hi: number) => {
  let x = 10;
  for (let i = 0; i < 12 && x % 10 === 0; i++) x = R(rng, lo, hi);
  return x % 10 === 0 ? x + 1 : x;
};

export const SKILLS: Skill[] = [
  // ───── C — Cộng / Trừ ─────
  { id: 'C1', track: 'C', d: 1.2, name: '1 chữ số + 1 chữ số', gen: (r) => { const a = R(r, 3, 9), b = R(r, 3, 9); return q(`${a} + ${b}`, a + b); } },
  { id: 'C2', track: 'C', d: 1.5, name: '2 chữ số + 1 chữ số, không nhớ', gen: (r) => { const u = R(r, 1, 7), a = R(r, 1, 9) * 10 + u, b = R(r, 2, 9 - u); return q(`${a} + ${b}`, a + b); } },
  { id: 'C3', track: 'C', d: 1.8, name: '2 chữ số + 1 chữ số, có nhớ', gen: (r) => { const u = R(r, 2, 9), a = R(r, 1, 9) * 10 + u, b = R(r, Math.max(2, 10 - u), 9); return q(`${a} + ${b}`, a + b); } },
  { id: 'C4', track: 'C', d: 2.0, name: '2 chữ số − 1 chữ số, có mượn', gen: (r) => { const u = R(r, 0, 7), b = R(r, u + 1, 9), a = R(r, 1, 9) * 10 + u; return q(`${a} − ${b}`, a - b); } },
  { id: 'C5', track: 'C', d: 2.2, name: '2 chữ số + 2 chữ số, không nhớ', gen: (r) => { const ta = R(r, 1, 8), tb = R(r, 1, 9 - ta), ua = R(r, 1, 8), ub = R(r, 1, 9 - ua), a = ta * 10 + ua, b = tb * 10 + ub; return q(`${a} + ${b}`, a + b); } },
  { id: 'C5a', track: 'C', d: 2.5, name: '2 chữ số − 2 chữ số, không mượn', gen: (r) => { const ta = R(r, 3, 9), tb = R(r, 1, ta - 1), ua = R(r, 2, 9), ub = R(r, 1, ua); return q(`${ta * 10 + ua} − ${tb * 10 + ub}`, (ta - tb) * 10 + ua - ub); } },
  { id: 'C5b', track: 'C', d: 2.8, name: '2 chữ số nhỏ + 2 chữ số, có nhớ', gen: (r) => { const [ua, ub] = carryUnits(r), a = withUnit(r, 1, 4, ua), b = withUnit(r, 1, 3, ub); return q(`${a} + ${b}`, a + b); } },
  { id: 'C6', track: 'C', d: 3.0, name: '2 chữ số + 2 chữ số, có nhớ', gen: (r) => { const [ua, ub] = carryUnits(r), a = withUnit(r, 1, 9, ua), b = withUnit(r, 1, 9, ub); return q(`${a} + ${b}`, a + b); } },
  { id: 'C7', track: 'C', d: 3.2, name: '2 chữ số − 2 chữ số, có mượn', gen: (r) => { const [ua, ub] = borrowUnits(r), tb = R(r, 1, 8), ta = R(r, tb + 1, 9), a = ta * 10 + ua, b = tb * 10 + ub; return q(`${a} − ${b}`, a - b); } },
  { id: 'C8', track: 'C', d: 4.0, name: '3 chữ số + 2 chữ số, có nhớ', gen: (r) => { const [ua, ub] = carryUnits(r), a = withUnit(r, 10, 89, ua), b = withUnit(r, 1, 9, ub); return q(`${a} + ${b}`, a + b); } },
  { id: 'C9', track: 'C', d: 4.2, name: '3 chữ số − 2 chữ số, có mượn', gen: (r) => { const [ua, ub] = borrowUnits(r), a = withUnit(r, 10, 89, ua), b = withUnit(r, 1, 9, ub); return q(`${a} − ${b}`, a - b); } },
  { id: 'C9a', track: 'C', d: 4.5, name: '3 chữ số + 2 chữ số, nhớ hai hàng', gen: (r) => { const [ua, ub] = carryUnits(r), ta = R(r, 2, 9), tb = R(r, Math.max(1, 9 - ta), 9), a = R(r, 1, 8) * 100 + ta * 10 + ua, b = tb * 10 + ub; return q(`${a} + ${b}`, a + b); } },
  { id: 'C10', track: 'C', d: 5.0, name: '3 chữ số + 3 chữ số, có nhớ', gen: (r) => { const [ua, ub] = carryUnits(r), a = withUnit(r, 10, 89, ua), b = withUnit(r, 10, 89, ub); return q(`${a} + ${b}`, a + b); } },
  { id: 'C11', track: 'C', d: 5.5, name: '3 chữ số − 3 chữ số, có mượn', gen: (r) => { const [ua, ub] = borrowUnits(r), tb = R(r, 10, 86), ta = R(r, tb + 2, 98), a = ta * 10 + ua, b = tb * 10 + ub; return q(`${a} − ${b}`, a - b); } },
  {
    id: 'C12', track: 'C', d: 6.5, name: '4 chữ số + 3 chữ số, hoặc chuỗi 3 số',
    gen: (r) => {
      if (r() < 0.5) {
        const [ua, ub] = carryUnits(r), a = withUnit(r, 100, 999, ua), b = withUnit(r, 10, 99, ub);
        return q(`${a} + ${b}`, a + b);
      }
      const a = R(r, 200, 699), b = R(r, 101, 399), c = R(r, 101, a + b - 100);
      return q(`${a} + ${b} − ${c}`, a + b - c);
    },
  },
  { id: 'C13', track: 'C', d: 7.5, name: '4 chữ số + 4 chữ số, có nhớ', gen: (r) => { const [ua, ub] = carryUnits(r), a = withUnit(r, 100, 599, ua), b = withUnit(r, 100, 599, ub); return q(`${a} + ${b}`, a + b); } },
  { id: 'C14', track: 'C', d: 8.0, name: '4 chữ số − 4 chữ số, có mượn', gen: (r) => { const [ua, ub] = borrowUnits(r), tb = R(r, 100, 700), ta = R(r, tb + 30, 999), a = ta * 10 + ua, b = tb * 10 + ub; return q(`${a} − ${b}`, a - b); } },

  // ───── M — Nhân ─────
  { id: 'M1', track: 'M', d: 1.2, name: 'Bảng nhân 2–5', gen: (r) => { const a = R(r, 2, 5), b = R(r, 2, 9); return r() < 0.5 ? q(`${a} × ${b}`, a * b) : q(`${b} × ${a}`, a * b); } },
  { id: 'M2', track: 'M', d: 1.6, name: 'Bảng nhân 6–9', gen: (r) => { const a = R(r, 6, 9), b = R(r, 3, 9); return r() < 0.5 ? q(`${a} × ${b}`, a * b) : q(`${b} × ${a}`, a * b); } },
  { id: 'M3', track: 'M', d: 2.2, name: '2 chữ số × 1 chữ số, không nhớ', gen: (r) => { const b = R(r, 2, 4), m = Math.floor(9 / b), a = R(r, 1, m) * 10 + R(r, 1, m); return q(`${a} × ${b}`, a * b); } },
  { id: 'M4', track: 'M', d: 2.5, name: '×11 (hai chữ số)', gen: (r) => { let n = 11; while (n % 11 === 0) n = R(r, 12, 97); return q(`${n} × 11`, n * 11); } },
  { id: 'M4a', track: 'M', d: 2.8, name: '2 chữ số nhỏ × 3 hoặc 4, có nhớ', gen: (r) => { const b = R(r, 3, 4), a = R(r, 1, 3) * 10 + R(r, Math.ceil(10 / b), 9); return q(`${a} × ${b}`, a * b); } },
  {
    id: 'M5', track: 'M', d: 3.0, name: '×25 hai chữ số / ×5 ba chữ số',
    gen: (r) => {
      if (r() < 0.6) { const n = 4 * R(r, 3, 24); return q(`${n} × 25`, n * 25); }
      const n = 2 * R(r, 51, 499);
      return q(`${n} × 5`, n * 5);
    },
  },
  { id: 'M6', track: 'M', d: 3.2, name: '2 chữ số × 1 chữ số, có nhớ', gen: (r) => { const u = R(r, 2, 9), b = R(r, Math.max(3, Math.ceil(10 / u)), 9), a = R(r, 1, 9) * 10 + u; return q(`${a} × ${b}`, a * b); } },
  { id: 'M7', track: 'M', d: 4.5, name: '12–19 × 12–19', gen: (r) => { const a = R(r, 12, 19), b = R(r, 12, 19); return q(`${a} × ${b}`, a * b); } },
  { id: 'M8', track: 'M', d: 5.0, name: 'Số gần 100', gen: (r) => { const a = near100(r), b = near100(r); return q(`${a} × ${b}`, a * b); } },
  { id: 'M9', track: 'M', d: 5.5, name: '3 chữ số × 1 chữ số', gen: (r) => { const a = R(r, 101, 999), b = R(r, 3, 9); return q(`${a} × ${b}`, a * b); } },
  { id: 'M10', track: 'M', d: 7.0, name: '2 chữ số × 2 chữ số tổng quát', gen: (r) => { const a = notRound(r, 23, 89), b = notRound(r, 23, 89); return q(`${a} × ${b}`, a * b); } },
  { id: 'M11', track: 'M', d: 8.0, name: '2 chữ số lớn × 2 chữ số lớn', gen: (r) => { const a = notRound(r, 56, 99), b = notRound(r, 56, 99); return q(`${a} × ${b}`, a * b); } },
  { id: 'M12', track: 'M', d: 11.0, name: '3 chữ số × 2 chữ số', gen: (r) => { const a = R(r, 101, 899), b = R(r, 12, 49); return q(`${a} × ${b}`, a * b); } },

  // ───── D — Chia ─────
  { id: 'D1', track: 'D', d: 1.5, name: 'Chia hết cho 2–5', gen: (r) => { const d = R(r, 2, 5), k = R(r, 3, 9); return q(`${k * d} ÷ ${d}`, k); } },
  { id: 'D2', track: 'D', d: 2.0, name: 'Chia hết bảng 6–9', gen: (r) => { const d = R(r, 6, 9), k = R(r, 3, 9); return q(`${k * d} ÷ ${d}`, k); } },
  { id: 'D3', track: 'D', d: 3.0, name: 'Số dư (2 chữ số ÷ 1 chữ số)', gen: (r) => { const b = R(r, 3, 9); let a = b; while (a % b === 0) a = R(r, 20, 99); return q(`Dư của ${a} ÷ ${b}`, a % b); } },
  { id: 'D4', track: 'D', d: 3.5, name: '2–3 chữ số ÷ 1 chữ số, thương 2 chữ số', gen: (r) => { const d = pick(r, [3, 4, 6, 7, 8, 9]), k = pick(r, [13, 14, 16, 17, 18, 19, 21, 22, 23, 24, 26, 27, 28, 29]); return q(`${k * d} ÷ ${d}`, k); } },
  { id: 'D4a', track: 'D', d: 4.5, name: '3 chữ số ÷ 1 chữ số, thương 31–79', gen: (r) => { const d = pick(r, [4, 6, 7, 8, 9]), k = 5 * R(r, 6, 15) + R(r, 1, 4); return q(`${k * d} ÷ ${d}`, k); } },
  { id: 'D5', track: 'D', d: 5.0, name: '3 chữ số ÷ 1 chữ số', gen: (r) => { const d = R(r, 3, 9), k = R(r, Math.ceil(120 / d), Math.floor(990 / d)); return q(`${k * d} ÷ ${d}`, k); } },
  { id: 'D6', track: 'D', d: 7.0, name: '3 chữ số ÷ 2 chữ số', gen: (r) => { const d = R(r, 11, 29), k = R(r, Math.max(12, Math.ceil(120 / d)), Math.min(49, Math.floor(999 / d))); return q(`${k * d} ÷ ${d}`, k); } },
  { id: 'D7', track: 'D', d: 9.0, name: '4 chữ số ÷ 2 chữ số', gen: (r) => { const d = R(r, 17, 49), k = R(r, Math.ceil(1000 / d), Math.min(75, Math.floor(4999 / d))); return q(`${k * d} ÷ ${d}`, k); } },

  // ───── P — Phần trăm / Phân số ─────
  {
    id: 'P1', track: 'P', d: 2.0, name: '10%, 50% của số tròn',
    gen: (r) => {
      if (r() < 0.5) { const n = 10 * R(r, 3, 99); return q(`10% của ${n}`, n / 10); }
      const n = 2 * R(r, 10, 250);
      return q(`50% của ${n}`, n / 2);
    },
  },
  {
    id: 'P2', track: 'P', d: 3.0, name: '25%, 75%, 20%',
    gen: (r) => {
      const p = pick(r, [25, 75, 20]);
      const n = p === 20 ? 5 * R(r, 4, 80) : 4 * R(r, 5, 100);
      return q(`${p}% của ${n}`, (n * p) / 100);
    },
  },
  { id: 'P3', track: 'P', d: 3.5, name: 'Phân số của một số', gen: (r) => { const [num, den] = pick(r, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]] as const), n = den * R(r, 12, 60); return q(`${num}/${den} của ${n}`, (n / den) * num); } },
  { id: 'P4', track: 'P', d: 4.0, name: '5%, 15%', gen: (r) => { const p = pick(r, [5, 15]), n = 20 * R(r, 2, 25); return q(`${p}% của ${n}`, (n * p) / 100); } },
  { id: 'P5', track: 'P', d: 6.0, name: 'x% tuỳ ý', gen: (r) => { const x = 5 * R(r, 3, 19), n = 20 * R(r, 3, 30); return q(`${x}% của ${n}`, (n * x) / 100); } },
  {
    id: 'P6', track: 'P', d: 6.0, name: 'Tăng/giảm x%',
    gen: (r) => {
      const x = pick(r, [10, 15, 20, 25, 30, 40, 50]), n = 20 * R(r, 3, 30), inc = (n * x) / 100;
      return r() < 0.5 ? q(`${n} tăng ${x}%`, n + inc) : q(`${n} giảm ${x}%`, n - inc);
    },
  },
  { id: 'P7', track: 'P', d: 8.0, name: 'Tìm số gốc', gen: (r) => { const x = pick(r, [10, 20, 25, 40, 50, 60, 75]), n = 20 * R(r, 3, 30); return q(`${x}% của ? là ${(n * x) / 100}`, n); } },

  // ───── S — Luỹ thừa / Căn (căn chỉ của số chính phương) ─────
  { id: 'S1', track: 'S', d: 1.5, name: 'n², n từ 3 đến 12', gen: (r) => { const n = R(r, 3, 12); return q(`${n}²`, n * n); } },
  { id: 'S2', track: 'S', d: 2.5, name: '√ số chính phương ≤ 144', gen: (r) => { const m = R(r, 6, 12); return q(`√${m * m}`, m); } },
  { id: 'S3', track: 'S', d: 3.5, name: '2^k, k từ 7 đến 11', gen: (r) => { const k = R(r, 7, 11); return q(`2${sup(k)}`, 2 ** k); } },
  { id: 'S4', track: 'S', d: 4.0, name: 'n², n từ 13 đến 25', gen: (r) => { const n = R(r, 13, 25); return q(`${n}²`, n * n); } },
  { id: 'S5', track: 'S', d: 4.0, name: 'n³, n từ 3 đến 10', gen: (r) => { const n = R(r, 3, 10); return q(`${n}³`, n ** 3); } },
  { id: 'S6', track: 'S', d: 5.0, name: '√ số chính phương ≤ 625', gen: (r) => { const m = R(r, 13, 25); return q(`√${m * m}`, m); } },
  { id: 'S7', track: 'S', d: 7.0, name: 'n², n từ 26 đến 50', gen: (r) => { const n = R(r, 26, 50); return q(`${n}²`, n * n); } },
  { id: 'S8', track: 'S', d: 7.0, name: '√ số chính phương ≤ 2500', gen: (r) => { const m = R(r, 26, 50); return q(`√${m * m}`, m); } },
  { id: 'S9', track: 'S', d: 9.0, name: 'n² (51–99) và √ 4 chữ số', gen: (r) => { const n = R(r, 51, 99); return r() < 0.5 ? q(`${n}²`, n * n) : q(`√${n * n}`, n); } },

  // ───── X — Biểu thức / Tìm x ─────
  { id: 'X1', track: 'X', d: 1.5, name: 'Tìm ẩn cộng 1 chữ số', gen: (r) => { const x = R(r, 2, 9), a = R(r, 3, 9); return r() < 0.5 ? q(`? + ${a} = ${x + a}`, x) : q(`${a} + ? = ${x + a}`, x); } },
  {
    id: 'X2', track: 'X', d: 3.0, name: 'Thứ tự phép tính',
    gen: (r) => {
      const b = R(r, 3, 9), c = R(r, 3, 9);
      if (r() < 0.5) { const a = R(r, 5, 40); return q(`${a} + ${b} × ${c}`, a + b * c); }
      const a = R(r, b * c + 1, b * c + 40);
      return q(`${a} − ${b} × ${c}`, a - b * c);
    },
  },
  { id: 'X3', track: 'X', d: 3.0, name: 'Tìm ẩn cộng 2 chữ số', gen: (r) => { const a = R(r, 11, 79), x = R(r, 11, 79); return q(`${a} + ? = ${a + x}`, x); } },
  { id: 'X4', track: 'X', d: 3.5, name: 'Tìm ẩn nhân', gen: (r) => { const k = R(r, 3, 9), x = R(r, 12, 29); return q(`? × ${k} = ${x * k}`, x); } },
  {
    id: 'X5', track: 'X', d: 4.0, name: 'Có ngoặc',
    gen: (r) => {
      const c = R(r, 3, 9);
      if (r() < 0.5) { const a = R(r, 5, 40), b = R(r, 5, 40); return q(`(${a} + ${b}) × ${c}`, (a + b) * c); }
      const a = R(r, 20, 60), b = R(r, 5, a - 5);
      return q(`(${a} − ${b}) × ${c}`, (a - b) * c);
    },
  },
  { id: 'X5a', track: 'X', d: 4.5, name: 'Có ngoặc rồi cộng/trừ thêm', gen: (r) => { const a = R(r, 12, 39), b = R(r, 11, 29), c = R(r, 3, 9), e = R(r, 11, 49); return r() < 0.5 ? q(`(${a} + ${b}) × ${c} + ${e}`, (a + b) * c + e) : q(`(${a} + ${b}) × ${c} − ${e}`, (a + b) * c - e); } },
  {
    id: 'X6', track: 'X', d: 6.0, name: 'Ba phép tính',
    gen: (r) => {
      const a = R(r, 3, 9), b = R(r, 3, 9), dv = R(r, 2, 6), e = R(r, 3, 8), c = dv * e;
      return r() < 0.5 ? q(`${a} × ${b} − ${c} ÷ ${dv}`, a * b - e) : q(`${a} × ${b} + ${c} ÷ ${dv}`, a * b + e);
    },
  },
  { id: 'X7', track: 'X', d: 6.5, name: 'Hiệu hai bình phương', gen: (r) => { const m = 10 * R(r, 2, 9), k = R(r, 1, 9); return q(`${m + k} × ${m - k}`, m * m - k * k); } },
  {
    id: 'X8', track: 'X', d: 7.0, name: 'Hỗn hợp luỹ thừa/căn',
    gen: (r) => {
      const m = R(r, 5, 15);
      if (r() < 0.5) { const n = R(r, 3, 12), c = R(r, 1, Math.min(30, m + n * n)); return q(`√${m * m} + ${n}² − ${c}`, m + n * n - c); }
      const n = R(r, 6, 12);
      return q(`${n}² − √${m * m}`, n * n - m);
    },
  },
  { id: 'X9', track: 'X', d: 9.5, name: 'Nhiều tầng', gen: (r) => { const m = R(r, 6, 20), a = R(r, 2, 15), b = R(r, 6, 19); return q(`(√${m * m} + ${a}) × ${b}`, (m + a) * b); } },

  // ───── T — Câu ghép hai tầng (chỉ ở level rất cao) ─────
  {
    id: 'T1', track: 'T', d: 12.0, name: 'Chuỗi hai tầng',
    gen: (r) => {
      if (r() < 0.5) { const a = 4 * R(r, 6, 24), m = R(r, 26, 50); return q(`${a} × 25 + √${m * m}`, a * 25 + m); }
      const n = R(r, 31, 50), p = R(r, 12, 29), c = R(r, 11, 29);
      return q(`${n}² − ${p} × ${c}`, n * n - p * c);
    },
  },
];

export const SKILL_IDS: ReadonlySet<string> = new Set(SKILLS.map((s) => s.id));

// ---------- thang level ----------

export const LADDER_MIN = 1;
export const LADDER_MAX = 100;
const D_MIN = 1.2;
const D_MAX = 12;
/** Độ rộng cửa sổ Gauss trên thang log (xấp xỉ ±20% quanh d(L), chưa gồm giới hạn theo câu trước) */
const SIGMA = 0.18;

/** Level mà mỗi đường kỹ năng bắt đầu xuất hiện, rồi tăng dần tới đủ tỉ lệ trong 5 level */
export const UNLOCK_LEVEL: Record<Track, number> = { C: 1, M: 1, D: 6, S: 11, X: 16, P: 21, T: 90 };

/** Độ khó mục tiêu (giây) của một level */
export function dOfLevel(level: number): number {
  const L = Math.min(LADDER_MAX, Math.max(LADDER_MIN, level));
  return D_MIN * Math.pow(D_MAX / D_MIN, (L - LADDER_MIN) / (LADDER_MAX - LADDER_MIN));
}

function gate(track: Track, level: number): number {
  const u = UNLOCK_LEVEL[track];
  if (level < u) return 0;
  return Math.min(1, (level - u) / 5 + 0.2);
}

/**
 * Trọng số (số nguyên) của từng dạng câu ở một level, cùng thứ tự với SKILLS.
 * Làm tròn về số nguyên để hai máy chọn giống hệt nhau dù hàm exp/log lệch ở chữ số cuối.
 */
export function skillWeights(level: number): number[] {
  const target = Math.log(dOfLevel(level));
  return SKILLS.map((s) => {
    const g = gate(s.track, level);
    if (g === 0) return 0;
    const z = (Math.log(s.d) - target) / SIGMA;
    return Math.round(g * Math.exp(-0.5 * z * z) * 1e6);
  });
}

/** Bốc một dạng câu cho level này (xác định theo rng) */
export function pickSkill(rng: Rng, level: number): Skill {
  const w = skillWeights(level);
  let total = 0;
  for (const x of w) total += x;
  if (total <= 0) return SKILLS[0];
  let r = rng() * total;
  for (let i = 0; i < SKILLS.length; i++) {
    r -= w[i];
    if (r < 0) return SKILLS[i];
  }
  return SKILLS[SKILLS.length - 1];
}

/** Bậc 1–5 (Dễ → Siêu khó) để hiện nhãn độ khó trên giao diện, suy ra từ `d` */
export function tierOfD(d: number): 1 | 2 | 3 | 4 | 5 {
  return d < 1.7 ? 1 : d < 2.8 ? 2 : d < 4.5 ? 3 : d < 7 ? 4 : 5;
}


/** Nhịp đề nhớ mức đã chơi và dạng gần đây; trả lời đúng không tự hạ độ khó. */
export interface SkillPacing {
  step: number;
  previous: Pick<Skill, 'id' | 'd'> | null;
  level: number | null;
  recent: string[];
}
export function pickPacedSkill(rng: Rng, level: number, pace: SkillPacing, excluded: ReadonlySet<string> = new Set()): Skill {
  const target = dOfLevel(level);
  const progressing = pace.level === null || level >= pace.level - 1e-9;
  const previousD = pace.previous?.d ?? 1.2;
  // Hạ mức câu khi luật hạ level; đúng liên tục không quay lại đề dễ hơn.
  const floor = progressing ? previousD : 1.2;
  const ceiling = Math.max(floor, Math.min(target, previousD * 1.3));
  const eligible = SKILLS.filter(s => !excluded.has(s.id) && gate(s.track, level) > 0 && s.d >= floor - 1e-9 && s.d <= ceiling + 1e-9);
  // Khi ngân hàng có khoảng trống, dùng mức gần mục tiêu nhất phía dưới, không quay về đầu thang.
  const nearestBelow = Math.max(...eligible.filter(s => s.d <= target).map(s => s.d), floor);
  const pool = eligible.filter(s => s.d >= nearestBelow - 1e-9);
  const weights = skillWeights(level);
  const alternatives = pool.filter(s => s.id !== pace.previous?.id);
  const candidates = alternatives.length ? alternatives : pool;
  let total = 0;
  const weighted = candidates.map(s => {
    // Giảm lặp dạng trong sáu câu gần nhất nhưng không đổi độ khó để kiếm dạng khác.
    const repeats = pace.recent.filter(id => id === s.id).length;
    const w = Math.max(1, Math.round(weights[SKILLS.indexOf(s)] / (1 + repeats * 3)));
    total += w;
    return { skill: s, weight: w };
  });
  if (!total) {
    // Dự phòng khi gọi thẳng một level rất cao/thấp; chọn trong đường đã mở, không sinh câu ngoài thang.
    const unlocked = SKILLS.filter(s => !excluded.has(s.id) && gate(s.track, level) > 0);
    // Khi mức hiện tại hết câu, chỉ lùi về dạng đã mở; không nâng trần độ khó.
    const below = unlocked.filter(s => s.d <= Math.min(target, ceiling) + 1e-9);
    if (excluded.size && !below.length) throw new QuestionPoolExhausted();
    return (below.length ? below : unlocked).reduce((best, s) => s.d > best.d ? s : best);
  }
  let n = rng() * total;
  for (const item of weighted) { n -= item.weight; if (n < 0) return item.skill; }
  return weighted[weighted.length - 1].skill;
}
