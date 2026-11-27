import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '../i18n/ui';
import { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';
import { colors, GRID, num } from '../theme';
import { QUAKE, useWebMotion } from './useWebMotion';
const IS_WEB=Platform.OS==='web';

interface Props {
  label: string;
  name: string;
  remaining: number;
  total: number;
  debt: number;
  combo: number;
  isMe?: boolean;
  hitId?: number;
  badge?: ReactNode;
}

/** Bảng người chơi dọc cho bản máy tính: số câu còn lại cỡ lớn, cột "nợ" đỏ giống tetr.io. */
export function PlayerPanel({ label, name, remaining, total, debt, combo, isMe, hitId = 0, badge }: Props) {
  const flash = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (IS_WEB || hitId === 0) return;
    flash.setValue(1);
    Animated.timing(flash, { toValue: 0, duration: 550, useNativeDriver: false }).start();
    shake.setValue(0);
    Animated.sequence(
      [10, -10, 6, -6, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 40, useNativeDriver: false })),
    ).start();
  }, [hitId, flash, shake]);

  const motion=useWebMotion(hitId || null,QUAKE,{duration:220});
  const tint=useWebMotion(hitId || null,[{opacity:0.18},{opacity:0}],{duration:550});
  const progress = total > 0 ? Math.max(0, total - remaining) / total : 0;

  return (
    <Animated.View
      ref={motion}
      style={[
        styles.panel,
        isMe && styles.me,
        !IS_WEB && {
          transform: [{ translateX: shake }],
          backgroundColor: flash.interpolate({
            inputRange: [0, 1],
            outputRange: ['rgba(214,54,47,0)', 'rgba(214,54,47,0.18)'],
          }),
        },
      ]}
    >
      {IS_WEB && <View ref={tint} pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:colors.redPen,opacity:0,borderRadius:16}]} />}
      <Text style={styles.label}>{label}</Text>
      <View style={{flexDirection:'row',alignItems:'center',gap:8}}>{badge}<Text verbatim style={[styles.name, !isMe && styles.nameOpp,{flexShrink:1}]} numberOfLines={1}>
        {name}
      </Text></View>

      <View style={styles.bigRow}>
        <Text style={[styles.big, !isMe && styles.bigOpp]}>{Math.max(0, remaining)}</Text>
        <Text style={styles.unit}>câu{'\n'}còn lại</Text>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, !isMe && styles.fillOpp, { width: `${Math.min(1, progress) * 100}%` }]} />
      </View>

      <View style={styles.comboRow}>
        {combo >= 3 ? (
          <View style={styles.comboMark}>
            <Text style={styles.combo}>Combo ×{combo}</Text>
          </View>
        ) : (
          <Text style={styles.comboIdle}>Combo ×{combo}</Text>
        )}
      </View>

      <Text style={[styles.debtLabel, debt > 0 && styles.debtLabelOn]}>{debt > 0 ? `+${debt} câu phạt (phải giải thêm)` : 'Chưa có câu phạt'}</Text>
      <View style={styles.debtGrid}>
        {Array.from({ length: Math.min(debt, 40) }, (_, i) => (
          <View key={i} style={styles.block} />
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: 16, padding: 20, borderWidth: 2, borderColor: colors.gridMajor, backgroundColor: 'transparent' },
  me: { borderColor: colors.ink },
  label: { fontSize: 13, fontWeight: '700', color: colors.inkSoft, textTransform: 'uppercase', letterSpacing: 0.5 },
  name: { fontSize: 22, fontWeight: '800', color: colors.ink, marginTop: 2 },
  nameOpp: { color: colors.inkSoft },
  bigRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 10 },
  big: { fontSize: 72, lineHeight: 76, fontWeight: '900', color: colors.ink, letterSpacing: -2, ...num },
  bigOpp: { color: colors.inkSoft },
  unit: { fontSize: 14, lineHeight: 18, color: colors.inkSoft, marginBottom: 10 },
  track: { height: 8, backgroundColor: colors.gridMajor, borderRadius: 4, marginTop: 8 },
  fill: { height: 8, backgroundColor: colors.ink, borderRadius: 4 },
  fillOpp: { backgroundColor: colors.inkSoft },
  comboRow: { height: 30, justifyContent: 'center', marginTop: 12 },
  comboMark: { alignSelf: 'flex-start', backgroundColor: colors.highlighter, paddingHorizontal: 8, paddingVertical: 2, transform: [{ rotate: '-2deg' }] },
  combo: { fontSize: 16, fontWeight: '800', color: colors.ink, ...num },
  comboIdle: { fontSize: 15, color: colors.inkSoft, ...num },
  debtLabel: { fontSize: 14, color: colors.inkSoft, marginTop: 10 },
  debtLabelOn: { color: colors.redPen, fontWeight: '800' },
  debtGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 8, minHeight: GRID },
  block: { width: GRID - 4, height: GRID - 4, backgroundColor: colors.redPen, borderRadius: 3 },
});
