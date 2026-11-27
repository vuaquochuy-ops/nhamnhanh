import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { positionFor, positionLine, positionMarker, FIELD_EXACT_LIMIT, type SprintField } from '../src/engine/sprintField';
import { roastFor, buildSprintInsight, secondsToNextTitle, goalsFor, showShareUp } from '../src/engine/sprintResult';
import { TITLES, computeRating, titleIndexFor } from '../src/engine/rank';
import { RULESET, type RunResult } from '../src/engine/modes';
import { MASTERY_VERSION, emptyMastery } from '../src/engine/sprintMastery';
import { initResearch } from './research';
import { initSprintMastery, claimMastery } from './sprintMastery';
import { initSprintField, sprintField, warmSprintField, clearSprintField } from './sprintField';

const exact = (values: number[]): SprintField => ({ version: 'v', tier: 1, total: values.length, at: 0, exact: [...values].sort((a, b) => a - b) });

// Vị trí: mọi trường hợp đều có câu, không bao giờ ẩn.
assert.deepEqual(positionFor(null, 3, 50_000), { kind: 'first', tier: 3 });
assert.equal(positionLine(positionFor(exact([]), 5, 1)), 'Bạn là người đầu tiên tới Bậc 5.');
assert.equal(positionLine(positionFor(exact([60_000, 70_000]), 2, 50_000)), 'Chưa ai ở Bậc 2 nhanh hơn bạn.');
// Bằng thời gian không tính là nhanh hơn.
assert.equal(positionFor(exact([50_000, 70_000]), 1, 50_000).kind, 'fastest');
// Ít người: đếm người, đổi chiều theo nửa.
const twelve = exact(Array.from({ length: 12 }, (_, i) => 40_000 + i * 1000));
assert.equal(positionLine(positionFor(twelve, 5, 48_500)), '9/12 người chơi Bậc 5 nhanh hơn bạn.');
assert.equal(positionLine(positionFor(twelve, 5, 42_500)), 'Bạn hơn 9/12 người chơi Bậc 5.');
// Đông người: %, “kém hơn” làm tròn lên, “hơn” làm tròn xuống, tối đa 99%.
const hundred = exact(Array.from({ length: 100 }, (_, i) => 30_000 + i * 1000));
assert.equal(positionLine(positionFor(hundred, 1, 114_500)), 'Bạn kém hơn 85% người chơi Bậc 1.');
assert.equal(positionLine(positionFor(hundred, 1, 38_500)), 'Bạn hơn 91% người chơi Bậc 1.');
assert.equal(positionLine(positionFor(hundred, 1, 30_500)), 'Bạn hơn 99% người chơi Bậc 1.');
assert.equal(positionLine(positionFor(hundred, 1, 500_000)), 'Bạn kém hơn 99% người chơi Bậc 1.');
const p85 = positionFor(hundred, 1, 114_500);
assert.ok(Math.abs(positionMarker(p85) - 0.15) < 1e-9);
assert.equal(positionMarker(positionFor(null, 1, 1)), 1);
// Phân vị khớp danh sách đầy đủ trong sai số nhỏ.
const big = Array.from({ length: 5000 }, (_, i) => 30_000 + i * 17);
const q: number[] = []; for (let i = 0; i <= 200; i++) q.push(big[Math.round(i * (big.length - 1) / 200)]);
for (const t of [30_100, 45_000, 70_000, 110_000, 200_000]) {
  const a = positionFor({ version: 'v', tier: 1, total: big.length, at: 0, exact: big }, 1, t);
  const b = positionFor({ version: 'v', tier: 1, total: big.length, at: 0, q }, 1, t);
  if (a.kind === 'percent' && b.kind === 'percent') assert.ok(Math.abs(a.behindPct - b.behindPct) <= 1, `${t}: ${a.behindPct} vs ${b.behindPct}`);
  else assert.equal(a.kind, b.kind);
}

