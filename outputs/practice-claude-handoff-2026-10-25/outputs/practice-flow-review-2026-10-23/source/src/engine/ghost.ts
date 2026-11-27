/**
 * "Bóng ma": bản ghi tiến độ của một ván cũ (kỷ lục của bạn, hoặc của người thách đấu),
 * được phát lại song song trong ván mới.
 *
 * Sprint: ghi thời điểm của từng câu đúng → biết bóng ma đang ở câu thứ mấy.
 * Blitz:  ghi tổng điểm sau từng câu đúng → biết bóng ma đang bao nhiêu điểm.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { storageRules, type ModeId, type RunResult } from './modes';

export interface Ghost {
  mode: ModeId;
  /** Tên hiển thị: "Kỷ lục của bạn" hoặc tên người thách đấu */
  label: string;
  /** Thời điểm (ms) của từng câu đúng */
  times: number[];
  /** Tổng điểm tương ứng với từng thời điểm (chỉ Blitz) */
  scores?: number[];
}

export function ghostFromRun(r: RunResult, label: string): Ghost {
  const correct = r.log.filter((e) => e.correct);
  return {
    mode: r.mode,
    label,
    times: correct.map((e) => e.t),
    scores: r.mode !== 'sprint' ? correct.map((e) => e.score ?? 0) : undefined,
  };
}

/** Số câu đúng của bóng ma tại thời điểm t */
export function ghostCountAt(g: Ghost, t: number): number {
  let lo = 0;
  let hi = g.times.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (g.times[mid] <= t) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export function ghostScoreAt(g: Ghost, t: number): number {
  const n = ghostCountAt(g, t);
  return n === 0 ? 0 : (g.scores?.[n - 1] ?? 0);
}

/**
 * So với bóng ma ở cùng số câu đúng: âm = bạn đang nhanh hơn (tính bằng ms).
 * Trả về null nếu bóng ma chưa tới câu đó (bạn đã vượt quá phần bóng ma có).
 */
export function sprintDelta(g: Ghost, myCorrect: number, myTimeOfLastCorrect: number): number | null {
  if (myCorrect === 0 || myCorrect > g.times.length) return null;
  return myTimeOfLastCorrect - g.times[myCorrect - 1];
}

// ---------- lưu bóng ma kỷ lục trên máy ----------
const key = (mode: ModeId) => `ghost:${storageRules(mode)}:${mode}`;

export async function loadPbGhost(mode: ModeId): Promise<Ghost | null> {
  try {
    const raw = await AsyncStorage.getItem(key(mode));
    return raw ? (JSON.parse(raw) as Ghost) : null;
  } catch {
    return null;
  }
}

export async function savePbGhost(r: RunResult) {
  try {
    await AsyncStorage.setItem(key(r.mode), JSON.stringify(ghostFromRun(r, 'Kỷ lục của bạn')));
  } catch {
    // bỏ qua
  }
}
