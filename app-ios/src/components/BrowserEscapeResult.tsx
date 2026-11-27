import {popupShown,popupUsed,promptSuppressed} from './resultPromptBudget';
import {useEffect,useRef,useState} from 'react';
import {Modal,Platform,Pressable,ScrollView,StyleSheet,View} from 'react-native';
import {Text} from '../i18n/ui';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {t} from '../i18n/core';
import {useLanguage} from '../i18n/store';
import {Button} from './Button';
import {WebMotionView} from './useWebMotion';
import {colors} from '../theme';
import {completeEscapeRound,deferEscapeVisit,dismissCount,dismissEscape,escapePrompted,markEscapePrompted,escapeEnvironment,escapeEvent,prepareEscape} from '../account/browserEscape';
import {shouldPrompt} from '../engine/escapeFlow';
import {formatRecord,type RunResult} from '../engine/modes';
import type {SaveOutcome} from '../account/runQueue';
import {acquireSurveyOverlay,releaseSurveyOverlay} from './surveyOverlay';


export function escapeResultPolicy(result:RunResult){
  const inApp=!!escapeEnvironment()?.inApp;
  const rounds=inApp?completeEscapeRound(`${result.mode}:${result.seed}:${result.durationMs}`):0;
  return {first:rounds===1,auto:inApp&&!escapePrompted()&&shouldPrompt(rounds,dismissCount())};
}

