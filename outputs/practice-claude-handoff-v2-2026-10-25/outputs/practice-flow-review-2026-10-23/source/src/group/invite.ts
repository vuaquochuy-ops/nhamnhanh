import { Platform } from 'react-native';
export function groupInviteCode(url:string){try{const p=new URL(url).searchParams.get('group');return p&&/^\d{6}$/.test(p)?p:null;}catch{return null;}}
export function readGroupInvite(){return Platform.OS==='web'&&typeof window!=='undefined'?groupInviteCode(window.location.href):null;}
export function groupInviteUrl(code:string){
 const configured=process.env.EXPO_PUBLIC_SITE_URL;
 const base=configured||(Platform.OS==='web'&&typeof window!=='undefined'?window.location.origin:'https://nham-nhanh.vercel.app');
 const url=new URL('/',base);url.searchParams.set('group',code);url.searchParams.set('utm_source','friend');url.searchParams.set('utm_medium','group_invite');return url.toString();
}
