import { Pressable, View } from 'react-native';
import { Pressable as CopyPressable, Text } from '../i18n/ui';
import { memo, useContext, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, useWindowDimensions} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PlayPadHeight, PlayPadCompact } from './PlaySurface';
import { haptic } from '../audio/haptics';
import { InputStamp, TouchKeys, inputEventTime } from '../engine/inputGuard';
import type { Key } from '../engine/useGame';
import { colors, num } from '../theme';
import { useKeyboardKeys } from './useKeyboardKeys';
import { play } from '../audio/sounds';
import { KEYBOARD_LAYOUTS, useKeyboardLayout } from '../keyboardLayout';

const LABEL: Partial<Record<Key, string>> = { clear: 'Xoá', del: '⌫' };

/** Trên web, nút mặc định phải giữ 50ms mới nhận — bấm nhanh sẽ bị bỏ sót. Đặt về 0. */
const WEB_INSTANT_PRESS: object = Platform.OS === 'web' ? { delayPressIn: 0 } : {};

interface Props {
  onPress: (k: Key, stamp?: InputStamp) => void;
  inputVersion: number;
  disabled?: boolean;
  maxKeyHeight?:number;
  onSkip?: (stamp?: InputStamp) => void;
}

/**
 * Bàn phím số. Trên điện thoại: chạm (nhận ngay khi ngón tay vừa chạm).
 * Trên máy tính: gõ phím số, phím delete để xoá một số, Space để xoá hết —
 * phím tương ứng trên màn hình sẽ sáng lên để người chơi thấy mình vừa gõ gì.
 */
export const NumPad = memo(function NumPad({ onPress, inputVersion, disabled, onSkip, maxKeyHeight=64 }: Props) {
  const layout = useKeyboardLayout();
  const { width, height } = useWindowDimensions();
  const landscape = width > height && height < 600;
  const insets = useSafeAreaInsets(), padHeight = useContext(PlayPadHeight);
  // Bố cục ngang dùng chiều cao thực, đã trừ tai thỏ và vùng thanh Home.
  const bounded=useContext(PlayPadCompact);
  const tight=bounded&&landscape&&padHeight>0&&padHeight<208;
  const available = padHeight ? padHeight - (tight?12:32) : landscape ? height - insets.top - insets.bottom - 160 : height - insets.top - insets.bottom - 340;
  const keyHeight = Math.max(44, Math.min(maxKeyHeight, Math.floor(available / 4)));
  const touches = useRef(new TouchKeys()).current;
  const [lit, setLit] = useState<Key | null>(null);
  const litTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useKeyboardKeys(onPress, disabled, (k) => {
    setLit(k);
    if (litTimer.current) clearTimeout(litTimer.current);
    litTimer.current = setTimeout(() => setLit(null), 90);
  }, onSkip, inputVersion);
  useEffect(() => () => {
    if (litTimer.current) clearTimeout(litTimer.current);
  }, []);

  const emit = (k: Key, at?: number) => {
    if (disabled) return;
    haptic('select'); play('key');
    onPress(k, { version: inputVersion, at });
  };
  const endTouches = (e: import('react-native').GestureResponderEvent) => {
    touches.end(e.nativeEvent.identifier);
  };

  return (
    <View style={[styles.pad,tight&&{gap:4,paddingBottom:0}]}>
      {KEYBOARD_LAYOUTS[layout].rows.map((row, i) => (
        <View key={i} style={styles.row}>
          {row.map((k) => {
            const isAction = k === 'clear' || k === 'del';
            return (
              <CopyPressable
                key={k}
                disabled={disabled}
                {...WEB_INSTANT_PRESS}
                accessibilityRole="button"
                accessibilityLabel={k === 'del' ? 'Xoá một số' : k === 'clear' ? 'Xoá hết' : k}
                {...(Platform.OS === 'web' ? {
                  // Chỉ nghe con trỏ; click chuột mô phỏng từ Safari không nhập thêm lần nữa.
                  onPointerDown: (e: import('react-native').PointerEvent) => {
                    const n = e.nativeEvent;
                    if (n.button !== 0 || !touches.start(n.pointerId)) return;
                    e.preventDefault();
                    (e.currentTarget as unknown as HTMLElement).setPointerCapture(n.pointerId);
                    emit(k, inputEventTime(e.timeStamp));
                  },
                  onPointerUp: (e: import('react-native').PointerEvent) => touches.end(e.nativeEvent.pointerId),
                  onPointerCancel: (e: import('react-native').PointerEvent) => touches.end(e.nativeEvent.pointerId),
                  onLostPointerCapture: (e: import('react-native').PointerEvent) => touches.end(e.nativeEvent.pointerId),
                } : {
                  // TouchStart không bị gọi lại khi rê ra/rê vào như PressIn.
                  onTouchStart: (e: import('react-native').GestureResponderEvent) => {
                    if (touches.start(e.nativeEvent.identifier)) emit(k);
                  },
                  onTouchEnd: endTouches,
                  onTouchCancel: endTouches,
                  onAccessibilityTap: () => emit(k),
                })}
                onPress={(e) => {
                  const n = e.nativeEvent as unknown as { detail?: number; changedTouches?: unknown };
                  // Bàn phím và công cụ trợ năng vẫn kích hoạt được nút; chạm đã xử lý ở trên.
                  if (Platform.OS === 'web' ? n.detail === 0 : !n.changedTouches) emit(k);
                }}
                style={({ pressed }) => [
                  styles.key,
                  { height: keyHeight },
                  isAction && styles.actionKey,
                  (pressed || lit === k) && styles.pressed,
                ]}
              >
                <Text style={[styles.label, keyHeight < 52 && { fontSize: 25 }, isAction && styles.actionLabel]}>{LABEL[k] ?? k}</Text>
              </CopyPressable>
            );
          })}
        </View>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  pad: { gap: 8, paddingHorizontal: 12, paddingBottom: 8 },
  row: { flexDirection: 'row', gap: 8 },
  key: {
    flex: 1,
    height: 64,
    borderRadius: 14,
    backgroundColor: colors.key,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.ink,
    // Bóng lệch cứng như nét bút, không phải bóng mờ
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  actionKey: { backgroundColor: colors.paper },
  pressed: {
    transform: [{ translateY: 3 }],
    shadowOffset: { width: 0, height: 0 },
    backgroundColor: colors.keyPressed,
  },
  label: { fontSize: 30, fontWeight: '700', color: colors.ink, ...num },
  actionLabel: { fontSize: 18, fontWeight: '600' },
});
