import {popupShown,popupUsed,promptSuppressed} from './resultPromptBudget';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthPanel} from './AuthPanel';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Image,Modal,Platform,Pressable,ScrollView,StyleSheet,View} from 'react-native';
import {Text} from '../i18n/ui';
import {t} from '../i18n/core';
import {useLanguage} from '../i18n/store';
import {Button} from './Button';
import {colors} from '../theme';
import {WebMotionView} from './useWebMotion';
import {acquireSurveyOverlay,releaseSurveyOverlay,subscribeSurveyOverlay} from './surveyOverlay';
import {homescreenCardEligible,homescreenPromptEligible,type GuideKind} from '../engine/homescreen';
import {formatRecord,type RunResult} from '../engine/modes';
import type {SaveOutcome} from '../account/runQueue';
import {confirmInstallResume,pendingInstallResume,consumeInstallResume,reloadForHomescreen,type InstallResume,homescreenEnvironment,installState,warmHomescreen,subscribeHomescreen,closeHomescreenCard,laterHomescreen,markHomescreenInstalled,homescreenEvent,claimHomescreenPrompt,recordHomescreenCardEligibility,prepareHomescreen,startHomescreen,standaloneArrival,isStandalone} from '../account/homescreen';
import {useAccount} from '../account/AccountProvider';
import {rememberedLoginNow,readRememberedLogin} from '../account/rememberedLogin';

type Source='card'|'sheet'|'account';
interface InstallPrompt extends Event {prompt:()=>Promise<void>;userChoice:Promise<{outcome:'accepted'|'dismissed'}>}
let deferred:InstallPrompt|null=null;
const INSTALL='nham:homescreen-guide';
let accountEntryMeasured=false;
function openInstall(source:Source){
 if(deferred){const event=deferred;deferred=null;homescreenEvent('install_prompt');void event.prompt().then(()=>event.userChoice).then(choice=>{
  homescreenEvent(choice.outcome==='accepted'?'install_accepted':'install_dismissed');
  if(choice.outcome==='accepted')markHomescreenInstalled();else if(source==='sheet')laterHomescreen();
 }).catch(()=>window.dispatchEvent(new CustomEvent(INSTALL,{detail:source})));}
 else window.dispatchEvent(new CustomEvent(INSTALL,{detail:source}));
}
function useInstallState(){const[,update]=useState(0);useEffect(()=>{warmHomescreen();update(n=>n+1);return subscribeHomescreen(()=>update(n=>n+1));},[]);return installState();}

/** Resolve the local handoff before account state, ticket requests, or cached mastery load. */
export function HomescreenGate({children}:{children:ReactNode}){
 const[ready,setReady]=useState(Platform.OS!=='web'),[failed,setFailed]=useState(false);
 useEffect(()=>{if(Platform.OS!=='web')return;void startHomescreen().then(()=>setReady(true),()=>{setFailed(true);});},[]);
 if(Platform.OS!=='web')return <>{children}</>;
 if(!ready)return <View style={s.loading}><Text>{failed?'Chưa mang được kỷ lục sang. Mở Nhẩm Nhanh trong Safari một lần để chuyển.':'Đang chuẩn bị…'}</Text>{failed&&<Button label="Thử lại" onPress={()=>{setFailed(false);void startHomescreen().then(()=>setReady(true),()=>setFailed(true));}}/>}</View>;
 return <>{children}</>;
}

export function HomescreenCard(){
 useLanguage();const state=useInstallState(),env=homescreenEnvironment(),shown=useRef(false);
 const visible=homescreenCardEligible({context:env.context,...state});
 useEffect(()=>{if(visible&&!shown.current){shown.current=true;recordHomescreenCardEligibility();homescreenEvent('card_shown');}},[visible]);
 if(!visible)return null;
 return <View style={s.card}>
   <Image source={{uri:'/apple-touch-icon.png'}} style={s.icon34}/>
   <View style={{flex:1,minWidth:0}}><Text style={s.cardTitle}>Lưu ra màn hình chính</Text><Text style={s.cardSub}>Mở 1 chạm như app</Text></View>
   <Pressable accessibilityRole="button" onPress={()=>{homescreenEvent('card_add');openInstall('card');}} style={s.addHit}><View style={s.add}><Text style={s.addText}>Thêm</Text></View></Pressable>
   <Pressable accessibilityRole="button" accessibilityLabel={t('Ẩn thẻ')} onPress={()=>{closeHomescreenCard();homescreenEvent('card_close');}} style={s.cardClose}><Text style={s.closeText}>✕</Text></Pressable>
 </View>;
}

