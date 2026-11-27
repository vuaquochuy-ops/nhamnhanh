import {useEffect,useMemo,useRef} from 'react';
import {practiceEffect,practiceHidden} from '../domRuntime';
const flushTracking=()=>{};
import {LibraryVisitMeter} from './measure';
/** Visible impression: at least half a card, continuously visible for one second. */
export function useLibraryDomTelemetry(owner:string|null,source:'menu'|'result'|'internal'='internal',visit?:string,sourcePlay?:string,visitor?:string){
 const root=useRef<HTMLDivElement|null>(null);
 const meter=useMemo(()=>new LibraryVisitMeter(measure=>practiceEffect({kind:'library',measure}),source,visit,()=>performance.now(),!practiceHidden(),sourcePlay),[owner,visit,source,sourcePlay]);
 useEffect(()=>{
  meter.start();let alive=true;
  if(visitor)meter.identify(visitor);
  const input=(e:Event)=>{if(e.isTrusted)meter.interact(false);};
  let resetCards=()=>{};const change=()=>{meter.visibility(!practiceHidden());resetCards();};
  const hide=(e:PageTransitionEvent)=>{if(e.persisted)meter.visibility(false);else meter.close();void flushTracking();};
  const show=(e:PageTransitionEvent)=>{if(e.persisted)meter.visibility(!practiceHidden());};
  const node=root.current;node?.addEventListener('pointerdown',input,true);node?.addEventListener('keydown',input,true);node?.addEventListener('wheel',input,{capture:true,passive:true});node?.addEventListener('touchmove',input,{capture:true,passive:true});
  document.addEventListener('visibilitychange',change);window.addEventListener('pagehide',hide);window.addEventListener('pageshow',show);
  const timer=setInterval(()=>meter.event('checkpoint'),15000);
  const seen=new Set<string>(),timers=new Map<Element,ReturnType<typeof setTimeout>>();
  const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
   for(const e of entries){const el=e.target as HTMLElement,key=el.dataset.measureCourse+':'+el.dataset.measureOrigin;
    if(e.isIntersecting&&e.intersectionRatio>=.5&&!practiceHidden()){if(!seen.has(key)&&!timers.has(el))timers.set(el,setTimeout(()=>{timers.delete(el);if(!alive||practiceHidden()||!el.isConnected||seen.has(key))return;seen.add(key);meter.event('cards',{cards:[{course:el.dataset.measureCourse!,position:Number(el.dataset.measurePosition??0)}],origin:el.dataset.measureOrigin==='guided'?'guided':'free'});},1000));}
    else {const t=timers.get(el);if(t)clearTimeout(t);timers.delete(el);}
   }
  },{threshold:[0,.5]});
  let observed=new WeakSet<Element>();const attach=()=>node?.querySelectorAll('[data-measure-course]').forEach(el=>{if(!observed.has(el)){observed.add(el);observer?.observe(el);}});
  resetCards=()=>{for(const t of timers.values())clearTimeout(t);timers.clear();if(!practiceHidden()){observer?.disconnect();observed=new WeakSet<Element>();attach();}};
  const mutation=new MutationObserver(attach);if(node)mutation.observe(node,{childList:true,subtree:true});attach();
  return()=>{alive=false;clearInterval(timer);for(const t of timers.values())clearTimeout(t);observer?.disconnect();mutation.disconnect();node?.removeEventListener('pointerdown',input,true);node?.removeEventListener('keydown',input,true);node?.removeEventListener('wheel',input,true);node?.removeEventListener('touchmove',input,true);document.removeEventListener('visibilitychange',change);window.removeEventListener('pagehide',hide);window.removeEventListener('pageshow',show);meter.close();void flushTracking();};
 },[meter,visitor]);
 return {root,meter};
}
