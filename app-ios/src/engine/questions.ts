import { createRng, randInt, Rng } from './rng';
import { SKILLS, pickPacedSkill, tierOfD, type SkillPacing } from './skills';
import { questionKey, QuestionPoolExhausted } from './questionHistory';

/**
 * Bộ sinh đề.
 *
 * Mỗi câu thuộc một trong 5 ĐỘ KHÓ: Dễ, Vừa, Khó, Rất khó, Siêu khó.
 * Ván chơi luôn đi từ dễ tới khó (xem luật lên mức trong modes.ts).
 * Độ khó quyết định thời gian của thanh tốc độ và số điểm của câu.
 *
 * Mọi đáp án đều là số nguyên không âm (bàn phím không có dấu trừ hay dấu phẩy).
 */

export type Difficulty = 1 | 2 | 3 | 4 | 5;
export const MAX_LEVEL = 5;

export type SpecialKind = 'times11' | 'percent' | 'square' | 'mul2x2';

export const DIFFICULTY_NAMES = ['Dễ', 'Vừa', 'Khó', 'Rất khó', 'Siêu khó'] as const;

export function difficultyName(d: number): string {
  return DIFFICULTY_NAMES[Math.min(Math.max(d, 1), MAX_LEVEL) - 1];
}

export interface TowerQuestionMeta {
 variant?:string;floor:number;slot:number;profile:string;task:string;band:number;attempt:number;budgetMs:number;role:string;features:string;}
export interface Question {
  tower?: TowerQuestionMeta;
  text: string;
  answer: number;
  /** Độ khó 1–5 (nhãn hiển thị). Với câu từ thang kỹ năng: suy ra từ `d`. */
  diff: Difficulty;
  /** Mã dạng câu trên thang kỹ năng (C1, M10…). Chỉ có ở câu sinh bằng nextAt(). */
  skill?: string;
  /**
   * Độ khó ước lượng (giây) của dạng câu, để tính NQ. Câu từ nextAt(): khớp danh mục kỹ năng.
   * Câu từ next() / special() (bậc cũ): xấp xỉ theo dạng gần nhất trong danh mục.
   */
  d?: number;
}

type Gen = (rng: Rng) => { text: string; answer: number };

const R = randInt;
const q = (text: string, answer: number) => ({ text, answer });

// ---------- các dạng câu hỏi ----------

/** a + b, có thể bắt buộc có nhớ */
const add = (aMin: number, aMax: number, bMin: number, bMax: number, carry = false): Gen => (rng) => {
  let a = 0;
  let b = 0;
  for (let i = 0; i < 25; i++) {
    a = R(rng, aMin, aMax);
    b = R(rng, bMin, bMax);
    if (!carry || (a % 10) + (b % 10) >= 10) break;
  }
  return q(`${a} + ${b}`, a + b);
};

/** a − b (a ≥ b), có thể bắt buộc có mượn */
const sub = (aMin: number, aMax: number, bMin: number, bMax: number, borrow = false): Gen => (rng) => {
  let a = 0;
  let b = 0;
  for (let i = 0; i < 25; i++) {
    a = R(rng, aMin, aMax);
    b = R(rng, bMin, bMax);
    if (b > a) [a, b] = [b, a];
    if (!borrow || a % 10 < b % 10) break;
  }
  return q(`${a} − ${b}`, a - b);
};

const mul = (aMin: number, aMax: number, bMin: number, bMax: number): Gen => (rng) => {
  const a = R(rng, aMin, aMax);
  const b = R(rng, bMin, bMax);
  return q(`${a} × ${b}`, a * b);
};

/** Chia hết: sinh thương và số chia trước rồi nhân ngược lại */
const div = (qMin: number, qMax: number, dMin: number, dMax: number): Gen => (rng) => {
  const quotient = R(rng, qMin, qMax);
  const d = R(rng, dMin, dMax);
  return q(`${quotient * d} ÷ ${d}`, quotient);
};

/** Nhân nhẩm với 11 */
const times11: Gen = (rng) => {
  const n = R(rng, 12, 98);
  return q(`${n} × 11`, n * 11);
};

/** Phần trăm tròn: 10%, 20%, 25%, 50%, 75% của một số chia hết */
const percent: Gen = (rng) => {
  const options: [number, number][] = [
    [10, 10],
    [20, 5],
    [25, 4],
    [50, 2],
    [75, 4],
  ];
  const [p, step] = options[Math.floor(rng() * options.length)];
  const n = step * R(rng, 3, 40);
  return q(`${p}% của ${n}`, (p * n) / 100);
};

