import { View } from 'react-native';
import { Text } from '../i18n/ui';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, ViewStyle, useWindowDimensions } from 'react-native';
import { colors } from '../theme';
import { play } from '../audio/sounds';
import { haptic } from '../audio/haptics';
import { isOff } from '../debug';
import { useWebMotion } from './useWebMotion';

/**
 * Màn ăn mừng: pháo giấy (giấy vở cắt vụn) rơi xuống + dải chữ lớn bật ra giữa màn hình.
 * Dùng cho: kỷ lục mới, lên danh hiệu, thắng thách đấu, thắng 1v1, lên cấp Zen.
 */
export interface CelebrationSpec {
  /** Tăng lên mỗi lần muốn ăn mừng */
  id: number;
  banner: string;
  sub?: string;
  tone?: 'gold' | 'green' | 'red';
  /** Có phát tiếng kèn chiến thắng không (mặc định có) */
  fanfare?: boolean;
  /** 'top' = dải nhỏ sát mép trên, không che phép tính đang hiện (mặc định giữa-trên màn hình) */
  placement?: 'top';
}

const IS_WEB = Platform.OS === 'web';
const PALETTE = [colors.highlighter, colors.redPen, colors.ink, colors.tick, '#FFB23D', '#7B2FF7'];
const PIECES = 46;

export interface Piece {
  x: number;
  w: number;
  h: number;
  color: string;
  delay: number;
  dur: number;
  sway: number;
  rot: number;
}

export function makePieces(): Piece[] {
  return Array.from({ length: PIECES }, () => ({
    x: Math.random(),
    w: 6 + Math.random() * 8,
    h: 8 + Math.random() * 12,
    color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
    delay: Math.random() * 350,
    dur: 1500 + Math.random() * 1200,
    sway: (Math.random() - 0.5) * 140,
    rot: (Math.random() - 0.5) * 1080,
  }));
}

export function PieceCss({ p, h }: { p: Piece; h: number }) {
  const motion=useWebMotion(`${h}:${p.dur}`, [
    {opacity:1,transform:'translate(0,0) rotate(0deg)'},{opacity:1,offset:0.85},
    {opacity:0,transform:`translate(${p.sway}px,${h+60}px) rotate(${p.rot}deg)`},
  ],{duration:p.dur,delay:p.delay,easing:'ease-out'});
  return <View ref={motion} style={{position:'absolute',left:`${p.x*100}%`,top:-30,width:p.w,height:p.h,borderRadius:2,backgroundColor:p.color,opacity:0}} />;

}

