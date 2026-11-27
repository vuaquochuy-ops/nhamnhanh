import assert from 'node:assert/strict';
import { applyKey } from '../src/engine/input';
import { InputGuard, TouchKeys, inputNow } from '../src/engine/inputGuard';
import { newRacer, raceAnswer, raceLoss } from '../src/engine/group';
import { GroupPrediction } from '../src/net/groupPrediction';
import { VersusPrediction } from '../src/net/versusPrediction';
import { verifyRun } from './verifyRun';
import { createTower, towerQuestion, survivalBudget, loseTowerHeart } from '../src/engine/tower';
const touch = new TouchKeys();
assert(touch.start(7)); assert(!touch.start(7));
touch.end(7); assert(touch.start(7)); assert(touch.start(8));
console.log('✓ Một lần chạm/re-entry chỉ nhập một lần; ngón khác và lần chạm mới vẫn nhận ngay');
for (const answer of ['11', '22', '33']) {
  let input = ''; const guard = new InputGuard();
  const old = { version: guard.version }; let submitted = '';
  for (const key of answer) {
    assert(guard.accepts(old));
    const r = applyKey(input, key as '1', 2); input = r.input;
    if (r.submit !== null) { submitted = r.submit; guard.advance(); }
  }
  assert.equal(submitted, answer); assert.equal(input, ''); assert(!guard.accepts(old));
  const fresh = { version: guard.version, at: inputNow() };
  assert(guard.accepts(fresh)); assert.equal(applyKey('', answer[0] as '1', 2).input, answer[0]);
  assert(!guard.accepts({ version: guard.version, at: 0 }));
}
console.log('✓ 11/22/33 nhập đủ, sự kiện câu cũ bị bỏ; câu mới nhận phím ngay');
const base = newRacer('a', 'A', 42, 1000), server = { ...base };
const model = new GroupPrediction(); model.sync(base);
const a = model.enqueue(String(model.racer!.question.answer), 1010);
const b = model.enqueue(String(model.racer!.question.answer), 1011);
const predictedQuestion = model.racer!.question;
model.sync(base);
assert.equal(model.racer!.correct, 2); assert.deepEqual(model.racer!.question, predictedQuestion);
assert.equal(server.inputSeq, 0);
raceAnswer(server, a.value!, a.questionId, 1010); server.inputSeq = a.seq;
model.sync(server); assert.equal(model.racer!.correct, 2); assert.deepEqual(model.racer!.question, predictedQuestion);
raceAnswer(server, b.value!, b.questionId, 1011); server.inputSeq = b.seq;
model.sync(server); assert.equal(model.racer!.correct, 2); assert.deepEqual(model.racer!.question, server.question);
const oldId = model.racer!.questionId;
const wrong = model.enqueue(String(model.racer!.question.answer + 1), 1012);
assert.equal(model.racer!.hearts, 2); assert.equal(model.racer!.recoveryUntil, 0);
assert.notEqual(model.racer!.questionId, oldId);
raceAnswer(server, wrong.value!, wrong.questionId, 1012); server.inputSeq = wrong.seq;
model.sync(server); assert.equal(model.racer!.hearts, 2);
raceLoss(server, 1013, 'skip', oldId); assert.equal(server.hearts, 2);
console.log('✓ Đấu nhóm không đợi xác nhận; cập nhật đối thủ/ack cũ không làm mất câu dự đoán; sai chuyển ngay');
const lateBase = newRacer('a', 'A', 42, 1000), late = new GroupPrediction(); late.sync(lateBase);
const l1 = late.enqueue(String(late.racer!.question.answer), 1010);
late.enqueue(String(late.racer!.question.answer), 1011);
raceAnswer(lateBase, l1.value!, l1.questionId, lateBase.questionAt + lateBase.budget);
lateBase.inputSeq = l1.seq; late.sync(lateBase);
assert.equal(late.racer!.correct, 0); assert.equal(late.racer!.hearts, 2);
assert.equal(late.racer!.feedback, 'timeout');
late.sync(lateBase, true); assert.deepEqual(late.racer, lateBase);
console.log('✓ Server chấm hết giờ: thao tác của đề dự đoán khác không trừ thêm tim; kết quả cuối theo server');
const v = new VersusPrediction(9, 1234);
const v1 = v.answer(String(v.run.question.answer), 10).command;
const v2 = v.answer(String(v.run.question.answer), 1).command;
assert.equal(v.run.correct, 2);
assert(!v.acknowledge(v1.seq, true, 1234)); assert.equal(v.run.correct, 2);
assert(!v.acknowledge(v2.seq, false, 4321)); assert.equal(v.run.correct, 2);
assert(v.acknowledge(v2.seq, false, 1234)); assert.equal(v.run.correct, 1);
assert(!v.acknowledge(v1.seq, false, 1234)); assert.equal(v.run.correct, 1);
console.log('✓ 1v1 dự đoán ngay, bỏ ack trận khác/trùng, dựng lại đúng khi server từ chối');
// Log bản mới và bản cũ đều phải được chấm lại bằng cùng đề, không thay kỷ lục.
for (const recovery of [0, 900]) {
  const seed = 42, tower = createTower(seed,'t3'), q1 = towerQuestion(tower);
  const budget = survivalBudget(q1.diff, String(q1.answer).length, tower.floor);
  loseTowerHeart(tower); const q2 = towerQuestion(tower);
  const checked = verifyRun({ mode: 'zen', rules:'t3', seed, durationMs: budget + recovery + 200, score: 0, correct: 0, wrong: 0, skipped: 0, bestCombo: 0, maxLevel: 1, penalty: 0, log: [
    { q: q1.text, typed: -1, correct: false, timedOut: true, t: budget, ms: budget },
    { q: q2.text, typed: q2.answer, correct: true, t: budget + recovery + 150, ms: 150 },
  ] });
  assert.equal(checked.wrong, 1); assert.equal(checked.correct, 1);
}
console.log('✓ Nhật ký Zen chuyển ngay và nhật ký cũ chờ 900 ms đều được xác minh');
