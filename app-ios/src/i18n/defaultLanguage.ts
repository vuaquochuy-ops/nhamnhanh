import type {Language} from './core';

/**
 * Chọn ngôn ngữ mặc định cho app 1.0.3 (spec 2.1b, Huy duyệt 26/11/2026). Hàm thuần, có test bảng tổ hợp.
 * Ưu tiên số 1: người Mỹ không bị ra tiếng Việt.
 * - Chỉ xét NGÔN NGỮ ĐẦU TIÊN của máy (không xét cả danh sách).
 * - Tiếng Việt nếu ngôn ngữ đầu là vi, hoặc vùng máy VN, hoặc App Store VNM. Ngược lại tiếng Anh.
 * - Múi giờ KHÔNG dùng để chọn ngôn ngữ (chỉ dùng chặn kiếm tiền).
 */
export type LangSource = 'manual' | 'account' | 'device' | 'region' | 'store' | 'default';
export interface DeviceSignals { deviceLang: string | null; regionCode: string | null; storefront: string | null }
export interface Guess { language: Language; source: LangSource }

export const normCode = (v: string | null | undefined) => typeof v === 'string' && v.trim() ? v.trim().toUpperCase() : null;
export const normLang = (v: string | null | undefined) => typeof v === 'string' && v.trim() ? v.trim().toLowerCase().split(/[-_]/)[0] : null;

export function guessLanguage(d: DeviceSignals): Guess {
  if (normLang(d.deviceLang) === 'vi') return { language: 'vi', source: 'device' };
  if (normCode(d.regionCode) === 'VN') return { language: 'vi', source: 'region' };
  if (normCode(d.storefront) === 'VNM') return { language: 'vi', source: 'store' };
  return { language: 'en', source: normLang(d.deviceLang) ? 'device' : 'default' };
}

/** Giá trị đã lưu trên máy. `source` thiếu = giá trị cũ của app 1.0.2 (tự lưu 'vi' lúc mở lần đầu, không rõ nguồn). */
export interface SavedLanguage { choice: Language; source?: 'manual' | 'auto'; storeKnown?: boolean; pending?: boolean }

export interface Decision { language: Language; source: LangSource; save: SavedLanguage | null }

/**
 * Quyết định lúc mở app (chưa tính tài khoản; tài khoản có ngôn ngữ trên server luôn thắng ở bước sau).
 * @param storefront null = chưa đọc được App Store (quá 300 ms hoặc lỗi).
 */
export function decideStartupLanguage(saved: SavedLanguage | null, d: DeviceSignals): Decision {
  const guess = guessLanguage(d), storeKnown = !!normCode(d.storefront);
  if (saved?.source === 'manual') return { language: saved.choice, source: 'manual', save: null };
  if (saved?.source === 'auto') {
    // Đoán lại MỘT lần khi lần đầu chưa đọc được App Store mà nay đã đọc được.
    if (!saved.storeKnown && storeKnown) return { ...guess, save: { choice: guess.language, source: 'auto', storeKnown: true } };
    return { language: saved.choice, source: guessSourceFor(saved.choice, guess), save: null };
  }
  if (saved && !saved.source) {
    // Người cập nhật từ 1.0.2: 'vi' không nhãn + máy không có dấu hiệu Việt Nam → coi là tự đoán cũ, đổi sang tiếng Anh.
    // Mọi trường hợp khác giữ nguyên giá trị cũ. Giá trị 'en' cũ là người chơi đã tự chọn.
    if (saved.choice === 'en') return { language: 'en', source: 'manual', save: { choice: 'en', source: 'manual' } };
    if (guess.language === 'en') return { ...guess, save: { choice: 'en', source: 'auto', storeKnown } };
    return { language: 'vi', source: guess.source, save: { choice: 'vi', source: 'auto', storeKnown } };
  }
  return { ...guess, save: { choice: guess.language, source: 'auto', storeKnown } };
}
const guessSourceFor = (choice: Language, g: Guess): LangSource => choice === g.language ? g.source : 'default';

/** Đọc mọi dạng đã lưu: chuỗi 'vi'/'en'/'auto' cũ, JSON {choice,pending} của 1.0.2, JSON mới có source. */
export function parseSaved(value: string | null): SavedLanguage | null {
  if (value === 'vi' || value === 'en') return { choice: value };
  if (value === 'auto') return { choice: 'vi' };
  try {
    const raw = JSON.parse(value ?? 'null');
    const choice = raw?.choice === 'auto' ? 'vi' : raw?.choice;
    if (choice !== 'vi' && choice !== 'en') return null;
    return { choice, pending: raw.pending === true, ...(raw.source === 'manual' || raw.source === 'auto' ? { source: raw.source } : {}), ...(raw.storeKnown === true ? { storeKnown: true } : {}) };
  } catch { return null; }
}

/** Múi giờ hoặc vùng Việt Nam → chặn quảng cáo/gói mua (không dùng để chọn ngôn ngữ). */
export const VN_TIMEZONES = ['Asia/Ho_Chi_Minh', 'Asia/Saigon'];
export const inVietnam = (tz: string | null, regionCode: string | null) => (!!tz && VN_TIMEZONES.includes(tz)) || normCode(regionCode) === 'VN';
