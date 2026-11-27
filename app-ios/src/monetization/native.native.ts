import {Platform} from 'react-native';
import type {AdEvents, AttStatus, Offer, PurchaseOutcome} from './native';
export type {AdEvents, AttStatus, Offer, PurchaseOutcome} from './native';

/**
 * iOS 1.0.3: AdMob xen kẽ (react-native-google-mobile-ads), StoreKit 2 (expo-iap), ATT (expo-tracking-transparency).
 * SDK chỉ được require khi thật sự cần (nước bật, nhóm A…), nên VN/không rõ nước không bao giờ khởi tạo SDK quảng cáo.
 * Android: autolinking đã loại ba thư viện; mọi hàm trả "không có".
 */
const IOS = Platform.OS === 'ios';
export const nativeMonetization = IOS;
export const REMOVE_ADS_SKU = 'remove_ads';
/** Mã thật chỉ ở profile production (EAS env). Dev/staging/simulator dùng mã thử của Google. */
const TEST_INTERSTITIAL_IOS = 'ca-app-pub-3940256099942544/4411468910';
const unitId = () => {
  const real = process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_IOS;
  return !__DEV__ && real && /^ca-app-pub-\d+\/\d+$/.test(real) ? real : TEST_INTERSTITIAL_IOS;
};
// eslint-disable-next-line @typescript-eslint/no-require-imports
const ads = () => require('react-native-google-mobile-ads') as typeof import('react-native-google-mobile-ads');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const iap = () => require('expo-iap') as typeof import('expo-iap');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const att = () => require('expo-tracking-transparency') as typeof import('expo-tracking-transparency');

let initialized: Promise<boolean> | null = null;
export function initAds(): Promise<boolean> {
  if (!IOS) return Promise.resolve(false);
  initialized ??= (async () => {
    const sdk = ads();
    // Không hướng tới trẻ em (Q11); mức nội dung đặt trong AdMob, code không đặt.
    await sdk.default().setRequestConfiguration({ tagForChildDirectedTreatment: false, tagForUnderAgeOfConsent: false });
    await sdk.default().initialize();
    return true;
  })().catch(() => { initialized = null; return false; });
  return initialized;
}

type Interstitial = ReturnType<typeof import('react-native-google-mobile-ads').InterstitialAd.createForAdRequest>;
let current: { ad: Interstitial; loadedAt: number; offs: (() => void)[] } | null = null, loading = false;
let closeWaiter: ((viewMs: number | null) => void) | null = null, shownAt = 0;
const AD_TTL_MS = 55 * 60_000; // AdMob: quảng cáo đã tải hết hạn sau 1 giờ.
const drop = () => { current?.offs.forEach(off => off()); current = null; };
export function interstitialReady() { return !!current && current.loadedAt > 0 && Date.now() - current.loadedAt < AD_TTL_MS; }
export function loadInterstitial(events: AdEvents) {
  if (!IOS || loading || interstitialReady()) return;
  if (current && current.loadedAt && Date.now() - current.loadedAt >= AD_TTL_MS) drop();
  const sdk = ads(), started = Date.now();
  const ad = sdk.InterstitialAd.createForAdRequest(unitId());
  loading = true;
  const entry = { ad, loadedAt: 0, offs: [] as (() => void)[] };
  entry.offs.push(ad.addAdEventListener(sdk.AdEventType.LOADED, () => { loading = false; entry.loadedAt = Date.now(); events.onLoad(true, undefined, Date.now() - started); }));
  entry.offs.push(ad.addAdEventListener(sdk.AdEventType.ERROR, (error: unknown) => {
    const code = String((error as { code?: unknown })?.code ?? 'error').replace(/[^A-Za-z0-9_.-]/g, '_').slice(0, 40);
    if (closeWaiter) { const done = closeWaiter; closeWaiter = null; drop(); done(null); return; }
    loading = false; drop(); events.onLoad(false, code, Date.now() - started);
  }));
  entry.offs.push(ad.addAdEventListener(sdk.AdEventType.CLOSED, () => { const done = closeWaiter; closeWaiter = null; drop(); done?.(Date.now() - shownAt); }));
  entry.offs.push(ad.addAdEventListener(sdk.AdEventType.PAID, paid => {
    const micros = paid.valueMicros != null && /^\d+$/.test(String(paid.valueMicros)) ? Number(paid.valueMicros) : Math.round((paid.value ?? 0) * 1e6);
    events.onPaid(micros, paid.currency, ['unknown', 'estimated', 'publisher_provided', 'precise'][paid.precision] ?? 'unknown');
  }));
  current = entry;
  ad.load();
}
export function showInterstitial(): Promise<number | null> {
  if (!IOS || !interstitialReady() || !current) return Promise.resolve(null);
  const ad = current.ad;
  return new Promise(resolve => {
    closeWaiter = resolve; shownAt = Date.now();
    ad.show().catch(() => { if (closeWaiter === resolve) { closeWaiter = null; drop(); resolve(null); } });
  });
}

