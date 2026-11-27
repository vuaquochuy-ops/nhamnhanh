import { Text } from '../i18n/ui';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { haptic } from '../audio/haptics';
import { play } from '../audio/sounds';
import { colors, num } from '../theme';
import { webLayer } from './webLayer';

/** Lớp phủ đếm ngược. Mỗi số phóng to rồi thu lại, kèm tiếng bíp. */
export function Countdown({ value }: { value: number }) {
  const scale = useRef(new Animated.Value(1.6)).current;

  useEffect(() => {
    play('count');
    haptic('select');
    scale.setValue(1.6);
    Animated.spring(scale, { toValue: 1, friction: 5, tension: 160, useNativeDriver: true }).start();
  }, [value, scale]);

  return (
    <Animated.View style={styles.overlay} pointerEvents="none" {...webLayer('fade')}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Text style={styles.text}>{value}</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(238,242,247,0.85)',
  },
  text: { fontSize: 160, fontWeight: '900', color: colors.ink, ...num },
});
