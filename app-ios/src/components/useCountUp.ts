import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { isOff } from '../debug';

const reducedWeb=()=>Platform.OS==='web'&&typeof window!=='undefined'&&!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Số chạy từ `from` tới `to` một lần ở màn kết quả; khoảng 12 nhịp nên không đụng luồng nhập. Giảm chuyển động hiện ngay số cuối. */
export function useCountUp(to:number,{from=0,delay=0,duration=600,animate=true}:{from?:number;delay?:number;duration?:number;animate?:boolean}={}){
  const live=animate&&from!==to&&!isOff('fx')&&!reducedWeb();
  const [value,setValue]=useState(live?from:to);
  useEffect(()=>{
    if(!live){setValue(to);return;}
    let stopped=false;const timers:ReturnType<typeof setTimeout>[]=[];
    const run=()=>{const steps=Math.min(12,Math.abs(to-from));for(let i=1;i<=steps;i++){const p=i/steps;timers.push(setTimeout(()=>{if(!stopped)setValue(Math.round(from+(to-from)*(1-Math.pow(1-p,3))));},delay+duration*p));}};
    if(Platform.OS==='web')run();
    else void AccessibilityInfo.isReduceMotionEnabled().then(reduce=>{if(stopped)return;if(reduce)setValue(to);else run();}).catch(()=>setValue(to));
    return()=>{stopped=true;timers.forEach(clearTimeout);};
  },[to,from,live,delay,duration]);
  return value;
}
