import {rememberLogin} from './rememberedLogin';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';
import {api,ApiError} from './api';
import {snapshotGuest} from './browserEscape';
import {cleanSnapshot,mergeSnapshot,type EscapeSnapshot} from '../engine/escapeFlow';
import {browserContext,guideKind,homescreenUrl,installEligible,type BrowserContext} from '../engine/homescreen';
import {trackEngagement,visitorId,flushTrackingForNavigation,trackingSession} from './track';
import {warmHomescreen,markHomescreenInstalled,incrementHomescreenRounds,claimHomescreenCardEligibility,claimHomescreenSuppression} from './homescreenState';

export function isStandalone(){return Platform.OS==='web'&&typeof window!=='undefined'&&typeof navigator!=='undefined'&&((navigator as Navigator&{standalone?:boolean}).standalone===true||!!window.matchMedia?.('(display-mode: standalone)').matches);}
export function homescreenEnvironment(){
 const context:BrowserContext=Platform.OS==='web'&&typeof window!=='undefined'&&typeof navigator!=='undefined'?browserContext(navigator.userAgent,navigator.platform,navigator.maxTouchPoints,isStandalone()):'other';
 return {context,guide:guideKind(typeof navigator==='undefined'?'':navigator.userAgent,context),eligible:installEligible(context)};
}
export function homescreenEvent(action:string,extra:Record<string,unknown>={}){trackEngagement('homescreen_flow',undefined,{action,...extra});}
const CAP='homescreen:capability:v1',RECEIPT='homescreen:receipt:v1',RESTORED='homescreen:restored:v1',OPENS='homescreen:opens:v1';
export {installState,subscribeHomescreen,warmHomescreen,closeHomescreenCard,laterHomescreen,markHomescreenInstalled,claimHomescreenPrompt} from './homescreenState';
export function recordHomescreenCardEligibility(){
 if(claimHomescreenCardEligibility(homescreenEnvironment().context))homescreenEvent('card_eligible');
}
const completed=new Set<string>();
export function completeHomescreenRound(key:string){
 if(!homescreenEnvironment().eligible||completed.has(key))return;
 completed.add(key);
 incrementHomescreenRounds();
 recordHomescreenCardEligibility();
 const reason=claimHomescreenSuppression(homescreenEnvironment().context);if(reason)homescreenEvent('sheet_suppressed',{skipReason:reason});
}
export async function checkHomescreenInstalled(){warmHomescreen();if(!homescreenEnvironment().eligible)return;try{if((await api<{installed:boolean}>('homescreen/status')).installed)markHomescreenInstalled();}catch{}}
interface Capability{code:string;expires:number}
type GuideSource='card'|'sheet'|'account';
export interface InstallResume extends Capability {source:GuideSource}
const RESUME='homescreen:guide-resume:v1';
export function pendingInstallResume():InstallResume|null {
 if(Platform.OS!=='web'||typeof sessionStorage==='undefined')return null;
 try{
  const row=JSON.parse(sessionStorage.getItem(RESUME)??'null');
  if(row?.expires>Date.now()&&['card','sheet','account'].includes(row.source)&&row.code===new URL(location.href).searchParams.get('hs'))return row;
 }catch{}
 return null;
}
export function consumeInstallResume(){const row=pendingInstallResume();try{sessionStorage.removeItem(RESUME);}catch{}return row;}
/** Safari snapshots its launch URL on document load. One navigation per guide opening,
 * after the server has durably stored the code/snapshot; never called on Android/native. */
