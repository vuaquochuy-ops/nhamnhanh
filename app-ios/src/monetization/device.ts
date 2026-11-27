import {normCode, normLang} from '../i18n/defaultLanguage';
import type {DeviceInfo} from './device.native';
export type {DeviceInfo} from './device.native';

/** Web: không cần expo-localization (web giữ mặc định tiếng Việt); vẫn gắn vùng/ngôn ngữ/múi giờ của trình duyệt vào sự kiện. */
export function readDevice(): DeviceInfo {
  let regionCode: string | null = null, deviceLang: string | null = null, tz: string | null = null;
  try { const tag = typeof navigator !== 'undefined' ? navigator.language : ''; deviceLang = normLang(tag); const region = tag.split(/[-_]/)[1]; regionCode = region && /^[A-Za-z]{2}$/.test(region) ? normCode(region) : null; } catch { /* giữ null */ }
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch { /* giữ null */ }
  return { regionCode, deviceLang, tz, tzOffset: -new Date().getTimezoneOffset() };
}
