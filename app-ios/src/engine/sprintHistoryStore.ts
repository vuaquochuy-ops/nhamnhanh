import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SprintHistory } from './sprintResult';

const emptyHistory = (): SprintHistory => ({ plays: 0, last: {}, stale: {} });
const historyKey = (owner: string | null, scope = 'sprint') => scope === 'sprint' ? `sprint-history:v1:${owner ?? 'guest'}` : `solo-history:v1:${scope}:${owner ?? 'guest'}`;

export async function loadSprintHistory(owner: string | null, scope = 'sprint'): Promise<SprintHistory> {
  try {
    const raw = await AsyncStorage.getItem(historyKey(owner, scope));
    const h = raw ? JSON.parse(raw) : null;
    if (h && Number.isFinite(h.plays) && h.last && h.stale) return h;
  } catch { /* coi như chưa có */ }
  return emptyHistory();
}

/** Ghi lịch sử sau khi đã dựng màn kết quả; không chặn hiển thị. */
export function saveSprintHistory(owner: string | null, before: SprintHistory, tier: number, time: number, improved: boolean, scope = 'sprint', bestTitle?: number) {
  const k = String(tier);
  const next: SprintHistory = {
    plays: before.plays + 1,
    ...(bestTitle === undefined ? {} : { bestTitle: Math.max(before.bestTitle ?? 0,bestTitle) }),
    last: { ...before.last, [k]: time },
    stale: { ...before.stale, [k]: improved ? 0 : (before.stale[k] ?? 0) + 1 },
  };
  void AsyncStorage.setItem(historyKey(owner, scope), JSON.stringify(next)).catch(() => {});
}