export function reloadForHomescreen(cap:Capability,source:GuideSource){
 if(homescreenEnvironment().context!=='safari')return false;
 sessionStorage.setItem(RESUME,JSON.stringify({...cap,source}));
 history.replaceState(history.state,'',homescreenUrl(location.href,cap.code));
 // reload() forces a document load even when the original campaign URL has a fragment.
 homescreenEvent('guide_reload',{source});void flushTrackingForNavigation();location.reload();return true;
}
export async function confirmInstallResume(cap:Capability){
 let last:unknown;
 for(let n=0;n<3;n++){
  try{await api('homescreen/ready',{code:cap.code},{timeoutMs:1300});return;}
  catch(e){last=e;if(e instanceof ApiError&&e.status===410)throw e;if(n<2)await new Promise(r=>setTimeout(r,250));}
 }throw last;
}
function capability():Capability|null{try{const row=JSON.parse(localStorage.getItem(CAP)??'null');if(row?.expires>Date.now()&&/^[\w-]{32}$/.test(row.code))return row;localStorage.removeItem(CAP);}catch{}return null;}
function installManifest(code:string){
 if(homescreenEnvironment().context==='safari')return;
 const link=document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
 if(link){const start=new URL(homescreenUrl(location.href,code));link.href='/api/homescreen/manifest?'+new URLSearchParams({start:start.pathname+start.search+start.hash}).toString();}
}
let preparing:Promise<Capability>|null=null;
export function prepareHomescreen(username?:string):Promise<Capability>{
 return preparing??=(async()=>{
   // Throw payload overflow before the retry loop; repeating the same snapshot cannot fix it.
   const snapshot=username?{}:await snapshotGuest();let last:unknown;
   for(let n=0;n<3;n++){
     try{
       const cap=await api<Capability>('homescreen/create',{snapshot,visitor:await visitorId()},{timeoutMs:1300});
       localStorage.setItem(CAP,JSON.stringify(cap));
       history.replaceState(history.state,'',homescreenUrl(location.href,cap.code));installManifest(cap.code);return cap;
     }catch(e){last=e;if(e instanceof ApiError&&e.status===413)throw new Error('handoff_payload');if(n<2)await new Promise(r=>setTimeout(r,250));}
   }throw last;
 })().finally(()=>{preparing=null;});
}
export async function refreshHomescreenSnapshot(username?:string){
 if(!homescreenEnvironment().eligible)return;const cap=capability();if(!cap)return;
 try{await api('homescreen/refresh',{code:cap.code,snapshot:username?{}:await snapshotGuest()},{timeoutMs:2500});}
 catch(e){homescreenEvent('snapshot_refresh_failed',{restoreReason:e instanceof ApiError&&e.status===410?'expired':e instanceof Error&&e.message==='handoff_payload'?'payload':'network'});}
}
type Receipt={snapshot:EscapeSnapshot;code:string;accountName?:string|null};
export let standaloneFirstSession: string | undefined;
export let standaloneArrival:{first:boolean;ok:boolean;reason?:string;loginRequired?:boolean;welcomeUntil?:number}|null=null;
let boot:Promise<void>|null=null;
async function applyReceipt(receipt:Receipt){
 await AsyncStorage.setItem(RECEIPT,JSON.stringify(receipt));
 const merged=mergeSnapshot(await snapshotGuest(),cleanSnapshot(receipt.snapshot));
 await AsyncStorage.multiSet(Object.entries(merged));
 if(receipt.accountName){await rememberLogin(receipt.accountName);await AsyncStorage.setItem('homescreen:login-required:v1',receipt.accountName);}
 await AsyncStorage.setItem(RESTORED,receipt.code);
 await AsyncStorage.removeItem(RECEIPT);
}
export function startHomescreen(){
 if(Platform.OS!=='web')return Promise.resolve();
 return boot??=(async()=>{
  warmHomescreen();const env=homescreenEnvironment();
  if(!isStandalone()){
    const cap=capability();if(cap)installManifest(cap.code);
    void checkHomescreenInstalled();
    if(env.eligible){
      const check=()=>{if(!document.hidden)void checkHomescreenInstalled();};
      window.addEventListener('focus',check);document.addEventListener('visibilitychange',check);
    }
    if(env.eligible&&'serviceWorker' in navigator)void navigator.serviceWorker.register('/homescreen-sw.js').catch(()=>{});
    return;
  }
  const opens=Number(await AsyncStorage.getItem(OPENS))||0;await AsyncStorage.setItem(OPENS,String(opens+1));
  markHomescreenInstalled();if(!opens){homescreenEvent('standalone_first_open');standaloneFirstSession=trackingSession();}
  const code=new URL(location.href).searchParams.get('hs');
  try{
    const pending=await AsyncStorage.getItem(RECEIPT);if(pending)await applyReceipt(JSON.parse(pending));
    const restored=await AsyncStorage.getItem(RESTORED);
    if(code&&code!==restored){
      const row=await api<{snapshot:EscapeSnapshot;accountName?:string|null}>('homescreen/redeem',{code},{timeoutMs:5000});
      await applyReceipt({snapshot:row.snapshot,accountName:row.accountName,code});if(!row.accountName)homescreenEvent('standalone_restore_ok');
    }else if(!restored){
      // Chrome shares storage with the installed app. A local confirmed install is sufficient there.
      const hasLocal=Object.keys(await snapshotGuest()).length>0;
      if(!/Android/i.test(navigator.userAgent)||!hasLocal)throw new Error('homescreen_missing');
      await AsyncStorage.setItem(RESTORED,'android-shared');homescreenEvent('standalone_restore_ok');
    }
    standaloneArrival={first:opens===0,ok:true,loginRequired:!!(await AsyncStorage.getItem('homescreen:login-required:v1'))};
    const url=new URL(location.href);url.searchParams.delete('hs');history.replaceState(history.state,'',url.href);
  }catch(e){
    const reason=e instanceof ApiError&&e.status===410?(e.message==='homescreen_used'?'used':'expired'):e instanceof Error&&e.message==='homescreen_missing'?'missing':'network';
    standaloneArrival={first:opens===0,ok:false,reason};homescreenEvent('standalone_restore_failed',{restoreReason:reason});
  }
 })().catch(e=>{boot=null;if(isStandalone()){standaloneArrival={first:true,ok:false,reason:'storage'};homescreenEvent('standalone_restore_failed',{restoreReason:'storage'});return;}throw e;});
}
