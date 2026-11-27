import { View } from 'react-native';
import {t} from '../i18n/core';
import { Text } from '../i18n/ui';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet } from 'react-native';
import type { AttackFx } from '../net/useVersus';
import { colors, num } from '../theme';
import { attackEvery } from '../engine/run';
import { webLayer } from './webLayer';
import { useWebMotion } from './useWebMotion';
const IS_WEB = Platform.OS === 'web';

/**
 * Thanh năng lượng tấn công: cứ 3 câu đúng liên tiếp thì đẩy 1 câu phạt (combo từ 9: đẩy 2).
 * PHẢN ĐÒN: khi đang bị dẫn trước, chỉ cần 2 câu đúng liên tiếp.
 * Người chơi luôn thấy "còn mấy câu nữa là tấn công".
 */
export function EnergyMeter({ combo, pressured, big, compact }: { combo: number; pressured?: boolean; big?: boolean; compact?:boolean }) {
  const every = attackEvery(!!pressured);
  const filled = combo % every;
  const double = !pressured && combo >= 8; // đòn ở combo 9+ là ×2
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (IS_WEB) return;
    if (filled === every - 1) {
      pulse.setValue(1);
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.12, duration: 260, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 260, useNativeDriver: true }),
        ]),
      ).start();
    } else {
      pulse.stopAnimation();
      pulse.setValue(1);
    }
  }, [filled, every, pulse]);

  const motion=useWebMotion(filled===every-1 ? `${filled}:${every}` : null,[{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:520,iterations:Infinity});
  return (
    <View style={[styles.energy, big && styles.energyBig,compact&&{height:24,marginTop:0,paddingHorizontal:12}]}>
      <Text numberOfLines={compact?1:undefined} style={[styles.energyLabel, big && styles.energyLabelBig, pressured && styles.counter]}>
        {pressured ? '⚡ PHẢN ĐÒN' : '⚡ Tấn công'}
      </Text>
      <Animated.View ref={motion} style={[styles.pips, !IS_WEB && { transform: [{ scale: pulse }] }]}>
        {Array.from({ length: every }, (_, i) => (
          <View key={i} style={[styles.pip, big && styles.pipBig, i < filled && styles.pipOn, i < filled && pressured && styles.pipCounter]} />
        ))}
      </Animated.View>
      <Text numberOfLines={compact?1:undefined} style={[styles.energyHint, big && styles.energyHintBig]}>
        {compact ? `${every-filled} đúng → +${double?2:1} câu` : filled === every - 1
          ? `1 câu nữa → đẩy ${double ? 2 : 1} câu phạt!`
          : pressured
            ? t('Đang bị dẫn trước: chỉ cần {0} câu đúng liên tiếp', { 0: every - filled })
            : t('còn {0} câu đúng liên tiếp{1}', { 0: every - filled, 1: double ? t(' · đòn ×2') : '' })}
      </Text>
    </View>
  );
}

/** Dòng giải thích tổng số câu: "Đã giải 19/30 câu (gồm 10 câu phạt)" — bị đẩy bao nhiêu làm bấy nhiêu */
export function RemainingBreakdown({ target, debt, correct, big }: { target: number; debt: number; correct: number; big?: boolean }) {
  return (
    <Text style={[styles.breakdown, big && styles.breakdownBig]}>
      Đã giải <Text style={styles.bold}>{correct}</Text>/{target + debt} câu
      {debt > 0 ? <Text style={styles.red}> (gồm {debt} câu phạt)</Text> : null}
    </Text>
  );
}

/** Dải thông báo chạy ngang màn hình khi có đòn đánh */
export function AttackBanner({ fx, oppName }: { fx: AttackFx; oppName: string }) {
  const anim = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = useState<AttackFx | null>(null);
  useEffect(() => {
    if (fx.id === 0) return;
    setShown(fx);
    if (IS_WEB) return;
    anim.setValue(0);
    Animated.sequence([
      Animated.timing(anim, { toValue: 1, duration: 180, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }),
      Animated.delay(fx.kind === 'hit' ? 1600 : 1000),
      Animated.timing(anim, { toValue: 2, duration: 220, useNativeDriver: true }),
    ]).start();
  }, [fx, anim]);
  const motion=useWebMotion(shown?.id ?? null,[{opacity:0,transform:'translateY(-20px) rotate(-1.5deg)'},{opacity:1,transform:'translateY(0) rotate(-1.5deg)',offset:0.15},{opacity:1,offset:0.85},{opacity:0,transform:'translateY(-10px) rotate(-1.5deg)'}],{duration:fx.kind==='hit'?2000:1400,easing:'ease-out'});
  if (!shown) return null;

  let text = '';
  let sub = '';
  if (shown.kind === 'hit') {
    text = `⚠ ${oppName} đẩy sang ${shown.amount} câu phạt!`;
    sub = `Bạn phải giải thêm ${shown.amount} câu. Đúng liên tiếp để phản đòn!`;
  } else {
    text = `⚡ Bạn đẩy ${shown.amount} câu phạt sang ${oppName}!`;
    sub = `${oppName} phải giải thêm ${shown.amount} câu.`;
  }
  const bg = shown.kind === 'hit' ? colors.redPen : shown.kind === 'sent' ? colors.ink : colors.tick;

  return (
    <Animated.View
      ref={motion}
      pointerEvents="none"
      {...webLayer()}
      style={[
        styles.banner,
        { backgroundColor: bg },
        IS_WEB ? {opacity:0} : {
          opacity: anim.interpolate({ inputRange: [0, 0.3, 1, 2], outputRange: [0, 1, 1, 0] }),
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1, 2], outputRange: [-40, 0, -20] }) }, { rotate: '-1.5deg' }],
        },
      ]}
    >
      <Text style={styles.bannerText}>{text}</Text>
      <Text style={styles.bannerSub}>{sub}</Text>
    </Animated.View>
  );
}

