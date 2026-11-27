import {View, Animated, Easing, Platform, StyleProp, StyleSheet, ViewStyle, useWindowDimensions} from 'react-native';
import {Text} from '../i18n/ui';
import {ReactNode, memo, useCallback, useEffect, useMemo, useRef, useState} from 'react';

import {colors} from '../theme';
import {play, type SoundName} from '../audio/sounds';
import {haptic} from '../audio/haptics';
import {isOff} from '../debug';
import {useWebMotion, WebMotionView} from './useWebMotion';
import {Piece, PieceCss, PieceNative, makePieces} from './Celebration';

/**
 * "VÃI!" — phá kỷ lục = ĐÓNG DẤU. Một con dấu đỏ khổng lồ giáng từ trên xuống, chạm màn hình và dập mạnh:
 *   - con dấu bẹp xuống rồi nảy lại, mực loang thành vành và văng tung toé, in lệch hai lần như dấu thật;
 *   - khung vàng, loé trắng, mực văng và pháo giấy; màn kết quả rung một nhịp;
 *   - web đang chơi giữ bàn phím và phép tính đứng yên, hoạt ảnh chạy bằng trình duyệt;
 *   - tiếng đập + kèn mừng (vai.wav) và rung điện thoại đúng lúc chạm.
 * Mọi thứ chỉ là biến đổi vị trí / độ mờ (nhẹ cho iPhone/Safari) và không chặn thao tác — người chơi vẫn gõ tiếp
 * được. Khi đang chơi, con dấu đáp ở phần đầu màn hình, không đè lên phép tính.
 */

/** Thời gian con dấu rơi từ trên xuống tới lúc chạm (ms) */
export const SLAM_DROP_MS = 150;
const IS_WEB = Platform.OS === 'web';
/** Số thanh xuyên tâm; mỗi thanh cho hai tia ở hai phía */
const RAYS = 7;
const STOPS = [0, 0.07, 0.17, 0.29, 0.42, 0.58, 0.76, 1];

export type SlamVariant = 'game' | 'result';

interface Splat {
  angle: number;
  dist: number;
  size: number;
  streak: boolean;
}
interface Speck {
  x: number;
  y: number;
  s: number;
}

