import { View } from 'react-native';
import { Text } from '../i18n/ui';
import { memo, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, StyleSheet } from 'react-native';
import { colors } from '../theme';
/** Cá heo vẽ bằng các hình đơn giản; chỉ vẫy ngắn, không chạy nhịp cập nhật cả màn hình. */
export const SurveyDolphin = memo(function SurveyDolphin() {
  const [motion, setMotion] = useState(false);
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(reduced => { if (alive) setMotion(!reduced); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', reduced => setMotion(!reduced));
    return () => { alive = false; sub.remove(); };
  }, []);
  useEffect(() => {
    if (!motion || Platform.OS === 'web') return;
    const animation = Animated.sequence([0, 1].flatMap(() => [Animated.timing(t, { toValue: 1, duration: 600, useNativeDriver: true }), Animated.timing(t, { toValue: 0, duration: 600, useNativeDriver: true })]));
    animation.start();
    return () => { animation.stop(); t.setValue(0); };
  }, [motion, t]);
  const css = Platform.OS === 'web' && motion ? { animationKeyframes: [{ '0%,100%': { transform: [{ translateY: 0 }, { rotate: '-10deg' }] }, '50%': { transform: [{ translateY: -4 }, { rotate: '-5deg' }] } }], animationDuration: '1200ms', animationIterationCount: 2 } : {};
  const finMotion = Platform.OS === 'web' ? motion ? { animationKeyframes: [{ '0%,100%': { transform: [{ rotate: '-30deg' }] }, '50%': { transform: [{ rotate: '-52deg' }] } }], animationDuration: '1200ms', animationIterationCount: 2 } as object : {} : { transform: [{ rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['-30deg', '-52deg'] }) }] };
  return <Animated.View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={[styles.wrap, Platform.OS === 'web' ? css as object : { transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }, { rotate: '-10deg' }] }]}>
    <View style={[styles.tail, { transform: [{ rotate: '-40deg' }] }]} /><View style={[styles.tail, { left: 8, top: 55, transform: [{ rotate: '30deg' }] }]} />
    <View style={styles.dorsal} /><View style={styles.body} /><View style={styles.belly} /><View style={styles.snout} />
    <View style={styles.eye} /><View style={styles.smile} /><Animated.View style={[styles.fin, finMotion]} /><Text style={styles.spark}>✦</Text>
  </Animated.View>;
});
const blue = '#367BC3';
const styles = StyleSheet.create({
  wrap: { width: 84, height: 86, flexShrink: 0, transform: [{ rotate: '-10deg' }] },
  body: { position: 'absolute', left: 11, top: 25, width: 67, height: 40, borderWidth: 2, borderColor: colors.ink, borderRadius: 28, backgroundColor: blue, transform: [{ rotate: '-14deg' }] },
  belly: { position: 'absolute', left: 17, top: 48, width: 54, height: 13, borderBottomWidth: 2, borderColor: colors.ink, borderRadius: 20, backgroundColor: '#88BEF0', transform: [{ rotate: '-14deg' }] },
  snout: { position: 'absolute', left: 65, top: 28, width: 21, height: 12, borderWidth: 2, borderLeftWidth: 0, borderColor: colors.ink, borderRadius: 10, backgroundColor: blue, transform: [{ rotate: '-16deg' }] },
  eye: { position: 'absolute', left: 59, top: 35, width: 7, height: 7, borderWidth: 2, borderColor: colors.key, borderRadius: 5, backgroundColor: colors.ink },
  smile: { position: 'absolute', left: 62, top: 41, width: 13, height: 7, borderBottomWidth: 2, borderColor: colors.ink, borderRadius: 10, transform: [{ rotate: '-13deg' }] },
  dorsal: { position: 'absolute', left: 35, top: 15, width: 18, height: 22, borderWidth: 2, borderColor: colors.ink, borderTopLeftRadius: 18, backgroundColor: blue, transform: [{ rotate: '-25deg' }] },
  fin: { position: 'absolute', left: 35, top: 48, width: 21, height: 27, borderWidth: 2, borderColor: colors.ink, borderBottomRightRadius: 20, backgroundColor: blue, transform: [{ rotate: '-30deg' }] },
  tail: { position: 'absolute', left: 0, top: 48, width: 23, height: 12, borderWidth: 2, borderColor: colors.ink, borderTopLeftRadius: 15, borderBottomRightRadius: 15, backgroundColor: blue },
  spark: { position: 'absolute', left: 70, top: 1, fontSize: 22, color: blue },
});
