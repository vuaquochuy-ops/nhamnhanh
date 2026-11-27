import { View } from 'react-native';
import { Text } from '../i18n/ui';
/**
 * Các mẩu giao diện "sống" — tự cập nhật theo thời gian mà KHÔNG bắt cả màn hình vẽ lại.
 * (Trước đây đồng hồ làm cả màn hình vẽ lại 20 lần/giây → giật trên điện thoại.)
 */
import { memo, useEffect, useReducer, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleProp, StyleSheet, TextStyle } from 'react-native';
import { formatTime } from '../engine/modes';
import type { AnswerLog, ModeId } from '../engine/modes';
import type { Ghost } from '../engine/ghost';
import { GhostLine, GhostMarker, ghostView } from './GhostInfo';
import { colors } from '../theme';
import { useWebMotion } from './useWebMotion';
const IS_WEB = Platform.OS === 'web';

/** Vẽ lại riêng component đang dùng hook này mỗi `ms` mili giây */
export function useTick(ms: number, active: boolean) {
  const [, tick] = useReducer((x: number) => x + 1, 0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(tick, ms);
    return () => clearInterval(id);
  }, [ms, active]);
}

interface TimeProps {
  getElapsed: () => number;
  active: boolean;
  /** 'up': thời gian đã chơi · 'left': thời gian còn lại (Blitz) */
  kind: 'up' | 'left';
  durationMs?: number;
  /** Bỏ phần trăm giây, chỉ hiện m:ss */
  short?: boolean;
  style?: StyleProp<TextStyle>;
}

export const LiveTime = memo(function LiveTime({ getElapsed, active, kind, durationMs = 0, short, style }: TimeProps) {
  useTick(short ? 250 : 100, active);
  const e = getElapsed();
  const ms = kind === 'left' ? Math.max(0, durationMs - e) : e;
  const text = formatTime(ms);
  return <Text style={style}>{short ? text.slice(0, -3) : text}</Text>;
});

/**
 * Thanh thời gian còn lại của Blitz: chạy mượt bằng một hoạt ảnh duy nhất (dịch chuyển, không đổi độ rộng),
 * nên không tốn công vẽ lại.
 */
export const TimeTrack = memo(function TimeTrack({
  active,
  getElapsed,
  durationMs,
  height = 4,
}: {
  active: boolean;
  getElapsed: () => number;
  durationMs: number;
  height?: number;
}) {
  const [w, setW] = useState(0);
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (IS_WEB || !active || w === 0) return;
    const left = Math.max(0, durationMs - getElapsed());
    v.setValue(left / durationMs);
    Animated.timing(v, { toValue: 0, duration: left, easing: Easing.linear, useNativeDriver: true }).start();
    return () => v.stopAnimation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, w, durationMs]);
  const left = Math.max(0, durationMs - getElapsed());
  const motion = useWebMotion(active && w > 0 ? `${w}:${durationMs}:running` : null,
    [{ transform: `translateX(${-w * (1 - left / durationMs)}px)` }, { transform: `translateX(${-w}px)` }], { duration: left, easing: 'linear' }, true);
  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }]} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <Animated.View
        ref={motion}
        style={[
          styles.fill,
          { height, borderRadius: height / 2 },
          IS_WEB && { transform: [{ translateX: -w * (1 - left / durationMs) }] },
          !IS_WEB && { transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-w, 0] }) }] },
        ]}
      />
    </View>
  );
});

/** Thanh tiến độ Sprint (theo số câu) + vạch bóng ma tự cập nhật */
export const ProgressTrack = memo(function ProgressTrack({
  progress,
  height = 4,
  ghost,
}: {
  progress: number;
  height?: number;
  ghost?: React.ReactNode;
}) {
  return (
    <View style={[styles.track, { height, borderRadius: height / 2, overflow: 'visible' }]}>
      <View style={[styles.fill, { height, borderRadius: height / 2, width: `${Math.min(1, progress) * 100}%` }]} />
      {ghost}
    </View>
  );
});

interface GhostProps {
  ghost: Ghost | null;
  mode: ModeId;
  getElapsed: () => number;
  correct: number;
  score: number;
  log: AnswerLog[];
  target: number;
  active: boolean;
}

/** Vạch bóng ma trên thanh tiến độ — tự cập nhật 5 lần/giây */
export const GhostMarkerLive = memo(function GhostMarkerLive(p: GhostProps) {
  useTick(200, p.active && !!p.ghost);
  const v = ghostView(p.ghost, p.mode, p.getElapsed(), p.correct, p.score, p.log, p.target);
  return v?.marker != null ? <GhostMarker at={v.marker} /> : null;
});

/** Dòng "Bóng ma · Kỷ lục của bạn · −1.2s" — tự cập nhật 5 lần/giây */
export const GhostLineLive = memo(function GhostLineLive(p: GhostProps & { big?: boolean }) {
  useTick(200, p.active && !!p.ghost);
  const v = ghostView(p.ghost, p.mode, p.getElapsed(), p.correct, p.score, p.log, p.target);
  return v ? <GhostLine view={v} big={p.big} /> : null;
});

const styles = StyleSheet.create({
  track: { backgroundColor: colors.gridMajor, overflow: 'hidden' },
  fill: { backgroundColor: colors.ink, width: '100%' },
});
