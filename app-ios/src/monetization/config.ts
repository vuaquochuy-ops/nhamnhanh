/**
 * Cấu hình từ xa `/app-config.json` (spec 2.3, Huy ok 26/11). Hàm thuần, có test.
 * - Chưa từng đọc được → tắt hết. Bản lưu quá 7 ngày → tắt quảng cáo (gói vẫn theo bản lưu).
 * - File không được nới quá mức sàn khóa trong app (spec 2.4): ≥1 ván, ≥60 s chơi, ≥60 s đồng hồ, ≤20/ngày.
 */
export interface Pregame { minGamesSinceAd: number; minPlaySecondsSinceAd: number; minClockSecondsSinceAd: number; maxPerDay: number }
export interface AppConfig {
  version: number;
  ads: { enabled: boolean; countries: string[]; controlPercent: number; pregame: Pregame };
  iap: { enabled: boolean; countries: string[] };
  att: { enabled: boolean };
  /** Công tắc thứ ba (Huy chốt 27/11): AppsFlyer đo nguồn cài. Thiếu = tắt. */
  appsflyer: { enabled: boolean; countries: string[] };
  /** Chặn cứng máy để múi giờ/vùng Việt Nam (Huy 27/11: có công tắc để sau này bật VN không cần bản mới). Thiếu/khác false = chặn. */
  vietnamBlock: boolean;
}
export const FLOOR: Pregame = { minGamesSinceAd: 1, minPlaySecondsSinceAd: 60, minClockSecondsSinceAd: 60, maxPerDay: 20 };
/** Mức Nhẹ (Huy chốt 26/11): mặc định khi file thiếu số. */
export const LIGHT: Pregame = { minGamesSinceAd: 3, minPlaySecondsSinceAd: 180, minClockSecondsSinceAd: 120, maxPerDay: 8 };
export const OFF: AppConfig = { version: 0, ads: { enabled: false, countries: [], controlPercent: 30, pregame: LIGHT }, iap: { enabled: false, countries: [] }, att: { enabled: false }, appsflyer: { enabled: false, countries: [] }, vietnamBlock: true };
export const CONFIG_TTL_MS = 15 * 60 * 1000;
export const STALE_ADS_MS = 7 * 24 * 60 * 60 * 1000;

const obj = (v: unknown): Record<string, unknown> => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {};
const countries = (v: unknown) => Array.isArray(v) ? [...new Set(v.filter((c): c is string => typeof c === 'string' && /^[A-Z]{3}$/.test(c)))].slice(0, 50) : [];
const num = (v: unknown, fallback: number) => typeof v === 'number' && Number.isFinite(v) ? v : fallback;

/** Đọc file, file sai thì trả null (giữ bản cũ). */
export function parseAppConfig(raw: unknown): AppConfig | null {
  const root = obj(raw);
  const version = root.version;
  if (typeof version !== 'number' || !Number.isSafeInteger(version) || version < 1) return null;
  const ads = obj(root.ads), iap = obj(root.iap), att = obj(root.att), af = obj(root.appsflyer), pre = obj(ads.pregame);
  return {
    version,
    ads: {
      enabled: ads.enabled === true, countries: countries(ads.countries),
      controlPercent: Math.min(100, Math.max(0, Math.round(num(ads.controlPercent, 30)))),
      pregame: clampPregame({
        minGamesSinceAd: num(pre.minGamesSinceAd, LIGHT.minGamesSinceAd), minPlaySecondsSinceAd: num(pre.minPlaySecondsSinceAd, LIGHT.minPlaySecondsSinceAd),
        minClockSecondsSinceAd: num(pre.minClockSecondsSinceAd, LIGHT.minClockSecondsSinceAd), maxPerDay: num(pre.maxPerDay, LIGHT.maxPerDay),
      }),
    },
    iap: { enabled: iap.enabled === true, countries: countries(iap.countries) },
    att: { enabled: att.enabled === true },
    appsflyer: { enabled: af.enabled === true, countries: countries(af.countries) },
    vietnamBlock: root.vietnamBlock !== false,
  };
}
export function clampPregame(p: Pregame): Pregame {
  return {
    minGamesSinceAd: Math.max(FLOOR.minGamesSinceAd, Math.round(p.minGamesSinceAd)),
    minPlaySecondsSinceAd: Math.max(FLOOR.minPlaySecondsSinceAd, p.minPlaySecondsSinceAd),
    minClockSecondsSinceAd: Math.max(FLOOR.minClockSecondsSinceAd, p.minClockSecondsSinceAd),
    maxPerDay: Math.min(FLOOR.maxPerDay, Math.max(0, Math.round(p.maxPerDay))),
  };
}
/** Cấu hình có hiệu lực từ bản lưu gần nhất + giờ đọc được. */
export function effectiveConfig(cached: { config: AppConfig; fetchedAt: number } | null, now: number): AppConfig {
  if (!cached) return OFF;
  if (now - cached.fetchedAt > STALE_ADS_MS || cached.fetchedAt > now + 60_000) return { ...cached.config, ads: { ...cached.config.ads, enabled: false } };
  return cached.config;
}
export function configUrl(site: string | undefined, now: number) {
  return `${(site || 'https://nhamnhanh.com').replace(/\/+$/, '')}/app-config.json?t=${Math.floor(now / CONFIG_TTL_MS)}`;
}
