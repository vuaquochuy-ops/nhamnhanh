import type {InAppBrowser} from './escapeFlow';
export function inAppLabel(app:InAppBrowser){return ({facebook:'Messenger',instagram:'Instagram',zalo:'Zalo',threads:'Threads',tiktok:'TikTok',line:'LINE','android-webview':'app này','ios-webview':'app này'})[app];}
export function safariNoteEligible(env:{inApp:InAppBrowser|null}|null,desktop:boolean){return !!env?.inApp&&!desktop;}
