import {useSyncExternalStore} from 'react';
import {AppState, Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {configUrl, CONFIG_TTL_MS, effectiveConfig, OFF, parseAppConfig, type AppConfig} from './config';
import {adsCountryOn, appsFlyerOn, adsTodayOf, armFor, bucketOf, canMeetAds, freshCounters, iapOfferOn, onAdShown, onGameCompleted, pregameDecision, shouldPreload, type Counters} from './rules';
import {currentStorefront, deviceInfo, refreshStorefront, setMonetizationContext} from './context';
import * as sdk from './native';
import {logAppsFlyer, startAppsFlyer, stopAppsFlyer} from './appsflyer';
import {trackEngagement, visitorId} from '../account/track';
import {analyticsAllowed, subscribeAnalyticsConsent} from '../account/analyticsConsent';
import {soloLifetimeCount} from '../account/accountPrompt';
import {QA, qaConfigUrl, qaSeedGames} from './qa';
import {legacyInstall} from '../i18n/store';

/**
 * Trạng thái kiếm tiền của app 1.0.3 (chỉ iOS, App Store Mỹ; spec 2.3–2.9). Web/Android: mọi thứ tắt.
 * Điểm gọi quảng cáo duy nhất: `pregameAd` khi người chơi bấm bắt đầu ván đơn.
 */
const COUNTERS = 'monetization:counters:v1', CACHE = 'monetization:config:v1', BUCKET = 'monetization:bucket:v1';
export type Placement = 'pregame_retry' | 'pregame_home' | 'pregame_card';
export interface MonetizationState {
  ready: boolean; config: AppConfig; storefront: string | null; arm: 'A' | 'C' | 'off';
  adFree: boolean; offer: sdk.Offer | null;
  /** Nút "No ads" ở Home + dòng "Remove ads" trong Tài khoản (khi chưa mua). */
  offerVisible: boolean;
  /** Nhóm ADS trong Tài khoản: dòng Remove ads ở nước bật gói; "Ads removed" luôn hiện cho người đã mua, kể cả khi cờ tắt. */
  showAdsGroup: boolean;
}
let cache: {config: AppConfig; fetchedAt: number} | null = null, counters: Counters | null = null, bucket: number | null = null;
let adFree = false, offer: sdk.Offer | null = null, lastFetch = 0, startsThisOpen = 0, ready = false, attHandled = false;
let linkArrivalAt = 0;
const popups = new Set<string>();
const listeners = new Set<() => void>();
let state: MonetizationState = {ready: false, config: OFF, storefront: null, arm: 'off', adFree: false, offer: null, offerVisible: false, showAdsGroup: false};

const place = () => ({platform: Platform.OS, storefront: currentStorefront(), tz: deviceInfo().tz, regionCode: deviceInfo().regionCode});
const config = () => effectiveConfig(cache, Date.now());
const armNow = (cfg: AppConfig): 'A' | 'C' => armFor(bucket ?? 0, cfg.ads.controlPercent);
function recompute() {
  const cfg = config(), countryOn = adsCountryOn(cfg, place()), arm = countryOn && bucket !== null ? armNow(cfg) : 'off';
  // Dòng "Remove ads" trong Tài khoản: luôn có ở nước bật gói (lối phụ + khôi phục); nút Home: thêm điều kiện E2.
  const rowVisible = sdk.nativeMonetization && iapOfferOn(cfg, place()) && arm === 'A' && !adFree && !!offer;
  const offerVisible = rowVisible && !!counters && canMeetAds(counters);
  state = {ready, config: cfg, storefront: currentStorefront(), arm, adFree, offer, offerVisible, showAdsGroup: rowVisible || adFree};
  setMonetizationContext({adsArm: arm, adsCfg: cfg.version, adFree: adFree ? 1 : 0});
  listeners.forEach(fn => fn());
}
const saveCounters = () => { if (counters) void AsyncStorage.setItem(COUNTERS, JSON.stringify(counters)).catch(() => {}); };

/** Người cập nhật từ 1.0.2 đã mở app trước: lần mở 1.0.3 đầu tiên không phải "lần mở đầu tiên trên máy". */
async function usedBefore() {
  try {
    // Không dùng visitor/hàng đợi: lần mở này đã tự tạo chúng trước khi tới đây.
    if (await soloLifetimeCount() > 0) return true;
    return await Promise.race([legacyInstall, new Promise<boolean>(r => setTimeout(() => r(false), 2000))]);
  } catch { return false; }
}
async function loadCounters(now: number) {
  let stored: Counters | null = null;
  try { const raw = JSON.parse(await AsyncStorage.getItem(COUNTERS) ?? 'null'); if (raw && Number.isFinite(raw.opens) && Number.isFinite(raw.gamesLifetime)) stored = {...freshCounters(now), ...raw}; } catch { /* hỏng = như mới */ }
  const lifetime = await soloLifetimeCount().catch(() => 0);
  if (stored) counters = {...stored, opens: stored.opens + 1, gamesLifetime: Math.max(stored.gamesLifetime, lifetime)};
  else counters = {...freshCounters(now), opens: await usedBefore() ? 2 : 1, gamesLifetime: Math.max(lifetime, qaSeedGames())};
  saveCounters();
}
async function loadBucket() {
  // Có đo số: băm mã khách có sẵn. Tắt đo số: số ngẫu nhiên lưu trong máy, không gửi đi. Không tạo định danh mới.
  if (analyticsAllowed()) { try { bucket = bucketOf(await visitorId()); return; } catch { /* dùng số local */ } }
  try {
    const raw = Number(await AsyncStorage.getItem(BUCKET));
    if (Number.isInteger(raw) && raw >= 0 && raw < 100 && (await AsyncStorage.getItem(BUCKET)) !== null) { bucket = raw; return; }
    bucket = Math.floor(Math.random() * 100); await AsyncStorage.setItem(BUCKET, String(bucket));
  } catch { bucket = Math.floor(Math.random() * 100); }
}
/** Đọc `/app-config.json` tối đa 1 lần/15 phút; lỗi mạng giữ bản lưu. */
async function refreshConfig(force = false) {
  const now = Date.now();
  if (!force && now - lastFetch < CONFIG_TTL_MS) return;
  lastFetch = now;
  try {
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(qaConfigUrl() ?? configUrl(process.env.EXPO_PUBLIC_SITE_URL, now), {signal: controller.signal, headers: {Accept: 'application/json'}}).finally(() => clearTimeout(timer));
    if (!response.ok) return;
    const parsed = parseAppConfig(await response.json());
    if (!parsed) return;
    cache = {config: parsed, fetchedAt: now};
    void AsyncStorage.setItem(CACHE, JSON.stringify(cache)).catch(() => {});
  } catch { /* giữ bản lưu */ }
}
async function refreshEntitlement() {
  if (!sdk.nativeMonetization) return;
  const owned = QA ? adFree : await sdk.readEntitlement();
  if (owned !== adFree) { adFree = owned; recompute(); }
}
/** Chỉ lấy giá khi nước bật gói (nước khác không gọi lấy sản phẩm). Không có giá → ẩn dòng. */
async function refreshOffer() {
  if (!sdk.nativeMonetization || !iapOfferOn(config(), place())) { if (offer) { offer = null; } return; }
  offer = QA ? {displayPrice: '$4.99', priceMicros: 4990000, currency: 'USD'} : await sdk.fetchOffer();
}
/** AppsFlyer: bật khi đủ điều kiện (mở app / quay lại từ nền / đổi đo số), tắt ngay khi không còn đủ. */
function syncAppsFlyer() {
  if (appsFlyerOn(config(), place()) && analyticsAllowed()) void startAppsFlyer();
  else void stopAppsFlyer();
}
async function refreshAll(force: boolean) {
  await Promise.all([refreshStorefront(), refreshConfig(force)]);
  await refreshEntitlement(); await refreshOffer();
  recompute(); preload(); syncAppsFlyer();
}
let initialized: Promise<void> | null = null;
/** Gọi một lần lúc mở app (App.tsx). */
export function initMonetization() {
  if (Platform.OS === 'web') { ready = true; recompute(); return Promise.resolve(); }
  initialized ??= (async () => {
    const now = Date.now();
    try { const raw = JSON.parse(await AsyncStorage.getItem(CACHE) ?? 'null'); const parsed = parseAppConfig(raw?.config); if (parsed && Number.isFinite(raw.fetchedAt)) cache = {config: parsed, fetchedAt: raw.fetchedAt}; } catch { /* chưa có bản lưu */ }
    await Promise.all([loadCounters(now), loadBucket()]);
    if (sdk.nativeMonetization) void sdk.iapConnect(() => void refreshEntitlement()).then(ok => { if (ok) void refreshEntitlement().then(() => refreshOffer()).then(recompute); });
    await refreshAll(true);
    ready = true; recompute();
    AppState.addEventListener('change', s => { if (s === 'active') void refreshAll(false); });
    subscribeAnalyticsConsent(syncAppsFlyer);
  })().catch(() => { ready = true; recompute(); });
  return initialized;
}

/** Popup đang mở (khảo sát, nhắc cập nhật, đăng nhập, ATT, nhắc tải app…) → không quảng cáo, không ATT. */
export function setPopupOpen(name: string, open: boolean) { if (open) popups.add(name); else popups.delete(name); }
/** App vừa mở từ link mời → không quảng cáo ở lần bắt đầu kế tiếp trong 2 phút. */
export function markLinkArrival() { linkArrivalAt = Date.now(); }

function adsLive() { return state.arm === 'A' && !adFree && sdk.nativeMonetization; }
/** Tải ngầm khi gần đủ điều kiện, chỉ sau khi đã xử lý ATT (Apple: hỏi trước khi SDK dùng mã quảng cáo). */
function preload() {
  if (!adsLive() || !counters || !shouldPreload(counters, config())) return;
  if (config().att.enabled && !attHandled && !counters.attAsked) return;
  void sdk.initAds().then(ok => { if (ok) sdk.loadInterstitial({
    onLoad: (ok, adError, loadMs) => trackEngagement('ad_load', undefined, {adFormat: 'interstitial', adResult: ok ? 'loaded' : 'failed', ...(adError ? {adError} : {}), loadMs}),
    onPaid: (valueMicros, currency, precision) => trackEngagement('ad_revenue', undefined, {adFormat: 'interstitial', valueMicros, currency, precision}),
  }); });
}

/**
 * ATT một lần (spec 2.9): ở Home lúc mở app, nước bật quảng cáo, nhóm A, quảng cáo + att bật, không lần mở đầu, đã xong ≥5 ván,
 * không có popup khác, trước khi tải quảng cáo đầu tiên.
 */
export async function maybeAskAtt() {
  if (!sdk.nativeMonetization || !ready || !counters || counters.attAsked || popups.size) return;
  const cfg = config();
  // Hỏi khi có quảng cáo (nhóm A) HOẶC AppsFlyer đang bật (để đo kênh có IDFA); cùng thời điểm, cùng một lần.
  const afLive = sdk.nativeMonetization && appsFlyerOn(cfg, place()) && analyticsAllowed();
  if (!(adsLive() || afLive) || !cfg.att.enabled || !canMeetAds(counters)) return;
  const before = await sdk.attStatus();
  counters = {...counters, attAsked: true}; saveCounters();
  if (before && before !== 'not_determined') { attHandled = true; preload(); return; }
  setPopupOpen('att', true);
  const result = await sdk.requestAtt().finally(() => setPopupOpen('att', false));
  attHandled = true;
  trackEngagement('att_result', undefined, {att: result ?? 'not_determined'});
  preload();
}

/** Ghi lại khi một ván đơn XONG (bỏ dở không gọi). */
export function noteSoloCompleted(playMs: number) {
  if (!counters) return;
  const before = counters.gamesLifetime;
  counters = onGameCompleted(counters, playMs); saveCounters(); recompute(); preload();
  // AppsFlyer: chỉ 2 mốc, không gửi điểm/nội dung ván.
  if (before < 1 && counters.gamesLifetime >= 1) void logAppsFlyer('first_game_completed');
  if (before < 5 && counters.gamesLifetime >= 5) void logAppsFlyer('game_5_completed');
}
/**
 * Điểm gọi duy nhất: người chơi vừa bấm bắt đầu một ván đơn. Hiện quảng cáo đã tải sẵn (không chờ tải), rồi trả về để vào ván.
 * `blocked` = nơi bấm không phải Play again / Chơi ở Home / thẻ chế độ ở Home (link, Luyện tập, thách đấu…).
 */
export async function pregameAd(mode: string, placement: Placement | null, around?: {before(): void; after(): void}): Promise<void> {
  const starts = startsThisOpen++;
  if (!adsCountryOn(config(), place()) || !counters || !sdk.nativeMonetization) return;
  const now = Date.now();
  const blocked = !placement || popups.size > 0 || now - linkArrivalAt < 120_000;
  const decision = pregameDecision({counters, cfg: config(), now, startsThisOpen: starts, arm: bucket === null ? 'C' : armNow(config()), adFree, loaded: sdk.interstitialReady(), blocked});
  if (!decision.show) {
    trackEngagement('ad_skipped_by_rule', mode, {adSkip: decision.reason});
    if (decision.reason === 'not_loaded') preload();
    return;
  }
  trackEngagement('ad_show', mode, {adFormat: 'interstitial', adPlacement: placement!, gamesLifetime: counters.gamesLifetime, daysSinceFirstOpen: Math.floor((now - counters.firstOpenAt) / 86400000), adsToday: adsTodayOf(counters, now) + 1});
  counters = onAdShown(counters, now); saveCounters();
  around?.before();
  const viewMs = await sdk.showInterstitial().finally(() => around?.after());
  if (viewMs !== null) trackEngagement('ad_close', mode, {adFormat: 'interstitial', viewMs});
  preload();
}

let entryViewSent = false;
/** Nút Home hiện ra: tối đa 1 lần mỗi phiên (lần mở app). */
export function trackEntryView() { if (entryViewSent) return; entryViewSent = true; trackEngagement('iap_entry_view', undefined, {iapOrigin: 'home_button'}); }
export const trackSheetView = (origin: 'home_button' | 'account_row') => trackEngagement('iap_view', undefined, {iapOrigin: origin});
const priceData = () => offer ? {...(offer.priceMicros != null ? {priceMicros: offer.priceMicros} : {}), ...(offer.currency ? {currency: offer.currency} : {})} : {};
export async function purchaseRemoveAds(): Promise<sdk.PurchaseOutcome> {
  trackEngagement('iap_tap', undefined, {iapAction: 'buy'});
  const result: sdk.PurchaseOutcome = QA ? ((process.env.EXPO_PUBLIC_QA_PURCHASE as sdk.PurchaseOutcome) || 'purchased') : await sdk.buyRemoveAds();
  if (result === 'purchased') {
    if (!QA) await refreshEntitlement(); adFree = true; recompute();
    if (offer?.priceMicros != null && offer.currency) void logAppsFlyer('af_purchase', {af_revenue: offer.priceMicros / 1e6, af_currency: offer.currency, af_content_id: 'remove_ads'});
  }
  trackEngagement('iap_result', undefined, {iapResult: result, ...priceData()});
  return result;
}
export async function restoreRemoveAds(): Promise<boolean> {
  trackEngagement('iap_tap', undefined, {iapAction: 'restore'});
  const owned = await sdk.restoreRemoveAds();
  if (owned !== adFree) { adFree = owned; recompute(); }
  trackEngagement('iap_result', undefined, {iapResult: owned ? 'restored' : 'not_found'});
  return owned;
}
export const monetizationState = () => state;
export function useMonetization() {
  return useSyncExternalStore(fn => { listeners.add(fn); return () => { listeners.delete(fn); }; }, monetizationState, monetizationState);
}
/** Chỉ cho test: đặt lại trạng thái module. */
export function __resetForTest() { cache = null; counters = null; bucket = null; adFree = false; offer = null; lastFetch = 0; startsThisOpen = 0; ready = false; attHandled = false; popups.clear(); linkArrivalAt = 0; initialized = null; entryViewSent = false; recompute(); }
