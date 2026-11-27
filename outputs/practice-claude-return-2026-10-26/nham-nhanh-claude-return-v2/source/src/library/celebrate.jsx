// Pass celebration (Huy 26/10): fireworks + confetti over the whole screen and a short drum roll + fanfare.
// Visual/sound only: it runs after the result is already decided and saved, never changes scoring or saved progress.
import React,{useEffect,useRef,useState} from 'react';

const SOUND_KEY='nham-library-sound-v1';
export const soundOn=()=>{try{return localStorage.getItem(SOUND_KEY)!=='off'}catch{return true}};
const saveSound=on=>{try{localStorage.setItem(SOUND_KEY,on?'on':'off')}catch{}};

// iOS/Safari only lets audio start inside a tap; unlock one shared context on the first tap or key press.
let ctx=null;
function audio(){
 if(typeof window==='undefined')return null;
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
 if(!ctx){try{ctx=new AC()}catch{return null}}
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 return ctx;
}
if(typeof window!=='undefined'){
 const unlock=()=>{const a=audio();if(!a)return;const b=a.createBuffer(1,1,22050),s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.start(0);window.removeEventListener('pointerdown',unlock,true);window.removeEventListener('keydown',unlock,true)};
 window.addEventListener('pointerdown',unlock,true);window.addEventListener('keydown',unlock,true);
}

function noise(a,dur){const b=a.createBuffer(1,Math.ceil(a.sampleRate*dur),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;return s}
function drum(a,out,t,gain=.5){
 const s=noise(a,.12),f=a.createBiquadFilter(),g=a.createGain();f.type='bandpass';f.frequency.value=1800;f.Q.value=.8;
 g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.001,t+.11);s.connect(f).connect(g).connect(out);s.start(t);s.stop(t+.12);
 const o=a.createOscillator(),og=a.createGain();o.frequency.setValueAtTime(180,t);o.frequency.exponentialRampToValueAtTime(70,t+.1);
 og.gain.setValueAtTime(gain*.9,t);og.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(og).connect(out);o.start(t);o.stop(t+.13);
}
function brass(a,out,t,freq,dur,gain=.16){
 const g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(2600,t+.06);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.03);g.gain.setValueAtTime(gain,t+dur-.06);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 for(const det of [-6,6]){const o=a.createOscillator();o.type='sawtooth';o.frequency.value=freq;o.detune.value=det;o.connect(f);o.start(t);o.stop(t+dur+.02)}
 f.connect(g).connect(out);
}
function cymbal(a,out,t){const s=noise(a,1.4),f=a.createBiquadFilter(),g=a.createGain();f.type='highpass';f.frequency.value=6000;g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+1.3);s.connect(f).connect(g).connect(out);s.start(t);s.stop(t+1.4)}
function pop(a,out,t){const s=noise(a,.25),f=a.createBiquadFilter(),g=a.createGain();f.type='lowpass';f.frequency.value=900;g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);s.connect(f).connect(g).connect(out);s.start(t);s.stop(t+.25)}

// ~2.6 s: drum roll building up, a cymbal crash, a ta-ta-ta-taaa fanfare, then two firework pops.
export function playFanfare(){
 const a=audio();if(!a)return;
 const out=a.createGain();out.gain.value=.8;out.connect(a.destination);const t0=a.currentTime+.05;
 for(let i=0;i<14;i++)drum(a,out,t0+i*.055,.18+i*.025);
 const hit=t0+14*.055;drum(a,out,hit,.7);cymbal(a,out,hit);
 const C5=523.25,E5=659.25,G5=783.99,C6=1046.5;
 [[C5,0,.13],[E5,.15,.13],[G5,.3,.13],[C6,.45,.75]].forEach(([f,d,l])=>{brass(a,out,hit+d,f,l);brass(a,out,hit+d,f/2,l,.08)});
 drum(a,out,hit+.45,.6);pop(a,out,hit+1.3);pop(a,out,hit+1.65);
}

