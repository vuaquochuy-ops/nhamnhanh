import {readDevice, type DeviceInfo} from './device';
import {readStorefront} from './storefront';
import type {LangSource} from '../i18n/defaultLanguage';

/**
 * Giá trị dùng chung cho tracking/ngôn ngữ/kiếm tiền, không import SDK. Gắn vào `data` mọi sự kiện (spec 2.7):
 * storefront, adsArm, adsCfg, adFree, regionCode, deviceLang, tz, tzOffset, langSource.
 */
export interface MonetizationContext { storefront: string; adsArm: 'A' | 'C' | 'off'; adsCfg: number; adFree: 0 | 1 }
let device: DeviceInfo = readDevice();
let storefront: string | null = null, storefrontRead: Promise<string | null> | null = null;
let money: Omit<MonetizationContext, 'storefront'> = { adsArm: 'off', adsCfg: 0, adFree: 0 };
let langSource: LangSource = 'default';

export const deviceInfo = () => device;
export const currentStorefront = () => storefront;
/** Đọc lại App Store (mở app, quay lại từ nền). Lỗi = null = "không rõ". */
export function refreshStorefront(): Promise<string | null> {
  device = readDevice();
  storefrontRead = readStorefront().then(value => { storefront = value; return value; }, () => { storefront = null; return null; });
  return storefrontRead;
}
/** Chờ App Store tối đa `ms` (lần mở đầu chờ ≤300 ms), quá thì trả null. */
export function storefrontWithin(ms: number): Promise<string | null> {
  const pending = storefrontRead ?? refreshStorefront();
  return Promise.race([pending, new Promise<null>(resolve => setTimeout(() => resolve(null), ms))]);
}
export function setMonetizationContext(value: Omit<MonetizationContext, 'storefront'>) { money = value; }
export function setLangSource(value: LangSource) { langSource = value; }
export const currentLangSource = () => langSource;
export function trackingContext() {
  return { storefront: storefront ?? 'unknown', ...money, regionCode: device.regionCode ?? 'unknown', deviceLang: device.deviceLang ?? 'unknown', tz: device.tz ?? 'unknown', tzOffset: device.tzOffset, langSource };
}
