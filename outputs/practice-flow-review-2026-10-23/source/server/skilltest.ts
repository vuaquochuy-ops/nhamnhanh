import { difficultyDrop, advanceDifficulty, newProgression } from '../src/engine/progression';
import { newRacer, raceAnswer, raceLoss } from '../src/engine/group';
import assert from "node:assert/strict";
import { SKILLS, SKILL_IDS, skillWeights, dOfLevel, UNLOCK_LEVEL, tierOfD, LADDER_MIN, LADDER_MAX, type Track } from "../src/engine/skills";
import { QuestionStream } from "../src/engine/questions";
import { createRng } from "../src/engine/rng";
import { createRun, applyAnswer, skipQuestion } from "../src/engine/run";
import { createTower, towerQuestion, survivalBudget, climb, loseTowerHeart } from "../src/engine/tower";
import { firstAttempts } from "../src/engine/rating";
import { PENALTY, blitzGain, pointsForD, RULESET, pacedLevel, sprintLevel, type RunResult } from "../src/engine/modes";
import { budgetMsForD, tierIndexForD } from "../src/engine/speed";
import { verifyRun } from "./verifyRun";

let passed = 0;
const ok = (name: string, fn: () => void) => {
  fn();
  passed++;
  console.log("  ✓", name);
};

// ---------- danh mục ----------
ok("danh mục: 65 dạng, mã duy nhất, đúng đường, d tăng dần trong từng đường", () => {
  assert.equal(SKILLS.length, 65);
  assert.equal(SKILL_IDS.size, 65);
  const last: Record<string, number> = {};
  for (const s of SKILLS) {
    assert.ok(s.id.startsWith(s.track), s.id);
    assert.ok(s.d > 0);
    assert.ok((last[s.track] ?? 0) <= s.d, `${s.id} không tăng dần`);
    last[s.track] = s.d;
  }
});

// ---------- hàm sinh câu ----------
ok("mọi dạng câu: đáp án là số nguyên 0–99999, đề không lỗi", () => {
  for (const s of SKILLS) {
    const rng = createRng(1234 + s.id.length * 7);
    for (let i = 0; i < 400; i++) {
      const { text, answer } = s.gen(rng);
      assert.ok(Number.isInteger(answer) && answer >= 0 && answer <= 99999, `${s.id}: ${text} = ${answer}`);
      assert.ok(text.length > 0 && text.length <= 24 && !/NaN|undefined|Infinity/.test(text), `${s.id}: ${text}`);
    }
  }
});

ok("tính chất từng dạng: nhớ / mượn / chia hết / căn đúng", () => {
  const draw = (id: string, n = 300) => {
    const s = SKILLS.find((k) => k.id === id)!;
    const rng = createRng(99);
    return Array.from({ length: n }, () => s.gen(rng));
  };
  const parse2 = (t: string) => {
    const m = /^(\d+) ([+−×÷]) (\d+)$/.exec(t);
    assert.ok(m, t);
    return { a: Number(m![1]), op: m![2], b: Number(m![3]) };
  };
  for (const id of ["C1", "C2", "C3", "C5", "C6", "C8", "C10", "C13"]) {
    for (const { text, answer } of draw(id)) {
      const { a, b, op } = parse2(text);
      assert.equal(op, "+");
      assert.equal(a + b, answer);
      const noCarry = id === "C2" || id === "C5";
      const carry = (a % 10) + (b % 10) >= 10;
      if (noCarry) assert.ok(!carry && answer < 100, text);
      if (id === "C3" || id === "C6" || id === "C8" || id === "C10" || id === "C13") assert.ok(carry, text);
    }
  }
  for (const id of ["C4", "C7", "C9", "C11", "C14"]) {
    for (const { text, answer } of draw(id)) {
      const { a, b, op } = parse2(text);
      assert.equal(op, "−");
      assert.equal(a - b, answer);
      assert.ok(answer >= 1 && a % 10 < b % 10, text);
    }
  }
  for (const id of ["D1", "D2", "D4", "D5", "D6", "D7"]) {
    for (const { text, answer } of draw(id)) {
      const { a, b, op } = parse2(text);
      assert.equal(op, "÷");
      assert.equal(a % b, 0, text);
      assert.equal(a / b, answer);
    }
  }
  for (const { text, answer } of draw("D3")) {
    const m = /^Dư của (\d+) ÷ (\d+)$/.exec(text)!;
    assert.ok(m, text);
    assert.equal(Number(m[1]) % Number(m[2]), answer);
    assert.ok(answer >= 1);
  }
  for (const id of ["S2", "S6", "S8"]) {
    for (const { text, answer } of draw(id)) {
      const n = Number(/^√(\d+)$/.exec(text)![1]);
      assert.equal(answer * answer, n);
    }
  }
  for (const { text, answer } of draw("X4")) {
    const m = /^\? × (\d+) = (\d+)$/.exec(text)!;
    assert.equal(answer * Number(m[1]), Number(m[2]));
  }
  for (const { text, answer } of draw("X3")) {
    const m = /^(\d+) \+ \? = (\d+)$/.exec(text)!;
    assert.equal(Number(m[1]) + answer, Number(m[2]));
  }
  for (const { text, answer } of draw("S3")) assert.equal(2 ** Math.round(Math.log2(answer)), answer, text);
});

