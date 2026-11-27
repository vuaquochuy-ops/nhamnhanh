import {trackLibrary,optionalVisitorId} from '../account/track';
import {useAndroidBackAction} from '../native/useAndroidBack';
import {useCallback,useEffect,useRef,useState} from 'react';
import {AppState,StyleSheet,View} from 'react-native';
import {SafeAreaView,useSafeAreaInsets} from 'react-native-safe-area-context';
import {Text} from '../i18n/ui';
import {Button} from '../components/Button';
import {Countdown} from '../components/Countdown';
import {RecordSlam} from '../components/RecordSlam';
import {api} from '../account/api';
import {useAccount} from '../account/AccountProvider';
import {useLanguage} from '../i18n/store';
import {useAudioSettings} from '../audio/useAudioSettings';
import {useKeyboardLayout} from '../keyboardLayout';
import {play,playCorrect,setSoundOn,prepareGameSounds,type SoundName} from '../audio/sounds';
import {haptic,type HapticKind} from '../audio/haptics';
import {colors} from '../theme';
import PracticeDom from './PracticeDom';
import {NativePracticeGateway} from './nativeGateway';
import {PracticeJourney,type PracticeEntry,type PracticeReturn} from './practiceJourney';
import type {ModeId} from '../engine/modes';
import type {PracticeEffect} from './domRuntime';

