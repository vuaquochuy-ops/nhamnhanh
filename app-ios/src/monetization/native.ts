/**
 * Web/Android: không quảng cáo, không gói mua, không ATT (spec 2.3). Không import SDK native trên web.
 * Bản iOS thật nằm ở native.native.ts; Android dùng cùng file đó nhưng mọi hàm trả "không có".
 */
export interface AdEvents { onLoad(ok: boolean, error: string | undefined, loadMs: number): void; onPaid(valueMicros: number, currency: string, precision: string): void }
export const nativeMonetization = false;
export async function initAds(): Promise<boolean> { return false; }
export function loadInterstitial(_events: AdEvents): void {}
export function interstitialReady(): boolean { return false; }
/** Hiện quảng cáo đã tải; resolve khi đóng (viewMs) hoặc lỗi (null). */
export async function showInterstitial(): Promise<number | null> { return null; }
export type AttStatus = 'authorized' | 'denied' | 'restricted' | 'not_determined';
export async function attStatus(): Promise<AttStatus | null> { return null; }
export async function requestAtt(): Promise<AttStatus | null> { return null; }
export interface Offer { displayPrice: string; priceMicros: number | null; currency: string }
export type PurchaseOutcome = 'purchased' | 'cancelled' | 'failed' | 'pending';
export async function iapConnect(_onChange: () => void): Promise<boolean> { return false; }
export async function fetchOffer(): Promise<Offer | null> { return null; }
export async function readEntitlement(): Promise<boolean> { return false; }
export async function buyRemoveAds(): Promise<PurchaseOutcome> { return 'failed'; }
export async function restoreRemoveAds(): Promise<boolean> { return false; }
