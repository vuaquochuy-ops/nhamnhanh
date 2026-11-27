import { Pressable, View } from 'react-native';
import { Text, TextInput } from '../i18n/ui';
import {useEffect,useRef,useState} from 'react';
import { StyleSheet } from 'react-native';
import {api,ApiError} from '../account/api';
import {trackEngagement,telemetryContext} from '../account/track';
import {ManualRecoveryForm} from './ManualRecoveryForm';
import {colors} from '../theme';

/** Email đã lưu là đường tự đặt mật khẩu; hỗ trợ thủ công chỉ mở khi người chơi cần. */
export function ForgotPasswordForm({initialUsername=''}:{initialUsername?:string}){
 const [email,setEmail]=useState(initialUsername.includes('@')?initialUsername:''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState(''),[support,setSupport]=useState(false);
 const sending=useRef(false);
 useEffect(()=>{trackEngagement('auth_flow',undefined,{action:'forgot',status:'open'});},[]);
 const submit=async()=>{
  if(sending.current)return;
  const value=email.trim();setError('');setMessage('');
  if(value.length>254||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)){setError('Nhập đúng email bạn đã lưu khi tạo tài khoản hoặc trong mục Tài khoản.');return;}
  sending.current=true;setBusy(true);trackEngagement('auth_flow',undefined,{action:'forgot',status:'attempt'});
  try{const out=await api<{message:string}>('forgot-password',{email:value,telemetry:await telemetryContext()});setMessage(out.message);trackEngagement('auth_flow',undefined,{action:'forgot',status:'accepted'});}
  catch(e){trackEngagement('auth_flow',undefined,{action:'forgot',status:e instanceof ApiError?e.status>=500?'server':e.status===429?'rate_limited':'invalid':'network'});setError(e instanceof ApiError?e.message:'Chưa kết nối được để gửi yêu cầu. Hãy thử lại khi có mạng.');}
  finally{sending.current=false;setBusy(false);}
 };
 return <View style={s.wrap}>
  <View style={s.form}>
   <Text style={s.title}>Tự lấy lại mật khẩu bằng email</Text>
   <Text style={s.text}>Đã lưu email cho tài khoản? Nhập email đó để nhận tên đăng nhập và link tự đặt mật khẩu mới. Kỷ lục cũ vẫn được giữ nguyên.</Text>
   <TextInput accessibilityLabel="Email lấy lại mật khẩu" placeholder="Email đã lưu trong tài khoản" value={email} onChangeText={v=>{setEmail(v);setError('');setMessage('');}} keyboardType="email-address" autoComplete="email" autoCapitalize="none" autoCorrect={false} editable={!busy} maxLength={254} style={s.input} onSubmitEditing={submit}/>
   <Pressable accessibilityRole="button" disabled={busy||!email.trim()} style={[s.button,(busy||!email.trim())&&s.disabled]} onPress={submit}><Text style={s.buttonText}>{busy?'Đang gửi yêu cầu…':'Gửi link đặt lại mật khẩu qua email'}</Text></Pressable>
   {!!message&&<Text accessibilityLiveRegion="polite" style={s.text}>{message}</Text>}
   {!!error&&<Text accessibilityLiveRegion="polite" style={s.error}>{error}</Text>}
   <Text style={s.small}>Link có hạn 30 phút và dùng một lần. Kiểm tra cả thư rác; sau khi mở link, bạn tự chọn mật khẩu mới.</Text>
  </View>
  <Pressable accessibilityRole="button" accessibilityState={{expanded:support}} style={s.support} onPress={()=>setSupport(v=>!v)}><Text style={s.link}>{support?'Ẩn phần hỗ trợ thủ công':'Chưa có hoặc không dùng được email?'}</Text><Text style={s.small}>Gửi tên đăng nhập còn nhớ và số điện thoại để người làm game tra soát, gửi mật khẩu mới thủ công.</Text></Pressable>
  {support&&<ManualRecoveryForm initialUsername={initialUsername}/>}
 </View>;
}
const s=StyleSheet.create({wrap:{gap:12},form:{gap:12,padding:16,borderRadius:12,backgroundColor:colors.highlighter},title:{fontSize:22,fontWeight:'800',color:colors.ink},text:{fontSize:16,lineHeight:23,color:colors.ink},small:{fontSize:14,lineHeight:20,color:colors.ink},input:{borderWidth:2,borderColor:colors.ink,borderRadius:10,padding:14,fontSize:18,color:colors.ink,backgroundColor:colors.paper},button:{minHeight:48,padding:14,borderRadius:10,backgroundColor:colors.ink,alignItems:'center',justifyContent:'center'},buttonText:{fontSize:17,fontWeight:'800',color:colors.paper},disabled:{opacity:0.5},error:{fontSize:16,lineHeight:23,color:colors.redPen},support:{minHeight:48,paddingVertical:8,gap:6},link:{fontSize:16,lineHeight:23,fontWeight:'700',color:colors.ink}});
