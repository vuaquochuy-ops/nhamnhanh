import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const TOTAL = 990;
const NAVY = '#0e1730';
const INK = '#1d2b4d';
const YELLOW = '#ffe45c';
const RED = '#d93a31';
const FONT = '"Arial Black","Helvetica Neue",Arial,sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

// phone mockup geometry
const PW = 640, PH = Math.round(640 * 2868 / 1320), PX = (1080 - PW) / 2, PY = 270;
const SLOT = {x: PX + 0.83 * PW, y: PY + 0.25 * PH}; // icon slot on the iPhone home screen
const FLY0 = 90, FLY1 = 130; // icon flies into the phone
const V0 = 95; // iPhone video starts
const TAP = V0 + 38, OPEN = V0 + 46;
const PHONE_END = 548, IPAD0 = 530;

const Grid: React.FC<{opacity?: number}> = ({opacity = 0.07}) => (
  <AbsoluteFill style={{backgroundImage: `linear-gradient(rgba(255,255,255,${opacity}) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,${opacity}) 1px, transparent 1px)`, backgroundSize: '64px 64px'}} />
);

const Caption: React.FC<{text: string; from: number; to: number; y?: number; color?: string; size?: number}> = ({text, from, to, y = 1630, color = '#fff', size = 74}) => {
  const f = useCurrentFrame();
  const inn = ease(interpolate(f, [from, from + 14], [0, 1], clamp));
  const out = interpolate(f, [to - 8, to], [1, 0], clamp);
  if (f < from || f > to) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: y, textAlign: 'center', fontFamily: FONT, fontSize: size, lineHeight: 1.08, color, opacity: inn * out, transform: `translateY(${(1 - inn) * 40}px)`, textShadow: '0 6px 30px rgba(0,0,0,.55)'}}>{text}</div>
  );
};

const Icon: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <Img src={staticFile('icon.png')} style={{width: size, height: size, borderRadius: size * 0.225, boxShadow: '0 30px 80px rgba(0,0,0,.45)', ...style}} />
);

// ---------- Scene 1+2: icon drop -> flies into phone ----------
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const GROUND = 880;
  const fall = interpolate(f, [0, 28], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  let y = -340 + (GROUND + 340) * fall;
  let sx = 1, sy = 1;
  if (f >= 28) {
    const b1 = interpolate(f, [28, 42, 56], [0, 1, 0], clamp);
    const b2 = interpolate(f, [56, 64, 72], [0, 1, 0], clamp);
    y = GROUND - 150 * Math.sin(b1 * Math.PI / 2) * (f < 56 ? 1 : 0) - 40 * Math.sin(b2 * Math.PI / 2) * (f >= 56 ? 1 : 0);
    const sq = interpolate(f, [28, 31, 38], [0.78, 0.78, 1], clamp);
    if (f < 38) { sy = sq; sx = 1 + (1 - sq) * 0.7; }
  }
  const shake = f >= 28 && f < 38 ? Math.sin(f * 4) * (38 - f) * 1.2 : 0;
  const ring = interpolate(f, [28, 58], [0, 1], clamp);
  // flight into phone
  const p = ease(interpolate(f, [FLY0, FLY1], [0, 1], clamp));
  const size = 300 + (94 - 300) * p;
  const cx = 540 + (SLOT.x - 540) * p, cy = y + 150 + (SLOT.y - (GROUND + 150)) * p + (f < FLY0 ? 0 : 0);
  const iconY = f < FLY0 ? y + 150 : (GROUND - 0 + 150) + (SLOT.y - (GROUND + 150)) * p;
  const arrived = f >= FLY1 + 2;
  const tapScale = f >= TAP && f < OPEN ? 0.9 : 1;
  const textIn = ease(interpolate(f, [42, 58], [0, 1], clamp));
  const textOut = interpolate(f, [FLY0 - 6, FLY0 + 8], [1, 0], clamp);
  const bgOut = interpolate(f, [FLY0, FLY1 + 20], [1, 0.0], clamp);
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${-shake * 0.6}px)`}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #1b2c58 0%, ${NAVY} 60%)`}} />
      <Grid opacity={0.06} />
      {/* ground shadow */}
      <div style={{position: 'absolute', left: 540 - 170, top: GROUND + 330, width: 340, height: 40, borderRadius: '50%', background: 'rgba(0,0,0,.45)', filter: 'blur(14px)', opacity: f >= 14 ? 1 : 0, transform: `scale(${1 - (GROUND - y) / 900})`}} />
      {/* shockwave */}
      {f >= 28 && f < 60 && <div style={{position: 'absolute', left: 540 - 300, top: GROUND + 340 - 90, width: 600, height: 180, borderRadius: '50%', border: `6px solid ${YELLOW}`, opacity: 1 - ring, transform: `scale(${0.4 + ring * 3.2})`}} />}
      <div style={{position: 'absolute', left: 0, right: 0, top: GROUND + 430, textAlign: 'center', fontFamily: FONT, fontSize: 130, color: '#fff', opacity: textIn * textOut, transform: `scale(${1.35 - 0.35 * textIn})`, letterSpacing: -2}}>
        NHẨM <span style={{color: YELLOW}}>NHANH</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: GROUND + 590, textAlign: 'center', fontFamily: FONT, fontSize: 46, color: '#b9c6e8', opacity: textIn * textOut}}>Nhẩm tí cho đỡ thối não.</div>
    </AbsoluteFill>
  );
};


