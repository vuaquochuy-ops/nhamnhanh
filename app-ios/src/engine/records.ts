import {MASTERY_VERSION} from './sprintMastery';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MODES, ModeId, RunResult, recordValue, storageRules } from './modes';
import { savePbGhost } from './ghost';

// Giữ kho từng luật để lưu bóng ma; kỷ lục cá nhân đọc qua mọi phiên bản.
const key = (mode: ModeId) => `pb:${storageRules(mode)}:${mode}`;

export async function getBest(mode: ModeId): Promise<number | null> {
  try {
    const keys = mode==='zen'?[key(mode)]:(await AsyncStorage.getAllKeys()).filter(k => k === `pb:${mode}` || (k.startsWith('pb:') && k.endsWith(`:${mode}`)));
    const values = (await AsyncStorage.multiGet(keys)).filter(([, value]) => value !== null).map(([, value]) => Number(value))
      .filter(value => Number.isFinite(value) && (mode === 'sprint' ? value > 0 : value >= 0));
    return values.length ? (MODES[mode].better === 'lower' ? Math.min(...values) : Math.max(...values)) : null;
  } catch {
    return null;
  }
}

/** Kept separately so an old tower PB never becomes the new competition target. */
export async function getArchivedTowerBest():Promise<number|null>{
 try{const keys=(await AsyncStorage.getAllKeys()).filter(k=>k!==key('zen')&&(k==='pb:zen'||k.startsWith('pb:')&&k.endsWith(':zen')));const values=(await AsyncStorage.multiGet(keys)).filter(([,v])=>v!==null).map(([,v])=>Number(v)).filter(n=>Number.isFinite(n)&&n>=0);return values.length?Math.max(...values):null;}catch{return null;}
}

/** Lưu kỷ lục nếu ván này tốt hơn. Trả về kỷ lục cũ và việc có phá kỷ lục không. */
export async function submitRun(r: RunResult, owner:string|null=null): Promise<{ isNew: boolean; previous: number | null }> {
  if(r.mode==='sprint'&&(r.sprintTier??1)>1){const k=`mastery-best:${(r.masteryVersion??MASTERY_VERSION).replace('sprint-mastery-','')}:${owner??'guest'}:${r.sprintTier}`;const raw=await AsyncStorage.getItem(k).catch(()=>null);const previous=raw?Number(raw):null;const isNew=r.correct===20&&(previous===null||r.durationMs<previous);if(isNew)await AsyncStorage.setItem(k,String(r.durationMs)).catch(()=>{});return {previous,isNew};}
  const cfg = MODES[r.mode];
  const previous = await getBest(r.mode);
  if (cfg.better === 'none') return { isNew: false, previous };
  // Sprint chỉ tính khi hoàn thành đủ số câu
  if (r.mode === 'sprint' && r.correct < (cfg.target ?? 0)) return { isNew: false, previous };

  const value = recordValue(r);
  const isNew =
    previous === null || (cfg.better === 'lower' ? value < previous : value > previous);
  const currentRaw = await AsyncStorage.getItem(key(r.mode)).catch(() => null);
  const current = currentRaw === null ? null : Number(currentRaw);
  if (current === null || (cfg.better === 'lower' ? value < current : value > current)) {
    try {
      await AsyncStorage.setItem(key(r.mode), String(value));
      await savePbGhost(r);
    } catch {
      // bỏ qua: lỗi lưu không được làm hỏng màn hình kết quả
    }
  }
  return { isNew, previous };
}

// ---------- danh hiệu cao nhất từng đạt (để biết khi nào "lên danh hiệu") ----------
const titleKey = (mode: ModeId) => `best-title:${storageRules(mode)}:${mode}`;

export async function getBestTitle(mode: ModeId): Promise<number | null> {
  try {
    const raw = await AsyncStorage.getItem(titleKey(mode));
    return raw === null ? null : Number(raw);
  } catch {
    return null;
  }
}

export async function saveBestTitle(mode: ModeId, index: number) {
  try {
    await AsyncStorage.setItem(titleKey(mode), String(index));
  } catch {
    // bỏ qua
  }
}
