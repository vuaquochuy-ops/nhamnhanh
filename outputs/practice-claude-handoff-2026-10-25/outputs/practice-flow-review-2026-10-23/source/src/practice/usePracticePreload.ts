import {useEffect} from 'react';
import {AppState} from 'react-native';
import {restoreHistory,fetchHistory,cancelHistoryRequests} from './historyCache';
import {warmPractice} from './storage';
/** Only fetch on an idle visible menu, after identity has been restored; never run per question. */
export function usePracticePreload(owner:string|null,enabled:boolean,busy:boolean){
 useEffect(()=>{if(busy)cancelHistoryRequests();},[busy]);
 useEffect(()=>{
  if(!enabled)return;let timer:ReturnType<typeof setTimeout>|undefined,stopped=false;
  const visible=()=>typeof document==='undefined'||!document.hidden;
  const schedule=()=>{clearTimeout(timer);if(!visible()||stopped){if(!visible())cancelHistoryRequests();return;}
   const connection=typeof navigator!=='undefined'?(navigator as Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}).connection:undefined;
   if(connection?.saveData||connection?.effectiveType?.includes('2g'))return;
   timer=setTimeout(()=>{if(stopped||!visible())return;
    void restoreHistory(owner,'preload').then(()=>{if(!stopped)void fetchHistory(owner,false,'preload').catch(()=>{});});
    void warmPractice(owner,()=>!stopped&&visible());
   },1200);
  };
  schedule();const listener=AppState.addEventListener('change',state=>{if(state==='active')schedule();else{clearTimeout(timer);cancelHistoryRequests();}});
  if(typeof document!=='undefined')document.addEventListener('visibilitychange',schedule);
  return()=>{stopped=true;clearTimeout(timer);listener.remove();if(typeof document!=='undefined')document.removeEventListener('visibilitychange',schedule);};
 },[owner,enabled]);
}