export function HomescreenAccountEntry(){
 useLanguage();const eligible=homescreenEnvironment().eligible;
 useEffect(()=>{if(eligible&&!accountEntryMeasured){accountEntryMeasured=true;homescreenEvent('account_entry_shown');}},[eligible]);
 if(!eligible)return null;
 return <Pressable accessibilityRole="button" onPress={()=>openInstall('account')} style={({pressed})=>[s.accountEntry,pressed&&{opacity:.8}]}>
  <Image source={{uri:'/apple-touch-icon.png'}} style={s.icon28}/><Text style={s.accountEntryText}>Thêm vào màn hình chính</Text>
 </Pressable>;
}

export function homescreenResultEligible(){
 return homescreenPromptEligible({context:homescreenEnvironment().context,...installState()});
}

export function HomescreenResult({result:r,pb,saved,effects,allowAuto=true}:{allowAuto?:boolean;result:RunResult;pb:number;saved?:SaveOutcome;effects:string}){
 useLanguage();const state=useInstallState(),env=homescreenEnvironment(),key=useRef(Symbol('homescreen-result'));
 const[open,setOpen]=useState(false),safeAt=useRef(Date.now()+2400),settled=useRef(false);
 const eligible=homescreenPromptEligible({context:env.context,...state});
 useEffect(()=>{
  if(eligible){
   if(popupUsed()&&!allowAuto)promptSuppressed('homescreen_sheet','budget',r.mode);
   else if(allowAuto)acquireSurveyOverlay(key.current,'escape');
  }
  return()=>releaseSurveyOverlay(key.current);
 },[allowAuto]);
 useEffect(()=>{if(effects)safeAt.current=Math.max(safeAt.current,Date.now()+3900);},[effects]);
 useEffect(()=>{
  if(!allowAuto||!eligible||popupUsed())return;
  const timer=setInterval(()=>{
   if(popupUsed()||settled.current||Date.now()<safeAt.current||document.hidden||!saved||saved.status==='pending'&&saved.message==='Đang giữ nhật ký và lưu thành tích…')return;
   settled.current=true;clearInterval(timer);
   if(!acquireSurveyOverlay(key.current,'escape'))return;
   if(!claimHomescreenPrompt(env.context)){releaseSurveyOverlay(key.current);return;}
   popupShown();setOpen(true);homescreenEvent('sheet_shown');
  },150);return()=>clearInterval(timer);
 },[eligible,saved,effects,env.context,allowAuto]);
 const later=()=>{setOpen(false);laterHomescreen();homescreenEvent('sheet_later');releaseSurveyOverlay(key.current);};
 const add=()=>{setOpen(false);homescreenEvent('sheet_add');releaseSurveyOverlay(key.current);openInstall('sheet');};
 if(!open||!env.eligible)return null;
 return <Modal transparent visible animationType="none" onRequestClose={later}><View style={s.overlay}>
  <View style={s.sheet} accessibilityViewIsModal><ScrollView contentContainerStyle={s.body}>
   <View style={s.grab}/><View style={s.heading}><Image source={{uri:'/apple-touch-icon.png'}} style={s.icon58}/><Text accessibilityRole="header" style={[s.title,{flex:1}]} >Lưu Nhẩm Nhanh ra màn hình chính</Text></View>
   <Text style={s.text}>{Number.isFinite(pb)&&pb>0?t('Mở 1 chạm như app, khỏi tìm lại link. Giữ kỷ lục {pb}.',{pb:formatRecord(r.mode,pb)}):t('Mở 1 chạm như app, khỏi tìm lại link.')}</Text>
   <Button label={env.context==='chrome-android'&&deferred?'Thêm vào màn hình chính':'Xem cách thêm · 10 giây'} onPress={add}/>
   <Button label="Để sau" variant="quiet" onPress={later}/>
  </ScrollView></View>
 </View></Modal>;
}