// Câu khịa: luật đã chốt.
const base = { firstRun: false, titleUp: false, worse: false, newRecordSameTitle: false, stale: 0 };
assert.equal(roastFor({ ...base, titleIndex: 5, firstRun: true }).id, 'first_low');
assert.equal(roastFor({ ...base, titleIndex: 5 }).id, 'never_give_up');
// Ván đầu không dùng câu phụ thuộc lịch sử.
assert.equal(roastFor({ ...base, titleIndex: 5, firstRun: true, worse: true, stale: 9 }).id, 'first_low');
assert.equal(roastFor({ ...base, titleIndex: 6, titleUp: true }).id, 'title_up');
assert.equal(roastFor({ ...base, titleIndex: 4, worse: true }).id, 'worse');
assert.equal(roastFor({ ...base, titleIndex: 5, newRecordSameTitle: true }).id, 'record_same');
assert.equal(roastFor({ ...base, titleIndex: 5, stale: 4 }).id, 'never_give_up');
assert.equal(roastFor({ ...base, titleIndex: 5, stale: 5 }).id, 'stale');
assert.equal(roastFor({ ...base, titleIndex: 8 }).id, 'middle');
assert.equal(roastFor({ ...base, titleIndex: 10, firstRun: true }).id, 'good');
assert.equal(roastFor({ ...base, titleIndex: 12, titleUp: true }).id, 'valedictorian');
assert.equal(roastFor({ ...base, titleIndex: 13, worse: true }).id, 'prodigy');
assert.equal(roastFor({ ...base, titleIndex: 14 }).id, 'machine');

// Ván mẫu: ước tính giây lên lớp đưa đúng tới ngưỡng lớp kế.
function run(durationMs: number, wrong = 0, tier = 1): RunResult {
  const log: RunResult['log'] = [];
  for (let i = 0; i < 20; i++) log.push({ q: `${i}+1`, typed: i + 1, correct: true, ms: 1000, level: 2 } as any);
  for (let i = 0; i < wrong; i++) log.push({ q: 'x', typed: 0, correct: false, ms: 1000, level: 2 } as any);
  return { mode: 'sprint', seed: 1, rules: RULESET.sprint, sprintTier: tier, masteryVersion: MASTERY_VERSION, durationMs, correct: 20, wrong, skipped: 0, penalty: wrong * 2000, bestCombo: 5, score: 0, maxLevel: 2, log } as any;
}
const slow = run(82_500, 9);
const step = secondsToNextTitle(slow)!;
assert.ok(step && step.seconds > 0);
const faster = { ...slow, durationMs: slow.durationMs - step.seconds * 1000 - 1 };
assert.equal(titleIndexFor(computeRating(faster)!), step.next);
assert.equal(secondsToNextTitle(run(5_000)), null, 'danh hiệu cao nhất không có lớp kế');

// Ô mục tiêu: luôn đủ hai ô, ô gần hơn được tô.
const [cls, tierGoal] = goalsFor(slow, emptyMastery(), undefined, null);
assert.equal(cls.label, 'Lên lớp');
assert.match(cls.value, /^Nhanh thêm ~\d+,\ds →$/);
assert.equal(cls.name, TITLES[step.next].name.replace('Học sinh ', ''));
assert.match(tierGoal.value, /^Chuẩn ≤45s · còn 37,5s · đạt 0\/2$/);
assert.equal(cls.near, true); assert.equal(tierGoal.near, false);
const passing = run(44_000);
const [, passGoal] = goalsFor(passing, emptyMastery(), undefined, null);
assert.equal(passGoal.near, true);
assert.match(passGoal.value, /Đạt chuẩn 1\/2/);
assert.equal(goalsFor(run(60_000, 0, 5), { ...emptyMastery(), tier: 5 }, undefined, null)[1].label, 'Chinh phục Bậc 5');
// Kém hơn danh hiệu tốt nhất: “Lấy lại lớp”.
assert.equal(goalsFor(slow, emptyMastery(), undefined, 12)[0].label, 'Lấy lại lớp');

