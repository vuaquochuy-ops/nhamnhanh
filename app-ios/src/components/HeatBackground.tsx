import { View } from 'react-native';
import { View as CopyView } from '../i18n/ui';
import { comboFeel, COMBO_STEPS, COMBO_NAMES } from '../engine/feel';
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, ViewStyle, useWindowDimensions } from 'react-native';
import { webLayer } from './webLayer';
import { useWebMotion } from './useWebMotion';
import { isOff } from '../debug';
import { setMusicIntensity } from '../audio/music';
import Svg,{Defs,LinearGradient,Rect,Stop} from 'react-native-svg';

/**
 * Nền "nóng dần lên" theo combo:
 *   combo 5+  : NÓNG TAY      — nền ửng vàng
 *   combo 10+ : BỐC LỬA       — lửa cam bốc lên từ đáy, tàn lửa bay
 *   combo 15+ : NÃO VÀO GUỒNG — nền cam đỏ, tàn lửa rõ hơn
 *   combo 20+ : KHÔNG THỂ CẢN — xanh lam điện, viền dưới rực sáng, hạt sáng
 *   combo 30+ : NÃO QUÁ TẢI — tím xanh, giới hạn số hạt và âm lượng
 * Mất combo thì lửa tắt phụt.
 *
 * Mọi hoạt ảnh chỉ đổi độ mờ và vị trí (không đổi kích thước), nên nhẹ và mượt trên điện thoại.
 */
const IS_WEB = Platform.OS === 'web';

export const HEAT_STEPS = COMBO_STEPS;
export const HEAT_NAMES = COMBO_NAMES;
export function heatOf(combo: number) { return comboFeel(combo).stage; }

