import assert from "node:assert/strict";
import { createRun, applyAnswer } from "../src/engine/run";
import { createTower, towerQuestion, survivalBudget, climb, loseTowerHeart } from "../src/engine/tower";
import { createRng, type Rng } from "../src/engine/rng";
import { PACE_LADDER, retriesInRules, type AnswerLog } from "../src/engine/modes";
import {
  NEW_RATING, NQ_MIN, PROVISIONAL_BELOW, RHO_MEAN, START_RHO, attemptScore, expectedScore, firstAttempts,
  formatTop, isProvisional, learningRate, nqOf, theoreticalTop, updateRating, type RatingState,
} from "../src/engine/rating";

let passed = 0;
const ok = (name: string, fn: () => void) => {
  fn();
  passed++;
  console.log("  ✓", name);
};
const mean = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
const sd = (x: number[]) => Math.sqrt(mean(x.map((v) => (v - mean(x)) ** 2)));

// ---------- nhật ký → lần thử đầu tiên ----------
const e = (q: string, extra: Partial<AnswerLog>): AnswerLog => ({ q, typed: 0, correct: false, t: 0, ms: 1000, d: 3, ...extra });

ok("firstAttempts: chỉ tính lần gõ đầu của mỗi câu; sai rồi gõ lại đúng vẫn là một lần sai", () => {
  const a = firstAttempts([
    e("1 + 1", { correct: true, ms: 800 }),
    e("2 + 2", { correct: false, ms: 900 }), // sai lần đầu
    e("2 + 2", { correct: false, ms: 1800 }), // sai lần hai: bỏ qua
    e("2 + 2", { correct: true, ms: 2600 }), // đúng sau khi gõ lại: bỏ qua
    e("3 + 3", { skipped: true, ms: 1200 }),
    e("3 + 3", { correct: true, ms: 700, d: 5 }), // câu mới trùng chữ sau khi bỏ qua: tính là câu mới
  ]);
  assert.equal(a.length, 4);
  assert.deepEqual(a.map((x) => x.correct), [true, false, false, true]);
  assert.equal(a[3].d, 5);
});

ok("firstAttempts (luật mới, không gõ lại): mỗi dòng là một câu; hết giờ và bỏ qua đều tính là 0", () => {
  const log = [
    e("1 + 1", { correct: true, ms: 800 }),
    e("2 + 2", { correct: false, ms: 900 }),
    e("2 + 2", { correct: false, timedOut: true, ms: 9000 }), // cùng chữ nhưng là câu khác (đã mất tim ở câu trước)
    e("3 + 3", { skipped: true, ms: 1200 }),
  ];
  const a = firstAttempts(log, false);
  assert.equal(a.length, 4);
  assert.deepEqual(a.map((x) => x.correct), [true, false, false, false]);
  assert.equal(firstAttempts(log, true).length, 3, "với luật cũ Blitz/Sprint, dòng thứ hai của '2 + 2' là gõ lại nên không tính");
});

ok("firstAttempts: bỏ qua dòng không có độ khó d (ván cũ, Sprint…)", () => {
  assert.equal(firstAttempts([{ q: "1 + 1", typed: 2, correct: true, t: 1, ms: 500 }]).length, 0);
});

ok("điểm hiệu suất theo mốc tốc độ: 1 / .75 / .5 / .25 / 0", () => {
  // d = 3 → thanh tốc độ 7.8 giây; các mốc ở 35% / 60% / 100%
  const at = (ms: number, correct = true) => attemptScore({ d: 3, correct, ms });
  assert.equal(at(2000), 1);
  assert.equal(at(3000), 0.75);
  assert.equal(at(6000), 0.5);
  assert.equal(at(9000), 0.25);
  assert.equal(at(500, false), 0);
});

ok("điểm kỳ vọng: 0.5 tại rho = ln d, giảm khi câu khó hơn", () => {
  assert.ok(Math.abs(expectedScore(Math.log(3), 3) - 0.5) < 1e-12);
  assert.ok(expectedScore(Math.log(3), 6) < expectedScore(Math.log(3), 3));
  assert.ok(expectedScore(Math.log(6), 3) > 0.5);
});

