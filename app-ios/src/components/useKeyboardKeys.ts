import { useEffect, useLayoutEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { InputStamp, inputEventTime } from '../engine/inputGuard';
import type { Key } from '../engine/useGame';
import { play } from '../audio/sounds';

/**
 * Phím trên bàn phím máy tính → phím trong game.
 *   0–9     : nhập số
 *   delete  : xoá một số (phím delete trên Mac = Backspace trên Windows)
 *   Space   : xoá hết
 */
function keyFromKeyboard(e: KeyboardEvent): Key | null {
  if (e.metaKey || e.ctrlKey || e.altKey) return null;
  if (/^[0-9]$/.test(e.key)) return e.key as Key;
  if (e.key === 'Backspace' || e.key === 'Delete') return 'del';
  if (e.key === ' ' || e.code === 'Space') return 'clear';
  return null;
}

/**
 * Nhận phím số từ bàn phím máy tính (chỉ trên web).
 * Phím số: nhập · delete: xoá một số · Space: xoá hết · Tab: bỏ qua câu (nếu có onSkip).
 */
export function useKeyboardKeys(
  onPress: (k: Key, stamp?: InputStamp) => void,
  disabled?: boolean,
  onKey?: (k: Key) => void,
  onSkip?: (stamp?: InputStamp) => void,
  inputVersion = 0,
  blocked?: (at?: number) => boolean,
) {
  const blockedRef = useRef(blocked); blockedRef.current = blocked;
  const versionRef = useRef(inputVersion);
  useLayoutEffect(() => { versionRef.current = inputVersion; }, [inputVersion]);
  const onPressRef = useRef(onPress);
  onPressRef.current = onPress;
  const onKeyRef = useRef(onKey);
  onKeyRef.current = onKey;
  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;
  const onSkipRef = useRef(onSkip);
  onSkipRef.current = onSkip;

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      // Đang gõ trong ô nhập (tên, mã phòng) thì không bắt phím
      if (document.querySelector('[aria-modal="true"]')) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Tab' && onSkipRef.current) {
        e.preventDefault();
        if (!disabledRef.current && !e.repeat) onSkipRef.current({ version: versionRef.current, at: inputEventTime(e.timeStamp) });
        return;
      }
      const k = keyFromKeyboard(e);
      if (!k) return;
      e.preventDefault();
      if (disabledRef.current || e.repeat) return;
      if (blockedRef.current?.(inputEventTime(e.timeStamp))) { onPressRef.current(k, { version: versionRef.current, at: inputEventTime(e.timeStamp) }); return; }
      play('key');
      onPressRef.current(k, { version: versionRef.current, at: inputEventTime(e.timeStamp) });
      onKeyRef.current?.(k);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}

/**
 * Phím tắt đơn giản cho các màn hình (ví dụ: 1 = Sprint). Chỉ trên web.
 * Bỏ qua khi đang gõ trong ô nhập.
 */
export function useShortcuts(map: Record<string, () => void>, enabled = true) {
  const mapRef = useRef(map);
  mapRef.current = map;
  useEffect(() => {
    if (!enabled || Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[aria-modal="true"]')) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const fn = mapRef.current[e.key.toLowerCase()];
      if (fn) {
        e.preventDefault();
        fn();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled]);
}
