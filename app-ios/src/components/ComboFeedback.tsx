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
/** NGU! nhỏ, nhanh (Học Hành, Huy chọn A 17/11): rơi vào băng phản hồi phía trên phép tính rồi tan trong ~0,6 s, không đè câu mới đang tính giờ. */
const NGU_POP_MS = 600;
export const ComboFeedback = memo(function ComboFeedback({ feedback, combo, compact, quickNgu = false }: { feedback: BoardFeedback; combo: number; compact: boolean; quickNgu?: boolean }) {
  const nguId = quickNgu && feedback.reason === 'timeout' && feedback.kind === 'wrong' ? feedback.id : null;
  const ngu = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (WEB || nguId === null || isOff('fx')) return;
    ngu.setValue(0);
    const a = Animated.timing(ngu, { toValue: 1, duration: NGU_POP_MS, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [nguId]);
  const nguWeb = useWebMotion(nguId, [
    { opacity: 0, transform: 'translateY(-18px) rotate(-6deg) scale(1.3)' },
    { opacity: 1, transform: 'translateY(0) rotate(-6deg) scale(1.15,0.85)', offset: 0.25 },
    { opacity: 1, transform: 'translateY(0) rotate(-6deg) scale(1)', offset: 0.45 },
    { opacity: 0, transform: 'translateY(-2px) rotate(-6deg) scale(1)' },
  ], { duration: NGU_POP_MS, easing: 'ease-out' });
  const [alert, setAlert] = useState<{ id: number; title: string; detail: string; bad: boolean } | null>(null);
  const held = useRef(false), fade = useRef(new Animated.Value(0)).current;
  const wrongFlash = useRef(new Animated.Value(0)).current;
  const feel = comboFeel(combo);
  useEffect(() => {
    if (!feedback.id || isOff('fx')) return;
    const bad = feedback.kind === 'wrong' || feedback.kind === 'skip';
    if (bad) {
      held.current = true;
      const label = feedback.reason === 'timeout' ? 'NGU! HẾT GIỜ' : feedback.reason === 'skip' || feedback.kind === 'skip' ? 'BỎ QUA' : 'SAI!';
      const penalty = feedback.penalty ?? '';
      setAlert({ id: feedback.id, bad: true, title: t(label) + (penalty ? ` ${penalty}` : '') + (feedback.prevCombo >= 5 ? ' · ' + t('ĐỨT ×{0}', { 0: feedback.prevCombo }) : ''), detail: feedback.answer ?? '' });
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
  useEffect(() => {
    if (WEB || isOff('fx') || feedback.kind !== 'wrong' || !feedback.id) return;
    wrongFlash.setValue(0.14);
    const animation=Animated.timing(wrongFlash,{toValue:0,duration:190,useNativeDriver:true});
    animation.start();
    return () => { animation.stop(); wrongFlash.setValue(0); };
  }, [feedback.id,wrongFlash]);
  if (isOff('fx')) return null;
  return <>
    <Animated.View ref={flash} pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:colors.redPen,opacity:WEB?0:wrongFlash,borderRadius:16}]} />
    <Animated.View ref={motion} pointerEvents="none" style={[s.lane,compact&&s.compact,alert?.bad?s.bad:s.good,{opacity:WEB?0:fade}]}>
      <Text style={[s.title,compact&&{fontSize:14,lineHeight:18},alert?.bad?{color:colors.paper}:{color:colors.ink}]}>{alert?.title}</Text>
      <Text numberOfLines={2} style={[s.detail,compact&&{display:'none'},alert?.bad?{color:colors.paper}:{color:colors.ink}]}>{alert?.detail}</Text>
    </Animated.View>
    {nguId !== null && <Animated.View ref={nguWeb} pointerEvents="none" style={[s.ngu, compact && { top: -6 }, WEB ? { opacity: 0 } : {
      opacity: ngu.interpolate({ inputRange: [0, 0.12, 0.7, 1], outputRange: [0, 1, 1, 0] }),
      transform: [
        { translateY: ngu.interpolate({ inputRange: [0, 0.25, 1], outputRange: [-18, 0, -2] }) },
        { rotate: '-6deg' },
        { scaleX: ngu.interpolate({ inputRange: [0, 0.25, 0.45, 1], outputRange: [1.3, 1.15, 1, 1] }) },
        { scaleY: ngu.interpolate({ inputRange: [0, 0.25, 0.45, 1], outputRange: [1.3, 0.85, 1, 1] }) },
      ],
    }]}><Text style={[s.nguText, compact && { fontSize: 22, lineHeight: 26 }]}>NGU!</Text></Animated.View>}
  </>;
});
const s=StyleSheet.create({
  lane:{position:'absolute',top:6,left:12,right:12,alignItems:'center',borderRadius:10,paddingVertical:7,paddingHorizontal:10,zIndex:4},
  compact:{top:0,paddingVertical:4},bad:{backgroundColor:colors.redPen},good:{backgroundColor:colors.highlighter},
  ngu:{position:'absolute',top:-10,right:22,zIndex:5,backgroundColor:colors.paper,borderWidth:2,borderColor:colors.redPen,borderRadius:8,paddingHorizontal:8},
  nguText:{fontSize:28,lineHeight:32,fontWeight:'900',color:colors.redPen,letterSpacing:1},
  title:{fontSize:18,lineHeight:23,fontWeight:'900'},detail:{fontSize:13,lineHeight:18,fontWeight:'700',textAlign:'center'},
});