function Instruction({copy}:{copy:string}){
 const translated=t(copy),parts=translated.split(/(Chia sẻ|Share|Thêm vào MH chính|Thêm vào màn hình chính|Add to Home Screen|Add to Home screen|Xóa ứng dụng|Remove App|Tài khoản|Account|Safari|Thêm|Add|⋯|⋮)/g);
 return <Text style={s.text} verbatim>{parts.map((part,i)=><Text key={i} verbatim style={i%2?{fontWeight:'800'}:undefined}>{part}</Text>)}</Text>;
}
function BrowserIllustration({kind,second=false}:{kind:GuideKind;second?:boolean}){
 if(!second&&kind==='generic')return <View style={s.twoBars}><View style={{flex:1}}><BrowserIllustration kind="ios18"/></View><View style={{flex:1}}><BrowserIllustration kind="ios26"/></View></View>;
 if(second)return <View style={s.illustration}><View style={s.highlight}><Text style={s.illustrationText}>{kind==='android'?'Thêm vào màn hình chính':'Thêm vào MH chính'}</Text><Text style={s.illustrationText}>⊞</Text></View></View>;
 return <View style={s.illustration} accessibilityElementsHidden>
  {kind==='ios18'?<View style={s.bar}><Text style={s.barText}>‹</Text><Text style={s.barText}>›</Text><View style={s.highlightButton}><Text style={s.barText}>⬆︎</Text></View><Text style={s.barText}>▤</Text><Text style={s.barText}>⧉</Text></View>
  :kind==='android'?<View style={s.bar}><View style={s.address}><Text style={s.mini}>Nhẩm Nhanh</Text></View><View style={s.highlightButton}><Text style={s.barText}>⋮</Text></View></View>
  :<View style={s.bar}><Text style={s.barText}>‹</Text><View style={s.address}><Text style={s.mini}>Nhẩm Nhanh</Text></View>{kind==='generic'&&<View style={s.highlightButton}><Text style={s.barText}>⬆︎</Text></View>}<View style={s.highlightButton}><Text style={s.barText}>⋯</Text></View></View>}
 </View>;
}
export function HomescreenGuide({onAccount,active}:{onAccount:()=>void;active:boolean}){
 useLanguage();const account=useAccount(),env=homescreenEnvironment(),key=useRef(Symbol('homescreen-guide'));
 const[open,setOpen]=useState(false),[source,setSource]=useState<Source>('card'),[preparation,setPreparation]=useState<'loading'|'ready'|'error'|'payload'>('loading'),[hint,setHint]=useState(false);
 const alive=useRef(false),generation=useRef(0),swipe=useRef(0),resumed=useRef<InstallResume|null>(null),currentSource=useRef<Source>('card');
 const preparationRef=useRef(preparation);preparationRef.current=preparation;
 const failedPreparation=(kind:'error'|'payload')=>{setPreparation(kind);homescreenEvent('guide_prepare_failed',{restoreReason:kind==='payload'?'payload':'network',source:currentSource.current});};
 const prepare=()=>{
  const id=++generation.current;setPreparation('loading');
  const work=resumed.current?confirmInstallResume(resumed.current).then(()=>null):prepareHomescreen(account.user?.username);
  void work.then(cap=>{
   if(!alive.current||generation.current!==id)return;
   try{if(cap&&reloadForHomescreen(cap,currentSource.current))return;setPreparation('ready');homescreenEvent('guide_ready',{source:currentSource.current});}
   catch{failedPreparation('error');}
  },e=>{if(alive.current&&generation.current===id)failedPreparation(e instanceof Error&&e.message==='handoff_payload'?'payload':'error');});
 };
 const close=(done=false)=>{if(alive.current&&!done)homescreenEvent('guide_close',{guideStage:preparationRef.current,source:currentSource.current});alive.current=false;generation.current++;setOpen(false);releaseSurveyOverlay(key.current);};
 useEffect(()=>{
  if(Platform.OS!=='web')return;
  const install=(event:Event)=>{if(!active||!env.eligible||!acquireSurveyOverlay(key.current,'escape'))return;const from=(event as CustomEvent<Source>).detail;resumed.current=null;currentSource.current=from;setSource(from);setOpen(true);setHint(false);alive.current=true;homescreenEvent('guide_open',{guideKind:env.guide,source:from});prepare();};
  const prompt=(event:Event)=>{if(homescreenEnvironment().context!=='chrome-android')return;event.preventDefault();deferred=event as InstallPrompt;};
  const installed=()=>{markHomescreenInstalled();homescreenEvent('installed');};
  const tryResume=()=>{
   if(!active||env.context!=='safari'||!pendingInstallResume()||!acquireSurveyOverlay(key.current,'escape'))return;
   const resume=consumeInstallResume();if(!resume)return;
   resumed.current=resume;currentSource.current=resume.source;homescreenEvent('guide_resumed',{source:resume.source});setSource(resume.source);setOpen(true);alive.current=true;prepare();
  };
  if(alive.current)acquireSurveyOverlay(key.current,'escape');
  tryResume();const unsubscribe=subscribeSurveyOverlay(busy=>{if(!busy)tryResume();});
  window.addEventListener(INSTALL,install);window.addEventListener('beforeinstallprompt',prompt);window.addEventListener('appinstalled',installed);
  return()=>{unsubscribe();window.removeEventListener(INSTALL,install);window.removeEventListener('beforeinstallprompt',prompt);window.removeEventListener('appinstalled',installed);releaseSurveyOverlay(key.current);};
 },[active,env.context,account.user?.username]);
 useEffect(()=>{if(!active){close();setHint(false);}},[active]);
 useEffect(()=>{if(!open)return;const online=()=>{if(preparation==='error')prepare();};window.addEventListener('online',online);return()=>window.removeEventListener('online',online);},[open,preparation]);
 useEffect(()=>{
  if(!hint)return;
  let hidden=false;const hide=(reason:string)=>{if(hidden)return;hidden=true;homescreenEvent('hint_hidden',{hintReason:reason});setHint(false);},blur=()=>hide('blur'),tap=()=>hide('tap'),visibility=()=>{if(document.hidden)hide('hidden');};const timer=setTimeout(()=>hide('timeout'),20000);
  window.addEventListener('blur',blur);window.addEventListener('pointerdown',tap);document.addEventListener('visibilitychange',visibility);
  return()=>{clearTimeout(timer);window.removeEventListener('blur',blur);window.removeEventListener('pointerdown',tap);document.removeEventListener('visibilitychange',visibility);};
 },[hint]);
 if(!env.eligible)return null;
 const kind=env.guide;
 const first=kind==='ios18'?'Bấm nút Chia sẻ ⬆︎ ở giữa thanh dưới cùng':kind==='ios26'?'Bấm ⋯ ở góc dưới bên phải, rồi chọn Chia sẻ':kind==='android'?'Bấm ⋮ ở góc trên bên phải Chrome':'Bấm nút Chia sẻ ⬆︎. Không thấy nút này? Bấm ⋯ rồi chọn Chia sẻ';
 const second=kind==='android'?'Chọn Thêm vào màn hình chính, rồi Thêm':'Kéo xuống, chọn Thêm vào MH chính, rồi bấm Thêm';
 const arrow=kind==='ios18'?'Bấm Chia sẻ ⬇':kind==='android'?'⬆ Bấm ⋮':'Bấm Chia sẻ ⬆︎ hoặc ⋯ ⬇';
 return <>
  <Modal transparent visible={open} animationType="none" onRequestClose={()=>close()}><View style={s.overlay}>
   <Pressable accessibilityLabel={t('Đóng')} onPress={()=>close()} style={StyleSheet.absoluteFill}/>
   <View style={s.sheet} accessibilityViewIsModal onTouchStart={e=>{swipe.current=e.nativeEvent.pageY;}} onTouchEnd={e=>{if(e.nativeEvent.pageY-swipe.current>90)close();}}><ScrollView contentContainerStyle={s.body}>
    <View style={s.grab}/><Text accessibilityRole="header" style={s.title}>Thêm vào màn hình chính</Text>
    {[first,second].map((copy,i)=><View key={i} style={s.step}><View style={s.number}><Text style={s.numberText}>{i+1}</Text></View><View style={{flex:1}}><Instruction copy={copy}/><BrowserIllustration kind={kind} second={i===1}/></View></View>)}
    {preparation==='error'&&<><Text accessibilityLiveRegion="polite" style={s.error}>Chưa chuẩn bị được kỷ lục để chuyển. Thử lại trước khi thêm vào màn hình chính.</Text><Button label="Thử lại" variant="secondary" onPress={()=>{homescreenEvent('guide_retry');prepare();}}/></>}
    {preparation==='payload'&&<><Text accessibilityLiveRegion="polite" style={s.error}>Kỷ lục của bạn quá nhiều để chuyển tự động. Đăng nhập để giữ kỷ lục khi mở bằng icon.</Text><Button label="Đăng nhập" onPress={()=>{close();onAccount();}}/></>}
    <Button label={preparation==='loading'?'Đang chuẩn bị kỷ lục…':'Đã hiểu, làm ngay'} disabled={preparation!=='ready'} onPress={()=>{homescreenEvent('guide_done',{guideKind:kind,source});close(true);setHint(true);}}/>
   </ScrollView></View>
  </View></Modal>
  {hint&&<View pointerEvents="none" style={[s.hint,kind==='android'?s.hintTop:s.hintBottom]}>
   <WebMotionView motionKey="hint" frames={[{transform:'translateY(0)'},{transform:kind==='android'?'translateY(-4px)':'translateY(4px)'},{transform:'translateY(0)'}]} options={{duration:1200,iterations:Infinity}}><Text style={s.hintText}>{arrow}</Text></WebMotionView>
  </View>}
 </>;
}

