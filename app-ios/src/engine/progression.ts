import { pacedProgress } from './modes';

/** Độ khó của ván: leo chậm, hạ nhanh khi quá sức, giữ mức để củng cố sau sai. */
export interface Progression {
  ladder: number;
  /** Số bước đã tăng sau khi củng cố, không tính ba câu hồi phục. */
  mastered: number;
  /** Giữ độ khó theo số câu đúng, không khóa nhập theo thời gian. */
  recoveryLeft: number;
  misses: number;
}
export const RECOVERY_CORRECT = 3;
export function newProgression(): Progression {
  return { ladder: 1, mastered: 0, recoveryLeft: 0, misses: 0 };
}
export function difficultyDrop(level: number, misses = 1): number {
  return Math.min(16, Math.round(2 + Math.max(0, level - 20) * 0.12 + Math.min(3, Math.max(0, misses - 1)) * 2));
}
export function easeDifficulty(p: Progression) {
  p.misses++;
  p.ladder = Math.max(1, p.ladder - difficultyDrop(p.ladder, p.misses));
  p.recoveryLeft = RECOVERY_CORRECT;
}
export function advanceDifficulty(p: Progression) {
  p.misses = 0;
  if (p.recoveryLeft > 0) { p.recoveryLeft--; return; }
  p.ladder = Math.min(100, p.ladder + (pacedProgress(p.mastered + 1) - pacedProgress(p.mastered)));
  p.mastered++;
}