const COLORS=['#ffe45c','#1e8c6e','#d6362f','#439cff','#956aff','#ff9f43'];
// Canvas overlay: rockets burst into sparks, confetti rains from the top. Ends by itself and leaves nothing behind.
function runFireworks(canvas,duration=3600){
 const g=canvas.getContext('2d');if(!g)return()=>{};
 const dpr=Math.min(2,window.devicePixelRatio||1);let W=0,H=0;
 const size=()=>{W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=W*dpr;canvas.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0)};size();
 const sparks=[],rockets=[],confetti=[];const rnd=(a,b)=>a+Math.random()*(b-a);
 for(let i=0;i<Math.min(140,Math.round(W/3));i++)confetti.push({x:rnd(0,W),y:rnd(-H*.9,-10),w:rnd(6,10),h:rnd(9,15),vy:rnd(1.6,3.2),vx:rnd(-.6,.6),r:rnd(0,6.3),vr:rnd(-.15,.15),c:COLORS[i%COLORS.length],sway:rnd(0,6.3)});
 const launches=[180,520,820,1150,1500,1900].map((at,i)=>({at,x:W*[.25,.7,.45,.15,.85,.55][i],ty:H*rnd(.16,.36)}));
 const burst=(x,y)=>{const c=COLORS[Math.floor(rnd(0,COLORS.length))],n=60;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,s=rnd(2.2,4.6);sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,c:Math.random()<.25?'#fff':c})}};
 const start=performance.now();let last=start,raf=0;
 const frame=now=>{const t=now-start,dt=Math.min(2.5,(now-last)/16.7);last=now;g.clearRect(0,0,W,H);
  while(launches.length&&launches[0].at<=t){const l=launches.shift();rockets.push({x:l.x,y:H,ty:l.ty,vy:-rnd(11,13)})}
  for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.y+=r.vy*dt;r.vy+=.18*dt;g.fillStyle='#ffe45c';g.fillRect(r.x-1.5,r.y,3,10);if(r.y<=r.ty||r.vy>=0){burst(r.x,r.y);rockets.splice(i,1)}}
  for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.06*dt;p.vx*=.985;p.life-=.016*dt;if(p.life<=0){sparks.splice(i,1);continue}g.globalAlpha=p.life;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,3,0,6.3);g.fill()}
  const fade=t>duration-700?Math.max(0,(duration-t)/700):1;
  for(const p of confetti){p.y+=p.vy*dt;p.sway+=.05*dt;p.x+=(p.vx+Math.sin(p.sway)*.8)*dt;p.r+=p.vr*dt;g.globalAlpha=fade;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.w/2,-p.h/2*Math.abs(Math.cos(p.sway)),p.w,p.h*Math.abs(Math.cos(p.sway))+1);g.restore()}
  g.globalAlpha=1;
  if(t<duration)raf=requestAnimationFrame(frame);else g.clearRect(0,0,W,H);
 };
 raf=requestAnimationFrame(frame);window.addEventListener('resize',size);
 return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',size)};
}

// Mounted only on a passed result. Plays once per mount; reduced motion keeps the sound but skips the canvas.
export function PassCelebration(){
 const canvas=useRef(null),[on,setOn]=useState(soundOn),[done,setDone]=useState(false);
 useEffect(()=>{
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(soundOn())playFanfare();
  const stop=!reduce&&canvas.current?runFireworks(canvas.current):()=>{};
  const t=setTimeout(()=>setDone(true),3700);
  return()=>{stop();clearTimeout(t)};
 },[]);
 const toggle=()=>{const next=!on;setOn(next);saveSound(next);if(next)playFanfare()};
 return <>
  {!done&&<canvas ref={canvas} className="lp-celebrate" aria-hidden="true"/>}
  <button type="button" className="lp-sound-toggle" onClick={toggle} aria-pressed={on} aria-label={on?'Tắt tiếng kèn trống':'Bật tiếng kèn trống'}>{on?'🔊 Kèn trống: bật':'🔇 Kèn trống: tắt'}</button>
 </>;
}
