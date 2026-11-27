import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';
import {api,ApiError} from './api';
import {markHomescreenFromApp} from './homescreenState';
import {trackEngagement,visitorId,flushTrackingForNavigation,trackingSession} from './track';
import {EscapeVisit,autoEligible,chromeIntent,cleanSnapshot,escapeUrl,inAppBrowser,mergeSnapshot,transferableKey,type EscapeSnapshot,type InAppBrowser,type EscapeSurface} from '../engine/escapeFlow';
import type {ModeId} from '../engine/modes';

export const escapeEnvironment=()=>{
  if(Platform.OS!=='web'||typeof window==='undefined'||typeof navigator==='undefined')return null;
  const standalone=(navigator as Navigator&{standalone?:boolean}).standalone===true||window.matchMedia?.('(display-mode: standalone)').matches;
  const inApp=standalone?null:inAppBrowser(navigator.userAgent,navigator.platform,navigator.maxTouchPoints);
  return {inApp,android:/Android/i.test(navigator.userAgent),browser:inApp?(/Android/i.test(navigator.userAgent)?'Chrome':'Safari'):(/Chrome\/|CriOS\//i.test(navigator.userAgent)?'Chrome':'Safari')};
};
const DISMISSED='escape:dismissed:v1';
export function dismissCount(){try{return Math.max(0,Number(localStorage.getItem(DISMISSED))||0);}catch{return 0;}}
export function dismissEscape(){try{localStorage.setItem(DISMISSED,String(Math.min(2,dismissCount()+1)));}catch{}}
const visit=new EscapeVisit();
export const completeEscapeRound=(key:string)=>visit.complete(key);
export const deferEscapeVisit=()=>visit.defer();
export const escapePrompted=()=>visit.prompted;
export const markEscapePrompted=()=>{visit.prompted=true;};
export function escapeEvent(action:string, mode?:string, pb?:number, sourceInApp?:string, elapsedMs?:number,method?:'auto'|'prompt',promptAutomatic?:1){
  trackEngagement('escape_flow',mode,{action,promptAutomatic,escapeMethod:method??(escapeEnvironment()?.inApp?(action.startsWith('auto_')?'auto':'prompt'):undefined),escapeCompleted:visit.completed,escapePb:pb,sourceInApp,escapeElapsedMs:elapsedMs});
}
export async function snapshotGuest(surface:EscapeSurface='solo'):Promise<EscapeSnapshot>{
  const keys=(await AsyncStorage.getAllKeys()).filter(key=>transferableKey(key,surface));
  const snapshot:EscapeSnapshot={};
  for(const [key,raw] of await AsyncStorage.multiGet(keys)){
    if(raw===null)continue;
    if(key.startsWith('pending-run:')){try{if(JSON.parse(raw).userId!==null)continue;}catch{continue;}}
    snapshot[key]=raw;
  }
  return cleanSnapshot(snapshot,surface);
}
const creating=new Map<EscapeSurface,Promise<{code:string;expires:number}>>();
export async function prepareEscape(mode?:ModeId|'group'|'versus',pb?:number,method:'auto'|'prompt'='prompt',surface:EscapeSurface='solo'){
  const env=escapeEnvironment();if(!env?.inApp)throw new Error('not_in_app');
  if(!creating.has(surface))creating.set(surface,(async()=>{
    const snapshot=await snapshotGuest(surface);
    const result=await api<{code:string;expires:number}>('escape/create',{inApp:env.inApp,escapeMethod:method,visitor:await visitorId(),snapshot,surface,mode,pb,completed:visit.completed},{timeoutMs:2500});
    history.replaceState(history.state,'',escapeUrl(location.href,{h:result.code,...surface==='group'&&snapshot['group:room:v1']?{group:snapshot['group:room:v1']}: {}}));
    escapeEvent('handoff_created',mode,pb,undefined,undefined,method);return result;
  })().finally(()=>{creating.delete(surface);}));
  return creating.get(surface)!;
}
interface Redeemed {surface?:EscapeSurface;snapshot:EscapeSnapshot;sourceInApp:InAppBrowser;elapsedMs:number;mode?:ModeId|'group'|'versus';pb?:number;completed:number;escapeMethod?:'auto'|'prompt'}
const RECEIVED='escape:received:v1';
export let escapeArrivalSession: string | undefined;
export let escapeArrival:Redeemed|null=null;
async function applyReceived(row:Redeemed){
  // Persist before applying: if storage fails midway, retry the saved receipt without redeeming twice.
  await AsyncStorage.setItem(RECEIVED,JSON.stringify(row));
  const source=cleanSnapshot(row.snapshot,row.surface),target=await snapshotGuest(row.surface);
  await AsyncStorage.multiSet(Object.entries(mergeSnapshot(target,source)));
  markHomescreenFromApp();
  await AsyncStorage.removeItem(RECEIVED);
  escapeArrival=row;
  escapeArrivalSession=trackingSession();
}
let booted:Promise<void>|null=null;
let autoJoiningUntil=0,autoEscapeLeft=false;
export function versusJoinAfterEscape(){return Platform.OS!=='web'||typeof document==='undefined'||Date.now()>=autoJoiningUntil&&!document.hidden&&!autoEscapeLeft;}
export function startBrowserEscape():Promise<void>{
  if(Platform.OS!=='web')return Promise.resolve();
  return booted??=(async()=>{
    const env=escapeEnvironment();if(!env)return;
    const pending=await AsyncStorage.getItem(RECEIVED).catch(()=>null);
    if(pending){
      const row=JSON.parse(pending) as Redeemed;
      await applyReceived(row);
      history.replaceState(history.state,'',escapeUrl(location.href,{h:null}));
      escapeEvent('handoff_redeemed',row.mode,row.pb,row.sourceInApp,row.elapsedMs,row.escapeMethod);
    }
    const code=new URL(location.href).searchParams.get('h');
    if(code&&!env.inApp){
      try{
        const result=await api<Redeemed>('escape/redeem',{code,visitor:await visitorId(),session:trackingSession()},{timeoutMs:5000});
        await applyReceived(result);
        history.replaceState(history.state,'',escapeUrl(location.href,{h:null}));
        escapeEvent('handoff_redeemed',result.mode,result.pb,result.sourceInApp,result.elapsedMs,result.escapeMethod);
      }catch(e){
        escapeEvent(e instanceof ApiError&&e.status===410?'handoff_expired':'handoff_failed');
        if(e instanceof ApiError&&e.status===410)history.replaceState(history.state,'',escapeUrl(location.href,{h:null}));
        throw e;
      }
    }
    if(env.inApp&&env.android){autoJoiningUntil=Date.now()+1500;document.addEventListener('visibilitychange',()=>{if(Date.now()<=autoJoiningUntil&&document.hidden)autoEscapeLeft=true;});}
    if(env.inApp&&new URL(location.href).searchParams.get('ac')==='1')escapeEvent('auto_fallback');
    if(autoEligible(navigator.userAgent,env.inApp,location.href)){
      // Set the guard even when WebView suppresses the intent without navigating.
      autoJoiningUntil=Date.now()+1500;
      history.replaceState(history.state,'',escapeUrl(location.href,{ac:'1'}));
      try{
        await prepareEscape(undefined,undefined,'auto');escapeEvent('auto_attempt');void flushTrackingForNavigation();
        autoJoiningUntil=Date.now()+1500;location.href=chromeIntent(location.href);
        setTimeout(()=>{if(!document.hidden)escapeEvent('auto_fallback');},1500);
      }catch{escapeEvent('handoff_failed');escapeEvent('auto_fallback');}
    }
  })().catch(e=>{booted=null;throw e;});
}
