import {AnimatedText} from '../i18n/ui';
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import type { BoardFeedback } from './QuestionBoard';
import { colors, num } from '../theme';

/** Chữ đỏ "+2s" / "−20" bật ra ngay cạnh đồng hồ hoặc điểm số mỗi lần bị phạt */
export function PenaltyTicker({ feedback, big }: { feedback: BoardFeedback; big?: boolean }) {
  const a = useRef(new Animated.Value(0)).current;
  const [text, setText] = useState('');
  useEffect(() => {
    if (!feedback.pop?.bad || feedback.advanced) return;
    setText(feedback.pop.text);
    a.setValue(0);
    Animated.timing(a, { toValue: 1, duration: 900, useNativeDriver: true }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedback.id]);
  if (!text || feedback.advanced) return null;
  return (
    <AnimatedText
      pointerEvents="none"
      style={[
        styles.t,
        big && styles.big,
        {
          opacity: a.interpolate({ inputRange: [0, 0.1, 0.7, 1], outputRange: [0, 1, 1, 0] }),
          transform: [
            { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [0, big ? 22 : 16] }) },
            { scale: a.interpolate({ inputRange: [0, 0.15, 1], outputRange: [1.6, 1, 1] }) },
          ],
        },
      ]}
    >
      {text}
    </AnimatedText>
  );
}

const styles = StyleSheet.create({
  t: { position: 'absolute', right: '100%', marginRight: 8, top: 0, fontSize: 16, fontWeight: '900', color: colors.redPen, ...num },
  big: { top: 64, left: 0, right: undefined, fontSize: 26 },
});
