import { View } from 'react-native';
import {t} from '../i18n/core';
import { Text } from '../i18n/ui';
import { memo, useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';
import type { BoardFeedback } from './QuestionBoard';
import { comboFeel } from '../engine/feel';
import { colors } from '../theme';
import { isOff } from '../debug';
import { useWebMotion } from './useWebMotion';
const WEB = Platform.OS === 'web';
/** Vùng riêng phía trên phép tính: sai vẫn rõ sau khi đã chuyển câu, bàn phím đứng yên. */
export const ComboFeedback = memo(function ComboFeedback({ feedback, combo, compact }: { feedback: BoardFeedback; combo: number; compact: boolean }) {
  const [alert, setAlert] = useState<{ id: number; title: string; detail: string; bad: boolean } | null>(null);
  const held = useRef(false), fade = useRef(new Animated.Value(0)).current;
  const feel = comboFeel(combo);
  useEffect(() => {
    if (!feedback.id || isOff('fx')) return;
    const bad = feedback.kind === 'wrong' || feedback.kind === 'skip';
    if (bad) {
      held.current = true;
      const label = feedback.reason === 'timeout' ? 'NGU! HẾT GIỜ' : feedback.reason === 'skip' || feedback.kind === 'skip' ? 'BỎ QUA' : 'SAI!';
      const penalty = feedback.penalty ?? '';
      setAlert({ id: feedback.id, bad: true, title: label + (penalty ? ` ${penalty}` : '') + (feedback.prevCombo >= 5 ? ` · ĐỨT ×${feedback.prevCombo}` : ''), detail: feedback.answer ?? '' });
    } else if (feedback.milestone && !held.current) {
      setAlert({ id: feedback.id, bad: false, title: `${t(String(feel.name || 'ĐÚNG LIÊN TIẾP'))} · ×${combo}`, detail: feel.stage >= 4 ? 'Não đang cháy, giữ nhịp nào!' : 'Tiếp tục giữ chuỗi!' });
    }
  }, [feedback.id]);
  useEffect(() => {
    if (!alert) return;
    if (!WEB) { fade.setValue(0); Animated.sequence([Animated.timing(fade,{toValue:1,duration:90,useNativeDriver:true}),Animated.delay(alert.bad?700:500),Animated.timing(fade,{toValue:0,duration:170,useNativeDriver:true})]).start(); }
    const timer = setTimeout(() => { held.current = false; setAlert(null); }, alert.bad ? 1050 : 850);
    return () => { clearTimeout(timer); fade.stopAnimation(); };
  }, [alert]);
  const motion = useWebMotion(alert?.id ?? null, [
    { opacity: 0, transform: 'translateY(-5px) scale(1.08)' }, { opacity: 1, transform: 'translateY(0) scale(1)', offset: 0.08 },
    { opacity: 1, offset: 0.83 }, { opacity: 0, transform: 'translateY(-4px) scale(1)' },
  ], { duration: alert?.bad ? 1050 : 850 });
  const flash = useWebMotion(feedback.kind === 'wrong' ? feedback.id : null,[{opacity:0.14},{opacity:0}],{duration:190});
  if (isOff('fx')) return null;
  return <>
    {WEB && <View ref={flash} pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:colors.redPen,opacity:0,borderRadius:16}]} />}
    <Animated.View ref={motion} pointerEvents="none" style={[s.lane,compact&&s.compact,alert?.bad?s.bad:s.good,{opacity:WEB?0:fade}]}>
      <Text style={[s.title,compact&&{fontSize:14,lineHeight:18},alert?.bad?{color:colors.paper}:{color:colors.ink}]}>{alert?.title}</Text>
      <Text numberOfLines={2} style={[s.detail,compact&&{display:'none'},alert?.bad?{color:colors.paper}:{color:colors.ink}]}>{alert?.detail}</Text>
    </Animated.View>
  </>;
});
const s=StyleSheet.create({
  lane:{position:'absolute',top:6,left:12,right:12,alignItems:'center',borderRadius:10,paddingVertical:7,paddingHorizontal:10,zIndex:4},
  compact:{top:0,paddingVertical:4},bad:{backgroundColor:colors.redPen},good:{backgroundColor:colors.highlighter},
  title:{fontSize:18,lineHeight:23,fontWeight:'900'},detail:{fontSize:13,lineHeight:18,fontWeight:'700',textAlign:'center'},
});