ok("dạng giữa thang không trộn biến thể khởi động: phân số rút gọn, tìm ẩn, luỹ thừa và chia", () => {
  const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;
  for (const id of ['D4', 'P3', 'X4', 'S2', 'S3', 'M5']) {
    const skill = SKILLS.find(s => s.id === id)!, rng = createRng(777);
    for (let i = 0; i < 400; i++) {
      const q = skill.gen(rng), nums = q.text.match(/\d+/g)!.map(Number);
      if (id === 'D4') assert.ok(nums[0] % 10 !== 0, q.text);
      if (id === 'P3') { assert.ok(nums[0] > 1); assert.equal(gcd(nums[0], nums[1]), 1); }
      if (id === 'X4') assert.ok(q.answer >= 12);
      if (id === 'S2') assert.ok(q.answer >= 6);
      if (id === 'S3') assert.ok(q.answer >= 128);
      if (id === 'M5' && nums[1] === 5) assert.ok(nums[0] >= 100);
    }
  }
});

// ---------- cửa sổ trượt ----------
ok("trọng số: mỗi đường chỉ xuất hiện từ level mở khoá", () => {
  for (let L = LADDER_MIN; L <= LADDER_MAX; L++) {
    const w = skillWeights(L);
    assert.ok(w.reduce((a, b) => a + b, 0) > 0, `L${L} không có dạng nào`);
    SKILLS.forEach((s, i) => {
      if (L < UNLOCK_LEVEL[s.track as Track]) assert.equal(w[i], 0, `${s.id} xuất hiện sớm ở L${L}`);
    });
  }
  assert.equal(UNLOCK_LEVEL.D, 6);
});

ok("chuyển level mượt: phân bố câu đổi ≤ 8% giữa hai level liền nhau", () => {
  let prev: number[] | null = null;
  let max = 0;
  for (let L = LADDER_MIN; L <= LADDER_MAX; L++) {
    const w = skillWeights(L);
    const t = w.reduce((a, b) => a + b, 0);
    const p = w.map((x) => x / t);
    if (prev) max = Math.max(max, 0.5 * p.reduce((a, x, i) => a + Math.abs(x - prev![i]), 0));
    prev = p;
  }
  assert.ok(max <= 0.08, `lệch lớn nhất ${max.toFixed(3)}`);
});