ok("nhật ký theo phiên bản: luật mới tính từng câu, ván khách cũ chỉ tính lần thử đầu", () => {
  const log = [e('2 + 2', { correct: false }), e('2 + 2', { correct: true }), e('3 + 3', { correct: true })];
  for (const [mode, rules, count] of [['sprint', 's5', 2], ['sprint', 's6', 3], ['sprint', 's7', 3], ['blitz', 'b6', 2], ['blitz', 'b7', 3], ['blitz', 'b8', 3], ['zen', 'v1', 3], ['zen', 't2', 3]] as const) {
    assert.equal(firstAttempts(log, retriesInRules(mode, rules)).length, count);
  }
});

// ---------- cập nhật rating ----------
const fast = (d: number) => ({ d, correct: true, ms: d * 300 });
const wrong = (d: number) => ({ d, correct: false, ms: d * 1000 });

ok("rating tăng khi trả lời nhanh, giảm khi sai; xác định (cùng đầu vào → cùng kết quả)", () => {
  const up = updateRating(NEW_RATING, Array.from({ length: 20 }, () => fast(3)));
  const down = updateRating(NEW_RATING, Array.from({ length: 20 }, () => wrong(3)));
  assert.ok(up.rho > NEW_RATING.rho && down.rho < NEW_RATING.rho);
  assert.equal(up.n, 20);
  assert.deepEqual(up, updateRating(NEW_RATING, Array.from({ length: 20 }, () => fast(3))));
});

ok("mức điều chỉnh: lớn khi mới chơi, nhỏ dần nhưng không về 0", () => {
  assert.ok(learningRate(0) > learningRate(100));
  assert.ok(learningRate(100000) > 0.02);
  assert.equal(learningRate(100000), learningRate(200000));
});

ok("NQ: người mới = 100, không có trần, có sàn, tăng đơn điệu", () => {
  assert.ok(Math.abs(nqOf(START_RHO) - 100) < 1e-9);
  assert.equal(nqOf(RHO_MEAN), 100);
  assert.ok(nqOf(5) > 160);
  assert.equal(nqOf(-10), NQ_MIN);
  assert.ok(nqOf(1.5) > nqOf(1.2));
  assert.equal(isProvisional(PROVISIONAL_BELOW - 1), true);
  assert.equal(isProvisional(PROVISIONAL_BELOW), false);
});

ok("top %: ước tính theo thang chuẩn (trung bình 100, độ lệch 15) và cách hiển thị", () => {
  assert.ok(Math.abs(theoreticalTop(100) - 50) < 0.01);
  assert.ok(Math.abs(theoreticalTop(115) - 15.87) < 0.1);
  assert.ok(Math.abs(theoreticalTop(130) - 2.28) < 0.1);
  assert.equal(formatTop(6.2), "Top 6%");
  assert.equal(formatTop(0.4), "Top <1%");
  assert.equal(formatTop(50), "Top 50%");
  assert.equal(formatTop(84), "Hơn 16% người chơi");
});

// ---------- mô phỏng người chơi giả bằng chính engine Blitz ----------
const gauss = (r: Rng) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

/**
 * Người chơi giả có "giới hạn" a (ln giây). Xác suất đúng ngay lần đầu giảm khi câu khó hơn giới hạn;
 * thời gian giải = d · exp(0.3·(ln d − a) + 0.1 + nhiễu). Sai thì sang câu mới, hạ mức và có ba câu củng cố.
 * Đây chỉ kiểm tra bộ máy (đơn điệu, hội tụ, ổn định), KHÔNG chứng minh tính đúng của NQ với người thật.
 */
function simulateRun(a: number, r: Rng, seed: number): AnswerLog[] {
  const run = createRun(seed, "blitz");
  const log: AnswerLog[] = [];
  let at = 0, qAt = 0;
  for (;;) {
    const q = run.question, d = q.d!, dl = Math.log(d);
    const pc = 0.97 / (1 + Math.exp((dl - (a + 0.3)) / 0.3));
    const t = Math.min(30000, Math.max(300, d * 1000 * Math.exp(0.3 * (dl - a) + 0.1 + gauss(r) * 0.25)));
    if (at + t >= 60000) break;
    at += t;
    if (r() < pc) {
      applyAnswer(run, String(q.answer), at - qAt);
      log.push({ q: q.text, typed: q.answer, correct: true, t: at, ms: at - qAt, skill: q.skill, d });
      qAt = at;
    } else {
      applyAnswer(run, String(q.answer + 1), at - qAt);
      log.push({ q: q.text, typed: q.answer + 1, correct: false, t: at, ms: at - qAt, skill: q.skill, d });
      qAt = at;
    }
  }
  return log;
}

