import { Pressable, View } from 'react-native';
import {formatRecord} from '../i18n/format';
import {t} from '../i18n/core';
import { Pressable as CopyPressable, Text } from '../i18n/ui';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {useLanguage} from '../i18n/store';
import {practiceText} from '../training/localized/text';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAccount} from '../account/AccountProvider';
import {api} from '../account/api';
import {GridPaper} from '../components/GridPaper';
import {usePencilPreference} from '../pencil/preference';
import {Feedback} from '../components/ResearchCard';
import { MODES, type ModeId } from '../engine/modes';
import {gameRules} from '../engine/gameRules';
import {getBest} from '../engine/records';
import {tierConfig,type SprintMasteryState} from '../engine/sprintMastery';
import {trackEngagement} from '../account/track';
import {prefetchRankedHub} from '../account/rankedHub';
import {colors,num} from '../theme';
import {NativeButton,NativeIcon,NativeJourneySheet,nativeColors} from './NativeChrome';
import {NoAdsButton} from '../monetization/RemoveAds';

const modes=['sprint','blitz','zen'] as const;
const ICON={sprint:'timer',blitz:'flame',zen:'tower'} as const;
const DETAIL={sprint:'20 câu',blitz:'60 giây',zen:'3 tim'} as const;
const modeName=(m:ModeId)=>m==='zen'?'Leo Tháp':MODES[m].name;

/* Home B (Huy chốt 27/10): gợi ý luyện tập dùng chung selector của Góc luyện tập.
   Lấy một lần mỗi chủ trong 5 phút để không gọi selector mỗi lần về home; lỗi mạng giữ chữ mặc định. */
type Suggestion=string|null|undefined;
const suggestionCache={owner:'',at:0,value:undefined as Suggestion};
function usePracticeSuggestion(enabled:boolean,owner:string,ready:boolean):Suggestion{
 const identity=useRef({enabled,owner,ready});
 if(identity.current.enabled!==enabled||identity.current.owner!==owner||identity.current.ready!==ready)identity.current={enabled,owner,ready};
 const generation=identity.current;
 const fresh=enabled&&ready&&suggestionCache.owner===owner&&Date.now()-suggestionCache.at<300_000;
 const [view,setView]=useState(()=>({generation,value:fresh?suggestionCache.value:undefined as Suggestion}));
 useEffect(()=>{
  if(!enabled||!ready)return;
  if(suggestionCache.owner===owner&&Date.now()-suggestionCache.at<300_000){setView({generation,value:suggestionCache.value});return;}
  let alive=true;setView({generation,value:undefined});
  void api<{libraryHome?:{directions?:{skill?:string}[]}}>('training?hub=1&view=library-v2',undefined,{timeoutMs:8000}).then(r=>{
   if(!alive||identity.current!==generation)return;
   const top=r.libraryHome?.directions?.[0]?.skill?.trim()||null;
   suggestionCache.owner=owner;suggestionCache.at=Date.now();suggestionCache.value=top;
   setView({generation,value:top});
  }).catch(()=>{});
  return()=>{alive=false;};
 },[enabled,owner,ready,generation]);
 // Render guards also cover the frame before effect cleanup on an identity change.
 return enabled&&ready&&view.generation===generation?view.value:undefined;
}

