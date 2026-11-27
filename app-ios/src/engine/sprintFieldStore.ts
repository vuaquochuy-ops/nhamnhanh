import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SprintField } from './sprintField';
import snapshot from './sprintFieldSnapshot.json';
import scoreSnapshot from './scoreFieldSnapshot.json';

export interface RecalledField { field: SprintField | null; fieldSource: 'cache' | 'bundle' | 'none' }

const key = (version: string, tier: number, owner?: string | null) => `sprint-field:${version}:${tier}${tier === 0 ? ':'+(owner ?? 'guest') : ''}`;
const memory = new Map<string, SprintField>();

/** Lưu bản mới nhất; dùng khi ván sau không lấy được ticket (mất mạng). */
export function rememberField(field: SprintField | undefined, owner?: string | null) {
  if (!field || !Number.isFinite(field.total)) return;
  memory.set(key(field.version, field.tier, owner), field);
  void AsyncStorage.setItem(key(field.version, field.tier, owner), JSON.stringify(field)).catch(() => {});
}

/** Đọc bản đã nhớ; ưu tiên bộ nhớ trong phiên để không tốn thời gian ở màn kết quả. */
export async function recallField(version: string, tier: number, owner?: string | null): Promise<RecalledField> {
  const hit = memory.get(key(version, tier, owner));
  if (hit) return { field: hit, fieldSource: 'cache' };
  try {
    const raw = await AsyncStorage.getItem(key(version, tier, owner));
    const field = raw ? JSON.parse(raw) as SprintField : null;
    if (field && field.version === version && field.tier === tier && Number.isFinite(field.total)) { memory.set(key(version, tier, owner), field); return { field, fieldSource: 'cache' }; }
  } catch { /* coi như chưa có */ }
  const bundled = ([...snapshot, ...scoreSnapshot] as SprintField[]).find(f => f.version === version && f.tier === tier);
  return bundled ? { field: bundled, fieldSource: 'bundle' } : { field: null, fieldSource: 'none' };
}