ok("độ khó trung bình bám d(L) ở giữa thang và không bao giờ giảm khi level tăng", () => {
  let prevMean = 0;
  for (let L = LADDER_MIN; L <= LADDER_MAX; L++) {
    const w = skillWeights(L);
    const t = w.reduce((a, b) => a + b, 0);
    const mean = Math.exp(w.reduce((a, x, i) => a + (x / t) * Math.log(SKILLS[i].d), 0));
    assert.ok(mean >= prevMean - 1e-9, `L${L} giảm`);
    prevMean = mean;
    if (L >= 20 && L <= 75) assert.ok(Math.abs(Math.log(mean / dOfLevel(L))) <= 0.12, `L${L}: ${mean.toFixed(2)} vs ${dOfLevel(L).toFixed(2)}`);
  }
  assert.ok(Math.abs(dOfLevel(1) - 1.2) < 1e-9 && Math.abs(dOfLevel(100) - 12) < 1e-9);
});

ok("nhãn bậc 1–5 suy ra từ d", () => {
  assert.equal(tierOfD(1.2), 1);
  assert.equal(tierOfD(2.0), 2);
  assert.equal(tierOfD(4.0), 3);
  assert.equal(tierOfD(6.5), 4);
  assert.equal(tierOfD(12), 5);
});

// ---------- xác định theo seed ----------
ok("cùng seed và cùng chuỗi level → cùng dãy đề; khác seed → khác", () => {
  const path = (s: QuestionStream) => Array.from({ length: 200 }, (_, i) => s.nextAt(1 + ((i * 7) % 100)).text);
  assert.deepEqual(path(new QuestionStream(42)), path(new QuestionStream(42)));
  assert.notDeepEqual(path(new QuestionStream(42)), path(new QuestionStream(43)));
});

// ---------- luật Blitz ----------
const answerOf = (run: ReturnType<typeof createRun>) => String(run.question.answer);

ok("Blitz: bắt đầu level 1; 8 câu đầu đều, sau đó leo chậm dần và có trần 100", () => {
  const run = createRun(7, "blitz");
  assert.equal(run.ladder, 1);
  assert.ok(run.question.skill && run.question.d !== undefined);
  assert.equal(run.level, run.question.diff);
  let expected = 1;
  for (let i = 0; i < 1000; i++) {
    expected = Math.min(100, expected + blitzGain(i));
    applyAnswer(run, answerOf(run), 150);
    assert.equal(run.ladder, expected);
    assert.equal(run.level, run.question.diff);
  }
  assert.ok(run.ladder < 100);
  run.ladder = 99.9999;
  applyAnswer(run, answerOf(run), 150);
  assert.equal(run.ladder, 100);
  assert.ok(Math.abs(blitzGain(0) - (pacedLevel(1) - 1)) < 1e-9);
  assert.ok(blitzGain(6) > blitzGain(8));
  assert.ok(blitzGain(8) > blitzGain(20) && blitzGain(20) > blitzGain(80));
  assert.ok(blitzGain(4000) > 0);
  applyAnswer(run, String(run.question.answer + 1), 150);
  const lower = run.ladder;
  for (let i = 0; i < 4; i++) applyAnswer(run, answerOf(run), 150);
  assert.ok(run.ladder > lower, "chạm trần rồi sai vẫn leo lại được");
});

ok("Blitz: sai hạ mức theo vùng khó, đổi câu, mất combo và 20 điểm", () => {
  const run = createRun(8, "blitz");
  for (let i = 0; i < 10; i++) applyAnswer(run, answerOf(run), 150);
  const L = run.ladder, text = run.question.text, score = run.score;
  const o = applyAnswer(run, String(run.question.answer + 1), 150);
  assert.equal(o.ok, false);
  assert.equal(run.ladder, L - difficultyDrop(L));
  assert.notEqual(run.question.text, text);
  assert.equal(run.combo, 0);
  assert.equal(run.score, score - PENALTY.blitzWrongPoints);
  assert.equal(run.maxLadder, L);
  const fresh = createRun(8, "blitz");
  applyAnswer(fresh, String(fresh.question.answer + 1), 150);
  assert.equal(fresh.ladder, LADDER_MIN, "không xuống dưới level 1");
});

