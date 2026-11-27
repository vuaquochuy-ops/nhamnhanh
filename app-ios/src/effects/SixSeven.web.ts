import { animateWebNode } from '../components/useWebMotion';
import { prepareSixSevenSound, playSixSevenSound } from '../audio/sixSeven';

export interface SixSevenVisual { show(duration: number, milestone: boolean, terminal?: boolean): void; cancel(): void; release(): void }
const INK = '#1C2A4A', RED = '#D6362F', YELLOW = '#FFE45C';
const HAND = `<svg viewBox="0 0 120 46" aria-hidden="true"><path d="M8 14 Q60 54 112 14 L112 20 Q60 62 8 20 Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M8 14 Q2 4 14 6 M112 14 Q118 4 106 6" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></svg>`;
let current: ReturnType<typeof build> | null = null;

/** One prebuilt pool; inactive games have no animation/rAF work. */
export function prepareSixSeven(): SixSevenVisual {
  current ??= build(); current.prepare();
  void prepareSixSevenSound();
  return current;
}
function build() {
  const sheet = document.createElement('style');
  sheet.textContent = `
#nn-sixseven{position:fixed;pointer-events:none;z-index:90;visibility:hidden;overflow:hidden;contain:layout paint style;color:${INK};font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;font-variant-numeric:tabular-nums}
#nn-sixseven *{box-sizing:border-box;pointer-events:none}
#nn-sixseven .wash,#nn-sixseven .rays{position:absolute;inset:0;opacity:0}
#nn-sixseven .wash{background:radial-gradient(ellipse,${YELLOW}88,transparent 70%)}
#nn-sixseven .rays{inset:-50%;background:repeating-conic-gradient(from 0deg,${YELLOW}66 0deg 12deg,transparent 12deg 24deg)}
#nn-sixseven .side{position:absolute;left:50%;top:50%;display:flex;flex-direction:column;align-items:center;opacity:0}
#nn-sixseven .digit{font-size:150px;font-weight:900;line-height:.95;position:relative;isolation:isolate}
#nn-sixseven .digit:after{content:'';position:absolute;left:-10px;right:-10px;bottom:14%;height:24%;background:${YELLOW};z-index:-1;transform:rotate(-2deg)}
#nn-sixseven .side svg{width:156px;height:auto;margin-top:-6px}
#nn-sixseven .stamp{position:absolute;left:50%;top:50%;font-size:228px;font-weight:900;letter-spacing:-6px;color:${RED};opacity:0;white-space:nowrap;border:6px solid ${RED};border-radius:18px;padding:0 22px;line-height:1.05;background:#eef2f7e6}
#nn-sixseven .ribbon{position:absolute;left:50%;top:50%;background:${INK};color:${YELLOW};font-weight:900;letter-spacing:2px;font-size:31px;padding:4px 18px;white-space:nowrap;opacity:0}
#nn-sixseven .bit{position:absolute;left:50%;top:50%;width:11px;height:15px;border:1px solid ${INK};opacity:0}
#nn-sixseven[data-compact] .digit{font-size:78px}#nn-sixseven[data-compact] .side svg{width:84px}#nn-sixseven[data-compact] .stamp{font-size:110px;border-width:5px;padding:0 14px}#nn-sixseven[data-compact] .ribbon{font-size:18px}
`;
  document.head.appendChild(sheet);
  const host = document.createElement('div'); host.id = 'nn-sixseven'; host.setAttribute('aria-hidden', 'true');
  host.innerHTML = `<div class="wash"></div><div class="rays"></div><div class="side left"><span class="digit">6</span>${HAND}</div><div class="side right"><span class="digit">7</span>${HAND}</div><div class="stamp">67</div><div class="ribbon">SIX SEVEN!</div>`;
  const bits = Array.from({ length: 16 }, (_, i) => { const bit = document.createElement('i'); bit.className = 'bit'; bit.style.background = [YELLOW, RED, INK, '#fff'][i % 4]; host.appendChild(bit); return bit; });
  document.body.appendChild(host);
  const node = (name: string) => host.querySelector<HTMLElement>(name)!;
  let normal: Animation[] = [], calm: Animation[] = [], running: Animation[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined, until = 0, anchor: HTMLElement | null = null;
  let compact = false, prepared = false, leases = 0, terminalOverlay = false;
  let resize: ResizeObserver | null = null;
  const cancel = () => {
    if (timer) clearTimeout(timer); timer = undefined; until = 0;
    for (const a of running) a.cancel();
    running = []; host.style.visibility = 'hidden';
    if (anchor) anchor.style.opacity = '';
  };
  const prepareFrames = () => {
    if (!anchor || until) return;
    const box = anchor.getBoundingClientRect();
    if (!box.width || !box.height) return;
    compact = box.width < 600; host.toggleAttribute('data-compact', compact);
    Object.assign(host.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
    for (const a of [...normal, ...calm]) a.cancel(); normal = []; calm = [];
    const add = (set: Animation[], el: HTMLElement, frames: Keyframe[], duration = 1500, easing = 'linear') => {
      // Ease each segment without moving the beat/stamp offsets on the shared clock.
      const a = animateWebNode(el, frames.map(frame => ({ ...frame, easing })), { duration, fill: 'both', easing: 'linear' }, true);
      if (a) { a.cancel(); set.push(a); }
    };
    const t = (ms: number) => ms / 1500, dx = compact ? Math.min(110, box.width * .32) : Math.min(330, box.width * .32), up = compact ? -26 : -40, down = compact ? 18 : 26;
    add(normal, node('.wash'), [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .8 }, { opacity: 0 }]);
    // Mobile cold-paint budget: retain wash/hands/stamp, omit rotating conic rays.
    if (!compact) add(normal, node('.rays'), [{ opacity: 0, transform: 'rotate(0deg) scale(.6)' }, { opacity: .75, offset: .12 }, { opacity: .7, offset: .75, transform: 'rotate(70deg) scale(1)' }, { opacity: 0, transform: 'rotate(90deg) scale(1.1)' }]);
    for (const [side, sign] of [['.left', -1], ['.right', 1]] as const) add(normal, node(side), [
      { opacity: 0, transform: `translate(calc(-50% + ${sign * dx * 1.5}px),-50%) scale(.3) rotate(${sign * 20}deg)`, offset: 0 },
      { opacity: 1, transform: `translate(calc(-50% + ${sign * dx}px),-50%) scale(1.08)`, offset: t(130) },
      ...[260, 510, 760].map((ms, i) => ({ opacity: 1, transform: `translate(calc(-50% + ${sign * dx}px),calc(-50% + ${(i % 2 === 0) === (sign < 0) ? up : down}px)) rotate(${(i % 2 === 0) === (sign < 0) ? -8 : 6}deg) scale(1,.94)`, offset: t(ms) })),
      { opacity: 1, transform: `translate(calc(-50% + ${sign * dx * .25}px),-50%) scale(.9)`, offset: t(940) },
      { opacity: 0, transform: 'translate(-50%,-50%) scale(.6)', offset: t(1000) }, { opacity: 0, transform: 'translate(-50%,-50%) scale(.6)', offset: 1 },
    ], 1500, 'ease-in-out');
    add(normal, node('.stamp'), [
      { opacity: 0, transform: 'translate(-50%,-50%) rotate(-6deg) scale(2.6)', offset: 0 }, { opacity: 0, transform: 'translate(-50%,-50%) rotate(-6deg) scale(2.6)', offset: t(960) },
      { opacity: 1, transform: 'translate(-50%,-50%) rotate(-6deg) scale(.92)', offset: t(1060) }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(-6deg) scale(1)', offset: t(1140) },
      { opacity: 1, transform: 'translate(-50%,-50%) rotate(-6deg) scale(1)', offset: t(1360) }, { opacity: 0, transform: 'translate(-50%,-50%) rotate(-6deg) scale(1.05)', offset: 1 },
    ]);
    add(normal, node('.ribbon'), [
      { opacity: 0, transform: 'translate(-50%,170%) rotate(-6deg) scaleX(0)', offset: 0 }, { opacity: 0, transform: 'translate(-50%,170%) rotate(-6deg) scaleX(0)', offset: t(1040) },
      { opacity: 1, transform: `translate(-50%,${compact ? 150 : 170}%) rotate(-6deg) scaleX(1)`, offset: t(1150) }, { opacity: 1, transform: `translate(-50%,${compact ? 150 : 170}%) rotate(-6deg) scaleX(1)`, offset: t(1360) }, { opacity: 0, transform: 'translate(-50%,170%) rotate(-6deg)', offset: 1 },
    ]);
    bits.forEach((bit, i) => {
      if (compact && i >= 8) return;
      const angle = i * 2.3999632297, radius = (compact ? 90 : 180) + (i % 5) * (compact ? 18 : 40);
      add(normal, bit, [{ opacity: 0, transform: 'translate(-50%,-50%)', offset: 0 }, { opacity: 0, transform: 'translate(-50%,-50%)', offset: t(990) }, { opacity: 1, transform: 'translate(-50%,-50%)', offset: t(1000) }, { opacity: 0, transform: `translate(calc(-50% + ${Math.cos(angle) * radius}px),calc(-50% + ${Math.sin(angle) * radius + 60}px)) rotate(${i % 2 ? 400 : -400}deg)`, offset: 1 }], 1500, 'cubic-bezier(.2,.7,.4,1)');
    });
    add(normal, anchor, [{ transform: 'none', offset: 0 }, { transform: 'none', offset: t(1000) }, { transform: 'translate(4px,-3px)', offset: t(1030) }, { transform: 'translate(-4px,3px)', offset: t(1060) }, { transform: 'translate(2px,0)', offset: t(1090) }, { transform: 'none', offset: t(1120) }, { transform: 'none', offset: 1 }]);
    for (const [el, transform] of [[node('.stamp'), 'translate(-50%,-50%) rotate(-6deg)'], [node('.ribbon'), 'translate(-50%,150%) rotate(-6deg)']] as const) {
      el.style.transform = transform;
      add(calm, el, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .8 }, { opacity: 0 }], 900);
    }
    prepared = true;
  };
  const visibility = () => { if (until && Date.now() >= until) cancel(); };
  document.addEventListener('visibilitychange', visibility);
  return {
    prepare() {
      const nextAnchor = document.getElementById('solo-sixseven-board');
      if (nextAnchor !== anchor) cancel();
      leases++; anchor = nextAnchor;
      resize?.disconnect(); resize = new ResizeObserver(prepareFrames); if (anchor) resize.observe(anchor);
      prepareFrames();
    },
    show(duration: number, milestone: boolean, terminal = false) {
      if (!prepared) return; // Never wait on code, audio decode, geometry or a compositor callback.
      cancel(); terminalOverlay = terminal; until = Date.now() + duration; host.style.visibility = 'visible';
      if (anchor?.isConnected) anchor.style.opacity = '.12';
      running = duration === 900 ? calm : normal;
      const start = document.timeline.currentTime;
      for (const a of running) { a.currentTime = 0; a.play(); if (start !== null) a.startTime = start; }
      playSixSevenSound(milestone);
      timer = setTimeout(cancel, duration);
    },
    cancel,
    release() {
      leases = Math.max(0, leases - 1);
      if (!leases) { resize?.disconnect(); resize = null; if (!terminalOverlay) cancel(); }
      // A terminal Sprint 67 may finish immediately; its prepared overlay still completes.
      if (!until) { host.style.visibility = 'hidden'; if (anchor) anchor.style.opacity = ''; }
    },
  };
}