const attMap = (status: string): AttStatus => status === 'granted' ? 'authorized' : status === 'denied' ? 'denied' : status === 'restricted' ? 'restricted' : 'not_determined';
export async function attStatus(): Promise<AttStatus | null> {
  if (!IOS) return null;
  try { const r = await att().getTrackingPermissionsAsync(); return r.status === 'denied' && !r.canAskAgain ? (r as {restricted?:boolean}).restricted ? 'restricted' : 'denied' : attMap(r.status); } catch { return null; }
}
export async function requestAtt(): Promise<AttStatus | null> {
  if (!IOS) return null;
  try { return attMap((await att().requestTrackingPermissionsAsync()).status); } catch { return null; }
}

let connected: Promise<boolean> | null = null;
export function iapConnect(onChange: () => void): Promise<boolean> {
  if (!IOS) return Promise.resolve(false);
  connected ??= (async () => {
    const lib = iap();
    await lib.initConnection();
    // Giao dịch mới, kể cả mua ngoài app/Ask to Buy được duyệt/hoàn tiền → đọc lại quyền từ currentEntitlements.
    lib.purchaseUpdatedListener(purchase => {
      if (purchase.productId === REMOVE_ADS_SKU && purchase.purchaseState === 'purchased') void lib.finishTransaction({ purchase, isConsumable: false }).catch(() => {});
      onChange();
    });
    return true;
  })().catch(() => { connected = null; return false; });
  return connected;
}
export async function fetchOffer(): Promise<Offer | null> {
  if (!IOS) return null;
  try {
    const rows = await iap().fetchProducts({ skus: [REMOVE_ADS_SKU], type: 'in-app' });
    const p = (rows as { id?: string; displayPrice?: string; price?: number | null; currency?: string }[] | null)?.find(r => r.id === REMOVE_ADS_SKU);
    if (!p?.displayPrice) return null;
    return { displayPrice: p.displayPrice, priceMicros: typeof p.price === 'number' ? Math.round(p.price * 1e6) : null, currency: p.currency ?? '' };
  } catch { return null; }
}
/** Quyền "đã mua" = giao dịch StoreKit đã xác minh trên máy, chưa bị thu hồi (currentEntitlements). Không gửi lên server. */
export async function readEntitlement(): Promise<boolean> {
  if (!IOS) return false;
  try {
    const rows = await iap().getAvailablePurchases({ onlyIncludeActiveItemsIOS: true });
    return rows.some(p => p.productId === REMOVE_ADS_SKU && p.purchaseState === 'purchased' && !(p as { revocationDateIOS?: number | null }).revocationDateIOS);
  } catch { return false; }
}
export async function buyRemoveAds(): Promise<PurchaseOutcome> {
  if (!IOS) return 'failed';
  const lib = iap();
  return new Promise<PurchaseOutcome>(resolve => {
    let settled = false;
    const finish = (value: PurchaseOutcome) => { if (settled) return; settled = true; ok.remove(); fail.remove(); resolve(value); };
    const ok = lib.purchaseUpdatedListener(p => { if (p.productId === REMOVE_ADS_SKU) finish(p.purchaseState === 'pending' ? 'pending' : p.purchaseState === 'purchased' ? 'purchased' : 'failed'); });
    const fail = lib.purchaseErrorListener(e => finish(e.code === lib.ErrorCode.UserCancelled ? 'cancelled' : e.code === lib.ErrorCode.Pending ? 'pending' : 'failed'));
    lib.requestPurchase({ request: { apple: { sku: REMOVE_ADS_SKU } }, type: 'in-app' }).catch((e: { code?: string }) => finish(e?.code === lib.ErrorCode.UserCancelled ? 'cancelled' : 'failed'));
  });
}
/** Khôi phục: đồng bộ với App Store rồi đọc lại quyền. */
export async function restoreRemoveAds(): Promise<boolean> {
  if (!IOS) return false;
  try { await iap().restorePurchases(); } catch { /* vẫn đọc quyền hiện có */ }
  return readEntitlement();
}
