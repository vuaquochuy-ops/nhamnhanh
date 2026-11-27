import { Pressable, View } from 'react-native';
import { Text, TextInput, View as CopyView } from '../i18n/ui';
import {useEffect,useRef,useState} from 'react';
import { AppState, Modal, Platform, ScrollView, StyleSheet } from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {api} from '../account/api';
import {flushTracking,subscribeResults,trackingSession,visitorId,type ResultContext} from '../account/track';
import {RETURN_REASONS,RETURN_SURVEY_VERSION,type ReturnSurveyReply} from '../engine/returnSurvey';
import {acquireSurveyOverlay,releaseSurveyOverlay} from './surveyOverlay';
import {colors} from '../theme';
/** Chỉ mời khi màn kết quả còn mở; bắt đầu ván mới hoặc điều hướng sẽ hủy lịch mời. */
export function ReturnSurvey(){
 const insets=useSafeAreaInsets(),key=useRef(Symbol('return-survey'));
 const [prompt,setPrompt]=useState<(ReturnSurveyReply&{visitor:string;session:string})|null>(null);
 const [reason,setReason]=useState(''),[note,setNote]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const seen=useRef<Promise<unknown>>(Promise.resolve()),sending=useRef(false);
 useEffect(()=>{
  let generation=0,timer:ReturnType<typeof setTimeout>|undefined,active=true;
  const change=(result:ResultContext|null)=>{
   const token=++generation;clearTimeout(timer);setPrompt(null);releaseSurveyOverlay(key.current);
   if(!result)return;
   timer=setTimeout(()=>{void (async()=>{
    if(!active||token!==generation||AppState.currentState==='background'||Platform.OS==='web'&&document.hidden||!acquireSurveyOverlay(key.current))return;
    try{
     await flushTracking();if(!active||token!==generation)return;
     const context={visitor:await visitorId(),session:trackingSession(),version:RETURN_SURVEY_VERSION};
     const out=await api<ReturnSurveyReply>('research/return-survey',{...context,action:'open',play:result.play});
     if(!active||token!==generation||!out.eligible||!out.id){releaseSurveyOverlay(key.current);return;}
     setReason('');setNote('');setError('');setPrompt({...out,...context});
     seen.current=api('research/return-survey',{...context,id:out.id,action:'seen'});void seen.current.catch(()=>{});
    }catch{releaseSurveyOverlay(key.current);/* Server cũ hoặc mất mạng không được chặn người chơi. */}
    finally{if(!active||token!==generation)releaseSurveyOverlay(key.current);}
   })();},3800);
  };
  const off=subscribeResults(change);
  return()=>{active=false;generation++;clearTimeout(timer);off();releaseSurveyOverlay(key.current);};
 },[]);
 const dismiss=()=>{const p=prompt;setPrompt(null);releaseSurveyOverlay(key.current);if(p)void api('research/return-survey',{visitor:p.visitor,session:p.session,version:RETURN_SURVEY_VERSION,id:p.id,action:'skip'}).catch(()=>{});};
 const submit=async()=>{
  if(!prompt||!reason||sending.current)return;sending.current=true;setBusy(true);setError('');
  try{
   // Gửi lại seen nếu lần ghi nhận hiển thị gặp lỗi; không để submit đua với seen.
   await seen.current.catch(()=>api('research/return-survey',{visitor:prompt.visitor,session:prompt.session,version:RETURN_SURVEY_VERSION,id:prompt.id,action:'seen'}));
   await api('research/return-survey',{visitor:prompt.visitor,session:prompt.session,version:RETURN_SURVEY_VERSION,id:prompt.id,action:'submit',reason,note});
   setPrompt(null);releaseSurveyOverlay(key.current);
  }catch{setError('Chưa gửi được. Bạn có thể thử lại hoặc bỏ qua để chơi tiếp.');}
  finally{sending.current=false;setBusy(false);}
 };
 if(!prompt)return null;
 const choices=prompt.choices?.map(id=>RETURN_REASONS.find(([key])=>key===id)).filter((v):v is typeof RETURN_REASONS[number]=>!!v)??RETURN_REASONS;
 return <Modal transparent visible animationType="fade" onRequestClose={dismiss}>
  <View style={[s.backdrop,{paddingTop:Math.max(16,insets.top),paddingBottom:Math.max(16,insets.bottom)}]}>
   <View style={s.sheet} accessibilityViewIsModal>
    <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
     <Text style={s.title}>Bạn quay lại vì điều gì? 🐬</Text>
     <Text style={s.question}>Điều gì khiến bạn mở Nhẩm Nhanh lần này?</Text>
     <Text style={s.hint}>Chọn lý do chính, hoặc bỏ qua để chơi tiếp.</Text>
     <CopyView accessibilityRole="radiogroup" accessibilityLabel="Lý do quay lại" style={s.choices}>{choices.map(([id,label])=><Pressable key={id} accessibilityRole="radio" accessibilityState={{checked:reason===id}} onPress={()=>setReason(id)} disabled={busy} style={[s.choice,reason===id&&s.selected]}><Text style={s.label}>{reason===id?'●':'○'} {label}</Text></Pressable>)}</CopyView>
     <TextInput accessibilityLabel="Kể thêm lý do quay lại, không bắt buộc" value={note} onChangeText={setNote} maxLength={500} multiline editable={!busy} placeholder="Kể thêm một chút nhé? (không bắt buộc)" placeholderTextColor={colors.inkSoft} style={s.input}/>
    </ScrollView>
    <View style={s.footer}>{!!error&&<Text accessibilityRole="alert" style={s.hint}>{error}</Text>}
     <Pressable accessibilityRole="button" disabled={!reason||busy} onPress={()=>void submit()} style={[s.send,(!reason||busy)&&{opacity:0.5}]}><Text style={s.sendText}>{busy?'Đang gửi…':'Gửi và chơi tiếp'}</Text></Pressable>
     <Pressable accessibilityRole="button" onPress={dismiss} style={s.skip}><Text style={s.label}>Bỏ qua</Text></Pressable>
    </View>
   </View>
  </View>
 </Modal>;
}
const s=StyleSheet.create({backdrop:{flex:1,backgroundColor:'#1C2A4A70',justifyContent:'center',alignItems:'center',padding:16},sheet:{maxHeight:'100%',width:'100%',maxWidth:480,backgroundColor:colors.paper,borderRadius:18,borderWidth:2,borderColor:colors.ink,flexShrink:1},body:{padding:18,gap:10},title:{fontSize:23,fontWeight:'800',color:colors.ink},question:{fontSize:17,fontWeight:'700',color:colors.ink},hint:{fontSize:13,lineHeight:18,color:colors.inkSoft},choices:{gap:8},choice:{padding:12,minHeight:44,borderWidth:1,borderColor:colors.gridMajor,borderRadius:9},selected:{backgroundColor:colors.highlighter,borderColor:colors.ink},label:{fontSize:15,lineHeight:21,color:colors.ink},input:{minHeight:65,borderWidth:1,borderColor:colors.gridMajor,borderRadius:8,padding:10,color:colors.ink,fontSize:16,textAlignVertical:'top'},footer:{padding:14,gap:6,borderTopWidth:1,borderColor:colors.gridMajor},send:{padding:13,minHeight:48,backgroundColor:colors.ink,borderRadius:9,alignItems:'center'},sendText:{fontSize:16,fontWeight:'700',color:colors.paper},skip:{minHeight:44,alignItems:'center',justifyContent:'center'}});