ok("Blitz: bỏ qua hạ mức theo vùng khó, đổi câu, mất 30 điểm", () => {
  const run = createRun(9, "blitz");
  for (let i = 0; i < 10; i++) applyAnswer(run, answerOf(run), 150);
  const L = run.ladder, score = run.score;
  skipQuestion(run);
  assert.equal(run.ladder, L - difficultyDrop(L));
  assert.equal(run.score, score - PENALTY.blitzSkipPoints);
  assert.equal(run.level, run.question.diff);
});

ok("điểm và thanh tốc độ tính từ d", () => {
  assert.equal(budgetMsForD(1.2), 3120);
  assert.equal(budgetMsForD(12), 31200);
  assert.equal(budgetMsForD(0.5), 3000);
  assert.equal(tierIndexForD(500, 1.2), 0);
  assert.equal(tierIndexForD(2500, 1.2), 2);
  assert.equal(tierIndexForD(99999, 1.2), 3);
  assert.ok(pointsForD(1.2, 1, 150) < pointsForD(4.2, 1, 150) && pointsForD(4.2, 1, 150) < pointsForD(12, 1, 150));
  assert.equal(pointsForD(3, 0, 99999), Math.round(10 * Math.pow(3, 1.4)));
});

ok("1v1 dùng thang mượt chung seed, cùng lộ trình độ khó với chơi đơn", () => {
  const a = createRun(11, 'versus'), b = createRun(11, 'versus');
  for (let i = 0; i < 80; i++) {
    assert.ok(a.question.skill); assert.deepEqual(a.question, b.question);
    assert.ok(Math.abs(a.ladder - pacedLevel(i)) < 1e-9);
    applyAnswer(a, answerOf(a), 150); applyAnswer(b, answerOf(b), 150);
  }
});
ok("câu liên tiếp khi đúng: không tụt d, không nhảy d quá 30%, bám mức mục tiêu", () => {
  for (let seed = 1; seed <= 500; seed++) {
    const stream = new QuestionStream(seed); let previous: ReturnType<QuestionStream['nextAt']> | null = null;
    for (let i = 0; i < 120; i++) {
      const q = stream.nextAt(pacedLevel(i));
      if (previous) {
        assert.ok(q.d! >= previous.d!, `seed ${seed}, câu ${i + 1}: tụt ${previous.d} → ${q.d}`);
        assert.ok(q.d! <= previous.d! * 1.3 + 1e-9, `seed ${seed}: ${previous.d} → ${q.d}`);
      }
      if (i === 0) assert.ok(/^[CM]/.test(q.skill!) && q.d === 1.2);
      assert.ok(q.d! <= dOfLevel(pacedLevel(i)) + 1e-9);
      const below = SKILLS.filter(s => s.d <= dOfLevel(pacedLevel(i))).map(s => s.d);
      assert.ok(q.d! >= Math.max(...below), `câu ${i + 1}: bỏ quên mức gần mục tiêu`);
      previous = q;
    }
  }
});

ok("Sprint: cùng seed có cùng 20 câu, mỗi bước mục tiêu tăng dưới 13%", () => {
  for (const seed of [1, 12, 77, 12345]) {
    const a = createRun(seed, 'sprint'), b = createRun(seed, 'sprint');
    for (let i = 0; i < 20; i++) {
      assert.deepEqual(a.question, b.question);
      assert.ok(SKILL_IDS.has(a.question.skill!));
      assert.ok(Math.abs(a.ladder - sprintLevel(i)) < 1e-9);
      if (i > 0) assert.ok(dOfLevel(a.ladder) / dOfLevel(sprintLevel(i - 1)) < 1.13);
      applyAnswer(a, answerOf(a), 150);
      applyAnswer(b, answerOf(b), 150);
    }
    assert.ok(Math.abs(a.maxLadder - sprintLevel(19)) < 1e-9);
  }
});