export function HomescreenWelcome({pb,onAccount}:{pb?:{mode:'sprint'|'blitz'|'zen';value:number};onAccount:()=>void}){
 useLanguage();const[hidden,setHidden]=useState(false),[loginLater,setLoginLater]=useState(false);useInstallState();
 const account=useAccount(),[remembered,setRemembered]=useState(rememberedLoginNow);
 useEffect(()=>{void readRememberedLogin().then(setRemembered);},[]);
 const row=standaloneArrival;
 const measured=useRef('');
 const showing=isStandalone()&&!!row&&!hidden&&(!row.ok||row.first||row.loginRequired);
 const welcomeKind=!showing?'':row!.loginRequired&&!account.user&&!loginLater?(account.sessionState==='checking'?'':'login'):'welcome';
 useEffect(()=>{if(!welcomeKind||measured.current===welcomeKind)return;measured.current=welcomeKind;homescreenEvent(welcomeKind==='login'?'welcome_login_shown':'welcome_shown',row?.ok?{}:{restoreReason:row?.reason});},[welcomeKind,row]);
 useEffect(()=>{if(row?.loginRequired&&account.user){row.loginRequired=false;row.first=true;homescreenEvent('standalone_restore_ok');void AsyncStorage.removeItem('homescreen:login-required:v1');}},[account.user?.id]);
 const showSuccess=!!(row?.ok&&row.first&&!row.loginRequired);
 useEffect(()=>{
  if(!row?.ok||!row.first||row.loginRequired)return;
  row.welcomeUntil??=Date.now()+10000;
  const timer=setTimeout(()=>{row.first=false;setHidden(true);},Math.max(0,row.welcomeUntil-Date.now()));
  return()=>clearTimeout(timer);
 },[row,showSuccess,account.user?.id]);
 if(!isStandalone()||!row||hidden||row.ok&&!row.first&&!row.loginRequired)return null;
 if(row.loginRequired&&account.sessionState==='checking')return <View style={s.welcome}><Text>Đang chuẩn bị…</Text></View>;
 if(row.loginRequired&&!account.user&&!loginLater)return <View style={s.welcome}><Text accessibilityRole="header" style={s.welcomeTitle}>Đăng nhập để mở kỷ lục của bạn</Text><AuthPanel initialForm="login" onAuthStart={()=>{}} onAuthEnd={()=>{}} onContinue={()=>{}}/><Button label="Để sau, chơi khách" variant="quiet" onPress={()=>{homescreenEvent('welcome_login_later');setLoginLater(true);setHidden(true);row.loginRequired=false;void AsyncStorage.removeItem('homescreen:login-required:v1');}}/></View>;
 return <View accessibilityLiveRegion={row.ok?"polite":undefined} style={[s.welcome,{borderColor:row.ok?colors.tick:colors.redPen}]}>
  <View style={s.heading}><Text accessibilityRole="header" style={[s.welcomeTitle,{flex:1}]}>{row.ok?(pb?t('Chào lại! Kỷ lục {pb} vẫn còn',{pb:formatRecord(pb.mode,pb.value)}):t('Chào lại!')):t('Chưa mang được kỷ lục sang icon')}</Text></View>
  {row.ok?<Text style={s.cardSub}>Từ giờ mở Nhẩm Nhanh bằng icon này nhé.</Text>
  :<><Text style={s.text}>Kỷ lục vẫn an toàn trong Safari. Thêm lại icon để lấy về:</Text><View style={s.step}><View style={s.number}><Text style={s.numberText}>1</Text></View><View style={{flex:1}}><Instruction copy="Giữ icon Nhẩm Nhanh → Xóa ứng dụng"/></View></View><View style={s.step}><View style={s.number}><Text style={s.numberText}>2</Text></View><View style={{flex:1}}><Instruction copy="Mở Nhẩm Nhanh trong Safari → Tài khoản → Thêm vào màn hình chính"/></View></View><Button label="Chơi tiếp" onPress={()=>{homescreenEvent('welcome_error_continue');setHidden(true);}}/>{(account.user||remembered)&&<Button label="Đăng nhập" variant="secondary" onPress={()=>{homescreenEvent('welcome_error_login');onAccount();}}/>}</>}
 </View>;
}
const s=StyleSheet.create({
 loading:{flex:1,backgroundColor:colors.paper,alignItems:'center',justifyContent:'center',padding:24,gap:16},
 card:{flexDirection:'row',alignItems:'center',gap:10,borderWidth:1.5,borderColor:colors.ink,backgroundColor:colors.key,paddingVertical:9,paddingHorizontal:10,borderRadius:14,marginBottom:20},
 icon34:{width:34,height:34,borderRadius:8},icon28:{width:28,height:28,borderRadius:7},
 // Same shape as Button secondary, plus the game icon (Huy 03/11).
 accountEntry:{height:56,borderRadius:14,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:10,paddingHorizontal:20,backgroundColor:colors.key,borderWidth:2,borderColor:colors.ink},accountEntryText:{fontSize:18,fontWeight:'800',color:colors.ink},icon58:{width:58,height:58,borderRadius:14},
 cardTitle:{fontSize:13.5,lineHeight:18,fontWeight:'800',color:colors.ink},cardSub:{fontSize:12,lineHeight:17,color:colors.inkSoft},
 // Chip and ✕ stay prototype-sized; negative margins widen the tap area to 44 without growing the card.
 addHit:{minHeight:44,marginVertical:-9,justifyContent:'center'},add:{paddingVertical:5,paddingHorizontal:10,borderRadius:999,backgroundColor:colors.highlighter,borderWidth:1.5,borderColor:colors.ink},addText:{fontSize:12,lineHeight:16,fontWeight:'800',color:colors.ink},
 cardClose:{width:44,height:44,margin:-8,alignItems:'center',justifyContent:'center'},
 closeText:{fontSize:15,color:colors.inkSoft},
 overlay:{flex:1,backgroundColor:'rgba(17,24,39,.42)',justifyContent:'flex-end',alignItems:'center'},sheet:{width:'100%',maxWidth:480,maxHeight:'88%',backgroundColor:colors.paper,borderTopLeftRadius:20,borderTopRightRadius:20},
 body:{paddingHorizontal:16,paddingTop:14,paddingBottom:26,gap:11},grab:{alignSelf:'center',width:36,height:5,borderRadius:3,backgroundColor:colors.gridMajor},heading:{flexDirection:'row',alignItems:'center',gap:12},
 title:{fontSize:20,lineHeight:26,fontWeight:'800',color:colors.ink},text:{fontSize:14.5,lineHeight:21,color:colors.ink},
 step:{flexDirection:'row',gap:10,alignItems:'flex-start'},number:{width:24,height:24,borderRadius:12,backgroundColor:colors.ink,alignItems:'center',justifyContent:'center'},numberText:{fontSize:13,fontWeight:'800',color:colors.highlighter},
 twoBars:{flexDirection:'row',gap:8},illustration:{backgroundColor:colors.key,borderWidth:1,borderColor:colors.gridMajor,borderRadius:12,padding:8,marginTop:6},bar:{flexDirection:'row',alignItems:'center',justifyContent:'space-around',gap:8},barText:{fontSize:22,color:colors.ink},mini:{fontSize:12,color:colors.inkSoft},address:{flex:1,backgroundColor:colors.paper,borderRadius:18,padding:8,alignItems:'center'},highlightButton:{minWidth:36,minHeight:36,alignItems:'center',justifyContent:'center',backgroundColor:colors.highlighter,borderWidth:1.5,borderColor:colors.ink,borderRadius:8},highlight:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',padding:10,backgroundColor:colors.highlighter,borderWidth:1.5,borderColor:colors.ink,borderRadius:8},illustrationText:{fontSize:13,fontWeight:'700',color:colors.ink},
 error:{fontSize:14,lineHeight:20,color:colors.redPen},hint:{position:'absolute',zIndex:100,pointerEvents:'none'},hintTop:{top:8,right:12},hintBottom:{bottom:8,alignSelf:'center'},hintRight:{bottom:8,right:12},hintText:{fontSize:12,fontWeight:'800',backgroundColor:colors.ink,color:colors.highlighter,borderRadius:8,paddingVertical:5,paddingHorizontal:9},
 welcome:{backgroundColor:colors.key,borderWidth:2,borderRadius:14,padding:13,gap:9},welcomeTitle:{fontSize:16,lineHeight:22,fontWeight:'800',color:colors.ink},
});
