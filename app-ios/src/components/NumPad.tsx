import {beginAudioLatencyProbe} from '../audio/androidLatency';
import {Pressable, View, Platform, StyleSheet, useWindowDimensions, Animated} from 'react-native';
import {Pressable as CopyPressable, Text} from '../i18n/ui';
import {memo, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';

import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {PlayPadHeight, PlayPadCompact} from './PlaySurface';
import {haptic} from '../audio/haptics';
import {InputStamp, TouchKeys, inputEventTime, nativeTouchStarts, nativeTouchEnds} from '../engine/inputGuard';
import {type Key} from '../engine/useGame';
import {colors, num} from '../theme';
import {useKeyboardKeys} from './useKeyboardKeys';
import {play} from '../audio/sounds';
import {KEYBOARD_LAYOUTS, useKeyboardLayout} from '../keyboardLayout';
const NATIVE=Platform.OS!=='web';

const LABEL: Partial<Record<Key, string>> = { clear: 'Xoá', del: '⌫' };

// Bàn phím B (Huy chốt 26/11, 1.0.3): trên app, phím lún theo chính ngón chạm phím đó, không qua cơ chế
// "nút đang được giữ" của Pressable (chỉ một nút một lúc + giữ lún tối thiểu 130 ms). Lún/nhả chạy native driver,
// nhiều phím lún cùng lúc; nhả sau 30 ms + 60 ms. Số vẫn nhận ngay lúc chạm xuống như cũ. Web giữ nguyên.
type FastKeyProps={k:Key;keyHeight:number;isAction:boolean;lit:boolean;disabled?:boolean;label:string;labelStyle:object;emit:(k:Key)=>void;touches:TouchKeys};
export function FastKey({k,keyHeight,isAction,lit,disabled,label,labelStyle,emit,touches}:FastKeyProps){
  const down=useRef(new Animated.Value(0)).current;
  const mine=useRef(new Set<number|string>()).current;
  const press=()=>{down.stopAnimation();down.setValue(1);};
  const release=()=>{Animated.timing(down,{toValue:0,duration:60,delay:30,useNativeDriver:true}).start();};
  const end=(e: import('react-native').GestureResponderEvent)=>{
    for(const id of nativeTouchEnds(e.nativeEvent)){touches.end(id);mine.delete(id);}
    if(!mine.size)release();
  };
  const shown=lit?1:down;
  return <View pointerEvents="box-none" style={[styles.nativeKeyBase,{height:keyHeight+3}]}>
    <Animated.View accessible accessibilityRole="button" accessibilityLabel={k==='del'?'Xoá một số':k==='clear'?'Xoá hết':k}
      accessibilityState={disabled?{disabled:true}:undefined}
      onAccessibilityTap={()=>emit(k)}
      onTouchStart={(e: import('react-native').GestureResponderEvent)=>{for(const id of nativeTouchStarts(e.nativeEvent)){if(touches.start(id)){mine.add(id);if(!disabled)press();emit(k);}}}}
      onTouchEnd={end} onTouchCancel={end}
      style={[styles.key,{height:keyHeight},isAction&&styles.actionKey,styles.nativeKey,{transform:[{translateY:typeof shown==='number'?shown*3:shown.interpolate({inputRange:[0,1],outputRange:[0,3]})}]}]}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill,{borderRadius:12,backgroundColor:colors.keyPressed,opacity:shown}]}/>
      <Text style={labelStyle}>{label}</Text>
    </Animated.View>
  </View>;
}

/** Trên web, nút mặc định phải giữ 50ms mới nhận — bấm nhanh sẽ bị bỏ sót. Đặt về 0. */
const WEB_INSTANT_PRESS: object = Platform.OS === 'web' ? { delayPressIn: 0 } : {};

interface Props {
  onPress: (k: Key, stamp?: InputStamp) => void;
  inputVersion: number;
  disabled?: boolean;
  blocked?: (at?: number) => boolean;
  maxKeyHeight?:number;
  practiceTablet?:{key:number;gap:number;digit?:number};
  onSkip?: (stamp?: InputStamp) => void;
}

/**
 * Bàn phím số. Trên điện thoại: chạm (nhận ngay khi ngón tay vừa chạm).
 * Trên máy tính: gõ phím số, phím delete để xoá một số, Space để xoá hết —
 * phím tương ứng trên màn hình sẽ sáng lên để người chơi thấy mình vừa gõ gì.
 */
