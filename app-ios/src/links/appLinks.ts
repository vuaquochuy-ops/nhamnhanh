import {decodeChallenge,type Challenge} from '../engine/challenge';
import {readAttribution,readEntryMode,type Attribution} from '../engine/research';

export type AppLinkScreen = {name:'menu'} | {name:'entry';mode:'sprint'|'blitz'} | {name:'versus';inviteCode:string} | {name:'group';inviteCode:string} | {name:'challenge';challenge:Challenge} | {name:'password-reset';token:string};
/** Coarse link kind for tracking. Never carries the URL, room code, token or challenge payload. */
export type AppLinkKind = 'vs'|'group'|'c'|'mode'|'menu'|'reset'|'r';
export type AppLinkDomain = 'new'|'legacy';
export type AppLink = {screen:AppLinkScreen;source:Attribution;kind:AppLinkKind;domain:AppLinkDomain} | {distribution:string;domain:AppLinkDomain};

/** Both domains are signed into the binary; the new domain is where the web moved players on 09/11/2026. */
export const APP_LINK_ORIGINS = {new:'https://nhamnhanh.com',legacy:'https://nham-nhanh.vercel.app'} as const;
const roomCode=/^\d{6}$/,versusPath=/^\/vs\/(\d{6})\/?$/;

/** Which signed domain a URL belongs to, or null. https only, no credentials, no www/subdomains. */
export function appLinkDomain(value:string):AppLinkDomain|null {
 if(typeof value!=='string'||value.length>50000)return null;
 try {
  const url=new URL(value);
  if(url.protocol!=='https:'||url.username||url.password)return null;
  if(url.origin===APP_LINK_ORIGINS.new)return 'new';
  if(url.origin===APP_LINK_ORIGINS.legacy)return 'legacy';
  // Chỉ bản thử nối staging: link mời của web staging mở vào app (QA 39 #5).
  if(process.env.EXPO_PUBLIC_APP_ENV==='staging'&&url.origin==='https://staging.nhamnhanh.com')return 'new';
  return null;
 }catch{return null;}
}

/** Only the published companion website can navigate the app. Never persist or log URLs. */
export function parseAppLink(value:string):AppLink|null {
 const domain=appLinkDomain(value);if(!domain)return null;
 try {
  const url=new URL(value);
  if(/^\/r\/[a-z0-9_-]{3,40}$/.test(url.pathname))return {distribution:url.pathname.slice(3),domain};
  const p=url.searchParams,source=readAttribution(url.search);
  // Web invitations since 14/11 keep the room in the path because Messenger may drop the query.
  const fromPath=versusPath.exec(url.pathname)?.[1];
  if(fromPath)return {screen:{name:'versus',inviteCode:fromPath},source,kind:'vs',domain};
  if(url.pathname!=='/')return null;
  const hash=new URLSearchParams(url.hash.slice(1));
  if(hash.has('reset')){
   const token=hash.get('reset')??'';
   return /^[a-f0-9]{64}$/.test(token)?{screen:{name:'password-reset',token},source:{},kind:'reset',domain}:null;
  }
  if(p.has('vs')){const code=p.get('vs')??'';return roomCode.test(code)?{screen:{name:'versus',inviteCode:code},source,kind:'vs',domain}:null;}
  if(p.has('group')){const code=p.get('group')??'';return roomCode.test(code)?{screen:{name:'group',inviteCode:code},source,kind:'group',domain}:null;}
  if(p.has('c')){const challenge=decodeChallenge(p.get('c')??'');return challenge?{screen:{name:'challenge',challenge},source,kind:'c',domain}:null;}
  const mode=readEntryMode(url.search);
  if(mode)return {screen:{name:'entry',mode},source,kind:'mode',domain};
  if(!p.has('mode'))return {screen:{name:'menu'},source,kind:'menu',domain};
  return null;
 }catch{return null;}
}

/** Native /r/ resolution must return our own root URL, never an external redirect. */
export function resolvedDistribution(search:string,domain:AppLinkDomain='new'):AppLink|null {
 const href=distributionWebUrl(search,domain);if(!href)return null;
 const parsed=parseAppLink(href);
 return parsed&&!('distribution' in parsed)?{...parsed,kind:'r'}:null;
}

/** The web address a resolved /r/ link leads to, on the domain the link was opened from. */
export function distributionWebUrl(search:string,domain:AppLinkDomain='new'):string|null {
 if(typeof search!=='string'||search.length>2000||!search.startsWith('?'))return null;
 try{return new URL('/'+search,APP_LINK_ORIGINS[domain]).toString();}catch{return null;}
}

/**
 * A link on our domains that this build cannot route opens in Safari instead of leaving the player on Home.
 * The AASA excludes the `#no_universal_links` fragment, so iOS will not hand the link straight back to the app.
 */
export function webFallbackUrl(value:string):string|null {
 if(!appLinkDomain(value))return null;
 try{const url=new URL(value);url.hash='no_universal_links';return url.toString();}catch{return null;}
}