export interface NativeHomeProps {
 mastery?:SprintMasteryState;mode:ModeId;starting:boolean;onSelect:(mode:ModeId)=>void;onPlay:(mode:ModeId,via?:'home'|'card')=>void;onAccount:()=>void;onFriends:()=>void;onPractice?:()=>void;
 /** Học Hành bật cờ: App truyền sẵn dòng Học Hành 3/4 + Luyện tập 1/4 để thay thẻ Góc luyện tập. */
 learnSlot?:ReactNode;
}
export function NativeHomeScreen({mastery,mode,starting,onSelect,onPlay,onAccount,onPractice,learnSlot}:NativeHomeProps){
 const compact=useWindowDimensions().height<700;
 const {language}=useLanguage();
 const pencil=usePencilPreference();
 const account=useAccount(),[bests,setBests]=useState<Partial<Record<ModeId,number|null>>>({}),[journey,setJourney]=useState(false),[help,setHelp]=useState(false);
 // Thẻ chính là chế độ chơi gần nhất; chạm thẻ nhỏ vào ván ngay như web (Huy 17/11, trước đây chạm lần 1 chỉ đưa chế độ lên thẻ chính).
 const picked=false;
 // Tải sẵn sảnh Đấu hạng khi Home đã rảnh và đã biết chắc là ai (port web 7588bf9); chỉ đọc, không tạo khách mới.
 const rankedOwner=account.sessionState==='ready'?account.user?.id??null:undefined;
 useEffect(()=>{if(rankedOwner===undefined)return;const id=setTimeout(()=>prefetchRankedHub(rankedOwner),1500);return()=>clearTimeout(id);},[rankedOwner]);
 useEffect(()=>{let alive=true;void Promise.all(modes.map(async m=>[m,await getBest(m)] as const)).then(rows=>{if(alive)setBests(Object.fromEntries(rows));});return()=>{alive=false;};},[account.user?.id]);
 useEffect(()=>{if(mode==='sprint'&&mastery)trackEngagement('mastery_view','sprint',{masteryMeasure:'mastery-measure-v1',sprintTier:mastery.tier,masteryVersion:mastery.version,origin:'menu',masteryPasses:mastery.passes,masteryVerified:+mastery.verified,masteryCompleted:+mastery.completed});},[mode,mastery?.tier,mastery?.version,mastery?.passes,mastery?.verified,mastery?.completed]);
 const displayUser=account.user??account.displayProfile?.user;
 const suggestion=usePracticeSuggestion(!!onPractice,account.user?.id??'guest',account.sessionState==='ready');
 const serverFor=(m:ModeId)=>(account.user?account.records:account.displayProfile?.records??[]).find(r=>r.mode===m)?.value;
 // A queued run is never presented as a confirmed personal best on the new home.
 const bestFor=(m:ModeId)=>m==='sprint'&&mastery?mastery.best[String(mastery.tier)]??(mastery.tier===1?(displayUser?serverFor('sprint'):bests.sprint):null):displayUser?serverFor(m):bests[m];
 const best=bestFor(mode);
 const cfg=mastery?tierConfig(mastery.tier,mastery.version):null;
 const title=modeName(mode);
 const cta=mode==='sprint'&&mastery?`Chơi bậc ${mastery.tier}`:`Chơi ${t(title)}`;
 return <View style={s.root}><GridPaper/><SafeAreaView edges={['top','left','right']} style={s.safe}><ScrollView contentContainerStyle={[s.content,compact&&s.contentCompact]} showsVerticalScrollIndicator={false}>
  <View style={s.header}><Text numberOfLines={1} style={s.brand}>Nhẩm Nhanh<Text style={{color:colors.redPen}}>.</Text></Text><View style={s.headerRight}><NoAdsButton/><CopyPressable accessibilityRole="button" accessibilityLabel="Mở cài đặt và tài khoản" onPress={onAccount} style={s.avatar}><NativeIcon name="settings" size={22}/></CopyPressable></View></View>
  <Text accessibilityRole="header" style={[s.greeting,compact&&{fontSize:16}]}>{displayUser?t('{0}, nhẩm tí cho đỡ',{'0':displayUser.name}):t('Nhẩm tí cho đỡ')} <Text style={[s.scribble,compact&&{fontSize:18}]}>thối não.</Text></Text>

  <View style={[s.card,s.hero,compact&&s.heroCompact]}>
   <View style={s.row}><View style={[s.tag,picked&&s.tagSoft]}><Text style={[s.tagText,picked&&{color:colors.inkSoft}]}>{picked?'Đang chọn':'Chơi tiếp'}</Text></View>{mode==='sprint'&&mastery&&<CopyPressable accessibilityRole="button" accessibilityLabel="Xem hành trình 5 bậc" onPress={()=>setJourney(true)} style={s.tier}><Text style={s.tierText}>Bậc {mastery.tier}/5 ›</Text></CopyPressable>}</View>
   <Text style={[s.modeTitle,compact&&{fontSize:23}]}>{title} <Text style={s.modeDetail}>{DETAIL[mode as keyof typeof DETAIL]}</Text></Text>
   {mode==='sprint'&&!mastery?<View style={s.loading}><ActivityIndicator color={colors.ink}/><Text accessibilityLiveRegion="polite" style={s.note}>Đang lấy tiến trình của bạn…</Text></View>:<>
   <View style={s.row}><View><Text style={s.note}>Kỷ lục{mode==='sprint'&&mastery?` · Bậc ${mastery.tier}`:''}</Text><Text style={[s.best,compact&&{fontSize:25}]}>{best==null?'—':formatRecord(mode,best)}</Text></View><View style={{alignItems:'flex-end'}}><Text style={s.note}>{mode==='sprint'?(mastery?.completed?'Mốc bậc 5':'Mốc lên bậc'):mode==='blitz'?'Thời gian':'Tim mỗi lượt'}</Text><Text style={[s.target,compact&&{fontSize:20}]}>{mode==='sprint'?`≤${cfg?.seconds}s`:mode==='blitz'?'60 giây':'3 tim'}</Text></View></View>
   {mode==='sprint'&&mastery?<View style={s.progress}><View style={s.row}><Text style={s.progressTitle}>{mastery.completed?'Đã chinh phục 5 bậc':`${Math.min(2,mastery.passes)}/2 lượt đạt`}</Text>{!compact&&<View style={s.attempts}>{[0,1,2].map(i=><View key={i} style={[s.attempt,mastery.recent[i]&&{backgroundColor:colors.highlighter}]}><Text style={s.attemptText}>{i>=mastery.recent.length?'·':mastery.recent[i]?'✓':'−'}</Text></View>)}</View>}</View>{!compact&&<Text style={s.note}>{mastery.completed?'Tiếp tục bậc 5 để phá kỷ lục.':`Đạt ≤${cfg?.seconds}s ở 2 trong 3 lượt gần nhất để ${t(String(mastery.tier===5?'chinh phục bậc 5':`mở bậc ${mastery.tier+1}`))}.`}</Text>}{!mastery.verified&&<Text accessibilityLiveRegion="polite" style={s.offline}>Tiến trình trên máy · Cần mạng để xác nhận lên bậc.</Text>}</View>
   :!compact&&<View style={s.progress}><Text style={s.note}>{mode==='blitz'?'Nhẩm nhanh, giữ combo để ghi điểm.':'Nhẩm tới đâu, leo tới đó. Hết tim thì chốt thành tích.'}</Text></View>}
   </>}
   <NativeButton disabled={starting||pencil.preparing} onPress={()=>onPlay(mode,'home')}>{starting?'Đang chuẩn bị ván…':pencil.preparing?'Đang chuẩn bị bút…':cta}</NativeButton>
   {pencil.available&&<CopyPressable accessibilityRole="button" accessibilityLabel="Chọn bàn phím hoặc Apple Pencil" onPress={onAccount} style={s.quiet}><Text style={s.quietText}>{pencil.mode==='pencil'&&pencil.ready?'✎ Apple Pencil':'⌨ Bàn phím số'} · Đổi cách nhập</Text></CopyPressable>}
   <Pressable accessibilityRole="button" onPress={()=>setHelp(true)} style={s.quiet}><Text style={s.quietText}>Xem cách chơi</Text></Pressable>
  </View>

  <View style={s.minis}>{modes.filter(m=>m!==mode).map(m=>{const v=bestFor(m),label=m==='sprint'&&mastery?t('Bậc {0} · 20 câu',{'0':mastery.tier}):DETAIL[m];
   return <CopyPressable key={m} accessibilityRole="button" accessibilityLabel={`Chơi ${t(modeName(m))}`} disabled={starting} onPress={()=>{onSelect(m);onPlay(m,'card');}} style={({pressed})=>[s.card,s.mini,compact&&s.miniCompact,pressed&&s.miniPressed]}>
    <View style={s.row}><Text style={s.miniName}>{modeName(m)}</Text><NativeIcon name={ICON[m]} size={19}/></View>
    <Text style={s.note}>{label}</Text>
    <Text style={[s.miniRecord,compact&&{fontSize:16}]}>{m==='sprint'&&!mastery?'…':v==null?'—':formatRecord(m,v)}</Text>
   </CopyPressable>;})}</View>

  {learnSlot}
  {onPractice&&!learnSlot&&<Pressable accessibilityRole="button" onPress={onPractice} style={({pressed})=>[s.practice,compact&&{paddingVertical:10},pressed&&{opacity:.9}]}><View style={{flex:1,gap:3}}><View style={s.practiceHead}><Text style={s.practiceTitle}>Góc luyện tập</Text>{!!suggestion&&<View style={s.pill}><Text style={s.pillText}>Luyện tiếp</Text></View>}</View><Text style={s.practiceSub}>{suggestion?t('Gợi ý cho bạn: {0}',{'0':practiceText(suggestion,language)}):suggestion===null?'Chưa có gợi ý. Chọn một phép tính để học cách nhẩm.':'Hiểu cách làm, tập nhẩm rồi tự làm'}</Text></View><Text style={s.practiceArrow}>→</Text></Pressable>}
  <Feedback slim/>

 </ScrollView></SafeAreaView>
 {mastery&&<NativeJourneySheet visible={journey} onClose={()=>setJourney(false)} state={mastery}/>}
 <Modal transparent visible={help} animationType="slide" onRequestClose={()=>setHelp(false)}><View style={s.overlay}><CopyPressable accessibilityRole="button" accessibilityLabel="Đóng" style={StyleSheet.absoluteFill} onPress={()=>setHelp(false)}/><SafeAreaView edges={['bottom']} accessibilityViewIsModal style={s.sheet}><ScrollView contentContainerStyle={s.sheetContent}>
  <Text accessibilityRole="header" style={s.modeTitle}>{title}</Text>
  {gameRules(mode,true,mastery).map(([icon,head,body])=><View key={head} style={{flexDirection:'row',gap:12,alignItems:'flex-start'}}>
   <Text style={{fontSize:18,width:24,textAlign:'center'}}>{icon}</Text>
   <Text style={[s.helpText,{flex:1}]}><Text style={{fontWeight:'800',color:colors.ink}}>{head}: </Text>{body}</Text>
  </View>)}
  <NativeButton onPress={()=>setHelp(false)}>Xong</NativeButton>
 </ScrollView></SafeAreaView></View></Modal>
 </View>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:nativeColors.paper},safe:{flex:1},content:{padding:20,paddingBottom:6,maxWidth:560,width:'100%',alignSelf:'center',gap:12},contentCompact:{padding:14,gap:10},header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},headerRight:{flexDirection:'row',alignItems:'center',gap:8,flexShrink:0},brand:{flexShrink:1,fontSize:25,fontWeight:'900',color:colors.ink,letterSpacing:-1.2},avatar:{height:44,width:44,borderRadius:22,borderWidth:1.5,borderColor:nativeColors.edge,backgroundColor:colors.highlighter,alignItems:'center',justifyContent:'center'},avatarText:{fontSize:17,fontWeight:'800',color:colors.ink},greeting:{fontSize:19,lineHeight:25,fontWeight:'800',color:colors.ink,letterSpacing:-.5},scribble:{color:colors.redPen,fontStyle:'italic',fontSize:21},
 card:{borderWidth:1.5,borderColor:nativeColors.edge,backgroundColor:nativeColors.surface,shadowColor:nativeColors.edge,shadowOpacity:1,shadowRadius:0},
 hero:{padding:16,gap:12,borderRadius:18,shadowOffset:{width:3,height:3}},heroCompact:{padding:12,gap:8},
 row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10},tag:{borderRadius:6,paddingHorizontal:8,paddingVertical:3,backgroundColor:colors.highlighter},tagSoft:{backgroundColor:colors.paper},tagText:{fontSize:11,fontWeight:'800',color:colors.ink,letterSpacing:.2},
 tier:{minHeight:44,marginVertical:-10,paddingHorizontal:10,borderRadius:10,backgroundColor:colors.paper,alignItems:'center',justifyContent:'center'},tierText:{fontSize:12,fontWeight:'700',color:colors.ink},
 modeTitle:{fontSize:28,fontWeight:'900',color:colors.ink,letterSpacing:-1},modeDetail:{fontSize:13,fontWeight:'600',color:colors.inkSoft,letterSpacing:0},
 note:{fontSize:12,lineHeight:18,color:colors.inkSoft},best:{fontSize:30,fontWeight:'800',color:colors.ink,letterSpacing:-1,...num},target:{fontSize:23,fontWeight:'800',color:colors.ink,...num},
 progress:{borderTopWidth:1,borderColor:nativeColors.line,paddingTop:10,gap:6},progressTitle:{fontSize:13,fontWeight:'700',color:colors.ink},attempts:{flexDirection:'row',gap:5},attempt:{height:24,width:24,borderRadius:12,backgroundColor:colors.paper,alignItems:'center',justifyContent:'center'},attemptText:{fontSize:12,color:colors.ink,fontWeight:'600'},offline:{fontSize:11,lineHeight:17,color:colors.inkSoft},
 quiet:{minHeight:44,justifyContent:'center',alignItems:'center',padding:8,marginVertical:-6},quietText:{fontSize:12,color:colors.inkSoft},
 minis:{flexDirection:'row',gap:10},mini:{flex:1,minWidth:0,minHeight:92,padding:12,gap:4,borderRadius:14,shadowOffset:{width:2,height:2}},miniCompact:{minHeight:74,padding:9,gap:2},miniPressed:{transform:[{translateX:1},{translateY:1}],shadowOffset:{width:1,height:1}},miniName:{fontSize:15,fontWeight:'800',color:colors.ink},miniRecord:{fontSize:18,fontWeight:'800',color:colors.ink,marginTop:'auto',...num},
 practice:{flexDirection:'row',alignItems:'center',gap:12,padding:14,paddingLeft:16,borderRadius:16,borderWidth:1.5,borderColor:nativeColors.edge,backgroundColor:colors.ink},practiceTitle:{fontSize:16,fontWeight:'800',color:colors.key},practiceSub:{fontSize:12,lineHeight:17,color:nativeColors.line},practiceHead:{flexDirection:'row',alignItems:'center',gap:8},pill:{borderRadius:6,paddingHorizontal:7,paddingVertical:2,backgroundColor:colors.highlighter},pillText:{fontSize:11,fontWeight:'700',color:colors.ink},practiceArrow:{fontSize:20,color:colors.key},
 loading:{paddingVertical:24,gap:12,alignItems:'center'},overlay:{flex:1,justifyContent:'flex-end',backgroundColor:'#080D1A66'},sheet:{maxHeight:'90%',borderTopLeftRadius:18,borderTopRightRadius:18,borderWidth:1.5,borderColor:nativeColors.edge,backgroundColor:nativeColors.paper},sheetContent:{padding:22,gap:18,maxWidth:560,width:'100%',alignSelf:'center'},helpText:{fontSize:15,lineHeight:23,color:colors.inkSoft}});