const IconLayer: React.FC = () => {
  const f = useCurrentFrame();
  const GROUND = 880;
  const fall = interpolate(f, [0, 28], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  let y = -340 + (GROUND + 340) * fall;
  let sx = 1, sy = 1;
  if (f >= 28) {
    const b1 = interpolate(f, [28, 42, 56], [0, 1, 0], clamp);
    const b2 = interpolate(f, [56, 64, 72], [0, 1, 0], clamp);
    y = GROUND - 150 * Math.sin(b1 * Math.PI / 2) * (f < 56 ? 1 : 0) - 40 * Math.sin(b2 * Math.PI / 2) * (f >= 56 ? 1 : 0);
    const sq = interpolate(f, [28, 31, 38], [0.78, 0.78, 1], clamp);
    if (f < 38) { sy = sq; sx = 1 + (1 - sq) * 0.7; }
  }
  const shake = f >= 28 && f < 38 ? Math.sin(f * 4) * (38 - f) * 1.2 : 0;
  const p = ease(interpolate(f, [FLY0, FLY1], [0, 1], clamp));
  const size = 300 + (94 - 300) * p;
  const cx = 540 + (SLOT.x - 540) * p;
  const cy = (GROUND + 150) + (SLOT.y - (GROUND + 150)) * p;
  const tapScale = f >= TAP && f < OPEN ? 0.9 : 1;
  const arrived = f >= OPEN;
  if (arrived) return null;
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${-shake * 0.6}px)`}}>
      <div style={{position: 'absolute', left: (f < FLY0 ? 540 : cx) - size / 2, top: (f < FLY0 ? y + 150 : cy) - size / 2, transform: `scale(${sx * tapScale}, ${sy * tapScale})`}}>
        <Icon size={size} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 3: iPhone ----------
const Phone: React.FC = () => {
  const f = useCurrentFrame();
  const rise = ease(interpolate(f, [FLY0 - 20, FLY0 + 14], [0, 1], clamp));
  const exitP = ease(interpolate(f, [PHONE_END - 22, PHONE_END], [0, 1], clamp));
  const ty = (1 - rise) * 2700 + exitP * 1700;
  const rot = exitP * -8;
  const ripple = interpolate(f, [TAP, TAP + 18], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: PX - 18, top: PY - 18, width: PW + 36, height: PH + 36, borderRadius: 100, background: '#161a24', border: '3px solid #3a4258', boxShadow: '0 60px 140px rgba(0,0,0,.6), inset 0 0 0 2px #0a0d14', transform: `translateY(${ty}px) rotate(${rot}deg)`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 18, top: 18, width: PW, height: PH, borderRadius: 84, overflow: 'hidden', background: '#000'}}>
          <Sequence from={V0} durationInFrames={225} layout="none">
            <OffthreadVideo src={staticFile('iphone_a.mp4')} style={{width: PW, height: PH, objectFit: 'cover'}} />
          </Sequence>
          <Sequence from={V0 + 225} durationInFrames={120} layout="none">
            <OffthreadVideo src={staticFile('iphone_b.mp4')} style={{width: PW, height: PH, objectFit: 'cover'}} />
          </Sequence>
          <Sequence from={V0 + 345} durationInFrames={110} layout="none">
            <OffthreadVideo src={staticFile('iphone_c.mp4')} style={{width: PW, height: PH, objectFit: 'cover'}} />
          </Sequence>
          {f >= TAP && f < TAP + 18 && <div style={{position: 'absolute', left: 0.83 * PW - 60, top: 0.25 * PH - 60, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,.55)', opacity: 1 - ripple, transform: `scale(${0.4 + ripple * 1.6})`}} />}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 4: iPad POV ----------
const Pov: React.FC<{src: string; dur: number; zoom?: [number, number]}> = ({src, dur, zoom = [1.0, 1.06]}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur], zoom, clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 62%'}}>
        <OffthreadVideo src={staticFile(src)} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 58%, rgba(0,0,0,0) 38%, rgba(5,8,18,.78) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(5,8,18,.85) 0%, rgba(5,8,18,0) 24%, rgba(5,8,18,0) 70%, rgba(5,8,18,.8) 100%)'}} />
    </AbsoluteFill>
  );
};

const Flash: React.FC<{at: number; len?: number}> = ({at, len = 8}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + len], [0, 0.9, 0], clamp);
  return <AbsoluteFill style={{background: '#fff', opacity: o, pointerEvents: 'none'}} />;
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 11, stiffness: 120}});
  const t = ease(interpolate(f, [12, 30], [0, 1], clamp));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, #1b2c58 0%, ${NAVY} 62%)`}} />
      <Grid opacity={0.06} />
      <div style={{position: 'absolute', left: 540 - 190, top: 560, transform: `scale(${pop})`}}><Icon size={380} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1010, textAlign: 'center', fontFamily: FONT, fontSize: 118, color: '#fff', opacity: t, transform: `translateY(${(1 - t) * 30}px)`}}>NHẨM <span style={{color: YELLOW}}>NHANH</span></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1170, textAlign: 'center', fontFamily: FONT, fontSize: 58, color: '#fff', opacity: t}}>60 giây. Bạn lớp mấy?</div>
      <div style={{position: 'absolute', left: 240, right: 240, top: 1310, height: 110, borderRadius: 55, background: YELLOW, color: INK, fontFamily: FONT, fontSize: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: t, transform: `translateY(${(1 - t) * 30}px)`}}>Có trên App Store</div>
    </AbsoluteFill>
  );
};