const makeSplat = (): Splat[] =>
  Array.from({ length: 16 }, (_, i) => ({
    angle: (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.35,
    dist: 0.62 + Math.random() * 0.55,
    size: 7 + Math.random() * 12,
    streak: Math.random() < 0.35,
  }));
const makeSpecks = (): Speck[] =>
  Array.from({ length: 12 }, () => ({ x: Math.random(), y: Math.random(), s: 2 + Math.random() * 3 }));

interface SlamProps {
  /** Tăng lên (0 → 1) đúng lúc phá kỷ lục */
  trigger: number;
  variant?: SlamVariant;
  /** Gọi đúng lúc con dấu chạm màn hình (để giật màn hình) */
  onImpact?: () => void;
  word?:string;sub?:string;sound?:SoundName|null;impactSound?:SoundName;
}

export const RecordSlam = memo(function RecordSlam({ trigger, variant = 'game', onImpact,word:stampWord='VÃI!',sub:stampSub='KỶ LỤC MỚI',sound='vai',impactSound }: SlamProps) {
  const big = variant === 'result';
  // Thời gian tồn tại sau khi chạm (ms)
  const T = big ? 2700 : 1800;
  const f = (ms: number) => Math.min(1, ms / T);

  const fall = useRef(new Animated.Value(0)).current;
  const hit = useRef(new Animated.Value(0)).current;
  const [live, setLive] = useState<{ splat: Splat[]; pieces: Piece[] } | null>(null);
  const [confetti, setConfetti] = useState(false);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const specks = useMemo(makeSpecks, []);
  const impactRef = useRef(onImpact);
  impactRef.current = onImpact;

  useEffect(() => {
    if (IS_WEB || !trigger || isOff('fx')) return;
    setLive({ splat: makeSplat(), pieces: makePieces() });
    setConfetti(false);
    fall.setValue(0);
    hit.setValue(0);
    if(sound)play(sound);
    Animated.sequence([
      Animated.timing(fall, { toValue: 1, duration: SLAM_DROP_MS, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      Animated.timing(hit, { toValue: 1, duration: T, easing: Easing.linear, useNativeDriver: true }),
    ]).start();
    const timers = [
      setTimeout(() => {
        haptic('smash');
        setConfetti(true);
        if(impactSound)play(impactSound);
        impactRef.current?.();
      }, SLAM_DROP_MS),
      setTimeout(() => setLive(null), SLAM_DROP_MS + T + 120),
    ];
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);

  if (IS_WEB) return <RecordSlamWeb trigger={trigger} variant={variant} onImpact={onImpact} word={stampWord} sub={stampSub} sound={sound} impactSound={impactSound}/>;
  if (!live) return null;

  const { w, h } = box;
  const sw = Math.min(w * (big ? 0.86 : 0.78), big ? 520 : 380);
  const sh = sw * 0.5;
  const cx = w / 2;
  const cy = big ? h * 0.36 : Math.max(sh / 2 + 56, h * 0.165);
  const reach = Math.max(w, h);
  const word = sw * 0.3;
  const wrap: ViewStyle[] = [StyleSheet.absoluteFill];
  if (IS_WEB) wrap.push({ position: 'fixed', zIndex: 60 } as unknown as ViewStyle);

  // Con dấu: bay vào (to → vừa), chạm thì bẹp rồi nảy, nhịp thở nhẹ, cuối cùng mờ dần
  const outAt = (T - 380) / T;
  const flightScale = fall.interpolate({ inputRange: [0, 1], outputRange: [3.4, 1] });
  const squash = hit.interpolate({
    inputRange: [0, f(70), f(150), f(260), f(380), f(500), f(620), f(740), f(860)],
    outputRange: [1, 0.9, 1.05, 1, 1.035, 1, 1.03, 1, 1],
    extrapolate: 'clamp',
  });
  const squashX = hit.interpolate({ inputRange: [0, f(70), f(150), f(260)], outputRange: [1, 1.1, 0.97, 1], extrapolate: 'clamp' });
  const tilt = fall.interpolate({ inputRange: [0, 1], outputRange: ['-22deg', '-7deg'] });
  const wobble = hit.interpolate({ inputRange: [0, f(70), f(150), f(260)], outputRange: ['0deg', '3deg', '-1.4deg', '0deg'], extrapolate: 'clamp' });
  const flightOpacity = fall.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] });
  const outOpacity = hit.interpolate({ inputRange: [0, outAt, 1], outputRange: [1, 1, 0], extrapolate: 'clamp' });
  const stampOpacity = Animated.multiply(flightOpacity, outOpacity);
  const lift = hit.interpolate({ inputRange: [0, f(70), f(150), outAt, 1], outputRange: [0, 7, 0, 0, -18], extrapolate: 'clamp' });

  const stampStyle = { left: cx - sw / 2, top: cy - sh / 2, width: sw, height: sh };

  return (
    <View pointerEvents="none" style={wrap} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {w > 0 && (
        <>
          {/* Khung vàng nháy quanh mép màn hình, viền đỏ mảnh bên trong */}
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              styles.frame,
              { opacity: hit.interpolate({ inputRange: [0, f(40), f(300), f(1100)], outputRange: [0, 0.9, 0.55, 0], extrapolate: 'clamp' }) },
            ]}
          />
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              styles.frameInner,
              { opacity: hit.interpolate({ inputRange: [0, f(60), f(320), f(1100)], outputRange: [0, 0.8, 0.5, 0], extrapolate: 'clamp' }) },
            ]}
          />
          {/* Loé trắng + ánh vàng khi chạm */}
          <Animated.View
            style={[StyleSheet.absoluteFill, styles.flash, { opacity: hit.interpolate({ inputRange: [0, f(30), f(190)], outputRange: [0, 0.5, 0], extrapolate: 'clamp' }) }]}
          />
          <Animated.View
            style={[StyleSheet.absoluteFill, styles.wash, { opacity: hit.interpolate({ inputRange: [0, f(40), f(480)], outputRange: [0, 0.3, 0], extrapolate: 'clamp' }) }]}
          />

          {/* Tia sáng xuyên tâm, xoay chậm */}
          <Animated.View
            style={{
              position: 'absolute',
              left: cx,
              top: cy,
              width: 0,
              height: 0,
              opacity: hit.interpolate({ inputRange: [0, f(30), f(160), f(900)], outputRange: [0, 0.8, 0.5, 0], extrapolate: 'clamp' }),
              transform: [
                { rotate: hit.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '26deg'] }) },
                { scale: hit.interpolate({ inputRange: [0, f(130)], outputRange: [0.15, 1], extrapolate: 'clamp' }) },
              ],
            }}
          >
            {Array.from({ length: RAYS }, (_, i) => (
              <View
                key={i}
                style={[styles.ray, { top: -reach, height: reach * 2, transform: [{ rotate: `${(i * 180) / RAYS}deg` }] }]}
              />
            ))}
          </Animated.View>

          {/* Hai vòng sóng xung kích quét hết màn hình */}
          {[0, 1].map((r) => (
            <Animated.View
              key={r}
              style={[
                styles.ring,
                r === 1 && styles.ringInk,
                {
                  left: cx - 60,
                  top: cy - 60,
                  opacity: hit.interpolate({ inputRange: [0, f(10 + r * 80), f(720 + r * 80)], outputRange: [0, 0.9, 0], extrapolate: 'clamp' }),
                  transform: [{ scale: hit.interpolate({ inputRange: [0, f(80 + r * 80), f(760 + r * 80)], outputRange: [0.1, 0.2, (reach * 1.4) / 60], extrapolate: 'clamp' }) }],
                },
              ]}
            />
          ))}

          {/* Mực văng tung toé */}
          {live.splat.map((s, i) => {
            const d = s.dist * sw;
            const dx = Math.cos(s.angle) * d;
            const dy = Math.sin(s.angle) * d * 0.7;
            return (
              <Animated.View
                key={i}
                style={{
                  position: 'absolute',
                  left: cx - s.size / 2,
                  top: cy - (s.streak ? s.size * 1.6 : s.size) / 2,
                  width: s.streak ? s.size * 0.5 : s.size,
                  height: s.streak ? s.size * 1.6 : s.size,
                  borderRadius: s.size,
                  backgroundColor: colors.redPen,
                  opacity: hit.interpolate({ inputRange: [0, f(10), f(420), f(620)], outputRange: [0, 1, 0.9, 0], extrapolate: 'clamp' }),
                  transform: [
                    { translateX: hit.interpolate({ inputRange: [0, f(50), f(520)], outputRange: [0, dx * 0.75, dx], extrapolate: 'clamp' }) },
                    { translateY: hit.interpolate({ inputRange: [0, f(50), f(520)], outputRange: [0, dy * 0.75, dy + s.size * 3], extrapolate: 'clamp' }) },
                    { rotate: `${(s.angle * 180) / Math.PI + 90}deg` },
                    { scale: hit.interpolate({ inputRange: [0, f(60), f(520)], outputRange: [0.3, 1, 0.7], extrapolate: 'clamp' }) },
                  ],
                }}
              />
            );
          })}

          {/* Pháo giấy rơi từ trên xuống */}
          {confetti && live.pieces.map((p, i) => (IS_WEB ? <PieceCss key={i} p={p} h={h} /> : <PieceNative key={i} p={p} h={h} />))}

          {/* Bóng đổ của con dấu: xa khi đang ở trên cao, sát lại khi chạm */}
          <Animated.View
            style={[
              styles.shadow,
              stampStyle,
              {
                opacity: Animated.multiply(fall.interpolate({ inputRange: [0, 1], outputRange: [0, 0.32] }), outOpacity),
                transform: [
                  { translateX: fall.interpolate({ inputRange: [0, 1], outputRange: [34, 6] }) },
                  { translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [38, 8] }) },
                  { scale: flightScale },
                  { rotate: tilt },
                ],
              },
            ]}
          />

          {/* Vành mực loang ra quanh con dấu */}
          {[0, 1].map((r) => (
            <Animated.View
              key={r}
              style={[
                styles.halo,
                stampStyle,
                {
                  borderRadius: 18,
                  opacity: hit.interpolate({ inputRange: [0, f(10 + r * 70), f(430 + r * 70)], outputRange: [0, 0.55, 0], extrapolate: 'clamp' }),
                  transform: [{ rotate: '-7deg' }, { scale: hit.interpolate({ inputRange: [0, f(430 + r * 70)], outputRange: [1, 1.28 + r * 0.14], extrapolate: 'clamp' }) }],
                },
              ]}
            />
          ))}

          {/* CON DẤU */}
          <Animated.View
            style={[
              stampStyle,
              {
                position: 'absolute',
                opacity: stampOpacity,
                transform: [
                  { translateY: lift },
                  { scale: flightScale },
                  { rotate: tilt },
                  { rotate: wobble },
                  { scaleX: squashX },
                  { scale: squash },
                ],
              },
            ]}
          >
            {/* bản in lệch lần hai, nhạt hơn — như dấu đóng không khớp hoàn toàn */}
            <View style={[styles.ghost, { borderWidth: Math.max(3, sw * 0.016), transform: [{ translateX: 4 }, { translateY: 3 }, { rotate: '1.1deg' }] }]} />
            <View style={[styles.outer, { borderWidth: Math.max(4, sw * 0.022) }]}>
              <View style={[styles.inner, { borderWidth: Math.max(2, sw * 0.008), margin: sw * 0.02 }]}>
                <Text style={[styles.word, { fontSize: word, lineHeight: word * 1.08 }]}>{stampWord}</Text>
                <View style={styles.bar}>
                  <Text style={[styles.sub, { fontSize: Math.max(14, sw * 0.062) }]}>{stampSub}</Text>
                </View>
              </View>
              {/* vài chấm giấy lộ ra, như mực không bám đều */}
              {specks.map((k, i) => (
                <View key={i} style={{ position: 'absolute', left: `${k.x * 94 + 2}%`, top: `${k.y * 66 + 4}%`, width: k.s, height: k.s, borderRadius: k.s, backgroundColor: colors.paper, opacity: 0.85 }} />
              ))}
            </View>
          </Animated.View>
        </>
      )}
    </View>
  );
});