/** Dãy ba số: a + b − c (kết quả không âm) */
const chainAddSub: Gen = (rng) => {
  const a = R(rng, 12, 60);
  const b = R(rng, 5, 40);
  const c = R(rng, 5, Math.min(60, a + b));
  return q(`${a} + ${b} − ${c}`, a + b - c);
};

/** a × b + c */
const chainMulAdd: Gen = (rng) => {
  const a = R(rng, 6, 15);
  const b = R(rng, 3, 9);
  const c = R(rng, 11, 89);
  return q(`${a} × ${b} + ${c}`, a * b + c);
};

// ---------- các nhóm độ khó ----------

// Bản launch: độ khó tăng nhẹ nhàng — câu cuối vẫn thử thách nhưng người mới nhẩm được.
// Mỗi dạng câu kèm độ khó ước lượng d (giây, cùng thang với skills.ts) để Sprint / Leo tháp / 1v1 cũng tính được NQ.
// d ở đây là XẤP XỈ theo dạng gần nhất trong danh mục kỹ năng (ví dụ cộng 3 chữ số có nhớ ≈ C8 = 4.0), sẽ bỏ khi các
// chế độ này chuyển sang thang kỹ năng. KHÔNG đổi thứ tự hay số phần tử: đề theo seed (thách đấu, bóng ma, server chấm lại)
// phụ thuộc vào đó.
type Legacy = [Gen, number];
const POOLS: Record<Difficulty, Legacy[]> = {
  // Dễ: cộng trừ trong phạm vi 20, bảng nhân 2–5
  1: [[add(2, 9, 2, 9), 1.2], [sub(6, 18, 2, 9), 1.5], [mul(2, 5, 2, 9), 1.3]],
  // Vừa: số hai chữ số với một chữ số (có nhớ / có mượn), bảng nhân 6–9, chia đơn giản
  2: [[add(11, 49, 2, 9, true), 1.8], [sub(12, 59, 2, 9, true), 2.0], [mul(6, 9, 2, 9), 1.6], [div(2, 9, 2, 5), 1.5]],
  // Khó: hai chữ số với hai chữ số, nhân "tuổi teen" với số nhỏ, chia theo bảng lớn, dãy ba số
  3: [
    [add(15, 69, 11, 29, true), 3.0],
    [sub(30, 99, 11, 29, true), 3.2],
    [mul(11, 19, 2, 5), 2.8],
    [div(2, 9, 6, 9), 2.0],
    [chainAddSub, 3.6],
  ],
  // Rất khó: ba chữ số với hai chữ số, hai chữ số × một chữ số, chia ra hai chữ số
  4: [
    [add(100, 499, 11, 89, true), 4.0],
    [sub(100, 499, 11, 89, true), 4.2],
    [mul(11, 29, 3, 9), 3.4],
    [div(11, 19, 2, 6), 3.2],
  ],
  // Siêu khó: ba chữ số với ba chữ số, nhân lớn hơn, nhân 11, phần trăm tròn, a × b + c
  5: [
    [add(120, 899, 45, 899, true), 5.0],
    [sub(300, 999, 120, 899, true), 5.5],
    [mul(21, 49, 3, 9), 4.4],
    [times11, 2.5],
    [percent, 2.8],
    [chainMulAdd, 4.5],
  ],
};

/**
 * Dòng câu hỏi xác định theo seed. Gọi next(độ khó) lần lượt.
 * Cùng seed và cùng chuỗi độ khó → hai máy ra đúng một dãy đề (dùng cho 1v1 và thách đấu).
 */
export class QuestionStream {
  private rng: Rng;
  private last = '';
  private pacing: SkillPacing = { step: 0, previous: null, level: null, recent: [] };

  private seen: Set<string> | null;

  constructor(public readonly seed: number, pacing?: SkillPacing, asked?: readonly string[]) {
    this.seen = asked ? new Set(asked.map(questionKey)) : null;
    if (pacing) this.pacing = { ...pacing, recent: [...pacing.recent] };
    this.rng = createRng(seed);
  }

  /** Dạng câu đặc biệt, chỉ mở khoá ở cấp cao trong Hành trình Zen */
  special(kind: SpecialKind): Question {
    const r = this.rng;
    let text = '';
    let answer = 0;
    let diff: Difficulty = 4;
    let d = 3;
    if (kind === 'times11') {
      ({ text, answer } = times11(r));
      d = 2.5;
    } else if (kind === 'percent') {
      ({ text, answer } = percent(r));
      d = 2.8;
    } else if (kind === 'square') {
      const n = randInt(r, 11, 25);
      text = `${n}²`;
      answer = n * n;
      diff = 5;
      d = 4.0;
    } else {
      const a = randInt(r, 12, 39);
      const b = randInt(r, 11, 19);
      text = `${a} × ${b}`;
      answer = a * b;
      diff = 5;
      d = 5.5;
    }
    this.last = text;
    return { text, answer, diff, d };
  }

