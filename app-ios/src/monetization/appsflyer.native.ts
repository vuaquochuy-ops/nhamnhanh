import {Platform} from 'react-native';

/**
 * AppsFlyer (Huy chốt 27/11/2026): đo lượt cài + retention theo kênh quảng cáo. Chỉ iOS; chỉ khởi động khi công tắc
 * `appsflyer.enabled` bật, App Store trong `appsflyer.countries`, có Dev Key trong build, người chơi không tắt đo số.
 * Công tắc tắt = không gọi init/start = SDK không gửi gì. Khởi động ngay lúc mở app (phương án A); IDFA chỉ có sau khi
 * người chơi trả lời ATT của app (SDK tự kiểm trạng thái ATT trước mỗi lần gửi).
 * Không gửi định danh/tên/nội dung câu hỏi; chỉ 3 sự kiện: xong ván đầu, xong ván 5, mua gói.
 */
const IOS = Platform.OS === 'ios';
export const APPLE_APP_ID = '6823474910';
const devKey = () => { const k = process.env.EXPO_PUBLIC_APPSFLYER_DEV_KEY; return k && /^[A-Za-z0-9]{10,64}$/.test(k) ? k : null; };
export const appsFlyerAvailable = IOS && !!devKey();
/** Chỉ phần API dùng tới (gói 7.x ship nguồn TS có tham chiếu jest nên không import kiểu trực tiếp). */
interface AppsFlyerApi {
  init(p: {devKey: string; appId: string}): Promise<void>;
  registerSessionReadyListener(onReady: () => void): Promise<void>;
  start(p?: {awaitResponse?: boolean}): Promise<void>;
  stop(p: {shouldStop: boolean}): Promise<void>;
  logEvent(p: {eventName: string; eventValues?: Record<string, unknown> | null}): Promise<void>;
}
// eslint-disable-next-line @typescript-eslint/no-require-imports
const sdk = () => (require('react-native-appsflyer') as {default: AppsFlyerApi}).default;
let started: Promise<boolean> | null = null, stopped = false;
export function startAppsFlyer(): Promise<boolean> {
  if (!appsFlyerAvailable) return Promise.resolve(false);
  if (stopped && started) { stopped = false; return sdk().stop({shouldStop: false}).then(() => true, () => false); }
  started ??= (async () => {
    const af = sdk();
    // Thứ tự theo tài liệu 7.x: init → nghe phiên sẵn sàng → start.
    await af.init({devKey: devKey()!, appId: APPLE_APP_ID});
    await af.registerSessionReadyListener(() => { void af.start().catch(() => {}); });
    return true;
  })().catch(() => { started = null; return false; });
  return started;
}
/** Người chơi tắt đo số / công tắc tắt sau khi đã chạy: dừng mọi gửi. */
export async function stopAppsFlyer() {
  if (!started || stopped) return;
  stopped = true;
  try { await sdk().stop({shouldStop: true}); } catch { /* bỏ qua */ }
}
export async function logAppsFlyer(eventName: string, eventValues?: Record<string, unknown>) {
  if (!started || stopped || !(await started)) return;
  try { await sdk().logEvent({eventName, eventValues: eventValues ?? null}); } catch { /* đo không được không ảnh hưởng chơi */ }
}