ok("Sprint: sai/bỏ qua hạ mức và đổi câu, giữ điểm phạt và ba câu hồi phục", () => {
  const run = createRun(12, 'sprint');
  for (let i = 0; i < 9; i++) applyAnswer(run, answerOf(run), 150);
  const q = run.question, ladder = run.ladder;
  applyAnswer(run, String(q.answer + 1), 150);
  assert.notEqual(run.question, q);
  assert.ok(run.ladder < ladder);
  const afterWrong = run.ladder;
  skipQuestion(run);
  assert.ok(run.ladder < afterWrong);
  assert.equal(run.penalty, 5000);
  const recovering = run.ladder;
  for (let i = 0; i < 3; i++) { applyAnswer(run, answerOf(run), 150); assert.equal(run.ladder, recovering); }
  applyAnswer(run, answerOf(run), 150);
  assert.ok(run.ladder > recovering);
});

ok("Blitz b7: sau 20 câu đúng theo đường cong, mục tiêu tăng dưới 13% mỗi câu đầu", () => {
  const run = createRun(22, 'blitz');
  for (let i = 0; i < 20; i++) {
    const previous = run.ladder;
    applyAnswer(run, answerOf(run), 150);
    assert.ok(dOfLevel(run.ladder) / dOfLevel(previous) < 1.13);
  }
  assert.ok(Math.abs(run.maxLadder - pacedLevel(20)) < 1e-9);
});

ok("ba chế độ: độ khó mục tiêu tăng đều tám câu đầu, bước giảm dần về sau; câu 20 ở L39", () => {
  for (const mode of ['sprint', 'blitz', 'versus'] as const) {
    const run = createRun(42, mode);
    let previousStep = 0.15;
    for (let i = 0; i < 20; i++) {
      const before = dOfLevel(run.ladder);
      if (i < 8) assert.ok(Math.abs(before - (1.2 + 0.15 * i)) < 1e-9);
      if (i === 19) assert.ok(run.ladder >= 39 && run.ladder < 40);
      applyAnswer(run, answerOf(run), 800);
      const step = dOfLevel(run.ladder) - before;
      if (i >= 7 && (mode !== 'sprint' || i < 19)) {
        assert.ok(step < previousStep && step > 0, `${mode}: bước ${i + 1} = ${step}`);
      }
      previousStep = step;
    }
  }
});

ok("các vùng trung gian có nhiều dạng và không lặp ngay một dạng khi còn lựa chọn", () => {
  assert.ok(SKILLS.filter(s => s.d === 2.5).length >= 3);
  assert.ok(SKILLS.filter(s => s.d === 4.5).length >= 4);
  for (const level of [37, 58]) {
    const stream = new QuestionStream(42);
    let previous = '';
    for (let i = 0; i < 12; i++) {
      const q = stream.nextAt(level);
      assert.notEqual(q.skill, previous, `L${level}: lặp ${q.skill}`);
      previous = q.skill!;
    }
  }
});

ok("dạng trung gian: hai hàng nhớ, trừ không mượn, chia hết, biểu thức đúng", () => {
  for (const id of ['C5a', 'C5b', 'M4a', 'C9a', 'D4a', 'X5a']) {
    const s = SKILLS.find(s => s.id === id)!, rng = createRng(321);
    for (let i = 0; i < 400; i++) {
      const item = s.gen(rng);
      const nums = item.text.match(/\d+/g)!.map(Number);
      if (id === 'C5a') { const [a, b] = nums; assert.ok(a % 10 >= b % 10); assert.equal(item.answer, a - b); }
      if (id === 'C5b') { const [a, b] = nums; assert.ok(a < 50 && b < 40); assert.ok(a % 10 + b % 10 >= 10); assert.equal(item.answer, a + b); }
      if (id === 'M4a') { const [a, b] = nums; assert.ok(a < 40 && b >= 3 && b <= 4); assert.ok(a % 10 * b >= 10); assert.equal(item.answer, a * b); }
      if (id === 'C9a') { const [a, b] = nums; assert.ok(b >= 10); assert.ok(a % 10 + b % 10 >= 10); assert.ok(Math.floor(a / 10) % 10 + Math.floor(b / 10) + 1 >= 10); assert.equal(item.answer, a + b); }
      if (id === 'D4a') { const [a, b] = nums; assert.ok(a >= 100 && a < 1000); assert.equal(a % b, 0); assert.notEqual(a % 10, 0); assert.equal(item.answer, a / b); }
      if (id === 'X5a') { const [a, b, c, e] = nums; assert.equal(item.answer, (a + b) * c + (item.text.includes('−') ? -e : e)); }
    }
  }
});

