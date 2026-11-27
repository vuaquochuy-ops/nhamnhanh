// Nhắc cập nhật app (Huy duyệt 18/11, mẫu M1 + B1).
// Server chỉ là file tĩnh `/app-update.json` trên web: đổi số ở đó là đổi cách nhắc, không cần build lại.
// Không hỏi được, file sai hay số lạ → không nhắc, không chặn ai.
export type UpdateRule = { latest?: unknown; minimum?: unknown; store?: unknown };
export type UpdateConfig = { ios?: UpdateRule; android?: UpdateRule; message?: { vi?: unknown; en?: unknown } };
export type UpdateMode = 'none' | 'soft' | 'force';
export type UpdateDecision = { mode: UpdateMode; current: string; latest: string; store: string };

export const IOS_STORE_URL = 'https://apps.apple.com/app/id6823474910';
export const SNOOZE_MS = 3 * 24 * 60 * 60 * 1000;
const VERSION = /^\d{1,4}(\.\d{1,4}){0,3}$/;
const TRUSTED_STORE = /^(https:\/\/apps\.apple\.com\/|itms-apps:\/\/|https:\/\/play\.google\.com\/store\/apps\/|market:\/\/details\?)/;

export function validVersion(value: unknown): value is string { return typeof value === 'string' && VERSION.test(value); }
/** So 1.0.2 với 1.0.10 theo số, không theo chữ. Trả <0, 0, >0. */
export function compareVersions(a: string, b: string) {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] ?? 0) - (y[i] ?? 0); if (d) return d; }
  return 0;
}
export function updateDecision(config: unknown, platform: string, current: unknown): UpdateDecision {
  const none: UpdateDecision = { mode: 'none', current: validVersion(current) ? current : '', latest: '', store: '' };
  if (!validVersion(current) || !config || typeof config !== 'object') return none;
  const rule = (config as UpdateConfig)[platform === 'ios' ? 'ios' : platform === 'android' ? 'android' : ('none' as never)];
  if (!rule || typeof rule !== 'object') return none;
  const store = typeof rule.store === 'string' && TRUSTED_STORE.test(rule.store) ? rule.store : platform === 'ios' ? IOS_STORE_URL : '';
  if (!store) return none;
  const latest = validVersion(rule.latest) ? rule.latest : '';
  if (validVersion(rule.minimum) && compareVersions(current, rule.minimum) < 0)
    return { mode: 'force', current, latest: latest && compareVersions(latest, rule.minimum) > 0 ? latest : rule.minimum, store };
  if (latest && compareVersions(current, latest) < 0) return { mode: 'soft', current, latest, store };
  return none;
}
/** Nhắc mềm: bấm "Để mai nha" thì 3 ngày sau mới nhắc lại, trừ khi có bản mới hơn nữa. */
export function snoozed(snooze: unknown, latest: string, now: number) {
  if (!snooze || typeof snooze !== 'object') return false;
  const s = snooze as { latest?: unknown; until?: unknown };
  return s.latest === latest && typeof s.until === 'number' && now < s.until && s.until - now <= SNOOZE_MS;
}
export function updateMessage(config: unknown, language: 'vi' | 'en'): string | null {
  const m = config && typeof config === 'object' ? (config as UpdateConfig).message : undefined;
  const value = m && typeof m === 'object' ? m[language] : undefined;
  return typeof value === 'string' && value.trim() && value.length <= 200 ? value.trim() : null;
}
export function updateConfigUrl(env: { url?: string; site?: string }, now: number) {
  const base = env.url || `${(env.site || 'https://nhamnhanh.com').replace(/\/+$/, '')}/app-update.json`;
  return `${base}${base.includes('?') ? '&' : '?'}t=${Math.floor(now / 300000)}`;
}