/** NQ sau mỗi ván cho một nhóm người chơi giả cùng giới hạn (giây) */
function cohort(limitSeconds: number, runs: number, players: number, salt = 0): number[][] {
  const a = Math.log(limitSeconds);
  const byRun: number[][] = Array.from({ length: runs }, () => []);
  for (let p = 0; p < players; p++) {
    const r = createRng(5000 + p * 31 + Math.round(limitSeconds * 100) + salt);
    let st: RatingState = { ...NEW_RATING };
    for (let k = 0; k < runs; k++) {
      st = updateRating(st, firstAttempts(simulateRun(a, r, Math.floor(r() * 2 ** 31)), false));
      byRun[k].push(nqOf(st.rho));
    }
  }
  return byRun;
}

/** Sprint: 20 câu đúng, sai thì hạ mức và sang câu mới; không giới hạn thời gian */
function simulateSprint(a: number, r: Rng, seed: number): AnswerLog[] {
  const run = createRun(seed, "sprint");
  const log: AnswerLog[] = [];
  let at = 0, qAt = 0;
  while (run.correct < 20) {
    const q = run.question, d = q.d!, dl = Math.log(d);
    const pc = 0.97 / (1 + Math.exp((dl - (a + 0.3)) / 0.3));
    const t = Math.min(30000, Math.max(300, d * 1000 * Math.exp(0.3 * (dl - a) + 0.1 + gauss(r) * 0.25)));
    at += t;
    if (r() < pc) {
      applyAnswer(run, String(q.answer), at - qAt);
      log.push({ q: q.text, typed: q.answer, correct: true, t: at, ms: at - qAt, d });
    } else {
      applyAnswer(run, String(q.answer + 1), at - qAt);
      log.push({ q: q.text, typed: q.answer + 1, correct: false, t: at, ms: at - qAt, d });

    }
    qAt = at;
  }
  return log;
}

/** Leo tháp: 3 tim; sai, bỏ qua hoặc quá thanh thời gian là mất tim và sang câu mới */
function simulateZen(a: number, r: Rng, seed: number): AnswerLog[] {
  const tower = createTower(seed);
  let q = towerQuestion(tower), combo = 0, at = 0;
  const log: AnswerLog[] = [];
  for (let i = 0; i < 120 && tower.hearts > 0; i++) {
    const d = q.d!, dl = Math.log(d);
    const budget = survivalBudget(q.diff, String(q.answer).length, tower.floor);
    const t = Math.min(30000, Math.max(300, d * 1000 * Math.exp(0.3 * (dl - a) + 0.1 + gauss(r) * 0.25)));
    if (t >= budget) {
      at += budget;
      log.push({ q: q.text, typed: -1, correct: false, timedOut: true, t: at, ms: budget, d });
      loseTowerHeart(tower);
      combo = 0;
    } else if (r() < 0.97 / (1 + Math.exp((dl - (a + 0.3)) / 0.3))) {
      at += t;
      combo++;
      climb(tower, q.diff, combo, t, budget);
      log.push({ q: q.text, typed: q.answer, correct: true, t: at, ms: t, d });
    } else {
      at += t;
      log.push({ q: q.text, typed: q.answer + 1, correct: false, t: at, ms: t, d });
      loseTowerHeart(tower);
      combo = 0;
    }
    q = towerQuestion(tower);
  }
  return log;
}

ok("Sprint và Leo tháp cũng tính NQ, và người giỏi hơn có NQ cao hơn; sai lệch ≤ 7 ở nhóm chính, ≤ 13 ở nhóm rất giỏi", () => {
  const nqAfter = (mode: "blitz" | "sprint" | "zen", limit: number) => {
    const a = Math.log(limit);
    const out: number[] = [];
    for (let p = 0; p < 16; p++) {
      const r = createRng(31000 + p * 31 + Math.round(limit * 100));
      let st: RatingState = { ...NEW_RATING };
      for (let k = 0; k < 6; k++) {
        const seed = Math.floor(r() * 2 ** 31);
        const log = mode === "blitz" ? simulateRun(a, r, seed) : mode === "sprint" ? simulateSprint(a, r, seed) : simulateZen(a, r, seed);
        st = updateRating(st, firstAttempts(log, false));
      }
      out.push(nqOf(st.rho));
    }
    return mean(out);
  };
  let lastSprint = -Infinity, lastZen = -Infinity;
  for (const limit of [2, 3, 4.5, 6.5]) {
    const b = nqAfter("blitz", limit), sp = nqAfter("sprint", limit), z = nqAfter("zen", limit);
    assert.ok(Math.abs(sp - b) <= 7, `${limit}s Sprint ${sp.toFixed(0)} vs Blitz ${b.toFixed(0)}`);
    assert.ok(Math.abs(z - b) <= (limit <= 4.5 ? 7 : 13), `${limit}s Leo tháp ${z.toFixed(0)} vs Blitz ${b.toFixed(0)}`);
    assert.ok(sp > lastSprint && z > lastZen, "người giỏi hơn phải có NQ cao hơn ở mọi chế độ");
    lastSprint = sp;
    lastZen = z;
  }
});