export function PieceNative({ p, h }: { p: Piece; h: number }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.delay(p.delay),
      Animated.timing(t, { toValue: 1, duration: p.dur, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
  }, [p, t]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: `${p.x * 100}%`,
        top: -30,
        width: p.w,
        height: p.h,
        borderRadius: 2,
        backgroundColor: p.color,
        opacity: t.interpolate({ inputRange: [0, 0.02, 0.85, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, h + 60] }) },
          { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, p.sway] }) },
          { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.rot}deg`] }) },
        ],
      }}
    />
  );
}

const TONE: Record<NonNullable<CelebrationSpec['tone']>, { bg: string; fg: string }> = {
  gold: { bg: colors.highlighter, fg: colors.ink },
  green: { bg: colors.tick, fg: colors.paper },
  red: { bg: colors.redPen, fg: colors.paper },
};

export const Celebration = memo(function Celebration({ spec }: { spec: CelebrationSpec | null }) {
  const small = useWindowDimensions().width < 768;
  const [live, setLive] = useState<CelebrationSpec | null>(null);
  const [h, setH] = useState(800);
  const banner = useRef(new Animated.Value(0)).current;
  const pieces = useMemo(() => (live ? makePieces().slice(0,IS_WEB && small ? 24 : PIECES) : []), [live, small]);
  const motion = useWebMotion(live?.id ?? null, [{opacity:0,transform:'rotate(-3deg) scale(1.5)'},{opacity:1,transform:'rotate(-3deg) scale(1)',offset:0.2},{opacity:1,offset:0.84},{opacity:0,transform:'rotate(-3deg) scale(0.95)'}],{duration:1900,easing:'ease-out'});

  useEffect(() => {
    if (!spec || spec.id === 0 || isOff('fx')) return;
    setLive(spec);
    if (spec.fanfare !== false) play('win');
    haptic('success');
    if (!IS_WEB) { banner.setValue(0);
    Animated.sequence([
      Animated.spring(banner, { toValue: 1, friction: 6, tension: 140, useNativeDriver: true }),
      Animated.delay(1300),
      Animated.timing(banner, { toValue: 2, duration: 300, useNativeDriver: true }),
    ]).start(); }
    const done = setTimeout(() => setLive(null), 3000);
    return () => clearTimeout(done);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec?.id]);

  if (!live) return null;
  const tone = TONE[live.tone ?? 'gold'];
  const top = live.placement === 'top';
  const wrap: ViewStyle[] = [StyleSheet.absoluteFill];
  if (IS_WEB) wrap.push({ position: 'fixed', zIndex: 50 } as unknown as ViewStyle);

  return (
    <View pointerEvents="none" style={wrap} onLayout={(e) => setH(e.nativeEvent.layout.height)}>
      {pieces.map((p, i) => (IS_WEB ? <PieceCss key={i} p={p} h={h} /> : <PieceNative key={i} p={p} h={h} />))}
      <Animated.View
        ref={motion}
        style={[
          styles.banner,
          top && styles.bannerTop,
          { backgroundColor: tone.bg },
          IS_WEB ? {opacity:0} : {
            opacity: banner.interpolate({ inputRange: [0, 0.2, 1, 2], outputRange: [0, 1, 1, 0] }),
            transform: [
              { scale: banner.interpolate({ inputRange: [0, 1, 2], outputRange: [2.4, 1, 0.9] }) },
              { rotate: '-3deg' },
            ],
          },
        ]}
      >
        <Text style={[styles.bannerText, top && styles.bannerTextTop, { color: tone.fg }]}>{live.banner}</Text>
        {live.sub ? <Text style={[styles.bannerSub, top && styles.bannerSubTop, { color: tone.fg }]}>{live.sub}</Text> : null}
      </Animated.View>
    </View>
  );
});

/**
 * Con số chạy từ 0 lên giá trị thật (như máy đánh bạc), kèm tiếng tích tắc.
 * Trả về giá trị đang hiển thị.
 */
export function useCountUp(target: number, durationMs: number, enabled: boolean): number {
  const [v, setV] = useState(enabled ? 0 : target);
  useEffect(() => {
    if (!enabled || isOff('fx')) {
      setV(target);
      return;
    }
    const start = Date.now();
    let lastTick = 0;
    const id = setInterval(() => {
      const f = Math.min(1, (Date.now() - start) / durationMs);
      const eased = 1 - (1 - f) ** 3;
      setV(target * eased);
      if (Date.now() - lastTick > 70 && f < 1) {
        lastTick = Date.now();
        play('tick');
      }
      if (f >= 1) clearInterval(id);
    }, 33);
    return () => clearInterval(id);
  }, [target, durationMs, enabled]);
  return v;
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: '30%',
    alignSelf: 'center',
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: colors.ink,
    shadowColor: colors.ink,
    shadowOffset: { width: 5, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    maxWidth: '90%',
    alignItems: 'center',
  },
  // Lên tầng: nằm trên đầu màn hình, phép tính ở giữa luôn nhìn thấy
  bannerTop: { top: '3%', paddingVertical: 6, shadowOffset: { width: 3, height: 3 } },
  bannerTextTop: { fontSize: 24 },
  bannerSubTop: { fontSize: 13, marginTop: 0 },
  bannerText: { fontSize: 34, fontWeight: '900', letterSpacing: -0.5, textAlign: 'center' },
  bannerSub: { fontSize: 15, fontWeight: '700', marginTop: 2, textAlign: 'center' },
});
