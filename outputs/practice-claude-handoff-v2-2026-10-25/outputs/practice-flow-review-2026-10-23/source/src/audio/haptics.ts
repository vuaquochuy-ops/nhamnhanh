import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { isOff } from '../debug';

/**
 * Rung phản hồi, dùng được trên cả app lẫn web.
 *
 * - App (iPhone/Android): dùng bộ rung thật qua expo-haptics.
 * - Web trên Android: dùng navigator.vibrate().
 * - Web trên iPhone: Safari không cho trang web điều khiển bộ rung. Mẹo duy nhất còn lại
 *   (iOS 18 trở lên) là bấm vào một công tắc ẩn — iOS tự rung nhẹ khi công tắc đổi trạng thái.
 *   Safari chỉ cho làm việc này ngay lúc người dùng nhấc ngón tay, nên cú rung được
 *   "giữ chờ" rồi phát đúng lúc nhấc tay.
 */
export type HapticKind = 'select' | 'light' | 'medium' | 'heavy' | 'success' | 'error' | 'warning' | 'smash';

const VIBRATE_MS: Record<HapticKind, number | number[]> = {
  select: 6,
  light: 10,
  medium: 18,
  heavy: 30,
  success: [14, 50, 14],
  error: [28, 40, 28],
  warning: 22,
  smash: [60, 40, 110, 30, 40],
};

export function haptic(kind: HapticKind) {
  if (isOff('haptic')) return;
  if (Platform.OS !== 'web') {
    nativeHaptic(kind);
    return;
  }
  webHaptic(kind);
}

function nativeHaptic(kind: HapticKind) {
  const ignore = () => {};
  switch (kind) {
    case 'select':
      return void Haptics.selectionAsync().catch(ignore);
    case 'light':
      return void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(ignore);
    case 'medium':
      return void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(ignore);
    case 'heavy':
      return void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(ignore);
    case 'success':
      return void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore);
    case 'error':
      return void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(ignore);
    case 'warning':
      return void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(ignore);
    case 'smash':
      // Cú đập: rung mạnh, rồi dư chấn
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(ignore);
      setTimeout(() => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(ignore), 90);
      setTimeout(() => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(ignore), 200);
      return;
  }
}

// ---------- web ----------
let iosSwitch: HTMLLabelElement | null = null;
let pendingAt = 0;
let listening = false;

function canVibrate(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function ensureIosSwitch() {
  if (iosSwitch || typeof document === 'undefined') return;
  const label = document.createElement('label');
  label.setAttribute('aria-hidden', 'true');
  label.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('switch', '');
  input.tabIndex = -1;
  label.appendChild(input);
  document.body.appendChild(label);
  iosSwitch = label;
}

function flushIos() {
  // Chỉ phát nếu cú rung vừa được yêu cầu (tránh rung trễ, sai thời điểm)
  if (pendingAt && Date.now() - pendingAt < 400 && iosSwitch) iosSwitch.click();
  pendingAt = 0;
}

function webHaptic(kind: HapticKind) {
  if (canVibrate()) {
    try {
      navigator.vibrate(VIBRATE_MS[kind]);
    } catch {
      // bỏ qua
    }
    return;
  }
  if (!isIOS()) return;
  // Mỗi cú rung trên iPhone (web) phải giả lập một cú bấm vào công tắc ẩn — tốn công.
  // Nên bỏ rung cho từng phím số, chỉ giữ cho các khoảnh khắc quan trọng (đúng/sai, lên combo...).
  if (kind === 'select') return;
  ensureIosSwitch();
  if (!listening && typeof document !== 'undefined') {
    listening = true;
    document.addEventListener('touchend', flushIos, { capture: true, passive: true });
  }
  pendingAt = Date.now();
}
