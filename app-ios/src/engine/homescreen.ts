import {inAppBrowser} from './escapeFlow';

export type BrowserContext = 'inapp-ios'|'inapp-android'|'safari'|'chrome-android'|'standalone'|'other';
export type GuideKind = 'ios18'|'ios26'|'generic'|'android';
export const HOMESCREEN_ACTIONS = ['card_eligible','card_shown','card_add','card_close','sheet_shown','sheet_add','sheet_later','guide_open','guide_done','install_prompt','install_accepted','install_dismissed','installed','standalone_first_open','standalone_restore_ok','standalone_restore_failed','snapshot_refresh_failed','sheet_suppressed','guide_ready','guide_prepare_failed','guide_retry','guide_close','guide_reload','guide_resumed','hint_hidden','account_entry_shown','welcome_shown','welcome_login_shown','welcome_login_later','welcome_error_continue','welcome_error_login'] as const;
export function browserContext(ua:string, platform='', touches=0, standalone=false):BrowserContext {
  if(standalone)return 'standalone';
  const android=/Android/i.test(ua),ios=/iPhone|iPad|iPod/i.test(ua)||platform==='MacIntel'&&touches>1;
  if(inAppBrowser(ua,platform,touches))return android?'inapp-android':'inapp-ios';
  if(ios&&/Safari\//.test(ua)&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua))return 'safari';
  if(android&&/Chrome\//.test(ua)&&!/EdgA|OPR\/|SamsungBrowser/.test(ua))return 'chrome-android';
  return 'other';
}
export function guideKind(ua:string,context:BrowserContext):GuideKind {
  if(context==='chrome-android')return 'android';
  const version=Number(/Version\/(\d+)/.exec(ua)?.[1]);
  return version>=16&&version<26?'ios18':'generic';
}
export const installEligible=(context:BrowserContext)=>context==='safari'||context==='chrome-android';
type InstallEligibility = {context:BrowserContext;completed:number;installed:boolean;closed:boolean};
export const homescreenCardEligible=(p:InstallEligibility)=>installEligible(p.context)&&p.completed>=2&&!p.installed&&!p.closed;
export const homescreenPromptEligible=(p:InstallEligibility&{later:number;prompted:boolean;fromApp:boolean})=>homescreenCardEligible(p)&&!p.fromApp&&!p.prompted&&p.later===0;
export function homescreenUrl(href:string,code:string|null){
  const url=new URL(href);url.searchParams.delete('h');
  if(code===null)url.searchParams.delete('hs');else url.searchParams.set('hs',code);
  url.searchParams.set('src','homescreen');return url.href;
}
