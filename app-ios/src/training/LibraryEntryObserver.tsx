import {useEffect} from 'react';
import {Platform} from 'react-native';
import {trackLibrary} from '../account/track';
import {LIBRARY_MEASURE} from '../engine/libraryMeasure';
import {measureId} from './library/measure';
/** Measurement only; no additional UI or game-start gate. */
export function LibraryEntryObserver({screen,owner}:{screen:string;owner:string|null}){
 useEffect(()=>{
  if(Platform.OS!=='web'||!['menu','result'].includes(screen)||typeof IntersectionObserver==='undefined')return;
  let timer:ReturnType<typeof setTimeout>|undefined,seen=false;
  const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting&&e.intersectionRatio>=.5&&!document.hidden&&!seen){if(!timer)timer=setTimeout(()=>{timer=undefined;if(document.hidden||seen||!e.target.isConnected)return;seen=true;trackLibrary({version:LIBRARY_MEASURE,action:'entry_visible',visit:measureId(),seq:1,source:screen as 'menu'|'result'},owner);},1000);}else if(timer){clearTimeout(timer);timer=undefined;}}},{threshold:[0,.5]});
  const attach=()=>document.querySelectorAll('[id="practice-entry"]').forEach(el=>observer.observe(el));
  const visibility=()=>{if(timer)clearTimeout(timer);timer=undefined;if(!document.hidden&&!seen){observer.disconnect();attach();}};document.addEventListener('visibilitychange',visibility);
  const mutation=new MutationObserver(attach);mutation.observe(document.body,{childList:true,subtree:true});attach();
  return()=>{if(timer)clearTimeout(timer);observer.disconnect();mutation.disconnect();document.removeEventListener('visibilitychange',visibility);};
 },[screen,owner]);
 return null;
}
