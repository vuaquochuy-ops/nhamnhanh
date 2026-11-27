import React from 'react';

const NAVY = '#1d2b4d';
export type Brand = 'tiktok' | 'facebook' | 'instagram' | 'threads' | 'youtube';

const Glyph: React.FC<{b: Brand; s: number}> = ({b, s}) => {
  const c = s / 2;
  if (b === 'facebook') return <text x={c + s * 0.05} y={s * 1.0} textAnchor="middle" fontFamily="SFPro" fontWeight={900} fontSize={s * 0.6} fill="#fff">f</text>;
  if (b === 'threads') return <text x={c} y={s * 0.9} textAnchor="middle" fontFamily="SFPro" fontWeight={800} fontSize={s * 0.46} fill="#fff">@</text>;
  if (b === 'youtube') return (
    <g>
      <rect x={s * 0.2} y={s * 0.5} width={s * 0.6} height={s * 0.38} rx={s * 0.1} fill="#ff0033" />
      <path d={`M ${s * 0.44} ${s * 0.58} L ${s * 0.6} ${s * 0.69} L ${s * 0.44} ${s * 0.8} Z`} fill="#fff" />
    </g>
  );
  if (b === 'instagram') return (
    <g fill="none" stroke="#fff" strokeWidth={s * 0.06}>
      <rect x={s * 0.27} y={s * 0.45} width={s * 0.46} height={s * 0.46} rx={s * 0.13} />
      <circle cx={c} cy={s * 0.68} r={s * 0.11} />
      <circle cx={s * 0.63} cy={s * 0.54} r={s * 0.018} fill="#fff" />
    </g>
  );
  // tiktok note
  const note = (dx: number, dy: number, col: string) => (
    <g transform={`translate(${dx},${dy})`} fill={col}>
      <circle cx={s * 0.42} cy={s * 0.78} r={s * 0.1} />
      <rect x={s * 0.47} y={s * 0.44} width={s * 0.065} height={s * 0.36} rx={s * 0.02} />
      <path d={`M ${s * 0.5} ${s * 0.44} q ${s * 0.04} ${s * 0.12} ${s * 0.16} ${s * 0.13} l 0 ${s * 0.08} q ${s * -0.1} 0 ${s * -0.16} ${s * -0.06} Z`} />
    </g>
  );
  return <g transform={`translate(${s * 0.09},${s * 0.16}) scale(0.82)`}>{note(-s * 0.02, -s * 0.02, '#25f4ee')}{note(s * 0.02, s * 0.02, '#fe2c55')}{note(0, 0, '#fff')}</g>;
};

const BG: Record<Brand, string> = {
  tiktok: '#111', facebook: '#1877f2', threads: '#111', youtube: '#ffffff',
  instagram: 'url(#ig)',
};

// A brand-ish app icon making a terrified face, eyes looking toward (lookX, lookY) in local px
export const ScaredIcon: React.FC<{b: Brand; size: number; lookX: number; lookY: number; rotate?: number; mouth?: 'o' | 'wave'; sweat?: 'left' | 'right'}> = ({b, size: s, lookX, lookY, rotate = 0, mouth = 'o', sweat = 'right'}) => {
  const ex1 = s * 0.33, ex2 = s * 0.67, ey = s * 0.27, er = s * 0.12;
  const len = Math.hypot(lookX, lookY) || 1;
  const px = (lookX / len) * er * 0.5, py = (lookY / len) * er * 0.5;
  const pad = s * 0.25;
  return (
    <svg width={s + pad * 2} height={s + pad * 2} viewBox={`${-pad} ${-pad} ${s + pad * 2} ${s + pad * 2}`} style={{transform: `rotate(${rotate}deg)`, overflow: 'visible'}}>
      <defs>
        <linearGradient id="ig" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#feda75" /><stop offset=".3" stopColor="#fa7e1e" /><stop offset=".55" stopColor="#d62976" /><stop offset=".8" stopColor="#962fbf" /><stop offset="1" stopColor="#4f5bd5" />
        </linearGradient>
      </defs>
      {/* tremble lines */}
      {[-1, 1].map(side => (
        <g key={side} stroke="#fff" strokeOpacity={0.8} strokeWidth={s * 0.025} strokeLinecap="round">
          <path d={`M ${side < 0 ? -s * 0.1 : s * 1.1} ${s * 0.25} q ${side * s * 0.05} ${s * 0.06} 0 ${s * 0.12} q ${-side * s * 0.05} ${s * 0.06} 0 ${s * 0.12}`} fill="none" />
          <path d={`M ${side < 0 ? -s * 0.18 : s * 1.18} ${s * 0.35} q ${side * s * 0.04} ${s * 0.05} 0 ${s * 0.1}`} fill="none" />
        </g>
      ))}
      <rect x={0} y={s * 0.05} width={s} height={s} rx={s * 0.24} fill="rgba(0,0,0,.45)" />
      <rect x={0} y={0} width={s} height={s} rx={s * 0.24} fill={BG[b]} stroke={b === 'youtube' ? '#d9dde6' : 'none'} strokeWidth={s * 0.02} />
      <Glyph b={b} s={s} />
      {/* eyes */}
      {[ex1, ex2].map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={ey} rx={er} ry={er * 1.25} fill="#fff" stroke={NAVY} strokeWidth={s * 0.025} />
          <circle cx={x + px} cy={ey + py} r={er * 0.32} fill={NAVY} />
          <circle cx={x + px - er * 0.1} cy={ey + py - er * 0.12} r={er * 0.09} fill="#fff" />
          {/* worried brows */}
          <path d={`M ${x - er * 0.9} ${ey - er * (i === 0 ? 1.55 : 1.95)} L ${x + er * 0.9} ${ey - er * (i === 0 ? 1.95 : 1.55)}`} stroke={NAVY} strokeWidth={s * 0.035} strokeLinecap="round" />
        </g>
      ))}
      {/* mouth sits on the right side so the logo stays readable */}
      {mouth === 'o'
        ? <ellipse cx={s * 0.5} cy={s * 0.47} rx={s * 0.05} ry={s * 0.06} fill={NAVY} stroke="#fff" strokeWidth={s * 0.015} />
        : <path d={`M ${s * 0.36} ${s * 0.48} q ${s * 0.035} ${-s * 0.04} ${s * 0.07} 0 t ${s * 0.07} 0 t ${s * 0.07} 0`} stroke={b === 'youtube' ? NAVY : '#fff'} strokeWidth={s * 0.03} fill="none" strokeLinecap="round" />}
      {/* sweat drop */}
      <path d={sweat === 'right'
        ? `M ${s * 1.02} ${s * 0.02} q ${s * 0.09} ${s * 0.14} 0 ${s * 0.2} q ${-s * 0.09} ${-s * 0.06} 0 ${-s * 0.2} Z`
        : `M ${-s * 0.02} ${s * 0.02} q ${s * 0.09} ${s * 0.14} 0 ${s * 0.2} q ${-s * 0.09} ${-s * 0.06} 0 ${-s * 0.2} Z`} fill="#8fd3ff" stroke={NAVY} strokeWidth={s * 0.02} />
    </svg>
  );
};
