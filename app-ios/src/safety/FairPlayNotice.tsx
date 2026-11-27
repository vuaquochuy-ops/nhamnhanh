import {registerFairPlayNotice} from './fairPlayNoticeControl';
import {useEffect,useRef,useState} from 'react';
import {Modal,ScrollView,StyleSheet,View} from 'react-native';
import {Text,TextInput,Pressable} from '../i18n/ui';
import {api,type FairPlayCase} from '../account/api';
import {colors} from '../theme';
export function FairPlayNotice({userId,locked,cases=[],onRefresh,onLogout}:{userId:string|null;locked:boolean;cases?:FairPlayCase[];onRefresh:()=>Promise<void>;onLogout:()=>Promise<void>}){
 const [open,setOpen]=useState(false),[selected,setSelected]=useState<string|null>(null),[draft,setDraft]=useState(''),[composing,setComposing]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const owner=useRef(userId),sending=useRef(false);owner.current=userId;
 useEffect(()=>{setOpen(false);setSelected(null);setDraft('');setComposing(false);setBusy(false);setError('');},[userId]);
 useEffect(()=>{if(!userId)return;const current=locked?cases.find(c=>c.status!=='unlocked'):cases.find(c=>!c.acknowledged);if(current){setSelected(current.id);setOpen(true);}},[userId,locked,JSON.stringify(cases.map(c=>[c.id,c.status,c.acknowledged]))]);
 useEffect(()=>{const show=()=>{if(!userId||!cases.length)return;setSelected(cases[0].id);setComposing(false);setError('');setOpen(true);};return registerFairPlayNotice(show);},[userId,cases]);
 // Only affected, signed-in accounts check for an appeal decision while this notice is open.
 useEffect(()=>{if(!userId||!locked||!open)return;const timer=setInterval(()=>{void onRefresh().catch(()=>{});},30000);return()=>clearInterval(timer);},[userId,locked,open]);
 const current=cases.find(c=>c.id===selected);if(!userId||!current)return null;
 const unlocked=current.status==='unlocked',reply=current.reply??current.appealReply;
 const perform=async(action:'appeal'|'ack'|'logout')=>{
  if(sending.current)return;const expected=userId,caseId=current.id;sending.current=true;setBusy(true);setError('');
  try{if(action==='logout')await onLogout();else await api(action==='appeal'?'fairplay/appeal':'fairplay/ack',action==='appeal'?{id:caseId,message:draft}:{id:caseId});
   if(owner.current!==expected)return;
   if(action==='appeal'){setComposing(false);setDraft('');}else setOpen(false);
   if(action!=='logout')await onRefresh();
  }catch(e){if(owner.current===expected)setError(e instanceof Error?e.message:'Chưa gửi được. Kiểm tra kết nối và thử lại.');}
  finally{sending.current=false;if(owner.current===expected)setBusy(false);}
 };
 return <Modal transparent visible={open} animationType="fade" onRequestClose={()=>{if(composing&&!busy)setComposing(false);else if(unlocked&&!busy)void perform('ack');}}><View style={s.backdrop}><View style={s.sheet} accessibilityViewIsModal><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.body}>
  <Text accessibilityRole="header" style={s.title}>{unlocked?'Tài khoản đã được mở khoá':'Tài khoản tạm khoá'}</Text>
  {!unlocked&&<><Text style={s.text}>Tài khoản của bạn đang tạm khoá vì chúng tôi nghi ngờ có sử dụng công cụ tự động hoặc gian lận khi chơi.</Text><Text style={s.text}>Nếu cho rằng đây là nhầm lẫn, hãy gửi khiếu nại để chúng tôi kiểm tra lại. Dữ liệu và thành tích của bạn vẫn được giữ để đối chiếu.</Text></>}
  <Text style={s.label}>Lý do xem xét</Text><Text verbatim style={s.text}>{current.reason}</Text>
  {!!reply&&<><Text style={s.label}>Phản hồi của Nhẩm Nhanh</Text><Text verbatim style={s.text}>{reply}</Text></>}
  {!!current.appealed&&!reply&&<Text accessibilityLiveRegion="polite" style={s.text}>Đã nhận khiếu nại. Phản hồi sẽ hiển thị tại đây khi bạn vào lại tài khoản.</Text>}
  {composing&&<><Text style={s.label}>Nội dung khiếu nại</Text><TextInput accessibilityLabel="Nội dung khiếu nại" placeholder="Hãy mô tả cách bạn chơi và điều bạn muốn chúng tôi kiểm tra lại." multiline maxLength={3000} value={draft} onChangeText={setDraft} editable={!busy} style={s.input}/><Text style={s.note}>Từ 10 đến 3000 ký tự. Nội dung chỉ gửi tới người vận hành.</Text></>}
  {!!error&&<Text accessibilityRole="alert" style={s.error}>{error}</Text>}
  {!unlocked&&!current.appealed&&(composing?<Pressable accessibilityRole="button" disabled={busy||draft.trim().length<10} accessibilityState={{disabled:busy||draft.trim().length<10}} onPress={()=>void perform('appeal')} style={[s.primary,(busy||draft.trim().length<10)&&s.disabled]}><Text style={s.label}>{busy?'Đang gửi…':'Gửi khiếu nại'}</Text></Pressable>:<Pressable accessibilityRole="button" disabled={busy} onPress={()=>setComposing(true)} style={s.primary}><Text style={s.label}>Khiếu nại</Text></Pressable>)}
  <Pressable accessibilityRole="button" disabled={busy} onPress={()=>{if(composing){setComposing(false);setError('');}else void perform(unlocked?'ack':'logout');}} style={s.secondary}><Text style={s.label}>{composing?'Quay lại':unlocked?'Tiếp tục':'Đăng xuất'}</Text></Pressable>
 </ScrollView></View></View></Modal>;
}
const s=StyleSheet.create({backdrop:{flex:1,backgroundColor:'rgba(28,42,74,.4)',padding:20,justifyContent:'center',alignItems:'center'},sheet:{width:'100%',maxWidth:440,maxHeight:'90%',borderRadius:20,borderWidth:2,borderColor:colors.ink,backgroundColor:colors.paper},body:{padding:20,gap:12},title:{fontSize:23,fontWeight:'800',color:colors.ink},text:{fontSize:16,lineHeight:24,color:colors.ink},label:{fontSize:16,fontWeight:'700',color:colors.ink},note:{fontSize:14,lineHeight:21,color:colors.inkSoft},error:{fontSize:16,lineHeight:24,color:colors.redPen},input:{minHeight:112,borderWidth:1,borderColor:colors.inkSoft,borderRadius:10,padding:12,fontSize:16,color:colors.ink,textAlignVertical:'top'},primary:{minHeight:48,padding:12,borderRadius:10,borderWidth:1,borderColor:colors.ink,backgroundColor:colors.keyPressed,alignItems:'center',justifyContent:'center'},secondary:{minHeight:44,padding:10,alignItems:'center',justifyContent:'center'},disabled:{opacity:.5}});
