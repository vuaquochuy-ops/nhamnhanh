import { View } from 'react-native';
import { Text } from '../i18n/ui';
import {t} from '../i18n/core';
import {useLanguage} from '../i18n/store';
import { memo, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet } from 'react-native';
import { SPEED_TIERS } from '../engine/speed';
import { colors } from '../theme';
import { webLayer } from './webLayer';
import { WebMotionView } from './useWebMotion';
const IS_WEB = Platform.OS === 'web';

/** Thời gian chữ NGU rơi từ trên xuống tới lúc chạm đất (ms) */
export const DROP_MS = 240;

interface Props {
  /** Tăng lên mỗi lần cần "đập đất" */
  trigger: number;
  /** Đổi giá trị (câu mới) thì dọn sạch vết nứt */
  clearKey: string;
  /** Điểm chạm đất, tính trong khung của khối câu hỏi */
  originX: number;
  originY: number;
  big?: boolean;
}

interface Seg {
  x: number;
  y: number;
  len: number;
  angle: number;
  thick: number;
  /** Đoạn thứ mấy trong vết nứt (để hiện dần) */
  step: number;
}

interface Chunk {
  dx: number;
  peak: number;
  end: number;
  rot: number;
  size: number;
  dark: boolean;
}

interface Puff {
  dx: number;
  dy: number;
  size: number;
}

const STEPS = 3;
const NGU = SPEED_TIERS[SPEED_TIERS.length - 1].short;

/** Sinh ngẫu nhiên các vết nứt toả ra từ điểm chạm (chỉ để trang trí, không cần theo seed) */
function makeCracks(k: number): Seg[] {
  const segs: Seg[] = [];
  const count = 8;
  for (let c = 0; c < count; c++) {
    // Phần lớn toả ngang và xuống dưới (như mặt đất), vài vết ngắn vọt lên trên
    const up = c >= count - 2;
    let angle = up
      ? -90 + (Math.random() - 0.5) * 100
      : -15 + (c / (count - 3)) * 210 + (Math.random() - 0.5) * 30;
    let x = 0;
    let y = 0;
    for (let s = 0; s < STEPS; s++) {
      const len = (up ? 12 + Math.random() * 18 : 22 + Math.random() * 38) * k;
      angle += (Math.random() - 0.5) * 50;
      const rad = (angle * Math.PI) / 180;
      const nx = x + Math.cos(rad) * len;
      const ny = y + Math.sin(rad) * len;
      segs.push({ x: (x + nx) / 2, y: (y + ny) / 2, len, angle, thick: (3.4 - s * 0.9) * Math.sqrt(k), step: s });
      // Thỉnh thoảng rẽ nhánh
      if (s === 1 && Math.random() < 0.5) {
        const ba = angle + (Math.random() < 0.5 ? -1 : 1) * (35 + Math.random() * 30);
        const br = (ba * Math.PI) / 180;
        const bl = (12 + Math.random() * 20) * k;
        segs.push({
          x: nx + (Math.cos(br) * bl) / 2,
          y: ny + (Math.sin(br) * bl) / 2,
          len: bl,
          angle: ba,
          thick: 1.4 * Math.sqrt(k),
          step: 2,
        });
      }
      x = nx;
      y = ny;
    }
  }
  return segs;
}

function makeChunks(k: number): Chunk[] {
  return Array.from({ length: 16 }, () => ({
    dx: (Math.random() - 0.5) * 360 * k,
    peak: -(40 + Math.random() * 110) * k,
    end: (20 + Math.random() * 70) * k,
    rot: (Math.random() - 0.5) * 1080,
    size: (5 + Math.random() * 9) * Math.sqrt(k),
    dark: Math.random() < 0.45,
  }));
}

function makePuffs(k: number): Puff[] {
  return Array.from({ length: 7 }, (_, i) => ({
    dx: (i - 3) * 26 * k + (Math.random() - 0.5) * 20,
    dy: -(Math.random() * 26) * k,
    size: (34 + Math.random() * 30) * k,
  }));
}

