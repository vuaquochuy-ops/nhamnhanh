import { View } from 'react-native';
import { Text } from '../i18n/ui';
import { memo, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet } from 'react-native';
import { SPEED_TIERS, budgetMs } from '../engine/speed';
import { colors, num } from '../theme';
import { webLayer } from './webLayer';
import { QUAKE, useWebMotion } from './useWebMotion';

interface Props {
  tabletScale?:number;
  benchmarkMs?: number;
  /** Đổi giá trị này mỗi khi có câu hỏi mới → thanh chạy lại từ đầu */
  questionKey: string;
  /** Chỉ chạy khi đang chơi (không chạy lúc đếm ngược / đã kết thúc) */
  active: boolean;
  /** Practice can pause without resetting the visible remaining time. */
  freezeWhenInactive?:boolean;
  durationMs?: number;
  startedAt?: number;
  level: number;
  answerLength: number;
  big?: boolean;
  compact?: boolean;
  /** Gọi đúng lúc thanh chạy hết (rơi xuống mức cuối) */
  onNgu?: () => void;
}

/*
 * Thanh chạy lùi từ phải sang trái. Các đoạn (tính theo phần CÒN LẠI của thanh):
 *   0.65 → 1.00 : Thần đồng
 *   0.40 → 0.65 : Cấp 3
 *   0.00 → 0.40 : Cấp 2
 *   hết thanh   : NGU
 */
const LAST = SPEED_TIERS.length - 1;
const SEGMENTS = SPEED_TIERS.slice(0, LAST).map((t, i) => {
  const startElapsed = i === 0 ? 0 : SPEED_TIERS[i - 1].until;
  return { tier: i, left: 1 - t.until, width: t.until - startElapsed, label: t.short };
});

const FILL_COLOR = [colors.redPen, colors.ink, colors.inkSoft];
const IS_WEB = Platform.OS === 'web';