ok("mô phỏng: người giỏi hơn có NQ cao hơn, cách nhau rõ ràng, người trung bình ≈ 100", () => {
  const limits = [1.2, 2, 3, 4.5, 6.5, 9];
  const finals = limits.map((s) => mean(cohort(s, 6, 24)[5]));
  for (let i = 1; i < finals.length; i++) assert.ok(finals[i] - finals[i - 1] >= (i >= 4 ? 6 : 8), `${limits[i]}s: ${finals.map((x) => x.toFixed(0))}`);
  assert.ok(Math.abs(finals[2] - 100) <= 5, `NQ người 3 giây: ${finals[2].toFixed(1)}`);
  assert.ok(finals[0] >= 55 && finals[0] <= 78, `NQ người 1.2 giây: ${finals[0].toFixed(1)}`);
  assert.ok(finals[5] >= 120 && finals[5] <= 148, `NQ người 9 giây: ${finals[5].toFixed(1)}`);
});

ok("mô phỏng: cùng một người, NQ dao động ít giữa các nhóm (≈ ±6 NQ sau 1 ván, ±4 sau 6 ván)", () => {
  const c = cohort(3, 6, 30, 77);
  assert.ok(sd(c[0]) <= 10, `sau 1 ván: ${sd(c[0]).toFixed(1)}`);
  assert.ok(sd(c[5]) <= 6, `sau 6 ván: ${sd(c[5]).toFixed(1)}`);
  assert.ok(sd(c[5]) < sd(c[0]), "càng chơi nhiều càng ổn định");
});

ok("mô phỏng: người tiến bộ thì NQ theo kịp (luyện tập làm NQ tăng)", () => {
  const players = 16;
  const before: number[] = [], after: number[] = [];
  for (let p = 0; p < players; p++) {
    const r = createRng(9000 + p * 17);
    let st: RatingState = { ...NEW_RATING };
    for (let k = 0; k < 12; k++) st = updateRating(st, firstAttempts(simulateRun(Math.log(2), r, Math.floor(r() * 2 ** 31)), false));
    before.push(nqOf(st.rho));
    for (let k = 0; k < 15; k++) st = updateRating(st, firstAttempts(simulateRun(Math.log(4.5), r, Math.floor(r() * 2 ** 31)), false));
    after.push(nqOf(st.rho));
  }
  const steady = mean(cohort(4.5, 6, 20)[5]);
  assert.ok(mean(after) - mean(before) >= 0.8 * (steady - mean(before)), `trước ${mean(before).toFixed(0)} → sau ${mean(after).toFixed(0)} (đích ${steady.toFixed(0)})`);
});

ok("NQ ít phụ thuộc tốc độ leo của Blitz: đổi nhịp PACE_LADDER chỉ lệch vài điểm", () => {
  const saved = { ...PACE_LADDER };
  const nqFor = (limit: number) => mean(cohort(limit, 5, 16, 3)[4]);
  try {
    const base = [2, 3, 4.5].map(nqFor);
    PACE_LADDER.initialDifficultyGain = saved.initialDifficultyGain * .5;
    const slow = [2, 3, 4.5].map(nqFor);
    PACE_LADDER.initialDifficultyGain = saved.initialDifficultyGain;
    PACE_LADDER.slowdown = saved.slowdown * 2;
    const harsh = [2, 3, 4.5].map(nqFor);
    base.forEach((b, i) => {
      assert.ok(Math.abs(slow[i] - b) <= 8, `leo chậm: ${slow[i].toFixed(0)} vs ${b.toFixed(0)}`);
      assert.ok(Math.abs(harsh[i] - b) <= 8, `leo phần sau nhanh hơn: ${harsh[i].toFixed(0)} vs ${b.toFixed(0)}`);
    });
  } finally {
    Object.assign(PACE_LADDER, saved);
  }
});

console.log(`\nPASS: ${passed} nhóm kiểm tra NQ.`);