ok("đề thực tế: cuối 20 câu có thử thách rõ hơn khởi động, không luẩn quẩn nhóm dễ", () => {
  for (const mode of ['sprint', 'blitz', 'versus'] as const) {
    let early = 0, late = 0, easyLate = 0, distinct = 0;
    const seeds = 500;
    for (let seed = 1; seed <= seeds; seed++) {
      const run = createRun(seed, mode), seen = new Set<string>();
      for (let i = 0; i < 20; i++) {
        const q = run.question;
        seen.add(q.skill!);
        if (i < 5) early += q.d!;
        if (i >= 15) {
          late += q.d!;
          if (q.d! <= 1.6) easyLate++;
        }
        applyAnswer(run, answerOf(run), 800);
      }
      distinct += seen.size;
    }
    assert.ok(early / (5 * seeds) < 1.8, `${mode}: khởi động quá khó`);
    assert.ok(late / (5 * seeds) >= 2.5, `${mode}: câu cuối vẫn quá dễ`);
    assert.ok(easyLate / (5 * seeds) < 0.05, `${mode}: quá nhiều câu dễ ở cuối`);
    assert.ok(distinct / seeds >= 8, `${mode}: lặp quá ít dạng câu`);
  }
});

// ---------- server chấm lại ----------
function blitzSample(seed: number) {
  const run = createRun(seed, "blitz");
  const log: RunResult["log"] = [];
  let at = 0, questionAt = 0;
  const push = (extra: Partial<RunResult["log"][number]> & { q: string; typed: number }) => {
    log.push({ correct: false, t: at, ms: at - questionAt, ...extra });
  };
  for (let i = 0; i < 70; i++) {
    at += 200;
    const q = run.question;
    if (i % 17 === 5) {
      applyAnswer(run, String(q.answer + 1), 200);
      push({ q: q.text, typed: q.answer + 1 });
      questionAt = at;
    } else if (i % 23 === 11) {
      skipQuestion(run);
      push({ q: q.text, typed: -1, skipped: true });
      questionAt = at;
    } else {
      applyAnswer(run, String(q.answer), at - questionAt);
      push({ q: q.text, typed: q.answer, correct: true });
      questionAt = at;
    }
  }
  const result: RunResult = {
    mode: "blitz", seed, durationMs: 60000, score: 999999, correct: 0, wrong: 0, skipped: 0,
    penalty: 0, bestCombo: 0, maxLevel: 1, log,
  };
  return { run, result };
}

ok("server chấm lại ván Blitz thang kỹ năng: điểm và level khớp với engine", () => {
  for (const seed of [1, 2, 3, 12345]) {
    const { run, result } = blitzSample(seed);
    const v = verifyRun(result);
    assert.equal(v.score, run.score);
    assert.equal(v.correct, run.correct);
    assert.equal(v.maxLadder, run.maxLadder);
    assert.ok(run.maxLadder > 20);
  }
});

ok("server gắn d và mã kỹ năng từ engine, không tin số client gửi", () => {
  const { run, result } = blitzSample(21);
  result.log.forEach((entry) => { entry.d = 9999; entry.skill = "ZZ"; });
  const v = verifyRun(result);
  assert.equal(v.log.length, result.log.length);
  assert.ok(v.log.every((entry) => entry.d! > 0 && entry.d! <= 12 && SKILL_IDS.has(entry.skill!)));
  assert.equal(v.log[0].d, createRun(21, "blitz").question.d);
  assert.ok(run.maxLadder > 0);
});

