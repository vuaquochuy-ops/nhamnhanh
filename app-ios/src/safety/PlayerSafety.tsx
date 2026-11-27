import {nativeReturn} from '../native/formReturn';
import {KeyboardSheet} from '../native/KeyboardSheet';
import {KeyboardScroll} from '../native/KeyboardScroll';
import {useEffect, useRef, useState} from 'react';
import {Modal, ScrollView, StyleSheet, View} from 'react-native';
import {Text, TextInput, Pressable} from '../i18n/ui';
import {api} from '../account/api';
import {colors} from '../theme';
export type SafetyPlayer={id:string;name:string;moderationId?:string};
export function PlayerSafety({players,onBlocked,leave=false,compact=false}:{players:SafetyPlayer[];onBlocked:()=>void;leave?:boolean;compact?:boolean}){
 const [open,setOpen]=useState(false),[selected,setSelected]=useState<SafetyPlayer|null>(null),[reason,setReason]=useState('name'),[detail,setDetail]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const sending=useRef(false),alive=useRef(true);useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 const available=[...new Map(players.filter(p=>p.moderationId).map(p=>[p.id,p])).values()];if(!available.length)return null;
 const close=()=>{if(sending.current)return;setOpen(false);setSelected(null);setMessage('');setDetail('');};
 const action=async(kind:'report'|'block')=>{
  if(!selected?.moderationId||sending.current)return;sending.current=true;setBusy(true);setMessage('');
  try{await api('safety/action',{action:kind,subject:selected.moderationId,reason,detail});if(!alive.current)return;
   if(kind==='block'){setOpen(false);setSelected(null);onBlocked();}else setMessage('Đã nhận báo cáo. Người vận hành sẽ xem xét; người bị báo cáo không thấy nội dung này.');
  }catch{if(alive.current)setMessage('Chưa gửi được. Kiểm tra kết nối và thử lại nhé.');}
  finally{sending.current=false;if(alive.current)setBusy(false);}
 };
 return <><Pressable accessibilityRole="button" accessibilityLabel="An toàn người chơi" onPress={()=>setOpen(true)} style={[s.trigger,compact&&{width:44,alignItems:'center'}]}><Text style={s.link}>{compact?'⋯':'An toàn người chơi'}</Text></Pressable>
  <Modal transparent visible={open} animationType="fade" onRequestClose={close}><KeyboardSheet style={s.backdrop}><View style={s.sheet} accessibilityViewIsModal><KeyboardScroll bottomOffset={64} keyboardShouldPersistTaps="handled" contentContainerStyle={s.body}>
   <Text style={s.title}>{selected?'Báo cáo hoặc chặn':'Chọn người chơi'}</Text>
   {selected?<><Text verbatim style={s.name}>{selected.name}</Text><Text style={s.note}>Báo cáo gửi riêng tới người vận hành. Chặn sẽ ẩn người này trên bảng xếp hạng và ngăn hai bên vào cùng phòng.</Text>
    {([['name','Tên không phù hợp'],['abuse','Quấy rối'],['other','Vấn đề khác']] as const).map(([value,label])=><Pressable key={value} disabled={busy} accessibilityRole="radio" accessibilityState={{checked:reason===value}} onPress={()=>setReason(value)} style={[s.button,reason===value&&s.selected]}><Text style={s.label}>{label}</Text></Pressable>)}
    <TextInput {...nativeReturn('done',()=>{if(!busy&&selected)void action('report');})} multiline maxLength={500} value={detail} editable={!busy} onChangeText={setDetail} accessibilityLabel="Chi tiết báo cáo (tùy chọn)" placeholder="Chi tiết báo cáo (tùy chọn)" style={s.input}/>
    <Pressable disabled={busy} accessibilityRole="button" onPress={()=>void action('report')} style={s.button}><Text style={s.label}>{busy?'Đang gửi…':'Gửi báo cáo'}</Text></Pressable>
    <Pressable disabled={busy} accessibilityRole="button" onPress={()=>void action('block')} style={s.button}><Text style={s.danger}>{leave?'Chặn và rời phòng':'Chặn người chơi'}</Text></Pressable>
   </>:available.map(p=><Pressable key={p.id} accessibilityRole="button" onPress={()=>{setSelected(p);setMessage('');setDetail('');}} style={s.button}><Text verbatim style={s.label}>{p.name}</Text></Pressable>)}
   {!!message&&<Text accessibilityLiveRegion="polite" style={s.note}>{message}</Text>}
   <Pressable disabled={busy} accessibilityRole="button" onPress={close} style={s.button}><Text style={s.label}>Đóng</Text></Pressable>
  </KeyboardScroll></View></KeyboardSheet></Modal></>;
}
export function SafetySettings(){
 const [open,setOpen]=useState(false),[rows,setRows]=useState<{subject:string;name:string}[]>([]),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const load=async()=>{setBusy(true);setMessage('');try{const r=await api<{blocked:typeof rows}>('safety');setRows(r.blocked);}catch{setMessage('Chưa tải được danh sách. Thử lại nhé.');}finally{setBusy(false);}};
 const unblock=async(subject:string)=>{setBusy(true);try{const r=await api<{blocked:typeof rows}>('safety/action',{action:'unblock',subject});setRows(r.blocked);}catch{setMessage('Chưa bỏ chặn được. Thử lại nhé.');}finally{setBusy(false);}};
 return <View style={s.settings}><Pressable accessibilityRole="button" onPress={()=>{setOpen(v=>!v);if(!open)void load();}} style={s.trigger}><Text style={s.link}>Người chơi đã chặn</Text></Pressable>{open&&<View style={s.body}>
  <Text style={s.note}>Lựa chọn chặn được lưu theo tài khoản hoặc thiết bị đang dùng. Bạn có thể bỏ chặn ở đây.</Text>
  {busy?<Text style={s.note}>Đang tải…</Text>:!rows.length?<Text style={s.note}>Chưa chặn người chơi nào.</Text>:rows.map(p=><View key={p.subject} style={s.row}><Text verbatim style={s.name}>{p.name}</Text><Pressable disabled={busy} accessibilityRole="button" onPress={()=>void unblock(p.subject)} style={s.button}><Text style={s.label}>Bỏ chặn</Text></Pressable></View>)}
  {!!message&&<Text accessibilityRole="alert" style={s.note}>{message}</Text>}
 </View>}</View>;
}
const s=StyleSheet.create({trigger:{minHeight:44,justifyContent:'center',paddingVertical:8},link:{fontSize:14,color:colors.inkSoft,textDecorationLine:'underline'},settings:{paddingVertical:4},backdrop:{flex:1,backgroundColor:'rgba(28,42,74,.4)',padding:20,justifyContent:'center',alignItems:'center'},sheet:{width:'100%',maxWidth:440,maxHeight:'90%',borderRadius:20,borderWidth:2,borderColor:colors.ink,backgroundColor:colors.paper},body:{padding:16,gap:12},title:{fontSize:22,fontWeight:'800',color:colors.ink},name:{fontSize:17,fontWeight:'700',color:colors.ink,flexShrink:1},note:{fontSize:14,lineHeight:21,color:colors.inkSoft},button:{minHeight:44,borderWidth:1,borderColor:colors.inkSoft,borderRadius:10,padding:12,alignItems:'center',justifyContent:'center'},selected:{backgroundColor:colors.keyPressed},label:{fontSize:15,color:colors.ink,fontWeight:'600'},danger:{fontSize:15,color:colors.redPen,fontWeight:'700'},input:{minHeight:88,borderWidth:1,borderColor:colors.inkSoft,borderRadius:10,padding:12,color:colors.ink,fontSize:16,textAlignVertical:'top'},row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:12}});
