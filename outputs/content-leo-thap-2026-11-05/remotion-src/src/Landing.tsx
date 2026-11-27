import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {ScaredIcon} from './Scared';

const NAVY = '#1d2b4d';
const YELLOW = '#ffe45c';
const FONT = 'SFPro, -apple-system, sans-serif';

// pseudo-random
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const Tile: React.FC<{size: number; fill: string; symbol: 'x' | 'plus'; rotate: number}> = ({size, fill, symbol, rotate}) => {
  const s = size, r = s * 0.24, sw = s * 0.075, depth = s * 0.07;
  const arm = s * 0.27, thick = s * 0.17;
  const cx = s / 2, cy = s / 2;
  const sym = symbol === 'plus'
    ? <g stroke={NAVY} strokeWidth={thick} strokeLinecap="round"><line x1={cx - arm} y1={cy} x2={cx + arm} y2={cy} /><line x1={cx} y1={cy - arm} x2={cx} y2={cy + arm} /></g>
    : <g stroke={NAVY} strokeWidth={thick} strokeLinecap="round"><line x1={cx - arm * 0.8} y1={cy - arm * 0.8} x2={cx + arm * 0.8} y2={cy + arm * 0.8} /><line x1={cx + arm * 0.8} y1={cy - arm * 0.8} x2={cx - arm * 0.8} y2={cy + arm * 0.8} /></g>;
  return (
    <svg width={s + sw * 2} height={s + sw * 2 + depth} viewBox={`${-sw} ${-sw} ${s + sw * 2} ${s + sw * 2 + depth}`} style={{transform: `rotate(${rotate}deg)`, overflow: 'visible'}}>
      <rect x={0} y={depth} width={s} height={s} rx={r} fill={NAVY} stroke={NAVY} strokeWidth={sw} />
      <rect x={0} y={0} width={s} height={s} rx={r} fill={fill} stroke={NAVY} strokeWidth={sw} />
      <rect x={s * 0.08} y={s * 0.06} width={s * 0.5} height={s * 0.1} rx={s * 0.05} fill="rgba(255,255,255,.35)" />
      {sym}
    </svg>
  );
};

