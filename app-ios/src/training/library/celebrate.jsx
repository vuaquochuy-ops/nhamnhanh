/** @jsxImportSource ../localized */
import React,{useEffect,useMemo,useRef,useState}from'react';
import{RecordSlam}from'../DomEffects';
import{Countdown}from'../DomEffects';
import{isSoundOn,setSoundOn,play}from'../domRuntime';
const COLORS=['#ffe45c','#1e8c6e','#d6362f','#439cff','#956aff','#ff9f43'];
// Canvas overlay: rockets burst into sparks; game Celebration supplies confetti. Ends by itself and leaves nothing behind.
function runFireworks(canvas,duration=4600,onBurst=()=>{}){
 const g=canvas.getContext('2d');if(!g)return()=>{};
 const dpr=Math.min(2,window.devicePixelRatio||1);let W=0,H=0;
 const size=()=>{W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=W*dpr;canvas.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0)};size();
 const sparks=[],rockets=[];const rnd=(a,b)=>a+Math.random()*(b-a);
 const launches=[0,260,480,760,1000,1250,1550,1800,2150,2500].map((at,i)=>({at,x:W*[.5,.22,.78,.35,.65,.15,.85,.45,.3,.7][i],ty:H*rnd(.12,.34)}));
 let bursts=0;const burst=(x,y)=>{const c=COLORS[Math.floor(rnd(0,COLORS.length))],c2=COLORS[Math.floor(rnd(0,COLORS.length))],n=80;onBurst(bursts++);
  // Two rings per rocket: a wide colour shell and a tighter second colour, with white glitter.
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,s=rnd(3,5.6);sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,c:Math.random()<.2?'#fff':c,r:3.2})}
  for(let i=0;i<40;i++){const a=i/40*Math.PI*2+.08,s=rnd(1.4,2.4);sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,c:c2,r:2.4})}};
 const start=performance.now();let last=start,raf=0;
 const frame=now=>{const t=now-start,dt=Math.min(2.5,(now-last)/16.7);last=now;g.clearRect(0,0,W,H);
  while(launches.length&&launches[0].at<=t){const l=launches.shift();rockets.push({x:l.x,y:H,ty:l.ty,vy:-rnd(11,13)})}
  for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.y+=r.vy*dt;r.vy+=.18*dt;g.fillStyle='#ffe45c';g.fillRect(r.x-1.5,r.y,3,10);if(r.y<=r.ty||r.vy>=0){burst(r.x,r.y);rockets.splice(i,1)}}
  for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.06*dt;p.vx*=.985;p.life-=.016*dt;if(p.life<=0){sparks.splice(i,1);continue}g.globalAlpha=p.life;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r,0,6.3);g.fill()}
  g.globalAlpha=1;
  if(t<duration)raf=requestAnimationFrame(frame);else g.clearRect(0,0,W,H);
 };
 raf=requestAnimationFrame(frame);window.addEventListener('resize',size);
 return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',size)};
}


// A fresh pass (Huy 27/10: "phải sướng, đẹp mắt hơn"): the fanfare plays from the answer handler the moment the
// last answer passes, then the game's own stamp slam lands ĐẠT! (shake, rings, splats, confetti, stamp sound),
// then fireworks with a chime on every burst. Reloads do not replay it; reduced motion keeps the stamp only.
export function PassCelebration({enabled=false}){
 const canvas=useRef(null),[on,setOn]=useState(isSoundOn),[done,setDone]=useState(false),[slam,setSlam]=useState(0);
 useEffect(()=>{if(!enabled)return;const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;let stop=()=>{};
  const timers=[setTimeout(()=>setSlam(Date.now()),700),
   setTimeout(()=>{if(!reduce&&canvas.current)stop=runFireworks(canvas.current,4600,i=>play(i%3===2?'comboStage5':'comboChime',{volume:.45,rate:1+(i%5)*.07}))},1400),
   setTimeout(()=>setDone(true),6000)];
  return()=>{timers.forEach(clearTimeout);stop()};
 },[enabled]);
 return <>{enabled&&!done&&<canvas ref={canvas} className="lp-celebrate" aria-hidden="true"/>}{enabled&&slam>0&&<RecordSlam trigger={slam} variant="result" word="ĐẠT!" sub="QUA BÀI TỰ LÀM" sound="levelup" impactSound="stamp"/>}<button className="lp-sound-toggle" aria-pressed={on} onClick={()=>{setOn(!on);void setSoundOn(!on)}}>{on?'🔊 Âm thanh: bật':'🔇 Âm thanh: tắt'}</button></>;
}

// Test entry uses the game's own 3-2-1 overlay (beep + haptic per number) and its start sound.
export function EntryCountdown({value}){return <div className="lp-countdown"><Countdown value={value}/></div>}
export const playGo=()=>play('go');
