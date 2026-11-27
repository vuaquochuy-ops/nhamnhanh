import {Platform} from 'react-native';
const roomCode=/^\d{6}$/,invitePath=/^\/vs\/(\d{6})\/?$/;
/** Đọc mã phòng từ dạng mới `/vs/<mã>` (giữ được qua Messenger) hoặc dạng cũ `?vs=`. */
export function versusInviteCode(url:string){try{const parsed=new URL(url),fromPath=invitePath.exec(parsed.pathname)?.[1],legacy=parsed.searchParams.get('vs');return fromPath??(legacy&&roomCode.test(legacy)?legacy:null);}catch{return null;}}
/** Lời mời mới ở mọi nền tảng dùng `/vs/<mã>` trên domain chính, giống web từ 14/11/2026. */
export function versusInviteUrl(code:string){
 if(!roomCode.test(code))throw Error('invalid_versus_code');
 const base=process.env.EXPO_PUBLIC_SITE_URL||(Platform.OS==='web'&&typeof location!=='undefined'?location.origin:'https://nhamnhanh.com');
 const url=new URL('/vs/'+code,base);url.searchParams.set('utm_source','friend');url.searchParams.set('utm_medium','versus_invite');return url.href;
}
export const formattedRoomCode=(code:string)=>code.slice(0,3)+' '+code.slice(3);
export function removeVersusInvite(){if(Platform.OS==='web'&&typeof location!=='undefined'){const url=new URL(location.href);if(invitePath.test(url.pathname))url.pathname='/';url.searchParams.delete('vs');history.replaceState(history.state,'',url.href);}}
