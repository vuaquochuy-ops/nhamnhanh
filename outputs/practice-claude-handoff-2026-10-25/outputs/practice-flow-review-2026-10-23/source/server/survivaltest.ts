import assert from "node:assert/strict";
import {
  createTower,
  towerQuestion,
  climb,
  survivalBudget,
  survivalPoints,
  RECOVERY_MS,
} from "../src/engine/tower";
import {
  newRacer,
  raceAnswer,
  raceLoss,
  tickRacer,
  raceAttack,
  raceRemaining,
  compareRacers,
  GROUP_TARGET,
} from "../src/engine/group";
import {
  encodeChallenge,
  decodeChallenge,
  Challenge,
} from "../src/engine/challenge";
const t = createTower(42),
  twin = createTower(42);
assert.equal(t.hearts, 3);
for (let i = 0; i < 8; i++) {
  const q = towerQuestion(t);
  assert.deepEqual(q, towerQuestion(twin));
  const budget = survivalBudget(q.diff, String(q.answer).length, t.floor);
  climb(t, q.diff, i + 1, 1000, budget);
  climb(twin, q.diff, i + 1, 1000, budget);
}
t.hearts = 1;
const boss = towerQuestion(t);
const score = t.score;
const gain = climb(t, boss.diff, 9, 1000, 8000);
assert(gain.boss);
assert.equal(t.floor, 2);
assert.equal(t.progress, 0);
assert.equal(t.hearts, 2);
assert.equal(t.score - score, gain.points);
assert(gain.points >= 500);
t.hearts = 3;
t.progress = 8;
climb(t, 2, 10, 1000, 8000);
assert.equal(t.hearts, 3);
assert(survivalPoints(5, 10, 1000, 10000) > survivalPoints(1, 1, 5000, 10000));
assert(survivalBudget(1, 1, 1) > survivalBudget(1, 1, 10));
const p = newRacer("a", "An", 123, 1000);
const b = newRacer("b", "Bình", 123, 1000);
assert.deepEqual(p.question, b.question);
const qid = p.questionId;
const deadline = p.questionAt + p.budget;
assert(!raceAnswer(p, String(p.question.answer), qid, 999));
assert.equal(p.correct, 0);
assert(!raceAnswer(p, String(p.question.answer), qid, deadline));
assert.equal(p.hearts, 2);
assert.equal(p.feedback, "timeout");
assert.equal(p.correct, 0);
for (let i = 0; i < 10; i++) {
  raceAnswer(p, "0", qid, deadline + i);
  tickRacer(p, deadline + i);
  raceLoss(p, deadline + i, "skip", qid);
}
assert.equal(p.hearts, 2, "NGU chỉ trừ một tim cho một câu");
assert.equal(p.recoveryUntil, 0);
assert.notEqual(p.questionId, qid, "câu mới xuất hiện ngay sau mất tim");
tickRacer(p, deadline + RECOVERY_MS);
assert.notEqual(p.questionId, qid);
raceAnswer(p, String(p.question.answer), qid, p.questionAt + 1000);
assert.equal(p.correct, 0, "bỏ tin nhắn câu cũ");
raceLoss(p, p.questionAt + 1000, "wrong");
assert.equal(p.hearts, 1);
tickRacer(p, p.recoveryUntil);
raceLoss(p, p.questionAt + 1000, "skip");
assert.equal(p.hearts, 0);
assert.equal(p.skipped, 1);
const eliminated = p.eliminatedAt;
tickRacer(p, 999999);
assert.equal(p.eliminatedAt, eliminated);
const racers = Array.from({ length: 4 }, (_, i) =>
  newRacer(String(i), String(i), 42, 1000),
);
racers[0].correct = 3;
racers[1].correct = 2;
racers[2].correct = 1;
assert.equal(raceAttack(racers, racers[2], 2000)?.id, racers[1].id);
assert.equal(
  raceAttack(racers, racers[2], 2100)?.id,
  racers[0].id,
  "không dồn người vừa nhận đòn",
);
assert.equal(racers[1].debt, 1);
assert.equal(raceRemaining(racers[1]), GROUP_TARGET - 2 + 1);
const runner = newRacer("x", "X", 42, 1000);
let clock = 2000;
for (let i = 0; i < GROUP_TARGET; i++) {
  raceAnswer(runner, String(runner.question.answer), runner.questionId, clock);
  clock += 1000;
}
assert.equal(runner.finishedAt, clock - 1000);
assert.equal(raceRemaining(runner), 0);
assert(compareRacers(runner, b) < 0);
assert(compareRacers(b, p) < 0);
const penalty = newRacer("y", "Y", 42, 1000);
penalty.debt = 1;
raceAnswer(penalty, String(penalty.question.answer), penalty.questionId, 2000);
assert(penalty.penaltyQuestion);
const oldScore = penalty.score;
assert(
  !raceAnswer(
    penalty,
    String(penalty.question.answer),
    penalty.questionId,
    3000,
  ),
);
assert.equal(penalty.score, oldScore);
assert.equal(penalty.correct, 1);
assert.equal(penalty.debt, 0);
for (const mode of ["sprint", "blitz", "zen"] as const) {
  const c: Challenge = {
    mode,
    seed: 42,
    name: "Huy",
    value: 1200,
    titleIndex: null,
    ghost: {
      mode,
      label: "Huy",
      times: [1000, 2000],
      scores: mode === "sprint" ? undefined : [100, 200],
    },
  };
  const encoded = encodeChallenge(c);
  const wire = JSON.parse(Buffer.from(encoded, 'base64url').toString());
  assert.equal(wire.v, mode === 'zen' ? 20 : mode === 'blitz' ? 19 : 18);
  {
    wire.v = mode === 'zen' ? 14 : mode === 'blitz' ? 16 : 15;
    assert.equal(decodeChallenge(Buffer.from(JSON.stringify(wire)).toString('base64url')), null);
  }
  const decoded = decodeChallenge(encoded);
  assert(decoded);
  assert.equal(decoded.mode, mode);
  assert.equal(decoded.value, 1200);
}
console.log("✓ Leo tháp: seed, điểm, tầng, trùm, hồi tim, thời gian");
console.log(
  "✓ NGU: mất đúng 1 tim, đáp án muộn/câu cũ bị bỏ qua, hết 3 tim bị loại",
);
console.log("✓ Đua nhóm: mục tiêu, câu phạt, bảo vệ sau đòn, xếp hạng");
console.log("✓ Link thách đấu Sprint / Blitz / Leo tháp");
