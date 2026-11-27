import { MODES, recordValue, type RunResult } from './modes';
import type { SaveStatus } from '../account/runQueue';

/** Giữ kỷ lục vừa đạt tới lần mở ngôi đền tiếp theo trong phiên, kể cả đi qua đăng ký. */
export interface TempleRecord {
  id: string;
  mode: RunResult['mode'];
  value: number;
  previous: number | null;
  owner: string | null;
  source: 'account' | 'device';
  ranked: boolean;
  status: SaveStatus;
  tier?: number;
}
export function newTempleRecord(result: RunResult, record: { isNew: boolean; previous: number | null }, context: Pick<TempleRecord, 'id' | 'owner' | 'source' | 'ranked'>): TempleRecord | null {
  const value = recordValue(result);
  if (!record.isNew || !Number.isFinite(value) || value <= 0 || (result.mode === 'sprint' && result.correct < (MODES.sprint.target ?? 20))) return null;
  if (record.previous !== null && !(result.mode === 'sprint' ? value < record.previous : value > record.previous)) return null;
  return { ...context, mode: result.mode, value, previous: record.previous, status: 'pending', ...(result.mode==='sprint'?{tier:result.sprintTier??1}:{}) };
}
/** Kỷ lục khách theo chính trình duyệt này; không chúc mừng nhầm tài khoản đã đăng xuất. */
export function templeRecordFor(record: TempleRecord | null, user: string | null): TempleRecord | null {
  return record && (record.owner === null || record.owner === user) ? record : null;
}
