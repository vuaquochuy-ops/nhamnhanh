import {isMasteryVersion} from '../src/engine/sprintMastery';
import { createRun, applyAnswer, skipQuestion } from "../src/engine/run";
import {
  createTower,
  towerQuestion,
  towerBudget,
  climb,
  loseTowerHeart,
} from "../src/engine/tower";
import { RULESET, supportedRules, usesSkillLadder, type RunResult } from "../src/engine/modes";

/** Chạy lại đề theo seed và chấm độc lập với tổng client gửi.
 * Phát hiện kết quả sửa tay, chưa ngăn được bot tự giải. */
export function verifyRun(input: RunResult, options?:{partial?:boolean}): RunResult {
  const fail = () => {
    throw new Error("Nhật ký ván chơi không hợp lệ.");
  };
  if (
    !input ||
    !["sprint", "blitz", "zen"].includes(input.mode) ||
    !Number.isInteger(input.seed) ||
    !Number.isFinite(input.durationMs) ||
    input.durationMs <= 0 ||
    input.durationMs > 86400000 ||
    !Array.isArray(input.log) ||
    input.log.length > 10000
  )
    fail();
  if (input.rules !== undefined && !supportedRules(input.mode, input.rules))
    throw new Error('Luật chơi đã đổi. Tải lại trang rồi bắt đầu ván mới nhé.');
  if(input.sprintTier!==undefined&&(!Number.isInteger(input.sprintTier)||input.sprintTier<1||input.sprintTier>5||input.mode!=='sprint'||!isMasteryVersion(input.masteryVersion)))fail();
  const run = createRun(input.seed, input.mode,input.sprintTier??1,input.masteryVersion,input.rules);
  const tower = input.mode === "zen" ? createTower(input.seed, input.rules ?? RULESET.zen) : null;
  if (tower) {
    run.question = towerQuestion(tower);
    run.level = run.question.diff;
  }
  let legacyRecovery = false;
  let questionAt = 0,
    previousAt = 0,
    timedOut = 0;
  // Nhật ký đã chấm lại: d, mã kỹ năng và đúng/sai đều LẤY TỪ ENGINE (không tin cờ `correct` hay `d` client gửi) để tính NQ
  const trustedLog: RunResult["log"] = [];
  for (const e of input.log) {
    if (
      run.exhausted || tower?.exhausted ||
      (tower && tower.hearts === 0) ||
      (input.mode === "sprint" && run.correct >= 20)
    )
      fail();
    if (
      !e ||
      !Number.isFinite(e.t) ||
      !Number.isFinite(e.ms) ||
      e.t < 0 ||
      e.ms! < 0 ||
      !Number.isInteger(e.typed) ||
      e.q !== run.question.text
    )
      fail();
    // Mốc thời gian Sprint gồm cả phạt của câu vừa trả lời.
    const priorPenalty = run.penalty;
    let addedPenalty = 0;
    if (input.mode === "sprint")
      addedPenalty = e.skipped
        ? 3000
        : e.typed === run.question.answer
          ? 0
          : 2000;
    const at =
      e.t - (input.mode === "sprint" ? priorPenalty + addedPenalty : 0);
    // Ván từ bản cũ vẫn được chấm lại với khoảng hồi phục 900 ms, không xóa kỷ lục.
    if (tower && legacyRecovery && Math.abs(e.ms! - (at - questionAt - 900)) <= 120) questionAt += 900;
    legacyRecovery = false;
    // Nhập nhanh vẫn hợp lệ; thứ tự thời gian, đề theo seed và điểm vẫn được chấm lại.
    if (
      at < previousAt ||
      at > input.durationMs ||
      Math.abs(e.ms! - (at - questionAt)) > 120
    )
      fail();
    previousAt = at;
    if (input.mode === "blitz" && at >= 60000) fail();
    if (tower) {
      const q = run.question;
      const budget = towerBudget(tower);
      if (e.timedOut && e.ms! < budget - 120) fail();
      if (!e.timedOut && e.ms! >= budget) fail();
      const ok = !e.skipped && !e.timedOut && e.typed === q.answer;
      trustedLog.push({
        ...e,
        correct: ok,
        skipped: !!e.skipped,
        timedOut: !!e.timedOut,
        skill: q.skill,
        d: q.d,
        tower: q.tower,
      });
      if (ok) {
        run.correct++;
        run.combo++;
        run.bestCombo = Math.max(run.bestCombo, run.combo);
        climb(tower, run.question.diff, run.combo, e.ms!, budget);
        questionAt = at;
      } else {
        if (e.skipped) run.skipped++;
        else run.wrong++;
        if (e.timedOut) timedOut++;
        loseTowerHeart(tower);
        run.combo = 0;
        questionAt = at;
        legacyRecovery = tower.rules!=='t4';
      }
      run.score = tower.score;
      if (tower.hearts > 0) {
        run.question = towerQuestion(tower);
        run.level = run.question.diff;
        run.maxLevel = Math.max(run.maxLevel, run.level);
      }
    } else {
      if (e.timedOut) fail();
      const q = run.question;
      if (e.skipped) {
        skipQuestion(run);
        questionAt = at;
        trustedLog.push({ ...e, correct: false, skipped: true, skill: q.skill, d: q.d });
      } else {
        const o = applyAnswer(run, String(e.typed), e.ms!);
        questionAt = at;
        trustedLog.push({ ...e, correct: o.ok, skipped: false, skill: q.skill, d: q.d });
      }
    }
  }
  if (
    !options?.partial && input.mode === "sprint" &&
    (run.correct !== 20 ||
      Math.abs(input.durationMs - (previousAt + run.penalty)) > 120)
  )
    fail();
  if (!options?.partial && input.mode === "blitz" && input.durationMs !== 60000) fail();
  if (tower && input.durationMs < previousAt) fail();
  return {
    ...input,
    log: trustedLog,
    correct: run.correct,
    wrong: run.wrong,
    bestCombo: run.bestCombo,
    score: run.score,
    maxLevel: run.maxLevel,
    rules: input.rules ?? RULESET[input.mode],
    maxLadder: usesSkillLadder(input.mode) ? run.maxLadder : undefined,
    skipped: run.skipped,
    penalty: run.penalty,
    zen: tower
      ? {
          floor: tower.floor,
          hearts: tower.hearts,
          bosses: tower.bosses,
          timedOut,
        }
      : undefined,
  };
}