const BANDS = 9;
// Bảng màu đã duyệt: mỗi tầng thay màu tầng trước, không giữ lớp vàng ở tầng cao.
const HEAT_PALETTE = [
  { color: '#FFE45C', spark: '#FFE45C', reach: 0, alpha: 0 },
  { color: '#FFD84D', spark: '#FFE45C', reach: 0.35, alpha: 0.24 },
  { color: '#FF982A', spark: '#FFD4A0', reach: 0.55, alpha: 0.54 },
  { color: '#F04F48', spark: '#FFB5AE', reach: 0.65, alpha: 0.62 },
  { color: '#439CFF', spark: '#B3DCFF', reach: 0.75, alpha: 0.68 },
  { color: '#956AFF', spark: '#C7B5FF', reach: 0.85, alpha: 0.73 },
] as const;
function rgba(hex: string, alpha: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
function bandAlpha(f: number, peak: number) {
  return f <= 0.55 ? peak + (0.21 - peak) * f / 0.55 : 0.21 * (1 - f) / 0.45;
}

export interface HeatTone {color:string;spark:string;reach:number;alpha:number;}
/** Dùng chung nét viền chữ U và nền gốc cho combo và máu; không nhân bản cách vẽ. */
export function HeatGlow({tone:p,soft=false}:{tone:HeatTone;soft?:boolean}){
 const reach=p.reach,level=soft?1:2;
 const gradient=`linear-gradient(to top,${rgba(p.color,p.alpha)} 0%,${rgba(p.color,0.21)} ${Math.round(reach*55)}%,transparent ${reach*100}%),linear-gradient(${rgba(p.color,0.055)},${rgba(p.color,0.055)})`;
 return <>
      {/* Giữ đúng nền vàng 5–9; tầng mới chỉ nhuộm nhẹ vùng phép tính. */}
      {level === 1 && <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,228,92,0.16)' }]} />}
      {level >= 2 && (IS_WEB ?
        <View style={[StyleSheet.absoluteFill, { backgroundImage: gradient } as ViewStyle]} /> :
        <View style={[StyleSheet.absoluteFill, { backgroundColor: rgba(p.color,0.055) }]}>
          <Svg width="100%" height="100%" pointerEvents="none" accessible={false}>
            <Defs><LinearGradient id={`heat-${p.color.slice(1)}`} x1="0%" y1="100%" x2="0%" y2="0%">
              <Stop offset="0%" stopColor={p.color} stopOpacity={p.alpha}/>
              <Stop offset={`${Math.round(reach*55)}%`} stopColor={p.color} stopOpacity={0.21}/>
              <Stop offset={`${reach*100}%`} stopColor={p.color} stopOpacity={0}/>
            </LinearGradient></Defs>
            <Rect width="100%" height="100%" fill={`url(#heat-${p.color.slice(1)})`}/>
          </Svg>
        </View>)}
      {level === 1 && Array.from({ length: BANDS }, (_, i) => {
        const f = i / BANDS;
        return (
          <View key={i} style={{
            position: 'absolute', left: 0, right: 0,
            bottom: `${f * reach * 100}%`, height: `${(reach / BANDS) * 100 + 0.5}%`,
            backgroundColor: level === 1 && i >= BANDS / 2 ? '#FFE45C' : p.color,
            opacity: level === 1 ? (1 - f) ** 1.6 * 0.24 : bandAlpha(f,p.alpha),
          }} />
        );
      })}
      {level >= 2 && <View style={[styles.rim,{height:`${reach*100}%`,borderColor:rgba(p.color,0.5)}]} />}
 </>;
}
function Layer({ level, visible, active }: { level: number; visible: Animated.Value; active: boolean }) {
 const motion=useWebMotion(`${level}:${active}`,[{opacity:active?0:1},{opacity:active?1:0}],{duration:active?300:260,easing:'ease-out'});
 return <Animated.View ref={motion} pointerEvents="none" style={[StyleSheet.absoluteFill,!IS_WEB&&{opacity:visible}]} {...(active?webLayer('fade'):{})}><HeatGlow tone={HEAT_PALETTE[level]} soft={level===1}/></Animated.View>;
}

interface Ember {
  x: number;
  size: number;
  dur: number;
  delay: number;
  drift: number;
  color: string;
}

function makeEmbers(n: number, p:HeatTone): Ember[] {
  const palette = [p.color,p.spark];
  return Array.from({ length: n }, (_, i) => ({
    x: Math.random(),
    size: 3 + Math.random() * 5,
    dur: 1800 + Math.random() * 2200,
    delay: (i / n) * 2400,
    drift: (Math.random() - 0.5) * 60,
    color: palette[Math.floor(Math.random() * palette.length)],
  }));
}

export function HeatEmbers({ count, active, tone }: { count: number; active: boolean; tone:HeatTone }) {
  const embers = useMemo(() => makeEmbers(count,tone), [count,tone]);
  const [h, setH] = useState(800);
  return (
    <CopyView pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={(e) => setH(e.nativeEvent.layout.height)} {...(active ? webLayer() : {})}>
      {active && embers.map((e, i) => <EmberDot key={i} e={e} h={h} />)}
    </CopyView>
  );
}

function EmberDot({ e, h }: { e: Ember; h: number }) {
  if (IS_WEB) return <EmberDotCss e={e} h={h} />;
  return <EmberDotNative e={e} h={h} />;
}

/** Web: trình duyệt tự chạy tàn lửa, không sửa style bằng JavaScript từng khung hình. */
function EmberDotCss({ e, h }: { e: Ember; h: number }) {
  const motion = useWebMotion(`${h}:${e.dur}`, [
    { opacity: 0, transform: 'translate(0,0)' }, { opacity: 0.9, offset: 0.1 }, { opacity: 0.65, offset: 0.7 },
    { opacity: 0, transform: `translate(${e.drift}px,${-h*0.75}px)` },
  ], { duration:e.dur, delay:e.delay, iterations:Infinity, easing:'ease-out' });
  return <View ref={motion} style={{ position:'absolute',left:`${e.x*100}%`,bottom:-10,width:e.size,height:e.size,borderRadius:e.size/2,backgroundColor:e.color,opacity:0 }} />;

}

function EmberDotNative({ e, h }: { e: Ember; h: number }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(e.delay),
        Animated.timing(t, { toValue: 1, duration: e.dur, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [e, t]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: `${e.x * 100}%`,
        bottom: -10,
        width: e.size,
        height: e.size,
        borderRadius: e.size / 2,
        backgroundColor: e.color,
        opacity: t.interpolate({ inputRange: [0, 0.1, 0.7, 1], outputRange: [0, 1, 0.8, 0] }),
        transform: [
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -h * 0.75] }) },
          { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, e.drift] }) },
        ],
      }}
    />
  );
}