const PUNCH_X = [0, 16, -14, 10, -7, 4, -2, 0];
const PUNCH_Y = [0, 10, -8, 6, -4, 2, -1, 0];

/**
 * Bao quanh cả màn hình: khi con dấu chạm, MÀN HÌNH giật mạnh rồi phình lên một nhịp ("đấm" vào máy),
 * và vẽ lớp phủ RecordSlam đè lên trên (tia sáng, sóng, khung vàng, pháo giấy toàn màn hình).
 * Chỉ áp phép biến đổi trong lúc giật để không đổi cách bố trí của các lớp "fixed" khi không có hiệu ứng.
 */
export function RecordStage({
  trigger,
  variant = 'game',
  style,
  children,
  sound,
}: {
  trigger: number;
  variant?: SlamVariant;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  sound?: SoundName|null;
}) {
  const punch = useRef(new Animated.Value(0)).current;
  const [shaking, setShaking] = useState(false);
  const fire = useCallback(() => {
    if (isOff('fx') || variant === 'game') return;
    setShaking(true);
    punch.setValue(0);
    if (IS_WEB) return;
    Animated.timing(punch, { toValue: 1, duration: 620, easing: Easing.linear, useNativeDriver: true }).start(() => setShaking(false));
  }, [punch, variant]);
  const k = variant === 'result' ? 1.1 : 1;
  const tx = punch.interpolate({ inputRange: STOPS, outputRange: PUNCH_X.map((v) => v * k) });
  const ty = punch.interpolate({ inputRange: STOPS, outputRange: PUNCH_Y.map((v) => v * k) });
  const zoom = punch.interpolate({ inputRange: [0, 0.05, 0.3, 1], outputRange: [1, 1.045, 1.012, 1] });
  const stageMotion = useWebMotion(shaking ? trigger : null, STOPS.map((offset,i)=>({offset,transform:`translate(${PUNCH_X[i]*k}px,${PUNCH_Y[i]*k}px)`})),{duration:620});
  useEffect(()=>{ if (!IS_WEB || !shaking) return; const timer=setTimeout(()=>setShaking(false),620); return()=>clearTimeout(timer); },[shaking]);
  return (
    <View style={[{ flex: 1, overflow: 'hidden' }, style]}>
      <Animated.View ref={stageMotion} style={[{ flex: 1 }, !IS_WEB && shaking && { transform: [{ translateX: tx }, { translateY: ty }, { scale: zoom }] }]}>
        {children}
      </Animated.View>
      <RecordSlam trigger={trigger} variant={variant} onImpact={fire} sound={sound} />
    </View>
  );
}