export const NumPad = memo(function NumPad({ onPress, inputVersion, disabled, blocked, onSkip, maxKeyHeight=64, practiceTablet }: Props) {
  const layout = useKeyboardLayout();
  const { width, height } = useWindowDimensions();
  const landscape = width > height && height < 600;
  const insets = useSafeAreaInsets(), padHeight = useContext(PlayPadHeight);
  // Bố cục ngang dùng chiều cao thực, đã trừ tai thỏ và vùng thanh Home.
  const bounded=useContext(PlayPadCompact);
  const tight=bounded&&landscape&&padHeight>0&&padHeight<208;
  const available = padHeight ? padHeight - (tight?20:NATIVE?44:32) : landscape ? height - insets.top - insets.bottom - 160 : height - insets.top - insets.bottom - 340;
  const keyHeight = practiceTablet?.key ?? Math.max(44, Math.min(64, Math.floor(available / 4)));
  const touches = useRef(new TouchKeys()).current;
  const committed = useRef({onPress,inputVersion,disabled});
  useLayoutEffect(()=>{committed.current={onPress,inputVersion,disabled};},[onPress,inputVersion,disabled]);
  const [lit, setLit] = useState<Key | null>(null);
  const litTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useKeyboardKeys(onPress, disabled, (k) => {
    setLit(k);
    if (litTimer.current) clearTimeout(litTimer.current);
    litTimer.current = setTimeout(() => setLit(null), 90);
  }, onSkip, inputVersion, blocked);
  useEffect(() => () => {
    if (litTimer.current) clearTimeout(litTimer.current);
  }, []);

  const emit = useCallback((k: Key, at?: number) => {
    const {onPress,inputVersion,disabled}=committed.current;
    if (disabled) return;
    if (blocked?.(at)) { onPress(k, { version: inputVersion, at }); return; }
    // Commit the digit before calling native audio/haptic modules on the JS thread.
    if (NATIVE) {
      const latencyProbe=beginAudioLatencyProbe();
      onPress(k, { version: inputVersion, at });
      // Prepared native feedback is dispatched immediately after input. No rAF,
      // timeout or asynchronous seek is inserted between this touch and feedback.
      haptic('select'); play('key', {latencyProbe});
    } else {
      haptic('select'); play('key');
      onPress(k, { version: inputVersion, at });
    }
  },[]);
  const endTouches = useCallback((e: import('react-native').GestureResponderEvent) => {
    for (const id of nativeTouchEnds(e.nativeEvent)) touches.end(id);
  },[touches]);

  // Changing the equation's version must update the input stamp without
  // rebuilding twelve Pressable trees/handlers. Only actual key appearance or
  // layout changes rebuild these elements; events use the last committed props.
  const rows=useMemo(()=>KEYBOARD_LAYOUTS[layout].rows.map((row, i) => (
        <View key={i} style={[styles.row,practiceTablet&&{gap:practiceTablet.gap}]}>
          {row.map((k) => {
            const isAction = k === 'clear' || k === 'del';
            const labelStyle=[styles.label, keyHeight < 52 && { fontSize: 25 }, isAction && styles.actionLabel, practiceTablet&&{fontSize:(practiceTablet.digit??keyHeight*.5)*(isAction ? .62 : 1)}];
            if (NATIVE) return <FastKey key={k} k={k} keyHeight={keyHeight} isAction={isAction} lit={lit===k} disabled={disabled} label={LABEL[k] ?? k} labelStyle={labelStyle} emit={emit} touches={touches}/>;
            const face = (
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
                    for (const id of nativeTouchStarts(e.nativeEvent)) {
                      if (touches.start(id)) emit(k);
                    }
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
                  NATIVE&&styles.nativeKey,
                  (pressed || lit === k) && styles.pressed,
                ]}
              >
                <Text style={labelStyle}>{LABEL[k] ?? k}</Text>
              </CopyPressable>
            );
            // A static ink plate gives the web's hard shadow without a changing native shadow.
            return face;
          })}
        </View>
      )),[layout,keyHeight,disabled,lit,emit,endTouches,touches,practiceTablet?.gap,practiceTablet?.digit]);
  return (
    <View style={[styles.pad,practiceTablet&&{gap:practiceTablet.gap,paddingHorizontal:0,paddingBottom:8},tight&&{gap:4,paddingBottom:0}]}>
      {rows}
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
  nativeKeyBase:{flex:1,borderRadius:14,backgroundColor:colors.ink},
  nativeKey:{flex:0,flexBasis:'auto',flexShrink:0,width:'100%',shadowOpacity:0,shadowRadius:0,elevation:0},
});
