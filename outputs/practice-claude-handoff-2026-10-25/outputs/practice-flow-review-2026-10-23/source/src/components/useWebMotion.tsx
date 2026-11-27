import { View } from 'react-native';
import { Text } from '../i18n/ui';
import { useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { Platform, type StyleProp, type ViewStyle } from 'react-native';

/** Web/Safari tự chạy transform và opacity; không sửa style bằng JavaScript từng khung hình. */
export function useWebMotion<T extends View | Text = View>(key: string | number | null, frames: Keyframe[], options: KeyframeAnimationOptions, essential = false): RefObject<T | null> {
  const ref = useRef<T | null>(null);
  const config = useRef({ frames, options });
  config.current = { frames, options };
  useLayoutEffect(() => {
    if (Platform.OS !== 'web' || key === null) return;
    const node = ref.current as unknown as HTMLElement | null;
    if (!node?.animate) return;
    let { frames: steps, options: timing } = config.current;
    if (!essential && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      // Giảm chuyển động vẫn thấy phản hồi đúng/sai; bỏ dịch chuyển và các vòng trang trí.
      if (timing.iterations === Infinity || !steps.some(f => f.opacity !== undefined)) return;
      steps = steps.map(f => ({ ...(f.opacity !== undefined ? { opacity: f.opacity } : {}), ...(f.offset != null ? { offset: f.offset } : {}) }));
      timing = { ...timing, duration: Math.min(250, Number(timing.duration) || 250), delay: 0 };
    }
    const animation = node.animate(steps, { fill: 'both', ...timing });
    return () => animation.cancel();
  }, [key, essential]);
  return ref;
}

/** Chỉ dùng ở nhánh web; các mảnh trang trí không gắn bộ cập nhật Animated vào luồng nhập. */
export function WebMotionView({ motionKey, frames, options, style, children }: {
  motionKey: string | number | null; frames: Keyframe[]; options: KeyframeAnimationOptions;
  style?: StyleProp<ViewStyle>; children?: ReactNode;
}) {
  const ref = useWebMotion(motionKey, frames, options);
  return <View ref={ref} pointerEvents="none" style={style}>{children}</View>;
}

export const QUESTION_IN: Keyframe[] = [{ opacity: 0.65, transform: 'translateX(12px)' }, { opacity: 1, transform: 'translateX(0)' }];
export const FLOAT_OUT: Keyframe[] = [{ opacity: 0, transform: 'translateY(0)' }, { opacity: 1, offset: 0.15 }, { opacity: 0, transform: 'translateY(-32px)' }];
export const TIER_OUT: Keyframe[] = [{ opacity: 0, transform: 'translateY(6px) rotate(-3deg)' }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: 'translateY(-18px) rotate(-3deg)' }];
export const BREAK_OUT: Keyframe[] = [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.74 }, { opacity: 0 }];
export const QUAKE: Keyframe[] = [0, 5, -4, 3, -2, 1, 0].map((x, i) => ({ offset: i / 6, transform: `translate(${x}px, ${-x / 2}px)` }));