/** Nền nóng dần theo combo. Đặt làm con ĐẦU TIÊN của màn hình để nằm phía sau mọi thứ. */
export const HeatBackground = memo(function HeatBackground({ combo, fixed }: { combo: number; fixed?: boolean }) {
  const heat = heatOf(combo);
  const mobile = useWindowDimensions().width < 768;
  const layers = useRef([0, 1, 2, 3, 4, 5].map(() => new Animated.Value(0))).current;
  const [pulseId,setPulseId]=useState(0);
  const arrival=useRef(new Animated.Value(0)).current;
  const arrivalMotion=useWebMotion(pulseId||null,[{opacity:0},{opacity:0.18,offset:0.2},{opacity:0}],{duration:280});
  const prev = useRef(0);
  // Lớp vừa tắt vẫn giữ lại một chút để kịp mờ dần, rồi mới gỡ hẳn (tiết kiệm bộ nhớ đồ hoạ)
  const [shownLayer, setShownLayer] = useState(0);

  // Rời màn chơi thì nhạc về mức bình thường
  useEffect(() => () => setMusicIntensity(0), []);

  useLayoutEffect(() => {
    const up = heat > prev.current;
    const was = prev.current;
    prev.current = heat;
    setShownLayer(was);
    if(!heat){arrival.stopAnimation();arrival.setValue(0);setPulseId(0);}
    if(up&&heat>=2){setPulseId(n=>n+1);if(!IS_WEB){arrival.setValue(0);Animated.sequence([Animated.timing(arrival,{toValue:0.18,duration:60,useNativeDriver:true}),Animated.timing(arrival,{toValue:0,duration:220,useNativeDriver:true})]).start();}}
    const unmount = setTimeout(() => setShownLayer(0), 450);
    // Nhạc tăng theo từng câu trong audio/feedback, nền chỉ đổi ở mốc để nhẹ Safari.
    if (!IS_WEB) layers.forEach((v, i) => {
      if (i === 0) return;
      Animated.timing(v, {
        toValue: i === heat ? 1 : 0,
        duration: up ? 450 : 260, // tắt nhanh hơn bật — mất combo là "tắt phụt"
        useNativeDriver: true,
      }).start();
    });
    return () => { clearTimeout(unmount);arrival.stopAnimation(); };
  }, [heat, layers, arrival]);

  const wrapStyle: ViewStyle[] = [StyleSheet.absoluteFill];
  // Máy tính: phủ cả cửa sổ, không chỉ cột nội dung giữa
  if (isOff('heat')) return null;
  if (fixed && Platform.OS === 'web') wrapStyle.push({ position: 'fixed' } as unknown as ViewStyle);

  return (
    <View pointerEvents="none" style={wrapStyle}>
      {[1,2,3,4,5].filter(level => heat === level || shownLayer === level).map(level => <Layer key={level} level={level} visible={layers[level]} active={heat === level} />)}
      <Animated.View ref={arrivalMotion} pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:HEAT_PALETTE[heat].color,opacity:IS_WEB?0:arrival}]} />
      <HeatEmbers count={mobile ? heat >= 3 ? 10 : 8 : heat >= 3 ? 22 : 12} active={heat >= 2} tone={HEAT_PALETTE[heat]} />
    </View>
  );
}, (a,b) => heatOf(a.combo) === heatOf(b.combo) && a.fixed === b.fixed);

/** Lời chúc combo nằm trong QuestionBoard, không phủ lên đồng hồ hoặc phép tính. */
export const HeatBanner = memo(function HeatBanner(_props: { combo: number; big?: boolean }) { return null; });
const styles = StyleSheet.create({ rim: { position:'absolute',left:0,right:0,bottom:0,borderLeftWidth:3,borderRightWidth:3,borderBottomWidth:3 } });
