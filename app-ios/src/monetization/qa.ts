/**
 * Chỉ cho bản chạy thử trên simulator (EXPO_PUBLIC_APP_ENV=qa-sim, không có trong profile EAS nào).
 * Simulator không có tài khoản App Store nên giả nước cửa hàng/giá/kết quả mua để chụp ảnh các màn.
 * Quảng cáo (mã thử Google) và hộp ATT vẫn là thật.
 */
export const QA = process.env.EXPO_PUBLIC_APP_ENV === 'qa-sim';
/** Nước cửa hàng giả: đọc file qa-storefront.txt cạnh file cấu hình local (đổi USA/VNM/trống mà không build lại). */
export async function qaStorefront(): Promise<string | null> {
  const url = qaConfigUrl();
  if (!url) return process.env.EXPO_PUBLIC_QA_STOREFRONT || null;
  try { const r = await fetch(url.replace(/[^/]+$/, 'qa-storefront.txt') + '?t=' + Date.now()); return r.ok ? (await r.text()).trim() || null : null; } catch { return null; }
}
export const qaConfigUrl = () => QA ? process.env.EXPO_PUBLIC_APP_CONFIG_URL || null : null;
/** Giả "đã từng mở app + đã chơi 6 ván" để thấy luồng từ lần mở thứ hai mà không cần chơi tay 6 ván. */
export const qaSeedGames = () => QA ? Number(process.env.EXPO_PUBLIC_QA_SEED_GAMES || 0) : 0;