  /**
   * Câu kế tiếp theo THANG KỸ NĂNG (độ khó liên tục, xem skills.ts). `ladder` là level thực 1–100.
   * Xác định theo seed: cùng seed và cùng chuỗi level → cùng dãy đề (server chấm lại được).
   */
  nextAt(ladder: number, replace?: (base: Question, retry: number) => Question): Question {
    if (this.seen) return this.nextUniqueAt(ladder, replace);
    const skill = pickPacedSkill(this.rng, ladder, this.pacing);
    let out: Question, tries = 0;
    do {
      out = { ...skill.gen(this.rng), diff: tierOfD(skill.d), skill: skill.id, d: skill.d };
      tries++;
    } while (out.text === this.last && tries < 5);
    this.pacing.level = ladder;
    this.pacing.recent.push(skill.id);
    if (this.pacing.recent.length > 6) this.pacing.recent.shift();
    this.pacing.previous = { id: skill.id, d: skill.d };
    this.pacing.step++;
    this.last = out.text;
    return out;
  }

  /** Chỉ ghi câu thực sự hiện ra, kể cả khi mastery thay câu nền. */
  private nextUniqueAt(ladder: number, replace?: (base: Question, retry: number) => Question): Question {
    const excluded = new Set<string>();
    let retry = 0;
    while (true) {
      const skill = pickPacedSkill(this.rng, ladder, this.pacing, excluded);
      let out: Question | undefined;
      for (let n = 0; n < 256; n++) {
        const base = { ...skill.gen(this.rng), diff: tierOfD(skill.d), skill: skill.id, d: skill.d };
        const candidate = replace ? replace(base, retry++) : base;
        if (!this.seen!.has(questionKey(candidate.text))) { out = candidate; break; }
      }
      if (!out) {
        // Các kho nhỏ được duyệt đủ, tránh bỏ sót câu cuối chỉ vì chọn ngẫu nhiên.
        if (!replace) out = this.smallPool(skill.id).find(q => !this.seen!.has(questionKey(q.text)));
        if (!out) {
          if (replace) throw new QuestionPoolExhausted();
          excluded.add(skill.id);
          continue;
        }
      }
      this.seen!.add(questionKey(out.text));
      this.pacing.level = ladder;
      this.pacing.recent.push(skill.id);
      if (this.pacing.recent.length > 6) this.pacing.recent.shift();
      this.pacing.previous = { id: skill.id, d: skill.d };
      this.pacing.step++;
      this.last = out.text;
      return out;
    }
  }

  private smallPool(id: string): Question[] {
    const rows: { text: string; answer: number }[] = [];
    if (id === 'C1') for (let a = 3; a <= 9; a++) for (let b = 3; b <= 9; b++) rows.push(q(`${a} + ${b}`, a + b));
    if (id === 'M1') for (let a = 2; a <= 5; a++) for (let b = 2; b <= 9; b++) rows.push(q(`${a} × ${b}`, a * b));
    if (id === 'S2') for (let n = 6; n <= 12; n++) rows.push(q(`√${n * n}`, n));
    if (id === 'S3') for (let n = 7; n <= 11; n++) rows.push(q(`2${String(n).replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)])}`, 2 ** n));
    // Metadata lấy từ danh mục, không tự đặt mức khó cho câu dự phòng.
    const skill = SKILLS.find(s => s.id === id)!;
    return rows.map(row => ({ ...row, skill: id, d: skill.d, diff: tierOfD(skill.d) }));
  }

  askedSnapshot(): string[] { return this.seen ? [...this.seen] : []; }

  pacingSnapshot(): SkillPacing {
    return { ...this.pacing, recent: [...this.pacing.recent] };
  }

  next(level: number): Question {
    const diff = Math.min(Math.max(Math.round(level), 1), MAX_LEVEL) as Difficulty;
    const pool = POOLS[diff];
    let out: Question;
    let tries = 0;
    do {
      const [gen, d] = pool[Math.floor(this.rng() * pool.length)];
      out = { ...gen(this.rng), diff, d };
      tries++;
    } while (out.text === this.last && tries < 5); // tránh lặp lại câu vừa hỏi
    this.last = out.text;
    return out;
  }
}