export const Promo: React.FC = () => {
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <Sequence from={0} durationInFrames={PHONE_END + 10}><Intro /></Sequence>
      <Sequence from={0} durationInFrames={PHONE_END + 10}><Phone /></Sequence>
      <Sequence from={0} durationInFrames={PHONE_END}><IconLayer /></Sequence>
      {/* iPhone captions */}
      <Sequence from={0} durationInFrames={PHONE_END}>
        <Caption text="Bấm vào." from={TAP - 6} to={OPEN + 20} y={150} size={90} />
        <Caption text="Nước Rút · 20 câu" from={V0 + 52} to={V0 + 100} y={150} size={72} />
        <Caption text="Combo ×19" from={V0 + 255} to={V0 + 345} y={150} size={90} color={YELLOW} />
        <Caption text="Thủ khoa." from={V0 + 355} to={PHONE_END - 22} y={150} size={96} color={YELLOW} />
      </Sequence>
      {/* iPad */}
      <Sequence from={IPAD0 + 22} durationInFrames={100}>
        <Pov src="ipad1.mp4" dur={100} />
        <Caption text="Rồi lên iPad. Viết bằng Pencil." from={6} to={70} y={1560} size={62} />
      </Sequence>
      <Sequence from={IPAD0 + 122} durationInFrames={110}>
        <Pov src="ipad2.mp4" dur={110} zoom={[1.0, 1.08]} />
        <Caption text="Leo Tháp. Sai 3 lần là hết." from={4} to={60} y={1560} size={66} />
      </Sequence>
      <Sequence from={IPAD0 + 232} durationInFrames={120}>
        <Pov src="ipad3.mp4" dur={120} zoom={[1.0, 1.12]} />
        <Caption text="Tầng 6 · hơn 73% người chơi" from={20} to={112} y={1560} size={62} color={YELLOW} />
      </Sequence>
      <Flash at={IPAD0 + 20} />
      <Flash at={IPAD0 + 232} len={10} />
      <Sequence from={IPAD0 + 352} durationInFrames={TOTAL - (IPAD0 + 352)}><EndCard /></Sequence>
    </AbsoluteFill>
  );
};
