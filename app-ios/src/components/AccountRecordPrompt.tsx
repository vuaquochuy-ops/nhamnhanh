import {useEffect,useRef,useState} from 'react';
import {StyleSheet,View} from 'react-native';
import {Text} from '../i18n/ui';
import {t} from '../i18n/core';
import {formatRecord} from '../i18n/format';
import {useAccount} from '../account/AccountProvider';
import {trackEngagement} from '../account/track';
import {soloLifetimeCount,promptedToday,claimPromptToday} from '../account/accountPrompt';
import {accountPromptEligible} from '../engine/authPolicy';
import {surveyOverlayBusy,subscribeSurveyOverlay,escapeOverlayPending} from './surveyOverlay';
import type {RunResult} from '../engine/modes';
import type {SaveOutcome} from '../account/runQueue';
import {Button} from './Button';
import {colors} from '../theme';
export function AccountRecordPrompt({result:r,newRecord,pb,saved,effects,onAccount,onVisibleChange}:{result:RunResult;newRecord:boolean;pb:number;saved?:SaveOutcome;effects:string;onAccount:()=>void;onVisibleChange?:(visible:boolean)=>void}){
 const a=useAccount(),[show,setShow]=useState(false),[plays,setPlays]=useState(0);
 useEffect(()=>{onVisibleChange?.(show);return()=>onVisibleChange?.(false);},[show,onVisibleChange]);
 // Result effects are scheduled up to 1.5s after mount; never claim the daily invitation first.
 const safeAt=useRef(Date.now()+6000),skipped=useRef(false),invited=useRef(false);
 useEffect(()=>{if(effects){safeAt.current=Math.max(safeAt.current,Date.now()+3900);setShow(false);}},[effects]);
 useEffect(()=>{if(escapeOverlayPending())skipped.current=true;return subscribeSurveyOverlay(busy=>{if(busy){setShow(false);if(escapeOverlayPending())skipped.current=true;}});},[]);
 useEffect(()=>{
  if(a.user||!newRecord||a.sessionState!=='ready')return;
  let alive=true;
  const timer=setInterval(()=>{
   if(skipped.current)return;
   if(escapeOverlayPending()){skipped.current=true;setShow(false);return;}
   if(Date.now()<safeAt.current||!saved||saved.status==='pending'&&saved.message==='Đang giữ nhật ký và lưu thành tích…'||surveyOverlayBusy()||typeof document!=='undefined'&&document.hidden){setShow(false);return;}
   if(invited.current){setShow(true);return;}
   void soloLifetimeCount().then(lifetime=>{
    if(!alive||skipped.current||invited.current||surveyOverlayBusy())return;
    const guestPlays=Math.max(a.guestRuns??0,a.queuedRuns.filter(row=>row.userId===null).length);
    if(guestPlays<1)return;
    if(!accountPromptEligible({guest:!a.user,solo:['sprint','blitz','zen'].includes(r.mode),newRecord,plays:Math.max(lifetime,guestPlays),shownToday:promptedToday(),safariPending:escapeOverlayPending()}))return;
    if(!claimPromptToday()){skipped.current=true;return;}
    invited.current=true;setPlays(guestPlays);setShow(true);trackEngagement('auth_flow',r.mode,{action:'account_prompt',status:'shown'});
   });
  },150);return()=>{alive=false;clearInterval(timer);};
 },[a.user?.id,a.sessionState,a.guestRuns,a.queuedRuns.length,newRecord,saved]);
 if(!show||a.user)return null;
 return <View style={s.box}><Text accessibilityRole="header" style={s.title}>{t('Lưu kỷ lục {pb} vào tài khoản',{pb:formatRecord(r.mode,pb)})}</Text><Text style={s.text}>{t('Giữ kỷ lục, bậc và {n} ván đã chơi khi đổi máy hoặc xóa trình duyệt. Mất 10 giây.',{n:plays})}</Text><Button label="Tạo tài khoản" onPress={()=>{skipped.current=true;setShow(false);trackEngagement('auth_flow',r.mode,{action:'account_prompt',status:'click'});onAccount();}}/><Button label="Để sau" variant="quiet" onPress={()=>{skipped.current=true;trackEngagement('auth_flow',r.mode,{action:'account_prompt',status:'later'});setShow(false);}}/></View>;
}
const s=StyleSheet.create({box:{backgroundColor:colors.highlighter,borderRadius:12,padding:14,gap:10,marginBottom:10},title:{fontSize:20,lineHeight:26,fontWeight:'800',color:colors.ink},text:{fontSize:15,lineHeight:22,color:colors.ink}});
