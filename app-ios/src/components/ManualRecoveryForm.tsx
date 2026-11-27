import {nativeReturn} from '../native/formReturn';
import {View, StyleSheet} from 'react-native';
import {Text,type TextInput} from '../i18n/ui';
import {useEffect, useRef, useState} from 'react';
import {trackEngagement} from '../account/track';
import {api, ApiError} from '../account/api';
import {normalizeRecoveryRequest} from '../engine/accountRecovery';
import {colors} from '../theme';
import {AuthField} from './AuthField';
import {Button} from './AuthButton';
import {SupportZalo} from './SupportZalo';
import {t} from '../i18n/core';
const newId=()=>Array.from({length:32},()=>Math.floor(Math.random()*16).toString(16)).join('');
export function ManualRecoveryForm({initialUsername='',onContinue}:{initialUsername?:string;onContinue?:()=>void}){
 const [username,setUsername]=useState(initialUsername.includes('@')?'':initialUsername),[phone,setPhone]=useState(''),[note,setNote]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[receipt,setReceipt]=useState('');
 const usernameRef=useRef<TextInput>(null),noteRef=useRef<TextInput>(null);
 const sending=useRef(false),attempt=useRef<{id:string;username:string;phone:string;note:string}|null>(null);
 useEffect(()=>{trackEngagement('auth_flow',undefined,{action:'support',status:'open'});},[]);
 let valid=false;try{normalizeRecoveryRequest({username,phone,note});valid=true;}catch{}
 const submit=async()=>{
  if(sending.current||receipt)return;
  setError('');let value;try{value=normalizeRecoveryRequest({username,phone,note});}catch(e){setError((e as Error).message);return;}
  if(!attempt.current||attempt.current.username!==value.username||attempt.current.phone!==value.phone||attempt.current.note!==value.note)attempt.current={id:newId(),...value};
  sending.current=true;setBusy(true);const measure={hasUsername:value.username?1:0,hasNote:value.note?1:0};trackEngagement('auth_flow',undefined,{action:'support',status:'attempt',...measure});
  try{const out=await api<{receipt:string}>('account-recovery-request',attempt.current);setReceipt(out.receipt);trackEngagement('auth_flow',undefined,{action:'support',status:'received',...measure});}
  catch(e){trackEngagement('auth_flow',undefined,{action:'support',status:e instanceof ApiError?e.status>=500?'server':e.status===429?'rate_limited':'invalid':'network'});setError(e instanceof Error?e.message:'Chưa gửi được yêu cầu. Thông tin bạn nhập vẫn được giữ để thử lại.');}
  finally{sending.current=false;setBusy(false);}
 };
 return <View style={s.form}>
  <Text accessibilityRole="header" style={s.title}>Nhờ người làm game tìm giúp</Text>
  {receipt?<>
   <Text accessibilityLiveRegion="polite" style={s.text}>{t('Mã yêu cầu: {receipt}. Người làm game sẽ tự tra tài khoản rồi gọi hoặc nhắn Zalo tới {phone} để gửi lại tên đăng nhập và mật khẩu mới.',{receipt,phone:attempt.current?.phone??phone})}</Text>
   <Text style={s.text}>Kỷ lục, bậc và NQ cũ vẫn giữ nguyên. Trong lúc chờ, bạn vẫn chơi khách được.</Text>
  </>:<>
   <Text style={s.text}>Không nhớ tên đăng nhập lẫn email cũng không sao. Để lại số điện thoại, người làm game sẽ tự tra và liên hệ lại để trả tài khoản cho bạn.</Text>
   <AuthField {...nativeReturn('next',()=>usernameRef.current?.focus())} label="Số điện thoại hoặc Zalo" hint="Chỉ dùng để liên hệ trả tài khoản, không hiện công khai." placeholder="0912 345 678" value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" editable={!busy} maxLength={40}/>
   <AuthField ref={usernameRef} {...nativeReturn('next',()=>noteRef.current?.focus())} label="Tên hiển thị hoặc tên đăng nhập gần đúng (nếu nhớ)" placeholder="Ví dụ: Huy, huydepzai…" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} editable={!busy} maxLength={80}/>
   <AuthField ref={noteRef} {...nativeReturn('go',()=>{if(valid)void submit();})} label="Gợi ý thêm (không bắt buộc)" hint="Càng nhiều gợi ý, càng tìm nhanh." placeholder="Kỷ lục khoảng 45s, chơi trên iPhone từ tháng 10…" value={note} onChangeText={setNote} editable={!busy} maxLength={200}/>
   <Button label={busy?'Đang gửi yêu cầu…':'Gửi cho người làm game'} disabled={busy||!valid} onPress={()=>void submit()}/>
   {!!error&&<Text accessibilityLiveRegion="polite" style={s.error}>{error}</Text>}
   <Text style={s.small}>Yêu cầu được xử lý thủ công, không gửi mật khẩu ngay tự động. Bạn không cần gửi mật khẩu cũ.</Text>
  </>}
  <SupportZalo/>
  {receipt&&onContinue&&<Button label="Chơi tiếp trong lúc chờ" onPress={onContinue}/>}
 </View>;
}
const s=StyleSheet.create({form:{gap:16},title:{fontSize:28,lineHeight:34,fontWeight:'800',color:colors.ink},text:{fontSize:15,lineHeight:22,color:colors.inkSoft},small:{fontSize:13,lineHeight:19,color:colors.inkSoft},error:{fontSize:15,lineHeight:22,color:colors.redPen}});
