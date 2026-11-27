import {getCalendars, getLocales} from 'expo-localization';
import {normCode, normLang} from '../i18n/defaultLanguage';

/** Cài đặt chung của máy (không phải định danh): vùng, ngôn ngữ đầu tiên, múi giờ. Đọc đồng bộ, lỗi = null. */
export interface DeviceInfo { regionCode: string | null; deviceLang: string | null; tz: string | null; tzOffset: number }
export function readDevice(): DeviceInfo {
  let regionCode: string | null = null, deviceLang: string | null = null, tz: string | null = null;
  try { const first = getLocales()[0]; regionCode = normCode(first?.regionCode); deviceLang = normLang(first?.languageCode ?? first?.languageTag); } catch { /* giữ null */ }
  try { tz = getCalendars()[0]?.timeZone ?? null; } catch { /* giữ null */ }
  if (!tz) try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch { /* giữ null */ }
  return { regionCode, deviceLang, tz, tzOffset: -new Date().getTimezoneOffset() };
}