/** Màn hình nháy đỏ khi bị tấn công */
export function HitFlash({ fx }: { fx: AttackFx }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (IS_WEB || fx.id === 0 || fx.kind !== 'hit') return;
    a.setValue(1);
    Animated.timing(a, { toValue: 0, duration: 600, useNativeDriver: true }).start();
  }, [fx, a]);
  const motion=useWebMotion(fx.id>0&&fx.kind==='hit'?fx.id:null,[{opacity:0.22},{opacity:0}],{duration:600});
  return (
    <Animated.View
      ref={motion}
      pointerEvents="none"
      {...webLayer('fade')}
      style={[StyleSheet.absoluteFill, { backgroundColor: colors.redPen, opacity: IS_WEB ? 0 : a.interpolate({ inputRange: [0, 1], outputRange: [0, 0.22] }) }]}
    />
  );
}

export interface Point {
  x: number;
  y: number;
}

/** Quả cầu năng lượng bay từ người tấn công sang người bị tấn công */
export function AttackOrb({ fx, me, opp }: { fx: AttackFx; me: Point | null; opp: Point | null }) {
  const t = useRef(new Animated.Value(0)).current;
  const [path, setPath] = useState<{ id: number; from: Point; to: Point; n: number; bad: boolean } | null>(null);
  useEffect(() => {
    if (fx.id === 0 || !me || !opp) return;
    if (fx.kind === 'blocked') return;
    const outgoing = fx.kind === 'sent';
    setPath({ id: fx.id, from: outgoing ? me : opp, to: outgoing ? opp : me, n: fx.amount, bad: !outgoing });
    if (IS_WEB) return;
    t.setValue(0);
    Animated.timing(t, { toValue: 1, duration: 520, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fx.id]);
  const dx = path ? path.to.x - path.from.x : 0, dy = path ? path.to.y - path.from.y : 0;
  const motion=useWebMotion(path?.id ?? null,[{opacity:0,transform:'translate(0,0) scale(0.4)'},{opacity:1,offset:0.1},{opacity:1,transform:`translate(${dx/2}px,${dy/2-40}px) scale(1.1)`,offset:0.5},{opacity:0,transform:`translate(${dx}px,${dy}px) scale(1.6)`}],{duration:520,easing:'ease-in-out'});
  if (!path) return null;

  const size = 44;
  return (
    <Animated.View
      ref={motion}
      pointerEvents="none"
      style={[
        styles.orb,
        path.bad ? styles.orbBad : styles.orbGood,
        {
          left: path.from.x - size / 2,
          top: path.from.y - size / 2,
          width: size,
          height: size,
          borderRadius: size / 2,
          opacity: IS_WEB ? 0 : t.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 1, 1, 0] }),
          ...(IS_WEB ? {} : { transform: [
            { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) },
            // Bay theo đường vòng cung
            { translateY: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, dy / 2 - 40, dy] }) },
            { scale: t.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0.4, 1.2, 1, 1.6] }) },
          ] }),
        },
      ]}
    >
      <Text style={styles.orbText}>+{path.n}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  energy: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, marginTop: 6 },
  energyBig: { paddingHorizontal: 0, flexWrap: 'wrap', marginTop: 12 },
  energyLabel: { fontSize: 13, fontWeight: '800', color: colors.ink, flexShrink: 0 },
  energyLabelBig: { fontSize: 14 },
  pips: { flexDirection: 'row', gap: 4 },
  pip: { width: 18, height: 8, borderRadius: 3, backgroundColor: colors.gridMajor },
  pipBig: { width: 24, height: 10 },
  pipOn: { backgroundColor: colors.highlighter, borderWidth: 1, borderColor: colors.ink },
  energyHint: { fontSize: 12, color: colors.inkSoft, flexShrink: 1 },
  energyHintBig: { fontSize: 13, width: '100%', marginTop: 2 },
  counter: { color: colors.redPen },
  pipCounter: { backgroundColor: colors.redPen },
  breakdown: { fontSize: 13, color: colors.inkSoft, paddingHorizontal: 20, marginTop: 4, ...num },
  breakdownBig: { paddingHorizontal: 0, fontSize: 14, marginTop: 8 },
  bold: { fontWeight: '900', color: colors.ink },
  red: { color: colors.redPen, fontWeight: '800' },
  banner: {
    position: 'absolute',
    top: 70,
    left: 12,
    right: 12,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 2,
    borderColor: colors.ink,
    shadowColor: colors.ink,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  bannerText: { fontSize: 18, fontWeight: '900', color: colors.paper },
  bannerSub: { fontSize: 13, color: colors.paper, opacity: 0.9, marginTop: 2 },
  orb: { position: 'absolute', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.ink },
  orbGood: { backgroundColor: colors.highlighter },
  orbBad: { backgroundColor: colors.redPen },
  orbText: { fontSize: 16, fontWeight: '900', color: colors.ink, ...num },
});
