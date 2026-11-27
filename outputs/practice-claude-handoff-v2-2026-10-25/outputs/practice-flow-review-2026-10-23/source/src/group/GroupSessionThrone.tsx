import { Pressable, View } from 'react-native';
import { Pressable as CopyPressable, Text, View as CopyView } from '../i18n/ui';
import {useEffect,useRef,useState} from 'react';
import { AccessibilityInfo, Animated, AppState, BackHandler, Platform, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type Svg from 'react-native-svg';
import {StatusBar} from 'expo-status-bar';
import type {GroupSessionFinal} from '../engine/groupSession';
import type {GroupSnapshot} from '../net/groupProtocol';
import {colors} from '../theme';
import {useWebMotion,QUAKE} from '../components/useWebMotion';
import {AudioToggle} from '../components/AudioToggle';
import {play,isSoundOn} from '../audio/sounds';
import {duckMusic} from '../audio/music';
import {haptic} from '../audio/haptics';
import {isOff} from '../debug';
import {ThroneStage,type ThronePhase} from './ThroneStage';
import {runThroneTimeline} from './throneTimeline';
import {SessionVictoryCard} from './SessionVictoryCard';
import {prepareVictoryImage,releaseVictoryImage,shareVictoryImage,type VictoryImage} from './shareVictory';
import {groupFlow} from './telemetry';
import {groupInviteUrl} from './invite';
export function GroupSessionThrone({final,myId,room,cinematic=false,onClose,onNew,onLeave}:{final:GroupSessionFinal;myId:string;room:GroupSnapshot;cinematic?:boolean;onClose:()=>void;onNew?:()=>void;onLeave:()=>void}){
 const [phase,setPhase]=useState<ThronePhase>(cinematic?'intro':'done'),[reduced,setReduced]=useState<boolean|null>(null),[skipped,setSkipped]=useState(false),[summary,setSummary]=useState(false),[includeLink,setIncludeLink]=useState(false),[notice,setNotice]=useState(''),[image,setImage]=useState<VictoryImage|null>(null),[sharing,setSharing]=useState(false),[imageError,setImageError]=useState(false);
 const root=useRef<View>(null),cardRoot=useRef<View>(null),svg=useRef<Svg>(null),alive=useRef(true),stop=useRef(()=>{}),seen=useRef(false),sharedImage=useRef<VictoryImage|null>(null),busy=useRef(false),heldImages=useRef<VictoryImage[]>([]);
 const {width,height}=useWindowDimensions(),compact=height<570,wide=width>760,animate=cinematic&&reduced===false&&!skipped;
 const roomUrl=groupInviteUrl(room.code).replace(/&utm_[^&]+/g,'');
 const leaders=final.standings.filter(p=>final.leaders.includes(p.id)),allTied=leaders.length===final.standings.length;
 const log=(action:string)=>groupFlow(action,null,{groupSession:final.id.replace(/:final$/,''),groupRoundNo:final.rounds,groupFinal:final.id,groupThroneVersion:final.version});
 useEffect(()=>{
  let disposed=false;const apply=(value:boolean)=>{if(disposed)return;const reduce=value||isOff('fx');setReduced(reduce);if(reduce){stop.current();setSkipped(true);setPhase('done');}};
  if(Platform.OS==='web'){const media=window.matchMedia('(prefers-reduced-motion: reduce)');apply(media.matches);const changed=()=>apply(media.matches);media.addEventListener?.('change',changed);return()=>{disposed=true;media.removeEventListener?.('change',changed);};}
  void AccessibilityInfo.isReduceMotionEnabled().then(apply).catch(()=>apply(false));const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',apply);return()=>{disposed=true;sub.remove();};
 },[]);
 useEffect(()=>{
  if(reduced===null)return;
  if(!seen.current){seen.current=true;log('throne_seen');}
  if(!animate){setPhase('done');return;}
  duckMusic(3200);
  const cancel=runThroneTimeline({count:Math.min(8-leaders.length,final.standings.length-leaders.length),reduced:false,phase:setPhase,sound:s=>play(s,{volume:s==='stamp'?.65:1}),impact:()=>{play('smash');play('vai');if(isSoundOn())haptic('smash');log('throne_impact');}});
  stop.current=()=>{cancel();duckMusic(0);};return()=>stop.current();
 },[animate,reduced]);
 const skip=()=>{stop.current();setSkipped(true);setPhase('done');if(animate&&phase!=='done')log('throne_skip');};
 const skipRef=useRef(skip);skipRef.current=skip;
 useEffect(()=>{
  const background=()=>skipRef.current();if((Platform.OS==='web'&&document.hidden)||(AppState.currentState&&AppState.currentState!=='active'))background();const sub=AppState.addEventListener('change',state=>{if(state!=='active')background();});
  const hide=()=>{if(document.hidden)background();};if(Platform.OS==='web')document.addEventListener('visibilitychange',hide);
  return()=>{sub.remove();if(Platform.OS==='web')document.removeEventListener('visibilitychange',hide);};
 },[]);
 useEffect(()=>{const sub=BackHandler.addEventListener('hardwareBackPress',()=>{onClose();return true;});return()=>sub.remove();},[onClose]);
 useEffect(()=>{
  if(Platform.OS!=='web')return;
  const node=root.current as unknown as HTMLElement,previous=document.activeElement as HTMLElement|null;
  node?.querySelector<HTMLElement>('[role="button"]')?.focus();
  const key=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){event.preventDefault();onClose();}
   if(event.key==='Tab'){const items=Array.from(node.querySelectorAll<HTMLElement>('[role="button"],[role="checkbox"],[role="switch"]')).filter(x=>x.getAttribute('aria-disabled')!=='true');const first=items[0],last=items.at(-1);if(!node.contains(document.activeElement)){event.preventDefault();first?.focus();return;}if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}
  };document.addEventListener('keydown',key);return()=>{document.removeEventListener('keydown',key);previous?.focus();};
 },[onClose]);
 useEffect(()=>{
  let cancelled=false;setImage(null);setImageError(false);
  // Đợi vector đã commit vào cây native/DOM rồi mới xuất ảnh; không tạo ảnh ở mỗi frame.
  const timer=setTimeout(()=>{void prepareVictoryImage(cardRoot.current,svg.current).then(value=>{if(cancelled){releaseVictoryImage(value);return;}sharedImage.current=value;setImage(value);setNotice('');}).catch(()=>{if(!cancelled){setImageError(true);setNotice('Chưa tạo được ảnh. Bấm thử lại bên dưới.');}});},80);
  return()=>{cancelled=true;clearTimeout(timer);if(sharedImage.current){if(busy.current)heldImages.current.push(sharedImage.current);else releaseVictoryImage(sharedImage.current);sharedImage.current=null;}};
 },[final.id,includeLink]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;stop.current();};},[]);
 const share=async()=>{
  if(sharing)return;busy.current=true;setSharing(true);log('throne_share');
  try{
   const value=image??await prepareVictoryImage(cardRoot.current,svg.current);if(!image){if(!alive.current){releaseVictoryImage(value);return;}sharedImage.current=value;setImage(value);}
   const outcome=await shareVictoryImage(value,`Nhẩm Nhanh · ${leaders.map(p=>p.name).join(' & ')} giữ ngôi sau ${final.rounds} ván!${includeLink?'\n'+roomUrl:''}`);
   log('throne_share_'+outcome);if(alive.current)setNotice(outcome==='download'?'Đã tải ảnh vinh danh.':outcome==='cancel'?'Đã đóng chia sẻ.':outcome==='opened'?'Đã mở bảng chia sẻ ảnh.':'Đã chia sẻ ảnh vinh danh.');
  }catch{log('throne_share_failed');if(alive.current)setNotice('Chưa chia sẻ được. Bấm thử lại nhé.');}finally{busy.current=false;heldImages.current.splice(0).forEach(releaseVictoryImage);if(alive.current)setSharing(false);}
 };
 const quake=useWebMotion(animate&&phase==='impact'?'impact':null,QUAKE,{duration:360}),fall=useWebMotion(animate&&phase==='impact'?'impact':null,[{transform:'translateY(-110px) scale(1.6)',opacity:0},{transform:'translateY(5px) scale(1.06,.9)',opacity:1,offset:.65},{transform:'translateY(0) scale(1)',opacity:1}],{duration:190});
 const nativeHit=useRef(new Animated.Value(1)).current,nativeShake=useRef(new Animated.Value(0)).current;
 useEffect(()=>{if(Platform.OS==='web'||!animate||phase!=='impact')return;nativeHit.setValue(0);const hit=Animated.timing(nativeHit,{toValue:1,duration:190,useNativeDriver:true}),shake=Animated.sequence([5,-4,3,-2,1,0].map(x=>Animated.timing(nativeShake,{toValue:x,duration:45,useNativeDriver:true})));hit.start();shake.start();return()=>{hit.stop();shake.stop();nativeHit.setValue(1);nativeShake.setValue(0);};},[phase,animate]);
 const visible=phase==='impact'||phase==='done';
 return <CopyView ref={root} accessibilityViewIsModal accessibilityLabel="Vinh danh buổi đua nhóm" style={[s.overlay,Platform.OS==='web'&&{position:'fixed'} as any]}>
  <StatusBar style="light"/>
  <SafeAreaView style={s.safe}>
   <View style={s.head}><Text style={s.eyebrow}>NHẨM NHANH · CHỐT {final.rounds} VÁN</Text><View style={s.headActions}><AudioToggle/>{phase!=='done'&&<Pressable accessibilityRole="button" onPress={skip} style={s.textButton}><Text style={s.light}>Bỏ qua ›</Text></Pressable>}<CopyPressable accessibilityRole="button" accessibilityLabel="Đóng vinh danh, xem tổng kết" onPress={onClose} style={s.textButton}><Text style={s.light}>✕</Text></CopyPressable></View></View>
   {summary?<ScrollView style={s.summary} contentContainerStyle={s.summaryContent}><Text style={s.summaryTitle}>BẢNG ĐIỂM ĐÃ CHỐT</Text>{final.standings.map(p=><View key={p.id} style={s.scoreRow}><Text style={[s.scoreName,p.rank===1&&{color:colors.highlighter}]}>#{p.rank} <Text verbatim>{p.name}</Text>{p.id===myId?' · BẠN ĐÓ!':''}</Text><Text style={s.score}>{p.points}đ · {p.played} ván</Text></View>)}<Pressable accessibilityRole="button" onPress={()=>setSummary(false)} style={s.textButton}><Text style={s.light}>← Trở lại ngai vàng</Text></Pressable></ScrollView>:<Animated.View ref={quake as any} style={[s.scene,Platform.OS!=='web'&&{transform:[{translateX:nativeShake}]}]}>
    <ThroneStage final={final} myId={myId} phase={phase} animate={animate}/>
    <Animated.View ref={fall as any} pointerEvents="none" style={[s.meme,{opacity:visible?1:0},!wide&&{paddingHorizontal:12},Platform.OS!=='web'&&{transform:[{translateY:nativeHit.interpolate({inputRange:[0,1],outputRange:[-110,0]})},{scale:nativeHit.interpolate({inputRange:[0,1],outputRange:[1.6,1]})}]}]}>
     <Text style={[s.shout,{fontSize:compact?24:wide?48:width<360?28:33,lineHeight:compact?30:wide?58:40},Platform.OS==='web'&&{WebkitTextStroke:'2px #080D1A',paintOrder:'stroke fill'} as any]}>{allTied?'ĐỒNG VƯƠNG CỦA HỘI':'TẤT CẢ QUỲ XUỐNG'}</Text>
     <View style={s.banner}><Text  numberOfLines={2} style={[s.bannerText,{fontSize:compact?12:wide?20:14}]}>{leaders.length===1?`TRƯỚC ${leaders[0].name.toUpperCase()}`:`TRƯỚC ${leaders.length} ĐỒNG VƯƠNG`}</Text></View>
    </Animated.View>
   </Animated.View>}
   <View style={[s.bottom,compact&&s.compactBottom]}>
    {phase==='done'&&<><View style={s.actions}><Pressable accessibilityRole="button" disabled={sharing||(!image&&!imageError)} onPress={()=>void share()} style={[s.primary,(sharing||(!image&&!imageError))&&{opacity:.5}]}><Text style={s.primaryText}>{sharing?'Đang chia sẻ…':!image?imageError?'Thử tạo ảnh':'Đang tạo ảnh…':'↗ Khoe ngai vàng'}</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>{skip();setSummary(!summary);}} style={s.secondary}><Text style={s.light}>{summary?'Xem ngai vàng':'Xem tổng kết'}</Text></Pressable></View>
    <View style={s.links}><Pressable accessibilityRole="checkbox" accessibilityState={{checked:includeLink,disabled:sharing}} disabled={sharing} onPress={()=>setIncludeLink(!includeLink)} style={s.textButton}><Text style={s.note}>{includeLink?'☑':'☐'} Kèm link phòng trong ảnh</Text></Pressable>{onNew&&<Pressable accessibilityRole="button" onPress={onNew} style={s.textButton}><Text style={s.light}>Buổi mới ↗</Text></Pressable>}<Pressable accessibilityRole="button" onPress={onLeave} style={s.textButton}><Text style={s.note}>Rời phòng</Text></Pressable></View></>}
    {!!notice&&<Text accessibilityLiveRegion="polite" style={s.note}>{notice}</Text>}
   </View>
  </SafeAreaView>
  <View ref={cardRoot} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={s.hidden}><SessionVictoryCard ref={svg} final={final} myId={myId} roomUrl={includeLink?roomUrl:undefined}/></View>
 </CopyView>;
}
const s=StyleSheet.create({overlay:{...StyleSheet.absoluteFill,zIndex:70,backgroundColor:'#080D1A'},safe:{flex:1,minHeight:0},head:{minHeight:48,paddingHorizontal:16,flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:6},eyebrow:{color:'#8DA7CB',fontSize:10,fontWeight:'800',letterSpacing:1},headActions:{flexDirection:'row',alignItems:'center',gap:8},textButton:{minHeight:44,justifyContent:'center',paddingHorizontal:6},light:{color:'#E2E8F0',fontSize:13,fontWeight:'700'},scene:{flex:1,minHeight:120},meme:{alignItems:'center',paddingHorizontal:20,paddingTop:6,paddingBottom:10},shout:{color:'white',fontWeight:'900',textAlign:'center',textShadowColor:colors.redPen,textShadowOffset:{width:3,height:4},textShadowRadius:1,letterSpacing:-1},banner:{maxWidth:650,marginTop:8,backgroundColor:colors.highlighter,paddingHorizontal:18,paddingVertical:7,transform:[{rotate:'-2deg'}]},bannerText:{color:colors.ink,fontWeight:'900',textAlign:'center'},bottom:{paddingHorizontal:16,paddingBottom:12,minHeight:124,gap:4},compactBottom:{minHeight:94,paddingBottom:4},actions:{width:'100%',maxWidth:660,alignSelf:'center',flexDirection:'row',gap:8},primary:{flex:1,minHeight:46,padding:10,borderRadius:8,backgroundColor:colors.highlighter,alignItems:'center',justifyContent:'center'},primaryText:{color:colors.ink,fontSize:15,fontWeight:'900'},secondary:{minHeight:46,padding:10,borderWidth:1,borderColor:'#3A506E',borderRadius:8,justifyContent:'center'},links:{flexDirection:'row',justifyContent:'center',flexWrap:'wrap',gap:6},note:{fontSize:11,color:'#91A6C3',textAlign:'center'},summary:{flex:1},summaryContent:{width:'100%',maxWidth:600,alignSelf:'center',padding:20,gap:12},summaryTitle:{fontSize:23,color:colors.highlighter,fontWeight:'900',marginBottom:10},scoreRow:{flexDirection:'row',alignItems:'center',gap:16,borderBottomWidth:1,borderColor:'#263954',paddingVertical:12},scoreName:{flex:1,fontSize:15,fontWeight:'800',color:'#E2E8F0'},score:{fontSize:13,fontWeight:'700',color:'#A8B9D2'},hidden:{position:'absolute',left:-20000,top:0,width:1200,height:6000,opacity:0}});