export function BrowserEscapeResult({result:r,pb,saved,effects,allowAuto=true}:{allowAuto?:boolean;result:RunResult;pb:number;saved?:SaveOutcome;effects:string}){
  useLanguage();
  const insets=useSafeAreaInsets();
  const env=escapeEnvironment(),eligible=!!env?.inApp;
  const [open,setOpen]=useState(false),[error,setError]=useState(''),[copying,setCopying]=useState(false),[copied,setCopied]=useState(false);
  const [manualUrl,setManualUrl]=useState(''),[linkExpires,setLinkExpires]=useState(0);
  const [available,setAvailable]=useState(false);
  const key=useRef(Symbol('browser-escape')),count=useRef(0),autoShown=useRef(false),later=useRef(false),chipShown=useRef(false);
  const safeAt=useRef(Date.now()+900),mounted=useRef(true);
  useEffect(()=>{
    if(!eligible)return;
    mounted.current=true;count.current=completeEscapeRound(`${r.mode}:${r.seed}:${r.durationMs}`);
    // Reserve the existing overlay coordinator until the first invitation is resolved.
    if(!escapePrompted()&&shouldPrompt(count.current,dismissCount())){
      if(popupUsed()&&!allowAuto)promptSuppressed('escape_prompt','budget',r.mode);
      else if(allowAuto)acquireSurveyOverlay(key.current);
    }
    return()=>{mounted.current=false;releaseSurveyOverlay(key.current);};
  },[allowAuto]);
  useEffect(()=>{
    if(!eligible||!saved||saved.status==='pending'&&saved.message==='Đang giữ nhật ký và lưu thành tích…')return;
    const refresh=()=>{void prepareEscape(r.mode,pb).then(row=>{if(mounted.current){setLinkExpires(row.expires);setError('');}},()=>{if(mounted.current){escapeEvent('handoff_failed',r.mode,pb);setError('Chưa tạo được link chuyển tiến độ. Bấm sao chép để thử lại.');}});};
    refresh();const renewal=setInterval(refresh,10*60000);
    return()=>clearInterval(renewal);
  },[saved?.status,saved?.message]);
  useEffect(()=>{if(effects)safeAt.current=Math.max(safeAt.current,Date.now()+3900);},[effects]);
  useEffect(()=>{
    if(!eligible)return;
    const timer=setInterval(()=>{
      if(Date.now()<safeAt.current||document.hidden)return;
      if(!saved||saved.status==='pending'&&saved.message==='Đang giữ nhật ký và lưu thành tích…')return;
      setAvailable(true);if(!chipShown.current){chipShown.current=true;escapeEvent('chip_shown',r.mode,pb);}
      if(!allowAuto||popupUsed()||autoShown.current||escapePrompted()||linkExpires<=Date.now()||!shouldPrompt(count.current,dismissCount()))return;
      // Wait for the save attempt, including a late mastery celebration. Offline queues remain on the source.
      if(acquireSurveyOverlay(key.current)){autoShown.current=true;popupShown();markEscapePrompted();setOpen(true);escapeEvent('prompt_shown',r.mode,pb,undefined,undefined,undefined,1);}
    },150);
    return()=>clearInterval(timer);
  },[eligible,saved,pb,linkExpires,allowAuto]);
  const close=()=>{
    if(!later.current){later.current=true;if(deferEscapeVisit())dismissEscape();}
    escapeEvent('prompt_later',r.mode,pb);setOpen(false);releaseSurveyOverlay(key.current);
  };
  const show=()=>{
    if(!acquireSurveyOverlay(key.current))return;
    autoShown.current=true;markEscapePrompted();escapeEvent('chip_click',r.mode,pb);escapeEvent('prompt_shown',r.mode,pb);setOpen(true);
  };
  const copy=async()=>{
    setCopying(true);setCopied(false);setError('');setManualUrl('');
    try{
      const row=await prepareEscape(r.mode,pb);setLinkExpires(row.expires);
      escapeEvent('prompt_copy',r.mode,pb);
      const url=location.href;
      try{await navigator.clipboard.writeText(url);setCopied(true);}catch{setManualUrl(url);}
    }catch{escapeEvent('handoff_failed',r.mode,pb);setError('Chưa tạo được link chuyển tiến độ. Bấm sao chép để thử lại.');}
    finally{if(mounted.current)setCopying(false);}
  };
  if(Platform.OS!=='web'||!eligible||!available)return null;
  const linkReady=linkExpires>Date.now();
  const browser=env!.browser,menu=env!.android?'⋮':'⋯';
  return <>
    <Pressable accessibilityRole="button" onPress={show} style={({pressed})=>[s.chip,pressed&&{opacity:.8}]}><Text style={s.chipText}>{t('🔒 Chơi trên {browser} để giữ kỷ lục',{browser})}</Text></Pressable>
    <Modal transparent visible={open} animationType="none" onRequestClose={close}>
      <View style={s.overlay}>
        <View style={[s.arrow,{top:Math.max(8,insets.top),right:Math.max(16,insets.right)},!linkReady&&{display:'none'}]} pointerEvents="none" aria-hidden>
          <WebMotionView motionKey={open?'arrow':null} frames={[{transform:'translate(0,0)'},{transform:'translate(4px,-7px)'},{transform:'translate(0,0)'}]} options={{duration:1100,iterations:Infinity,easing:'ease-in-out'}}><Text style={s.arrowMark}>↗</Text></WebMotionView>
          <Text style={s.arrowText}>{t('Bấm {menu}',{menu})}</Text>
        </View>
        <View style={s.panel} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={[s.body,{paddingBottom:Math.max(24,insets.bottom)}]}>
            <Text accessibilityRole="header" style={s.title}>{t('Chơi trên {browser} để giữ kỷ lục {pb}',{browser,pb:formatRecord(r.mode,pb)})}</Text>
            <View style={s.benefits}>
              <Text style={s.benefitTitle}>🔒 Lưu kỷ lục và bậc.</Text>
              <Text style={s.bodyText}>{t('Mở bằng {browser}, lần sau mở lại là thấy ngay.',{browser})}</Text>
              <Text style={s.benefitTitle}>⚡ Chơi mượt hơn.</Text>
              <Text style={s.bodyText}>Toàn màn hình, phím bấm nhạy hơn, không bị app chen ngang.</Text>
            </View>
            {linkReady&&<View style={s.steps}>
              <View style={s.step}><Text style={s.stepLabel}>Bước 1</Text><Text style={s.bodyText}>{t('Bấm {menu} ở góc trên bên phải',{menu})}</Text></View>
              <View style={s.step}><Text style={s.stepLabel}>Bước 2</Text><Text style={s.bodyText}>{env!.android?'Chọn “Mở trong Chrome”':'Chọn “Mở trong trình duyệt”'}</Text></View>
            </View>}
            <Button label={copying?'Đang tạo link…':'Không thấy nút? Sao chép link'} variant="secondary" disabled={copying} onPress={()=>void copy()}/>
            {copied&&<Text accessibilityLiveRegion="polite" style={s.status}>{t('Đã chép link. Mở {browser} và dán vào thanh địa chỉ.',{browser})}</Text>}
            {!!manualUrl&&<><Text style={s.bodyText}>Chạm giữ link để sao chép:</Text><Text selectable verbatim style={s.link}>{manualUrl}</Text></>}
            {!!error&&<Text accessibilityLiveRegion="polite" style={s.error}>{error}</Text>}
            <Button label="Để sau, chơi tiếp ở đây" variant="quiet" onPress={close}/>
          </ScrollView>
        </View>
      </View>
    </Modal>
  </>;
}
const s=StyleSheet.create({
  chip:{backgroundColor:colors.highlighter,borderRadius:14,paddingHorizontal:14,paddingVertical:12,minHeight:48,justifyContent:'center',marginBottom:8},
  chipText:{color:colors.ink,fontSize:15,lineHeight:21,fontWeight:'800',textAlign:'center'},
  overlay:{flex:1,backgroundColor:'rgba(18,26,46,.65)',justifyContent:'flex-end',alignItems:'center'},
  arrow:{position:'absolute',top:8,right:16,alignItems:'flex-end'},arrowMark:{fontSize:58,lineHeight:64,color:colors.key,fontWeight:'800'},arrowText:{fontSize:16,fontWeight:'800',color:colors.key},
  panel:{backgroundColor:colors.key,borderTopLeftRadius:22,borderTopRightRadius:22,width:'100%',maxWidth:480,maxHeight:'80%'},
  body:{padding:20,paddingBottom:24,gap:16},title:{fontSize:24,lineHeight:29,fontWeight:'800',color:colors.ink},
  benefits:{gap:6},benefitTitle:{fontSize:17,lineHeight:23,fontWeight:'800',color:colors.ink,marginTop:4},bodyText:{fontSize:15,lineHeight:21,color:colors.ink},
  steps:{flexDirection:'row',gap:12},step:{flex:1,borderWidth:1,borderStyle:'dashed',borderColor:colors.gridMajor,borderRadius:12,padding:12,gap:5},stepLabel:{fontSize:13,fontWeight:'700',color:colors.inkSoft},
  status:{fontSize:15,lineHeight:21,color:colors.tick},error:{fontSize:15,lineHeight:21,color:colors.redPen},link:{fontSize:13,color:colors.ink,lineHeight:19},
});