ok("server từ chối nhật ký bị sửa", () => {
  const { result } = blitzSample(5);
  result.log[10] = { ...result.log[10], q: "1 + 1" };
  assert.throws(() => verifyRun(result));
});

function sprintSample(seed: number) {
  const run = createRun(seed, "sprint");
  const log: RunResult["log"] = [];
  let at = 0;
  let q = run.question;
  at += 150;
  applyAnswer(run, String(q.answer + 1), 150);
  log.push({ q: q.text, typed: q.answer + 1, correct: false, t: at + run.penalty, ms: 150 });
  q = run.question;
  at += 150;
  skipQuestion(run);
  log.push({ q: q.text, typed: -1, correct: false, skipped: true, t: at + run.penalty, ms: 150 });
  for (let i = 0; i < 20; i++) {
    q = run.question;
    at += 150;
    applyAnswer(run, String(q.answer), 150);
    log.push({ q: q.text, typed: q.answer, correct: true, t: at + run.penalty, ms: 150 });
  }
  const result: RunResult = {
    mode: "sprint", seed, durationMs: at + run.penalty, score: 0, correct: 0, wrong: 0, skipped: 0,
    penalty: 0, bestCombo: 0, maxLevel: 1, log,
  };
  return { run, result };
}

ok("Sprint: câu thang mượt có d và mã kỹ năng; server gắn d và đúng/sai từ engine, bỏ qua cờ `correct` giả", () => {
  const { result } = sprintSample(4);
  const honest = verifyRun(structuredClone(result));
  assert.ok(honest.maxLadder! < sprintLevel(19));
  assert.equal(honest.rules, RULESET.sprint);
  assert.throws(() => verifyRun({ ...result, rules: 'v1' }), /Luật chơi đã đổi/);
  assert.ok(honest.log.every((x) => x.d! > 0 && x.d! <= 12 && SKILL_IDS.has(x.skill!)));
  assert.equal(firstAttempts(honest.log, false).length, 22, "mỗi dòng là một câu mới kể cả sau sai");
  // Cờ `correct` do client đặt không có giá trị: câu gõ sai vẫn là sai, câu gõ đúng vẫn là đúng
  const forged = structuredClone(result);
  forged.log[0].correct = true; // dòng đầu là câu gõ SAI
  forged.log[2].correct = false; // dòng này là câu gõ ĐÚNG
  const v = verifyRun(forged);
  assert.equal(v.log[0].correct, false);
  assert.equal(v.log[2].correct, true);
  assert.equal(v.log[1].skipped, true);
});

ok("Leo tháp: server chấm lại, gắn d và cờ hết giờ từ engine", () => {
  const seed = 8;
  const tower = createTower(seed,'t3');
  const log: RunResult["log"] = [];
  let q = towerQuestion(tower), at = 0, combo = 0;
  for (let i = 0; i < 9; i++) {
    at += 150;
    combo++;
    const budget = survivalBudget(q.diff, String(q.answer).length, tower.floor);
    climb(tower, q.diff, combo, 150, budget);
    log.push({ q: q.text, typed: q.answer, correct: true, t: at, ms: 150 });
    q = towerQuestion(tower);
  }
  for (let i = 0; i < 3; i++) {
    const budget = survivalBudget(q.diff, String(q.answer).length, tower.floor);
    at += budget;
    log.push({ q: q.text, typed: -1, correct: true /* giả: engine phải sửa lại */, t: at, ms: budget, timedOut: true });
    loseTowerHeart(tower);
    if (tower.hearts) {
      at += 900;
      q = towerQuestion(tower);
    }
  }
  const v = verifyRun({
    mode: "zen", seed, rules:"t3", durationMs: at, score: 0, correct: 0, wrong: 0, skipped: 0, penalty: 0, bestCombo: 0, maxLevel: 1, log,
  });
  assert.equal(v.log.length, 12);
  assert.ok(v.log.every((x) => x.d! > 0));
  assert.deepEqual(v.log.map((x) => x.correct), [...Array(9).fill(true), false, false, false]);
  assert.equal(firstAttempts(v.log, false).length, 12);
});

