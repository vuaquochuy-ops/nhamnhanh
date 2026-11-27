import { Pressable, View } from 'react-native';
import { Text, TextInput } from '../i18n/ui';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { trackEngagement } from '../account/track';
import { api, ApiError } from '../account/api';
import { normalizeRecoveryRequest } from '../engine/accountRecovery';
import { colors } from '../theme';
const newId=()=>Array.from({length:32},()=>Math.floor(Math.random()*16).toString(16)).join('');

export function ManualRecoveryForm({initialUsername=''}:{initialUsername?:string}) {
  const [username,setUsername]=useState(initialUsername),[phone,setPhone]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[receipt,setReceipt]=useState('');
  const sending=useRef(false),attempt=useRef<{id:string;username:string;phone:string}|null>(null);
  useEffect(()=>{trackEngagement('auth_flow',undefined,{action:'support',status:'open'});},[]);
  const submit=async()=>{
    if(sending.current||receipt)return;
    setError('');let value;
    try{value=normalizeRecoveryRequest({username,phone});}catch(e){setError((e as Error).message);return;}
    if(!attempt.current||attempt.current.username!==value.username||attempt.current.phone!==value.phone)attempt.current={id:newId(),...value};
    sending.current=true;setBusy(true);trackEngagement('auth_flow',undefined,{action:'support',status:'attempt'});
    try{
      const out=await api<{receipt:string}>('account-recovery-request',attempt.current);
      setReceipt(out.receipt);trackEngagement('auth_flow',undefined,{action:'support',status:'received'});
    }catch(e){trackEngagement('auth_flow',undefined,{action:'support',status:e instanceof ApiError?e.status>=500?'server':e.status===429?'rate_limited':'invalid':'network'});setError(e instanceof Error?e.message:'Chưa gửi được yêu cầu. Thông tin bạn nhập vẫn được giữ để thử lại.');}
    finally{sending.current=false;setBusy(false);}
  };
  return <View style={s.form}>
    <Text style={s.title}>{receipt?'Đã nhận yêu cầu của bạn':'Lấy lại tài khoản qua số điện thoại'}</Text>
    {receipt?<>
      <Text accessibilityLiveRegion="polite" style={s.text}>Mã yêu cầu: {receipt}. Mình sẽ tự tra soát tài khoản. Sau khi xác nhận đúng chủ tài khoản, mình sẽ gửi tên đăng nhập và mật khẩu mới qua số điện thoại bạn đã cung cấp.</Text>
      <Text style={s.text}>Việc này được xử lý thủ công, không gửi ngay tự động. Khi tìm đúng tài khoản, kỷ lục cũ của bạn vẫn được giữ nguyên.</Text>
    </>:<>
      <Text style={s.text}>Nhập tên đăng nhập bạn còn nhớ và số điện thoại bạn đang dùng. Mình sẽ tự tra soát tài khoản; sau khi xác nhận đúng chủ tài khoản, mình sẽ gửi tên đăng nhập và mật khẩu mới qua số điện thoại này.</Text>
      <Text style={s.label}>Tên đăng nhập bạn còn nhớ</Text>
      <TextInput accessibilityLabel="Tên đăng nhập bạn còn nhớ" placeholder="Ví dụ: huydepzai" value={username} onChangeText={v=>{setUsername(v);setError('');}} autoCapitalize="none" autoCorrect={false} autoComplete="username" editable={!busy} maxLength={80} style={s.input} returnKeyType="next" />
      <Text style={s.small}>Không nhớ chính xác? Nhập gần đúng tên bạn đã dùng để tạo tài khoản.</Text>
      <Text style={s.label}>Số điện thoại để nhận mật khẩu mới</Text>
      <TextInput accessibilityLabel="Số điện thoại để nhận mật khẩu mới" placeholder="Ví dụ: 0912 345 678" value={phone} onChangeText={v=>{setPhone(v);setError('');}} keyboardType="phone-pad" autoComplete="tel" editable={!busy} maxLength={40} style={s.input} onSubmitEditing={submit} />
      <Text style={s.small}>Số điện thoại chỉ dùng để liên hệ lấy lại tài khoản, không hiển thị công khai.</Text>
      <Pressable accessibilityRole="button" disabled={busy||!username.trim()||!phone.trim()} style={[s.button,(busy||!username.trim()||!phone.trim())&&s.disabled]} onPress={submit}><Text style={s.buttonText}>{busy?'Đang gửi yêu cầu…':'Gửi yêu cầu lấy lại tài khoản'}</Text></Pressable>
      {!!error&&<Text accessibilityLiveRegion="polite" style={s.error}>{error}</Text>}
      <Text style={s.small}>Yêu cầu được xử lý thủ công, không gửi mật khẩu ngay tự động. Bạn không cần gửi mật khẩu cũ.</Text>
    </>}
  </View>;
}
const s=StyleSheet.create({
  form:{gap:12,padding:16,borderRadius:12,backgroundColor:colors.highlighter},
  title:{fontSize:22,fontWeight:'800',color:colors.ink},text:{fontSize:16,lineHeight:23,color:colors.ink},small:{fontSize:14,lineHeight:20,color:colors.ink},label:{fontSize:16,fontWeight:'700',color:colors.ink},
  input:{borderWidth:2,borderColor:colors.ink,borderRadius:10,padding:14,fontSize:18,color:colors.ink,backgroundColor:colors.paper},
  button:{minHeight:48,padding:14,borderRadius:10,backgroundColor:colors.ink,alignItems:'center',justifyContent:'center'},buttonText:{fontSize:17,fontWeight:'800',color:colors.paper},disabled:{opacity:0.5},error:{fontSize:16,lineHeight:23,color:colors.redPen},
});