const INK = colors.redPen;

/** Web: giữ con dấu VÃI và pháo giấy, giao chuyển động cho Safari thay vì hàng chục node Animated. */
function RecordSlamWeb({ trigger, variant = 'game', onImpact,word:stampWord='VÃI!',sub:stampSub='KỶ LỤC MỚI',sound='vai',impactSound }: SlamProps) {
  const { width:w, height:h } = useWindowDimensions();
  const big = variant === 'result', T = big ? 2700 : 1800, total = SLAM_DROP_MS+T;
  const [burst,setBurst] = useState<{id:number;splat:Splat[];pieces:Piece[]} | null>(null);
  const impact = useRef(onImpact); impact.current = onImpact;
  useEffect(()=>{
    if (!trigger || isOff('fx')) return;
    setBurst({id:trigger,splat:makeSplat().slice(0,w<768?8:16),pieces:makePieces().slice(0,w<768?24:46)});
    if(sound)play(sound);
    const timers=[setTimeout(()=>{haptic('smash');if(impactSound)play(impactSound);impact.current?.();},SLAM_DROP_MS),setTimeout(()=>setBurst(null),total+120)];
    return()=>timers.forEach(clearTimeout);
  },[trigger]);
  if (!burst) return null;
  const sw = Math.min(w*(big?0.86:0.78),big?520:380),sh=sw*0.5,cx=w/2,cy=big?h*0.36:Math.max(sh/2+56,h*0.165),word=sw*0.3,reach=Math.max(w,h);
  const stampStyle={left:cx-sw/2,top:cy-sh/2,width:sw,height:sh};
  const at=(ms:number)=>Math.min(1,(SLAM_DROP_MS+ms)/total);
  const hitOptions={duration:800,delay:SLAM_DROP_MS,easing:'ease-out'};
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill,{position:'fixed',zIndex:60} as unknown as ViewStyle]}>
    <WebMotionView motionKey={burst.id} options={hitOptions} frames={[{opacity:0},{opacity:0.75,offset:0.05},{opacity:0}]} style={[StyleSheet.absoluteFill,styles.frame,{opacity:0}]} />
    <WebMotionView motionKey={burst.id} options={{...hitOptions,duration:190}} frames={[{opacity:0.35},{opacity:0}]} style={[StyleSheet.absoluteFill,styles.flash,{opacity:0}]} />
    {[0,1].map(r=><WebMotionView key={`r${r}`} motionKey={burst.id} options={{...hitOptions,delay:SLAM_DROP_MS+r*80}} frames={[
      {opacity:0.8,transform:'scale(0.1)'},{opacity:0,transform:`scale(${reach/85})`},
    ]} style={[styles.ring,r===1&&styles.ringInk,{left:cx-60,top:cy-60,opacity:0}]} />)}
    {burst.splat.map((s,i)=><WebMotionView key={`s${i}`} motionKey={burst.id} options={{...hitOptions,duration:600}} frames={[
      {opacity:0,transform:'scale(0.3)'},{opacity:1,offset:0.1},
      {opacity:0,transform:`translate(${Math.cos(s.angle)*s.dist*sw}px,${Math.sin(s.angle)*s.dist*sw*0.7+s.size*3}px) scale(0.7)`},
    ]} style={{position:'absolute',left:cx-s.size/2,top:cy-s.size/2,width:s.size,height:s.size,borderRadius:s.size,backgroundColor:INK,opacity:0}} />)}
    {burst.pieces.map((p,i)=><WebMotionView key={`p${i}`} motionKey={burst.id} options={{duration:p.dur,delay:SLAM_DROP_MS+p.delay,easing:'ease-out'}} frames={[
      {opacity:1,transform:'translate(0,0) rotate(0deg)'},{opacity:1,offset:0.85},{opacity:0,transform:`translate(${p.sway}px,${h+60}px) rotate(${p.rot}deg)`},
    ]} style={{position:'absolute',left:`${p.x*100}%`,top:-30,width:p.w,height:p.h,borderRadius:2,backgroundColor:p.color,opacity:0}} />)}
    <WebMotionView motionKey={burst.id} options={{duration:total,easing:'linear'}} frames={[
      {opacity:0,transform:'translateY(-35px) rotate(-22deg) scale(2.8)'},
      {opacity:1,transform:'translateY(0) rotate(-7deg) scale(1)',offset:SLAM_DROP_MS/total},
      {opacity:1,transform:'translateY(7px) rotate(-4deg) scale(1.1,0.9)',offset:at(70)},
      {opacity:1,transform:'translateY(0) rotate(-8deg) scale(0.97,1.05)',offset:at(150)},
      {opacity:1,transform:'translateY(0) rotate(-7deg) scale(1)',offset:at(300)},
      {opacity:1,offset:at(T-380)},{opacity:0,transform:'translateY(-18px) rotate(-7deg) scale(1)'},
    ]} style={[stampStyle,{position:'absolute',opacity:0}]}>
      <View style={[styles.ghost,{borderWidth:Math.max(3,sw*0.016),transform:[{translateX:4},{translateY:3},{rotate:'1.1deg'}]}]} />
      <View style={[styles.outer,{borderWidth:Math.max(4,sw*0.022)}]}><View style={[styles.inner,{borderWidth:Math.max(2,sw*0.008),margin:sw*0.02}]}>
        <Text style={[styles.word,{fontSize:word,lineHeight:word*1.08}]}>{stampWord}</Text>
        <View style={styles.bar}><Text style={[styles.sub,{fontSize:Math.max(14,sw*0.062)}]}>{stampSub}</Text></View>
      </View></View>
    </WebMotionView>
  </View>;
}
const styles = StyleSheet.create({
  frame: { borderWidth: 16, borderColor: colors.highlighter },
  frameInner: { margin: 16, borderWidth: 3, borderColor: INK },
  flash: { backgroundColor: '#FFFFFF' },
  wash: { backgroundColor: colors.highlighter },
  ray: { position: 'absolute', left: -7, width: 14, backgroundColor: colors.highlighter },
  ring: { position: 'absolute', width: 120, height: 120, borderRadius: 60, borderWidth: 8, borderColor: colors.highlighter },
  ringInk: { borderWidth: 3, borderColor: colors.ink },
  shadow: { position: 'absolute', borderRadius: 18, backgroundColor: colors.ink },
  halo: { position: 'absolute', borderWidth: 5, borderColor: INK },
  ghost: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, borderRadius: 18, borderColor: INK, opacity: 0.35 },
  outer: { flex: 1, borderRadius: 18, borderColor: INK, backgroundColor: 'rgba(238,242,247,0.94)', overflow: 'hidden' },
  inner: { flex: 1, borderRadius: 12, borderColor: INK, alignItems: 'center', justifyContent: 'center' },
  word: {
    fontWeight: '900',
    color: INK,
    letterSpacing: -2,
    textShadowColor: 'rgba(214,54,47,0.45)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
  bar: { backgroundColor: INK, paddingHorizontal: 14, paddingVertical: 1, borderRadius: 6, marginTop: 1 },
  sub: { fontWeight: '900', color: colors.paper, letterSpacing: 1.5 },
});
