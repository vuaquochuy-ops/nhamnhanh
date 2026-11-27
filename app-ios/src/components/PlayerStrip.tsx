import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '../i18n/ui';
import { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';
import { colors, GRID, num } from '../theme';
import { QUAKE, useWebMotion } from './useWebMotion';
const IS_WEB=Platform.OS==='web';

interface Props {
  compact?: boolean;
  stable?: boolean;
  dense?: boolean;
  name: string;
  remaining: number;
  total: number;
  debt: number;
  combo: number;
  isMe?: boolean;
  /** Tăng lên mỗi lần người này bị đẩy câu sang, để chạy hiệu ứng trúng đòn */
  hitId?: number;
  /** Huy hiệu bậc Đấu hạng cạnh tên (chỉ trận Đấu hạng). */
  badge?: ReactNode;
}

const MAX_BLOCKS = 12;

/** Một dòng tiến độ của người chơi: tên, số câu còn lại, thanh tiến độ và các ô "nợ" màu đỏ. */
export function PlayerStrip({ name, remaining, total, debt, combo, compact, stable, dense, isMe, hitId = 0, badge }: Props) {
  const flash = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (IS_WEB || hitId === 0) return;
    flash.setValue(1);
    Animated.timing(flash, { toValue: 0, duration: 500, useNativeDriver: false }).start();
    shake.setValue(0);
    Animated.sequence(
      [8, -8, 5, -5, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 40, useNativeDriver: true })),
    ).start();
  }, [hitId, flash, shake]);

  const motion=useWebMotion(hitId || null,QUAKE,{duration:220});
  const tint=useWebMotion(hitId || null,[{opacity:0.22},{opacity:0}],{duration:500});
  const done = Math.max(0, total - remaining);
  const progress = total > 0 ? done / total : 0;

  return (
    <Animated.View ref={motion} style={!IS_WEB && { transform: [{ translateX: shake }] }}>
      <Animated.View
        style={[
          styles.strip,
          compact && { paddingVertical: 2, paddingHorizontal: 12 },
          stable && {height:46,paddingVertical:2,paddingHorizontal:12},
          isMe && styles.me,
          !IS_WEB && {
            backgroundColor: flash.interpolate({
              inputRange: [0, 1],
              outputRange: ['rgba(214,54,47,0)', 'rgba(214,54,47,0.22)'],
            }),
          },
        ]}
      >
        {IS_WEB && <View ref={tint} pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:colors.redPen,opacity:0,borderRadius:10}]} />}
        {dense?<>
          <View style={{height:16,flexDirection:'row',alignItems:'center',gap:4}}>
            {badge}
            <Text verbatim numberOfLines={1} style={{flex:1,minWidth:0,fontSize:11,fontWeight:'700',color:isMe?colors.ink:colors.inkSoft}}>{name}</Text>
            {combo>=3&&<Text style={{fontSize:11,fontWeight:'800',color:colors.ink,backgroundColor:colors.highlighter}}>×{combo}</Text>}
          </View>
          <View style={{height:18,flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
            <Text style={{fontSize:16,lineHeight:18,fontWeight:'900',color:colors.ink,...num}}>{Math.max(0,remaining)}/{total}</Text>
            <Text style={{fontSize:10,color:colors.redPen}}>+{debt} phạt</Text>
          </View>
          <View style={[styles.track,{height:4,marginTop:2}]}><View style={[styles.fill,isMe&&styles.fillMe,{height:4,width:`${Math.min(1,progress)*100}%`}]} /></View>
        </>:<>
        {/* Có huy hiệu (Đấu hạng): căn giữa theo chiều dọc; căn chân chữ làm iOS kéo tên tụt xuống đè thanh tiến độ (QA 39 #7). */}
        <View style={[styles.row,stable&&{height:22},!!badge&&{gap:6,alignItems:'center'}]}>
          {badge}
          <Text verbatim style={[styles.name, compact && { fontSize: 14 },stable&&{flex:1,minWidth:0}, isMe && styles.nameMe]} numberOfLines={1}>
            {name}
          </Text>
          {combo >= 3 && <Text style={styles.combo}>×{combo}</Text>}
          <View style={stable?{width:4}:styles.spacer} />
          <Text style={[styles.remaining, compact && { fontSize: 20 },stable&&{fontSize:18,lineHeight:22}]}>{Math.max(0, remaining)}</Text>
          <Text style={styles.unit}> câu</Text>
        </View>
        <View style={[styles.track,stable&&{height:4,marginTop:2}]}>
          <View style={[styles.fill, isMe && styles.fillMe, { width: `${Math.min(1, progress) * 100}%`,...(stable?{height:4}:{}) }]} />
        </View>
        {(debt > 0 || stable) && <View style={[styles.debtRow,stable&&{marginTop:2}]}>
          {debt > 0 && <Text style={[styles.debtLabel,stable&&{lineHeight:12}]}>+{debt} câu phạt</Text>}
          {Array.from({ length: Math.min(debt, stable?4:MAX_BLOCKS) }, (_, i) => (
            <View key={i} style={styles.block} />
          ))}
          {!stable && debt > MAX_BLOCKS && <Text style={styles.more}>+{debt - MAX_BLOCKS}</Text>}
        </View>}
        </>}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  strip: { paddingHorizontal: 20, paddingVertical: 6, borderRadius: 10, marginHorizontal: 8 },
  me: {},
  row: { flexDirection: 'row', alignItems: 'baseline' },
  name: { fontSize: 16, fontWeight: '700', color: colors.inkSoft, maxWidth: '55%' },
  nameMe: { color: colors.ink },
  combo: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
    backgroundColor: colors.highlighter,
    paddingHorizontal: 5,
    overflow: 'hidden',
  },
  spacer: { flex: 1 },
  remaining: { fontSize: 24, fontWeight: '900', color: colors.ink, ...num },
  unit: { fontSize: 14, color: colors.inkSoft },
  track: { height: 6, backgroundColor: colors.gridMajor, borderRadius: 3, marginTop: 4 },
  fill: { height: 6, backgroundColor: colors.inkSoft, borderRadius: 3 },
  fillMe: { backgroundColor: colors.ink },
  debtRow: { flexDirection: 'row', gap: 3, height: GRID / 2, marginTop: 4, alignItems: 'center' },
  block: { width: GRID / 2 - 2, height: GRID / 2 - 2, backgroundColor: colors.redPen, borderRadius: 2 },
  debtLabel: { fontSize: 12, fontWeight: '800', color: colors.redPen, marginRight: 4 },
  more: { fontSize: 12, fontWeight: '800', color: colors.redPen, marginLeft: 2 },
});