// Gom insight: ván đầu thấp → câu khiêm tốn; lịch sử 2 ván → Never Give Up.
const pos = positionFor(hundred, 1, 82_500);
const first = buildSprintInsight(slow, { position: pos, history: { plays: 0, last: {}, stale: {} }, bestTitle: null, record: { isNew: true, previous: null }, hadMastery: false });
assert.equal(first.roast.id, 'first_low');
const again = buildSprintInsight(slow, { position: pos, history: { plays: 2, last: { 1: 80_000 }, stale: {} }, bestTitle: titleIndexFor(computeRating(slow)!), record: { isNew: false, previous: 80_000 }, hadMastery: true });
assert.equal(again.roast.id, 'worse');
assert.equal(showShareUp(false, pos), false);
assert.equal(showShareUp(true, pos), true);

// Server: phân phối tính sẵn, không so với kỷ lục của chính mình, đông người gửi phân vị.
const dir = mkdtempSync(join(tmpdir(), 'nham-field-'));
try {
  const db = new DatabaseSync(join(dir, 'test.sqlite'));
  initResearch(db); initSprintMastery(db); initSprintField(db); clearSprintField();
  assert.equal(sprintField(db, MASTERY_VERSION, 1, 'u:me'), undefined, 'chưa tính thì không chặn request');
  const insert = db.prepare("INSERT INTO sprint_mastery_attempts(ticket,owner,tier,version,issued,duration,status) VALUES(?,?,?,?,?,?,?)");
  let n = 0;
  const add = (owner: string, tier: number, duration: number, status = 'finished') => insert.run(`t${n++}`, owner, tier, MASTERY_VERSION, 0, duration, status);
  add('u:me', 1, 40_000); add('u:me', 1, 90_000);
  for (let i = 0; i < 10; i++) { add(`g:${i}`, 1, 50_000 + i * 1000); add(`g:${i}`, 1, 99_000); }
  add('g:unfinished', 1, 1, 'playing');
  add('u:other-tier', 2, 1_000);
  add('u:x', 1, 1);
  db.prepare("INSERT INTO research_flags(identity,is_test,updated) VALUES('x',1,0)").run();
  warmSprintField(db, MASTERY_VERSION);
  const small = sprintField(db, MASTERY_VERSION, 1, 'u:me')!;
  assert.equal(small.total, 10);
  assert.deepEqual(small.exact, Array.from({ length: 10 }, (_, i) => 50_000 + i * 1000));
  assert.equal(sprintField(db, MASTERY_VERSION, 1, 'g:0')!.total, 10, 'người khác vẫn thấy u:me');
  assert.equal(sprintField(db, MASTERY_VERSION, 3, 'u:me')!.total, 0);
  claimMastery(db, 'g:0', 'u:me');
  warmSprintField(db, MASTERY_VERSION);
  assert.equal(sprintField(db, MASTERY_VERSION, 1, 'u:me')!.total, 9, 'claim merges guest and existing account into one owner');
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM sprint_mastery_attempts WHERE owner='g:0'").get()!.n, 0);
  for (let i = 0; i < FIELD_EXACT_LIMIT + 50; i++) add(`g:big${i}`, 1, 60_000 + i * 10);
  warmSprintField(db, MASTERY_VERSION, [1]);
  const large = sprintField(db, MASTERY_VERSION, 1, 'u:me')!;
  assert.equal(large.exact, undefined); assert.equal(large.q!.length, 201);
  assert.ok(JSON.stringify(large).length < 4000, 'phân phối gửi kèm ticket phải nhỏ');
  // Cache hết hạn: vẫn trả bản cũ ngay, làm mới ngoài request.
  const stale = sprintField(db, MASTERY_VERSION, 1, 'u:me', Date.now() + 11 * 60_000)!;
  assert.equal(stale.total, large.total);
  const plan = db.prepare("EXPLAIN QUERY PLAN SELECT owner, MIN(duration) AS best FROM sprint_mastery_attempts WHERE version=? AND tier=? AND status='finished' AND duration>0 GROUP BY owner").all(MASTERY_VERSION, 1) as any[];
  assert.ok(plan.some(r => String(r.detail).includes('sprint_mastery_field')), JSON.stringify(plan));
  db.close();
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log('PASS sprint result: vị trí mọi trường hợp, câu khịa, mục tiêu, phân phối server');