const sounds=new Set(['key','wrongClear','win','go','comboStage5','comboChime']);
const haptics=new Set(['error','light']);
export function NativePracticeScreen({onBack,onPlay,entry}:{onBack:()=>void;onPlay?:(mode:ModeId,link:PracticeReturn)=>void;entry?:PracticeEntry}){
  const account=useAccount(),owner=account.user?.id??null,liveOwner=useRef(owner);liveOwner.current=owner;
  const identity=useRef({owner,ready:account.sessionState==='ready',epoch:0});
  if(identity.current.owner!==owner||identity.current.ready!==(account.sessionState==='ready'))identity.current={owner,ready:account.sessionState==='ready',epoch:identity.current.epoch+1};
  const epoch=identity.current.epoch;
  const journey=useRef<PracticeJourney|null>(null);
  const [analyticsVisitor,setAnalyticsVisitor]=useState<string|undefined>();
  useEffect(()=>{let alive=true;void optionalVisitorId().then(id=>{if(alive)setAnalyticsVisitor(id);});return()=>{alive=false;};},[owner]);
  const language=useLanguage(),audio=useAudioSettings(),keyboardLayout=useKeyboardLayout(),bottomInset=useSafeAreaInsets().bottom;
  const gateway=useRef<NativePracticeGateway|null>(null);
  const [active,setActive]=useState(AppState.currentState==='active'),[count,setCount]=useState(0),[stamp,setStamp]=useState(0);
  const alive=useRef(true);
  useEffect(()=>{const next=new NativePracticeGateway(owner,()=>liveOwner.current,api);gateway.current=next;alive.current=true;const flow=entry&&entry.owner===owner&&account.sessionState==='ready'?new PracticeJourney(entry):null;journey.current=flow;flow?.open();void prepareGameSounds().catch(()=>{});return()=>{alive.current=false;flow?.close(identity.current.epoch!==epoch?'owner_change':'unmount');if(journey.current===flow)journey.current=null;next.dispose();if(gateway.current===next)gateway.current=null;};},[owner,epoch]);
  useEffect(()=>{const sub=AppState.addEventListener('change',state=>{setActive(state==='active');if(state!=='active'){setCount(0);setStamp(0);}});return()=>sub.remove();},[]);
  const request=useCallback(async(id:string,path:string,body:unknown,timeout:number)=>{if(identity.current.epoch!==epoch||!identity.current.ready||liveOwner.current!==owner||!gateway.current)throw Object.assign(Error('Request cancelled'),{name:'AbortError'});const result=await gateway.current.request(id,path,body,timeout);if(identity.current.epoch!==epoch)throw Object.assign(Error('Request cancelled'),{name:'AbortError'});if(result.ok)journey.current?.observe(body,result.data);return result;},[owner,epoch]);
  const cancel=useCallback(async(id:string)=>{if(identity.current.epoch===epoch&&liveOwner.current===owner)gateway.current?.cancel(id);},[owner,epoch]);
  const effect=useCallback(async(value:PracticeEffect)=>{
    if(!alive.current||identity.current.epoch!==epoch||!identity.current.ready||liveOwner.current!==owner)return;
    if(value.kind==='library'){trackLibrary(value.measure,owner);return;}
    if(value.kind==='countdown'){setCount(AppState.currentState==='active'?Math.max(0,Math.min(3,Number(value.value)||0)):0);return;}
    if(value.kind==='stamp'){if(AppState.currentState==='active')setStamp(Number(value.trigger)||0);return;}
    if(AppState.currentState!=='active')return;
    if(value.kind==='sound'&&sounds.has(value.name))play(value.name as SoundName,{volume:Math.min(1,Math.max(0,value.options?.volume??1)),rate:Math.min(2,Math.max(.5,value.options?.rate??1)),priority:Math.min(8,Math.max(0,value.options?.priority??0))});
    if(value.kind==='correct')playCorrect(Math.min(1000,Math.max(0,Number(value.combo)||0)));
    if(value.kind==='haptic'&&haptics.has(value.name))haptic(value.name as HapticKind);
    if(value.kind==='mute')await setSoundOn(!!value.on);
  },[owner,epoch]);
  const exit=useCallback(async()=>{if(alive.current&&identity.current.epoch===epoch&&liveOwner.current===owner){gateway.current?.dispose();journey.current?.close('navigation');onBack();}},[owner,epoch,onBack]);
  const domRef=useRef<{back:()=>void}|null>(null);
  useAndroidBackAction(()=>{if(typeof domRef.current?.back==='function')domRef.current.back();else void exit();});
  const returnGame=useCallback(async(mode:string)=>{if(AppState.currentState!=='active'||identity.current.epoch!==epoch||!identity.current.ready||liveOwner.current!==owner||!alive.current||!onPlay||!entry||entry.owner!==owner||!['sprint','blitz','zen'].includes(mode))return;const link=journey.current?.returning();if(link)onPlay(mode as ModeId,link);},[owner,epoch,onPlay,entry]);
  if(account.sessionState!=='ready')return <SafeAreaView style={styles.root}><View style={styles.status}><Text>{account.sessionError||'Đang kết nối tài khoản và tiến độ luyện tập…'}</Text><Button label="Thử lại" onPress={()=>void account.refresh(false).catch(()=>{})}/><Button label="Quay lại" variant="quiet" onPress={onBack}/></View></SafeAreaView>;
  // Tài liệu kéo tới đáy màn hình; vùng home indicator do CSS tự chừa qua --app-bottom, không để dải nền trống.
  return <SafeAreaView edges={['top','left','right']} style={styles.root}>
    <PracticeDom analyticsVisitor={analyticsVisitor} measureSource={entry?.source??'menu'} measureVisit={entry?.visit} sourcePlay={entry?.sourcePlay} ref={domRef} key={`${owner??'guest'}:${epoch}`} bottomInset={bottomInset} owner={owner} active={active} sound={audio.sound} language={language.language} keyboardLayout={keyboardLayout}
      onRequest={request} onCancel={cancel} onEffect={effect} onExit={exit} onPlay={returnGame} returnMode={entry?.mode??'sprint'}
      dom={{style:styles.root,textZoom:100,scrollEnabled:true,bounces:false,contentInsetAdjustmentBehavior:'never',
        onLoadStart:()=>{setCount(0);setStamp(0);},
        originWhitelist:__DEV__?['*']:['file://*','about:*'],
        onShouldStartLoadWithRequest:(r:{url:string})=>r.url.startsWith('file:')||r.url.startsWith('about:')||(__DEV__&&/^https?:/.test(r.url)),
        unstable_useExpoModulesBridge:false}}/>
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {active&&count>0&&<Countdown value={count}/>}
      {active&&stamp>0&&<RecordSlam trigger={stamp} variant="result" word="ĐẠT!" sub="QUA BÀI TỰ LÀM" sound="levelup" impactSound="stamp"/>}
    </View>
  </SafeAreaView>;
}
const styles=StyleSheet.create({root:{flex:1,backgroundColor:colors.paper},status:{flex:1,padding:24,gap:16,justifyContent:'center'}});
