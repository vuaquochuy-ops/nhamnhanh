import {browserContext} from './homescreen';
export const roundBucket=(n:number)=>n<1?'0':n===1?'1':n===2?'2':n<5?'3-4':'5+';
export const pairBucket=(n:number)=>n<1?'0':n===1?'1':n<5?'2-4':n<10?'5-9':'10+';
export function channelTracking(ua:string,platform:string,touches:number,standalone:boolean,fromApp:boolean,rounds:number){
 const installPlatform=/Android/i.test(ua)?'android':/iPhone|iPad|iPod/i.test(ua)||platform==='MacIntel'&&touches>1?'ios':'other';
 return {installPlatform,fromApp:fromApp?1:0,browserContext:browserContext(ua,platform,touches,standalone),hsRounds:roundBucket(rounds)};
}
export const INVITE_ACTIONS=['invite_shown','invite_share','invite_shared','invite_cancel','invite_copy_link','invite_copy_code','invite_failed','invite_open','invite_join_auto','invite_join_manual','invite_join_ok','invite_join_failed','invite_create_instead','invite_dismiss'] as const;
export const INVITE_ERRORS=['not_found','full','same_owner','blocked','suspended','expired'] as const;
