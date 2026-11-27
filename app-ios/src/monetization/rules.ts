import type {AppConfig} from './config';
import type {AdSkipReason} from '../engine/engagement';
import {inVietnam} from '../i18n/defaultLanguage';

/** Luật quảng cáo/gói (spec 2.3, 2.3b, 2.4, 2.6, 2.9; Huy chốt 26/11). Toàn bộ là hàm thuần, có test. */

/** Băm cố định mã khách (FNV-1a 32 bit) → 0..99. Cùng mã luôn cùng nhóm. */
export function bucketOf(id: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h % 100;
}
/** Nhóm A (có quảng cáo) / C (không bao giờ có quảng cáo, 30%). */
export const armFor = (bucket: number, controlPercent: number): 'A' | 'C' => bucket < controlPercent ? 'C' : 'A';

export interface Place { platform: string; storefront: string | null; tz: string | null; regionCode: string | null }
/** Câu 1–3 của 2.3b + chặn Việt Nam: nước nào được bật quảng cáo. (Nhóm và đã mua xét riêng.) */
export function adsCountryOn(cfg: AppConfig, p: Place) {
  return p.platform === 'ios' && cfg.ads.enabled && !!p.storefront && cfg.ads.countries.includes(p.storefront) && !(cfg.vietnamBlock && inVietnam(p.tz, p.regionCode));
}
/** AppsFlyer chỉ ở iOS, cờ bật, nước trong danh sách, không ở VN (giống quảng cáo; không phụ thuộc ads.enabled). */
export function appsFlyerOn(cfg: AppConfig, p: Place) {
  return p.platform === 'ios' && cfg.appsflyer.enabled && !!p.storefront && cfg.appsflyer.countries.includes(p.storefront) && !(cfg.vietnamBlock && inVietnam(p.tz, p.regionCode));
}
/** Gói mua và nút "No ads" chỉ khi cả iap.enabled và ads.enabled, nước có trong cả hai danh sách (spec 2.3). */
export function iapOfferOn(cfg: AppConfig, p: Place) {
  return adsCountryOn(cfg, p) && cfg.iap.enabled && cfg.iap.countries.includes(p.storefront!);
}

/** Bộ đếm lưu trên máy, không về 0 khi tắt app (spec 2.4). */
export interface Counters {
  firstOpenAt: number;
  /** Số lần mở app (lần này tính luôn). 1 = lần mở đầu tiên trên máy. */
  opens: number;
  /** Số ván đơn đã XONG trên máy (người cập nhật lấy từ lịch sử có sẵn). */
  gamesLifetime: number;
  gamesSinceAd: number;
  playMsSinceAd: number;
  lastAdAt: number;
  day: string;
  adsToday: number;
  attAsked: boolean;
}
export const freshCounters = (now: number): Counters => ({ firstOpenAt: now, opens: 1, gamesLifetime: 0, gamesSinceAd: 0, playMsSinceAd: 0, lastAdAt: 0, day: '', adsToday: 0, attAsked: false });
export const localDay = (now: number) => { const d = new Date(now); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** Ván đơn xong (bỏ dở không gọi): cộng ván + giây đã chơi. */
export function onGameCompleted(c: Counters, playMs: number): Counters {
  const ms = Number.isFinite(playMs) ? Math.min(Math.max(0, playMs), 30 * 60_000) : 0;
  return { ...c, gamesLifetime: c.gamesLifetime + 1, gamesSinceAd: c.gamesSinceAd + 1, playMsSinceAd: c.playMsSinceAd + ms };
}
export function onAdShown(c: Counters, now: number): Counters {
  const day = localDay(now);
  return { ...c, gamesSinceAd: 0, playMsSinceAd: 0, lastAdAt: now, day, adsToday: (c.day === day ? c.adsToday : 0) + 1 };
}
export const adsTodayOf = (c: Counters, now: number) => c.day === localDay(now) ? c.adsToday : 0;

/** "Người này có thể gặp quảng cáo" (E2, Huy chốt 26/11): không lần mở đầu, đã xong ≥ 5 ván. Dùng cho nút No ads và ATT. */
export const MIN_LIFETIME_GAMES = 5;
export const canMeetAds = (c: Counters) => c.opens > 1 && c.gamesLifetime >= MIN_LIFETIME_GAMES;

export interface PregameInput {
  counters: Counters; cfg: AppConfig; now: number;
  /** Số ván đơn đã BẮT ĐẦU trong lần mở app này, chưa tính ván sắp bắt đầu. */
  startsThisOpen: number;
  arm: 'A' | 'C'; adFree: boolean; loaded: boolean; blocked: boolean;
}
/** Quyết định ở điểm gọi duy nhất: người chơi vừa bấm bắt đầu ván đơn. Thứ tự lý do = thứ tự kiểm. */
export function pregameDecision(i: PregameInput): { show: true } | { show: false; reason: AdSkipReason } {
  const p = i.cfg.ads.pregame, c = i.counters;
  if (i.blocked) return { show: false, reason: 'blocked_screen' };
  if (i.arm === 'C') return { show: false, reason: 'arm_c' };
  if (i.adFree) return { show: false, reason: 'ad_free' };
  if (c.opens <= 1) return { show: false, reason: 'first_open' };
  if (c.gamesLifetime < MIN_LIFETIME_GAMES) return { show: false, reason: 'early_games' };
  if (i.startsThisOpen < 1) return { show: false, reason: 'first_game_of_open' };
  if (c.gamesSinceAd < p.minGamesSinceAd) return { show: false, reason: 'games_gap' };
  if (c.playMsSinceAd < p.minPlaySecondsSinceAd * 1000) return { show: false, reason: 'play_time' };
  if (c.lastAdAt && i.now - c.lastAdAt < p.minClockSecondsSinceAd * 1000) return { show: false, reason: 'clock' };
  if (adsTodayOf(c, i.now) >= p.maxPerDay) return { show: false, reason: 'daily_cap' };
  if (!i.loaded) return { show: false, reason: 'not_loaded' };
  return { show: true };
}
/** Tải ngầm khi gần đủ điều kiện: còn ≤ 1 ván nữa là đủ mọi luật về số ván. */
export function shouldPreload(c: Counters, cfg: AppConfig) {
  return c.opens > 1 && c.gamesLifetime >= MIN_LIFETIME_GAMES - 1 && c.gamesSinceAd >= cfg.ads.pregame.minGamesSinceAd - 1;
}