export const SpeedBar = memo(function SpeedBar({ questionKey, active, level, answerLength, big, compact, onNgu, durationMs, startedAt,freezeWhenInactive=false,benchmarkMs,tabletScale }: Props) {
  const [trackW, setTrackW] = useState(0);
  const onNguRef = useRef(onNgu);
  onNguRef.current = onNgu;
  const remain = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const [tier, setTier] = useState(0);
  // Web: thanh chạy bằng hiệu ứng chuyển động CSS — trình duyệt tự chạy, không tốn công code mỗi khung hình
  const [webRun, setWebRun] = useState<{ on: boolean; ms: number; fraction: number }>({ on: false, ms: 0, fraction: 0 });

  useEffect(() => {
    remain.stopAnimation();
    remain.setValue(1);
    setTier(0);
    setWebRun({ on: false, ms: 0, fraction: 0 });
    if (!active&&!freezeWhenInactive) return;

    const total = durationMs ?? budgetMs(level, answerLength);
    const elapsed = startedAt ? Math.max(0, Date.now() - startedAt) : 0;
    const left = Math.max(0, total - elapsed);
    remain.setValue(left / total);
    setWebRun({ on: false, ms: 0, fraction: Math.min(1, elapsed / total) });
    if(!active){const index=SPEED_TIERS.findIndex(t=>elapsed/total<t.until);setTier(index<0?LAST:index);return;}
    let raf = 0;
    if (IS_WEB) {
      // Về đầy thanh (không hiệu ứng), rồi khung hình sau mới cho chạy về 0
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => setWebRun({ on: true, ms: left, fraction: Math.min(1, elapsed / total) }));
      });
    } else {
      // App: chỉ dịch chuyển thanh bằng bộ hoạt ảnh gốc của máy → chạy mượt
      Animated.timing(remain, { toValue: 0, duration: left, easing: Easing.linear, useNativeDriver: true }).start();
    }

    const timers = SPEED_TIERS.slice(0, LAST).map((t, i) =>
      setTimeout(() => {
        setTier(i + 1);
        if (i + 1 === LAST) {
          onNguRef.current?.();
          if (IS_WEB) return;
          shake.setValue(0);
          Animated.sequence(
            [6, -6, 4, -4, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 45, useNativeDriver: true })),
          ).start();
        }
      }, Math.max(0, t.until * total - elapsed)),
    );
    return () => {
      timers.forEach(clearTimeout);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [questionKey, active, level, answerLength, remain, shake, trackW > 0, durationMs, startedAt,freezeWhenInactive]);

  const isNgu = tier === LAST;
  const nguMotion = useWebMotion(isNgu ? questionKey : null, QUAKE, { duration: 200 });

  return (
    <View style={[styles.wrap, compact && { marginTop: 2, marginBottom: 4 }, big && styles.wrapBig]}>
      {benchmarkMs===undefined&&<Animated.View
        ref={nguMotion}
        style={[styles.ngu, big && styles.nguBig, isNgu && styles.nguOn, !IS_WEB && { transform: [{ translateX: shake }] }]}
      >
        <Text style={[styles.nguText, big && styles.nguTextBig, isNgu && styles.nguTextOn,!!tabletScale&&{fontSize:11*tabletScale}]}>{SPEED_TIERS[LAST].short}</Text>
      </Animated.View>}

      <View style={styles.barCol}>
        <View style={styles.labels}>
          {benchmarkMs!==undefined?<Text style={[styles.label,{color:colors.inkSoft},big&&styles.labelBig,!!tabletScale&&{fontSize:11*tabletScale}]}>Mốc đạt: dưới {(benchmarkMs/1000).toLocaleString('vi-VN',{maximumFractionDigits:2})} giây</Text>:SEGMENTS.map((s) => {
            const passed = tier > s.tier;
            const current = tier === s.tier;
            return (
              <View key={s.tier} style={[styles.labelBox, { left: `${s.left * 100}%`, width: `${s.width * 100}%` }]}>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.label,
                    big && styles.labelBig,
                    current && styles.labelCurrent,
                    current && s.tier === 0 && styles.labelElite,
                    passed && styles.labelPassed,!!tabletScale&&{fontSize:11*tabletScale},
                  ]}
                >
                  {s.label}
                </Text>
                {passed && <View style={styles.strike} />}
              </View>
            );
          })}
        </View>

        <View style={[styles.track, big && styles.trackBig]} onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}>
          <Animated.View
            {...webLayer()}
            style={[
              styles.fill,
              {
                backgroundColor: FILL_COLOR[Math.min(tier, FILL_COLOR.length - 1)],
              },
              IS_WEB
                ? ({
                    transform: [{ translateX: webRun.on ? -trackW : -trackW * webRun.fraction }],
                    transitionProperty: 'transform',
                    transitionDuration: `${webRun.on ? webRun.ms : 0}ms`,
                    transitionTimingFunction: 'linear',
                  } as object)
                : { transform: [{ translateX: remain.interpolate({ inputRange: [0, 1], outputRange: [-trackW, 0] }) }] },
            ]}
          />
          {benchmarkMs!==undefined?<View testID="practice-benchmark-mark" style={[styles.tick,{backgroundColor:colors.ink,width:3,left:`${Math.max(0,Math.min(1,1-benchmarkMs/(durationMs??1)))*100}%`}]} />:SEGMENTS.slice(1).map((s) => (
            <View key={s.tier} style={[styles.tick, { left: `${(s.left + s.width) * 100}%` }]} />
          ))}
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 6, marginBottom: 12 },
  wrapBig: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: 12, marginBottom: 18 },
  ngu: {
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.gridMajor,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: -7,
  },
  nguBig: { height: 28, paddingHorizontal: 8, marginBottom: -9 },
  nguOn: { backgroundColor: colors.redPen, borderColor: colors.redPen },
  nguText: { fontSize: 11, fontWeight: '900', color: colors.gridMajor, letterSpacing: 0.5 },
  nguTextBig: { fontSize: 13 },
  nguTextOn: { color: colors.paper },
  barCol: { flex: 1 },
  labels: { height: 18, marginBottom: 3 },
  labelBox: { position: 'absolute', top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 11, fontWeight: '700', color: colors.gridMajor, ...num },
  labelBig: { fontSize: 13 },
  labelCurrent: { color: colors.ink, fontWeight: '900' },
  labelElite: { color: colors.redPen },
  labelPassed: { color: colors.inkSoft, opacity: 0.6 },
  strike: { position: 'absolute', left: '18%', right: '18%', height: 2, backgroundColor: colors.redPen, top: '52%' },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.gridMajor, overflow: 'hidden' },
  trackBig: { height: 10, borderRadius: 5 },
  fill: { height: '100%', width: '100%', borderRadius: 4 },
  tick: { position: 'absolute', top: 0, bottom: 0, width: 2, marginLeft: -1, backgroundColor: colors.paper },
});