export const Landing: React.FC<{withText?: boolean}> = ({withText = true}) => {
  const W = 1080, H = 1350;
  const IX = 540, IY = 1010; // impact point on screen
  // cracks (in screen space, flattened ellipse to fake perspective)
  const cracks = Array.from({length: 22}, (_, i) => {
    const a = (i / 22) * Math.PI * 2 + rnd(i) * 0.25;
    const len = 180 + rnd(i + 50) * 420;
    const pts: string[] = [];
    let x = 0, y = 0;
    const steps = 6;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const jitter = (rnd(i * 13 + k) - 0.5) * 50 * t;
      x = Math.cos(a) * len * t + Math.cos(a + Math.PI / 2) * jitter;
      y = (Math.sin(a) * len * t + Math.sin(a + Math.PI / 2) * jitter) * 0.32;
      pts.push(`${IX + x},${IY + y}`);
    }
    return {pts: pts.join(' '), w: 14 - rnd(i + 9) * 7};
  });
  const debris = Array.from({length: 26}, (_, i) => {
    const side = rnd(i + 3) < 0.5 ? -1 : 1;
    const dx = side * (90 + rnd(i + 7) * 460);
    const dy = -(40 + rnd(i + 11) * 520);
    const size = 14 + rnd(i + 21) * 46;
    return {x: IX + dx, y: IY + dy, size, rot: rnd(i + 31) * 360, paper: rnd(i + 41) < 0.6};
  }).filter(d => !(d.x > 190 && d.x < 900 && d.y > 500 && d.y < 1060) && !((d.x < 240 || d.x > 840) && d.y > 400 && d.y < 1020) && !(d.x > 760 && d.y > 260 && d.y < 440));
  const digits = ['7', '9', '×', '+', '3', '=', '8'];
  const keepDigit = [false, false, false, false, false, false, true];
  return (
    <AbsoluteFill style={{background: '#0b1226', overflow: 'hidden'}}>
      <style>{`@font-face{font-family:SFPro;src:url(${staticFile('sfns.ttf')}) format('truetype');font-weight:1 1000;}`}</style>
      {/* sky */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 60% at 50% 72%, #ffcf5a 0%, #e8833a 14%, #6b3a63 32%, #1f2550 55%, #0b1226 80%)'}} />
      {/* speed lines from above */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.55}}>
        {Array.from({length: 26}, (_, i) => {
          const x = 120 + rnd(i + 70) * 840;
          const top = -40 + rnd(i + 80) * 200;
          const bottom = 380 + rnd(i + 90) * 380;
          return <line key={i} x1={x + (x - IX) * 0.15} y1={top} x2={IX + (x - IX) * 0.55} y2={bottom} stroke="#fff" strokeOpacity={0.15 + rnd(i) * 0.45} strokeWidth={2 + rnd(i + 5) * 5} strokeLinecap="round" />;
        })}
      </svg>
      {/* paper-grid floor in perspective */}
      <div style={{position: 'absolute', left: -900, right: -900, top: 760, height: 1400, perspective: 700, perspectiveOrigin: '50% 0%'}}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 0%', transform: 'rotateX(68deg)',
          background: '#e9eef7',
          backgroundImage: 'linear-gradient(#9fb4d8 2px, transparent 2px), linear-gradient(90deg, #9fb4d8 2px, transparent 2px)', backgroundSize: '90px 90px'}} />
      </div>
      {/* floor lighting: warm near impact, dark far */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 760, height: 600, background: 'linear-gradient(to bottom, rgba(11,18,38,.9) 0%, rgba(11,18,38,.35) 18%, rgba(11,18,38,0) 40%, rgba(11,18,38,.25) 100%)'}} />
      <div style={{position: 'absolute', left: IX - 620, top: IY - 260, width: 1240, height: 520, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,214,110,.55) 0%, rgba(255,160,70,.25) 35%, rgba(0,0,0,0) 70%)'}} />
      {/* crater */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="crater" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#0d1428" />
            <stop offset="55%" stopColor="#24304f" />
            <stop offset="100%" stopColor="#5d6a89" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* shockwave rings */}
        <ellipse cx={IX} cy={IY + 6} rx={520} ry={150} fill="none" stroke={YELLOW} strokeWidth={5} strokeOpacity={0.55} />
        <ellipse cx={IX} cy={IY + 6} rx={430} ry={122} fill="none" stroke="#fff" strokeWidth={3} strokeOpacity={0.35} />
        {cracks.map((c, i) => <polyline key={i} points={c.pts} fill="none" stroke={NAVY} strokeWidth={c.w} strokeLinejoin="round" strokeLinecap="round" />)}
        {cracks.map((c, i) => <polyline key={'h' + i} points={c.pts} fill="none" stroke="#ffe7a8" strokeOpacity={0.5} strokeWidth={c.w * 0.25} transform="translate(0,-3)" />)}
        <ellipse cx={IX} cy={IY} rx={300} ry={92} fill="url(#crater)" />
        {/* raised rim chunks */}
        {Array.from({length: 18}, (_, i) => {
          const a = Math.PI + (i / 17) * Math.PI;
          const x = IX + Math.cos(a) * (270 + rnd(i + 200) * 40);
          const y = IY + Math.sin(a) * 78 * -1 + 0;
          const w = 50 + rnd(i + 210) * 50, h = 22 + rnd(i + 220) * 26;
          return <rect key={i} x={x - w / 2} y={y - h} width={w} height={h} rx={6} fill="#dfe6f3" stroke={NAVY} strokeWidth={4} transform={`rotate(${(rnd(i + 230) - 0.5) * 40} ${x} ${y})`} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: IX - 520, top: IY - 620, width: 1040, height: 900, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,230,140,.55) 0%, rgba(255,170,80,.18) 40%, rgba(0,0,0,0) 68%)'}} />
      <div style={{position: 'absolute', left: IX - 340, top: IY - 70, width: 680, height: 140, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(5,8,18,.85) 0%, rgba(5,8,18,.4) 50%, rgba(0,0,0,0) 72%)'}} />
      {/* the two tiles, landing */}
      <div style={{position: 'absolute', left: IX - 360, top: IY - 520}}>
        <div style={{position: 'absolute', left: 30, top: 40}}><Tile size={330} fill="#ffffff" symbol="x" rotate={-11} /></div>
        <div style={{position: 'absolute', left: 290, top: 150}}><Tile size={360} fill={YELLOW} symbol="plus" rotate={8} /></div>
      </div>
      {/* front rim chunks overlapping tile bottoms */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 16}, (_, i) => {
          const a = (i / 15) * Math.PI;
          const x = IX + Math.cos(a) * (250 + rnd(i + 300) * 70);
          const y = IY + Math.sin(a) * (70 + rnd(i + 310) * 22);
          const w = 60 + rnd(i + 320) * 70, h = 26 + rnd(i + 330) * 34;
          return <rect key={i} x={x - w / 2} y={y - h * 0.8} width={w} height={h} rx={8} fill="#e9eef7" stroke={NAVY} strokeWidth={5} transform={`rotate(${(rnd(i + 340) - 0.5) * 50} ${x} ${y})`} />;
        })}
      </svg>
      {/* dust clouds */}
      {Array.from({length: 16}, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const x = IX + side * (260 + rnd(i + 400) * 360);
        const y = IY - 10 + rnd(i + 410) * 110;
        const s = 220 + rnd(i + 420) * 300;
        return <div key={i} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s * 0.7, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,240,215,.72) 0%, rgba(240,215,180,.32) 45%, rgba(0,0,0,0) 70%)', filter: 'blur(6px)'}} />;
      })}
      {/* debris */}
      {debris.map((d, i) => (
        <div key={i} style={{position: 'absolute', left: d.x, top: d.y, width: d.size, height: d.size * 0.8, transform: `rotate(${d.rot}deg)`, background: d.paper ? '#e9eef7' : '#7b86a3', backgroundImage: d.paper ? 'linear-gradient(#9fb4d8 2px, transparent 2px), linear-gradient(90deg,#9fb4d8 2px, transparent 2px)' : undefined, backgroundSize: '14px 14px', border: `3px solid ${NAVY}`, borderRadius: 4, boxShadow: '0 6px 14px rgba(0,0,0,.35)'}} />
      ))}
      {digits.map((g, i) => keepDigit[i] && (
        <div key={g + i} style={{position: 'absolute', left: [150, 860, 70, 960, 90, 930, 470][i], top: [520, 470, 880, 800, 640, 600, 380][i], fontFamily: FONT, fontWeight: 900, fontSize: [70, 58, 50, 64, 44, 48, 40][i], color: i % 3 === 0 ? YELLOW : '#fff', transform: `rotate(${(rnd(i + 500) - 0.5) * 70}deg)`, textShadow: `0 0 0 ${NAVY}, 4px 4px 0 ${NAVY}`, WebkitTextStroke: `3px ${NAVY}`}}>{g}</div>
      ))}
      {/* social apps, terrified */}
      {([
        {b: 'tiktok', x: 30, y: 470, size: 170, rot: -14, mouth: 'o', sweat: 'left'},
        {b: 'instagram', x: 60, y: 830, size: 150, rot: -8, mouth: 'wave', sweat: 'left'},
        {b: 'facebook', x: 880, y: 450, size: 165, rot: 13, mouth: 'wave', sweat: 'right'},
        {b: 'threads', x: 905, y: 820, size: 150, rot: 9, mouth: 'o', sweat: 'right'},
        {b: 'youtube', x: 790, y: 300, size: 110, rot: 18, mouth: 'o', sweat: 'right'},
      ] as const).map((it, i) => {
        const pad = it.size * 0.25;
        const cx = it.x + it.size / 2, cy = it.y + it.size / 2;
        return (
          <div key={i} style={{position: 'absolute', left: it.x - pad, top: it.y - pad, filter: 'drop-shadow(0 18px 24px rgba(0,0,0,.45))'}}>
            <ScaredIcon b={it.b} size={it.size} lookX={IX - cx} lookY={IY - 260 - cy} rotate={it.rot} mouth={it.mouth} sweat={it.sweat} />
          </div>
        );
      })}
      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 50%, rgba(0,0,0,.55) 100%)'}} />
      {withText && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 116, lineHeight: 1.05, color: '#fff', letterSpacing: -3, textShadow: `0 6px 0 ${NAVY}, 0 9px 0 ${NAVY}, 0 18px 40px rgba(0,0,0,.6)`}}>
            NHẨM <span style={{color: YELLOW}}>NHANH</span>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 205, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 52, letterSpacing: -0.5, color: '#fff', textShadow: '0 4px 20px rgba(0,0,0,.7)'}}>đã hạ cánh xuống App Store</div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22}}>
            <Img src={staticFile('icon-v2.png')} style={{width: 92, height: 92, borderRadius: 22, border: '3px solid rgba(255,255,255,.8)'}} />
            <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,.8)'}}>Có trên App Store · iPhone & iPad</div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
