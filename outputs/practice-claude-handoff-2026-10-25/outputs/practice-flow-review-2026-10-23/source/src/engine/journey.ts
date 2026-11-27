/**
 * HÀNH TRÌNH ZEN — cấp độ lưu vĩnh viễn, áp dụng các nguyên lý thiết kế cấp độ:
 *  - Đường cong XP: mỗi cấp cần nhiều XP hơn một chút → lúc đầu lên cấp nhanh (cảm giác tiến bộ),
 *    về sau chậm dần.
 *  - Nhịp căng – thả trong mỗi cấp: đầu cấp dễ hơn một bậc (để thở), giữa cấp đúng độ khó,
 *    tới 80% thanh XP gặp "CÂU TRÙM" khó hơn một bậc, đúng được ×3 XP.
 *  - Độ khó tự điều chỉnh (giữ "dòng chảy"): sai 2 câu liên tiếp → vài câu tới dễ hơn.
 *  - Phần thưởng mở khoá: cứ vài cấp mở một dạng câu mới; dạng khó nhất để dành cho cấp cao.
 *  - Không bao giờ thua — Zen là chế độ thư giãn.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Difficulty, SpecialKind } from './questions';

export interface Journey {
  level: number;
  /** XP đã có trong cấp hiện tại */
  xp: number;
  totalCorrect: number;
  bosses: number;
}

const KEY = 'zen-journey:v1';
export const NEW_JOURNEY: Journey = { level: 1, xp: 0, totalCorrect: 0, bosses: 0 };

export async function loadJourney(): Promise<Journey> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...NEW_JOURNEY, ...(JSON.parse(raw) as Journey) } : { ...NEW_JOURNEY };
  } catch {
    return { ...NEW_JOURNEY };
  }
}

export async function saveJourney(j: Journey) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(j));
  } catch {
    // bỏ qua
  }
}

/**
 * XP cần để qua cấp này. Tăng nhanh dần: vài cấp đầu lên rất nhanh (tạo hứng),
 * về sau cần kiên trì hơn (có cái để phấn đấu lâu dài).
 */
export function xpToNext(level: number): number {
  const k = level - 1;
  return 80 + 30 * k + 6 * k * k;
}

const RANKS: [number, string][] = [
  [30, 'Huyền thoại'],
  [20, 'Đại sư'],
  [15, 'Cao thủ'],
  [10, 'Thành thạo'],
  [5, 'Chăm chỉ'],
  [1, 'Tập sự'],
];
export function journeyTitle(level: number): string {
  return RANKS.find(([min]) => level >= min)![1];
}

/** Độ khó nền theo cấp hành trình */
export function baseDifficulty(level: number): Difficulty {
  if (level >= 15) return 5;
  if (level >= 10) return 4;
  if (level >= 6) return 3;
  if (level >= 3) return 2;
  return 1;
}

export const BOSS_AT = 0.8;

export function zenDifficulty(level: number, progress: number, easeLeft: number, boss: boolean): Difficulty {
  const base = baseDifficulty(level);
  let d = base as number;
  if (boss) d = base + 1; // câu trùm: khó hơn một bậc
  else if (progress < 0.25) d = base - 1; // đầu cấp: thở một chút
  if (easeLeft > 0 && !boss) d -= 1; // vừa sai liên tiếp: dễ lại một chút
  return Math.min(5, Math.max(1, d)) as Difficulty;
}

export interface Unlock {
  level: number;
  kind: SpecialKind;
  name: string;
}

export const UNLOCKS: Unlock[] = [
  { level: 8, kind: 'times11', name: 'Nhân với 11' },
  { level: 12, kind: 'percent', name: 'Phần trăm' },
  { level: 16, kind: 'square', name: 'Bình phương' },
  { level: 20, kind: 'mul2x2', name: 'Nhân 2 chữ số × 2 chữ số' },
];

export function unlockedKinds(level: number): SpecialKind[] {
  return UNLOCKS.filter((u) => level >= u.level).map((u) => u.kind);
}

export function unlockAt(level: number): Unlock | undefined {
  return UNLOCKS.find((u) => u.level === level);
}

const DIFF_XP = [10, 15, 22, 30, 40];
const TIER_MULT = [1.5, 1.25, 1, 0.6];

export function xpFor(diff: number, tier: number, combo: number, boss: boolean): number {
  const base = DIFF_XP[Math.min(Math.max(diff, 1), 5) - 1];
  const t = TIER_MULT[Math.max(0, Math.min(tier, TIER_MULT.length - 1))];
  const c = 1 + Math.min(combo, 10) * 0.05;
  return Math.round(base * t * c * (boss ? 3 : 1));
}