/**
 * Hiệu ứng "Hulk đập đất" khi thanh tốc độ rơi xuống mức NGU:
 * chữ NGU khổng lồ lao xuống → bẹp lại khi chạm đất → nứt đất, mảnh vỡ văng, bụi bốc lên.
 * (Rung màn hình, tiếng "RẦM" và rung điện thoại do khối câu hỏi lo, đúng lúc chạm đất.)
 */
export const GroundSmash = memo(function GroundSmash({ trigger, clearKey, originX, originY, big }: Props) {
  useLanguage();
  const k = big ? 1.6 : 1;
  const drop = useRef(new Animated.Value(0)).current;
  const squash = useRef(new Animated.Value(0)).current;
  const crack = useRef(new Animated.Value(0)).current;
  const crackFade = useRef(new Animated.Value(0)).current;
  const debris = useRef(new Animated.Value(0)).current;
  const dust = useRef(new Animated.Value(0)).current;
  const word = useRef(new Animated.Value(0)).current;
  const previousClearKey=useRef(clearKey);
  const [shape, setShape] = useState<{ cracks: Seg[]; chunks: Chunk[]; puffs: Puff[] } | null>(null);

  useEffect(() => {
    if (IS_WEB || trigger === 0) return;
    setShape({ cracks: makeCracks(k), chunks: makeChunks(k), puffs: makePuffs(k) });
    [drop, squash, crack, debris, dust].forEach((v) => v.setValue(0));
    crackFade.setValue(1);
    word.setValue(1);

    const animation=Animated.sequence([
      // Rơi xuống, càng lúc càng nhanh
      Animated.timing(drop, { toValue: 1, duration: DROP_MS, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      // Chạm đất: mọi thứ bung ra cùng lúc
      Animated.parallel([
        Animated.timing(squash, { toValue: 1, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(crack, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(debris, { toValue: 1, duration: 800, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(dust, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.sequence([
          Animated.delay(650),
          Animated.timing(word, { toValue: 0, duration: 280, useNativeDriver: true }),
        ]),
      ]),
    ]);
    animation.start();
    return () => animation.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);

  // Sang câu mới: vết nứt mờ đi
  useEffect(() => {
    // Group timeout mounts with trigger=1. The initial key is not a new question.
    if (previousClearKey.current===clearKey) return;
    previousClearKey.current=clearKey;
    if (IS_WEB) return;
    const animation=Animated.parallel([
      Animated.timing(crackFade, { toValue: 0, duration: 220, useNativeDriver: true }),
      Animated.timing(word, { toValue: 0, duration: 150, useNativeDriver: true }),
    ]);
    animation.start();
    return () => animation.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearKey]);

  const fontSize = (big ? 120 : 76) * Math.min(1,3/t(NGU).length);

  if (IS_WEB) return <GroundSmashWeb trigger={trigger} clearKey={clearKey} originX={originX} originY={originY} big={big} />;

  if (!shape) return null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* Hố lõm dưới chân */}
      <Animated.View
        style={[
          styles.dent,
          {
            left: originX - 70 * k,
            top: originY - 9 * k,
            width: 140 * k,
            height: 18 * k,
            opacity: Animated.multiply(crackFade, crack.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.35, 0.28] })),
            transform: [{ scaleX: crack.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) }],
          },
        ]}
      />

      {/* Vết nứt */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: crackFade }]}>
        {shape.cracks.map((s, i) => {
          const from = s.step / STEPS;
          const to = (s.step + 1) / STEPS;
          return (
            <Animated.View
              key={i}
              style={[
                styles.seg,
                {
                  left: originX + s.x - s.len / 2,
                  top: originY + s.y - s.thick / 2,
                  width: s.len,
                  height: s.thick,
                  opacity: crack.interpolate({ inputRange: [from, to], outputRange: [0, 1], extrapolate: 'clamp' }),
                  transform: [
                    { rotate: `${s.angle}deg` },
                    { scaleX: crack.interpolate({ inputRange: [from, to], outputRange: [0, 1], extrapolate: 'clamp' }) },
                  ],
                },
              ]}
            />
          );
        })}
      </Animated.View>

      {/* Bụi */}
      {shape.puffs.map((p, i) => (
        <Animated.View
          key={`d${i}`}
          style={[
            styles.puff,
            {
              left: originX + p.dx - p.size / 2,
              top: originY + p.dy - p.size / 2,
              width: p.size,
              height: p.size,
              borderRadius: p.size / 2,
              opacity: dust.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.45, 0] }),
              transform: [
                { translateY: dust.interpolate({ inputRange: [0, 1], outputRange: [0, -24 * k] }) },
                { scale: dust.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1.9] }) },
              ],
            },
          ]}
        />
      ))}

      {/* Mảnh vỡ văng ra theo đường vòng cung */}
      {shape.chunks.map((c, i) => (
        <Animated.View
          key={`c${i}`}
          style={[
            styles.chunk,
            c.dark && styles.chunkDark,
            {
              left: originX - c.size / 2,
              top: originY - c.size / 2,
              width: c.size,
              height: c.size,
              opacity: debris.interpolate({ inputRange: [0, 0.05, 0.75, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateX: debris.interpolate({ inputRange: [0, 1], outputRange: [0, c.dx] }) },
                { translateY: debris.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, c.peak, c.end] }) },
                { rotate: debris.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${c.rot}deg`] }) },
              ],
            },
          ]}
        />
      ))}

      {/* Chữ NGU khổng lồ */}
      <Animated.View
        style={[
          styles.wordWrap,
          {
            left: originX - 200,
            top: originY - fontSize * 1.05,
            opacity: word,
            transform: [
              { translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [-420 * k, 0] }) },
              { translateY: squash.interpolate({ inputRange: [0, 0.18, 0.5, 1], outputRange: [0, fontSize * 0.2, -fontSize * 0.04, 0] }) },
              { scaleY: squash.interpolate({ inputRange: [0, 0.18, 0.5, 1], outputRange: [1.15, 0.58, 1.08, 1] }) },
              { scaleX: squash.interpolate({ inputRange: [0, 0.18, 0.5, 1], outputRange: [0.9, 1.35, 0.96, 1] }) },
              { rotate: '-4deg' },
            ],
          },
        ]}
      >
        <Text style={[styles.word, { fontSize, lineHeight: fontSize * 1.05 }]}>{NGU}</Text>
      </Animated.View>
    </View>
  );
});

/** Chữ, nứt và bụi chạy ở trình duyệt; câu mới gỡ cả đợt cũ ngay, không giành luồng nhập. */
function GroundSmashWeb({ trigger, clearKey, originX: x, originY: y, big }: Props) {
  const [burst, setBurst] = useState<{ id: number; question: string; cracks: Seg[]; chunks: Chunk[]; puffs: Puff[] } | null>(null);
  useLanguage();
  const k = big ? 1.6 : 1, fontSize = (big ? 120 : 76) * Math.min(1,3/t(NGU).length);
  useEffect(() => {
    if (!trigger) return;
    setBurst({ id: trigger, question: clearKey, cracks: makeCracks(k), chunks: makeChunks(k).slice(0, big ? 16 : 8), puffs: makePuffs(k).slice(0, big ? 7 : 4) });
    const timer = setTimeout(() => setBurst(null), 1500);
    return () => clearTimeout(timer);
  }, [trigger]);
  if (!burst || burst.question !== clearKey) return null;
  const options = { duration: 1000, delay: DROP_MS, easing: 'ease-out' };
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <WebMotionView motionKey={trigger} options={options} frames={[
      { opacity: 0, transform: 'scaleX(0.2)' }, { opacity: 0.28, transform: 'scaleX(1)', offset: 0.26 }, { opacity: 0 },
    ]} style={[styles.dent, { left: x-70*k, top: y-9*k, width: 140*k, height: 18*k, opacity: 0 }]} />
    {burst.cracks.map((s,i)=><WebMotionView key={i} motionKey={trigger} options={{ ...options, delay: DROP_MS+s.step*60 }} frames={[
      { opacity: 0, transform: `rotate(${s.angle}deg) scaleX(0)` }, { opacity: 0.9, transform: `rotate(${s.angle}deg) scaleX(1)`, offset: 0.2 }, { opacity: 0 },
    ]} style={[styles.seg, { left:x+s.x-s.len/2, top:y+s.y-s.thick/2, width:s.len, height:s.thick, opacity:0 }]} />)}
    {burst.puffs.map((p,i)=><WebMotionView key={`p${i}`} motionKey={trigger} options={options} frames={[
      { opacity:0, transform:'scale(0.3)' }, { opacity:0.3, offset:0.15 }, { opacity:0, transform:`translateY(${-24*k}px) scale(1.6)` },
    ]} style={[styles.puff,{ left:x+p.dx-p.size/2, top:y+p.dy-p.size/2, width:p.size, height:p.size, borderRadius:p.size/2, opacity:0 }]} />)}
    {burst.chunks.map((c,i)=><WebMotionView key={`c${i}`} motionKey={trigger} options={{ ...options,duration:800 }} frames={[
      { opacity:0, transform:'translate(0,0) rotate(0deg)' }, { opacity:1, offset:0.05 },
      { opacity:1, transform:`translate(${c.dx*0.4}px,${c.peak}px) rotate(${c.rot*0.4}deg)`, offset:0.4 },
      { opacity:0, transform:`translate(${c.dx}px,${c.end}px) rotate(${c.rot}deg)` },
    ]} style={[styles.chunk,c.dark&&styles.chunkDark,{ left:x-c.size/2,top:y-c.size/2,width:c.size,height:c.size,opacity:0 }]} />)}
    <WebMotionView motionKey={trigger} options={{duration:DROP_MS+930,easing:'ease-in'}} frames={[
      { opacity:1, transform:`translateY(${-420*k}px) rotate(-4deg)` },
      { opacity:1, transform:'translateY(0) rotate(-4deg)',offset:DROP_MS/(DROP_MS+930) },
      { opacity:1, transform:`translateY(${fontSize*0.15}px) rotate(-4deg) scale(1.2,0.65)`,offset:0.28 },
      { opacity:1, transform:'translateY(0) rotate(-4deg) scale(1)',offset:0.45 }, { opacity:1,offset:0.76 }, { opacity:0 },
    ]} style={[styles.wordWrap,{left:x-200,top:y-fontSize*1.05,opacity:0}]}><Text style={[styles.word,{fontSize,lineHeight:fontSize*1.05}]}>{NGU}</Text></WebMotionView>
  </View>;
}

const styles = StyleSheet.create({
  dent: { position: 'absolute', borderRadius: 999, backgroundColor: colors.ink },
  seg: { position: 'absolute', backgroundColor: colors.ink, borderRadius: 2, opacity: 0.9 },
  puff: { position: 'absolute', backgroundColor: colors.inkSoft },
  chunk: { position: 'absolute', backgroundColor: colors.paper, borderWidth: 1.5, borderColor: colors.ink, borderRadius: 2 },
  chunkDark: { backgroundColor: colors.ink },
  wordWrap: { position: 'absolute', width: 400, alignItems: 'center' },
  word: {
    fontWeight: '900',
    color: colors.redPen,
    letterSpacing: -2,
    textShadowColor: colors.ink,
    textShadowOffset: { width: 5, height: 5 },
    textShadowRadius: 0,
  },
});
