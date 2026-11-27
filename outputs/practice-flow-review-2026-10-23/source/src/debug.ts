/**
 * Chế độ chẩn đoán chỉ trong bản phát triển web: mở link kèm "?debug=1".
 * Hiện số hình/giây ngay trên máy thật, và cho bật/tắt từng tính năng để tìm thủ phạm gây giật.
 * Không tự bật lại từ dữ liệu cũ khi người chơi mở link bình thường.
 */
export const DEBUG_FLAGS = ['music', 'sound', 'haptic', 'heat', 'fx'] as const;
export type DebugFlag = (typeof DEBUG_FLAGS)[number];

export const DEBUG_LABELS: Record<DebugFlag, string> = {
  music: 'Nhạc nền',
  sound: 'Âm thanh hiệu ứng',
  haptic: 'Rung',
  heat: 'Nền lửa (streak)',
  fx: 'Hiệu ứng (con dấu, NGU, chữ bật lên)',
};

const ON_KEY = 'nn-debug';
const OFF_KEY = 'nn-debug-off';
let enabled = false;
const off = new Set<DebugFlag>();

try {
  if (typeof window !== 'undefined' && typeof document !== 'undefined' && window.localStorage) {
    const p = new URLSearchParams(window.location.search).get('debug');
    // Dọn dấu bật cũ; chẩn đoán chỉ tồn tại khi chủ động mở link trong bản phát triển.
    window.localStorage.removeItem(ON_KEY);
    if (p === '0') {
      window.localStorage.removeItem(ON_KEY);
      window.localStorage.removeItem(OFF_KEY);
    }
    enabled = typeof __DEV__ !== 'undefined' && __DEV__ && p === '1';
    if (enabled) {
      (window.localStorage.getItem(OFF_KEY) ?? '')
        .split(',')
        .filter(Boolean)
        .forEach((f) => off.add(f as DebugFlag));
    } else window.localStorage.removeItem(OFF_KEY);
  }
} catch {
  enabled = false;
}

export const debugEnabled = () => enabled;

/** Tính năng này có đang bị tắt trong chế độ chẩn đoán không */
export const isOff = (f: DebugFlag) => enabled && off.has(f);

export function setOffFlags(flags: DebugFlag[]) {
  try {
    window.localStorage.setItem(OFF_KEY, flags.join(','));
    window.location.reload();
  } catch {
    // bỏ qua
  }
}

export function toggleFlag(f: DebugFlag) {
  const next = new Set(off);
  if (next.has(f)) next.delete(f);
  else next.add(f);
  setOffFlags([...next]);
}

export function exitDebug() {
  try {
    window.localStorage.removeItem(ON_KEY);
    window.localStorage.removeItem(OFF_KEY);
    window.location.href = window.location.pathname;
  } catch {
    // bỏ qua
  }
}