ok("câu bậc cũ (next / special) đều có d ước lượng hợp lý", () => {
  const s = new QuestionStream(123);
  for (let lvl = 1; lvl <= 5; lvl++) for (let i = 0; i < 200; i++) {
    const x = s.next(lvl);
    assert.ok(x.d! >= 1.2 && x.d! <= 5.5 && x.skill === undefined, `bậc ${lvl}: ${x.text} d=${x.d}`);
  }
  for (const kind of ["times11", "percent", "square", "mul2x2"] as const) assert.ok(s.special(kind).d! > 0);
  // Gắn d không làm đổi đề theo seed: cùng seed vẫn ra đúng dãy câu như trước đây
  const a = new QuestionStream(77), b = new QuestionStream(77);
  assert.deepEqual(Array.from({ length: 30 }, (_, i) => a.next(1 + (i % 5)).text), Array.from({ length: 30 }, (_, i) => b.next(1 + (i % 5)).text));
});

ok("phiên bản luật: Sprint s7, Blitz b8, tháp t4", () => {
  assert.deepEqual(RULESET, { sprint: "s7", blitz: "b8", zen: "t4" });
});

ok("mọi chế độ: sai vùng khó hạ nhanh, ba câu đúng giữ mức, câu thứ tư chỉ tăng một bước nhỏ", () => {
  assert.ok(difficultyDrop(60) > difficultyDrop(20));
  for (const mode of ['sprint', 'blitz', 'versus'] as const) {
    const run = createRun(42, mode);
    run.ladder = 60; run.pacing.mastered = 50;
    for (let i = 0; i < 20; i++) run.question = run.stream.nextAt(60);
    const old = run.question;
    applyAnswer(run, String(old.answer + 1), 150);
    assert.equal(run.ladder, 53);
    assert.ok(run.question.d! < old.d!);
    const level = run.ladder, d = run.question.d;
    for (let i = 0; i < 3; i++) { applyAnswer(run, answerOf(run), 150); assert.equal(run.ladder, level); assert.equal(run.question.d, d); }
    applyAnswer(run, answerOf(run), 150);
    assert.ok(run.ladder > level && run.ladder < level + 0.2);
  }
  const tower = createTower(42,'t3'); tower.pacing.ladder = 60; tower.pacing.mastered = 50;
  for (let i = 0; i < 20; i++) towerQuestion(tower);
  const old = towerQuestion(tower); loseTowerHeart(tower); const next = towerQuestion(tower);
  assert.equal(tower.pacing.ladder, 53); assert.ok(next.d! < old.d!); assert.equal(tower.floor, 1);
  const racer = newRacer('a', 'A', 42, 1000);
  for (let i = 0; i < 20; i++) raceAnswer(racer, String(racer.question.answer), racer.questionId, 1100 + i * 100);
  const before = racer.pacing.ladder; raceLoss(racer, 3200, 'wrong');
  assert.equal(racer.pacing.ladder, before - difficultyDrop(before));
  assert.equal(racer.recoveryUntil, 0);
  for (let i = 0; i < 3; i++) { raceAnswer(racer, String(racer.question.answer), racer.questionId, 3300 + i * 100); assert.equal(racer.pacing.ladder, before - difficultyDrop(before)); }
  const p = newProgression(); p.ladder = 99.99; advanceDifficulty(p); assert.equal(p.ladder, 100);
});

ok("không sinh 2 mũ 12 ở bất kỳ seed nào của dạng S3", () => {
  const skill = SKILLS.find(s => s.id === 'S3')!, rng = createRng(42);
  for (let i = 0; i < 3000; i++) assert.notEqual(skill.gen(rng).answer, 4096);
});

console.log(`\nPASS: ${passed} nhóm kiểm tra thang kỹ năng.`);
