import {nativeReturn} from '../native/formReturn';
import {View, StyleSheet, Pressable} from 'react-native';
import {Text} from '../i18n/ui';
import {useEffect, useRef, useState} from 'react';
import {api, ApiError} from '../account/api';
import {trackEngagement, telemetryContext} from '../account/track';
import {ManualRecoveryForm} from './ManualRecoveryForm';
import {AuthField} from './AuthField';
import {Button} from './AuthButton';
import {colors} from '../theme';
import {emailIssue, maskedEmail} from '../engine/authPolicy';
import {t} from '../i18n/core';
let cooldownUntil=0;
export function ForgotPasswordForm({initialUsername='',onContinue}:{initialUsername?:string;onContinue?:()=>void}){
 const [email,setEmail]=useState(initialUsername.includes('@')?initialUsername:''),[busy,setBusy]=useState(false),[sent,setSent]=useState(false),[error,setError]=useState(''),[support,setSupport]=useState(false),[mailUnavailable,setMailUnavailable]=useState(false),[touched,setTouched]=useState(false),[now,setNow]=useState(Date.now());
 const sending=useRef(false),sentEmail=useRef('');const cooldown=Math.max(0,Math.ceil((cooldownUntil-now)/1000));
 useEffect(()=>{trackEngagement('auth_flow',undefined,{action:'forgot',status:'open'});},[]);
 useEffect(()=>{if(!sent)return;const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[sent]);
 const submit=async(resend=false)=>{
  if(sending.current||resend&&Date.now()<cooldownUntil)return;
  const value=email.trim();setTouched(true);setError('');if(emailIssue(value))return;
  sending.current=true;setBusy(true);trackEngagement('auth_flow',undefined,{action:resend?'resend':'forgot',status:'attempt'});
  try{await api('forgot-password',{email:value,telemetry:await telemetryContext()});sentEmail.current=value;cooldownUntil=Date.now()+60000;setNow(Date.now());setSent(true);setMailUnavailable(false);trackEngagement('auth_flow',undefined,{action:resend?'resend':'forgot',status:'accepted'});}
  catch(e){const unavailable=e instanceof ApiError&&e.status===503&&e.code==='mail_unavailable';trackEngagement('auth_flow',undefined,{action:'forgot',status:unavailable?'mail_unavailable':e instanceof ApiError?e.status>=500?'server':e.status===429?'rate_limited':'invalid':'network'});setSent(false);setMailUnavailable(unavailable);if(unavailable){setSupport(true);setError('Chưa gửi được email lúc này. Lỗi ở phía game, không phải do email của bạn.');}else setError(e instanceof Error?e.message:'Chưa kết nối được để gửi yêu cầu. Bạn có thể thử lại.');}
  finally{sending.current=false;setBusy(false);}
 };
 return <View style={s.wrap}>
  <Text accessibilityRole="header" style={s.title}>Quên mật khẩu</Text><Text style={s.text}>Nhập email của tài khoản. Bạn sẽ nhận tên đăng nhập và link đặt mật khẩu mới.</Text>
  <AuthField label="Email" accessibilityLabel="Email lấy lại mật khẩu" placeholder="ban@gmail.com" value={email} onChangeText={value=>{setEmail(value);setSent(false);setError('');setMailUnavailable(false);}} onBlur={()=>setTouched(true)} error={touched?emailIssue(email)?.message:undefined} keyboardType="email-address" autoComplete="email" autoCapitalize="none" autoCorrect={false} editable={!busy} maxLength={254} onSubmitEditing={()=>void submit()} {...nativeReturn('go',()=>void submit())}/>
  {sent?<View style={s.success}><Text style={s.heading}>✓ Đã nhận yêu cầu gửi link</Text><Text accessibilityLiveRegion="polite" style={s.text}>{t('Nếu email {email} đã được lưu cho tài khoản, bạn sẽ nhận được link đặt mật khẩu mới.',{email:maskedEmail(sentEmail.current)})}</Text><Text style={s.text}>Link dùng 1 lần, hạn 30 phút. Kiểm tra cả thư rác, Quảng cáo.</Text><Button label={cooldown?t('Gửi lại sau {n}s',{n:cooldown}):'Gửi lại'} variant="secondary" disabled={busy||cooldown>0} onPress={()=>void submit(true)}/><Pressable accessibilityRole="button" onPress={()=>setSupport(true)}><Text style={s.link}>Vẫn không nhận được? Lấy lại qua số điện thoại</Text></Pressable></View>:<Button label={busy?'Đang gửi yêu cầu…':'Gửi link đặt lại'} disabled={busy||!!emailIssue(email)} onPress={()=>void submit()}/>}
  {!!error&&<Text accessibilityRole="alert" style={s.error}>{error}</Text>}
  {!support&&<Pressable accessibilityRole="button" onPress={()=>setSupport(true)}><Text style={s.link}>Không nhớ email lẫn tên đăng nhập? Nhờ người làm game tìm giúp</Text></Pressable>}
  {support&&<><View style={s.rule}/>{mailUnavailable&&<Text style={s.text}>Bạn có thể để lại số điện thoại để người làm game tra soát tài khoản.</Text>}<ManualRecoveryForm initialUsername={initialUsername} onContinue={onContinue}/></>}
 </View>;
}
const s=StyleSheet.create({wrap:{gap:16},title:{fontSize:28,lineHeight:34,fontWeight:'800',color:colors.ink},heading:{fontSize:18,lineHeight:24,fontWeight:'800',color:colors.ink},text:{fontSize:15,lineHeight:22,color:colors.inkSoft},success:{gap:12,borderWidth:2,borderColor:colors.tick,borderRadius:12,padding:14,backgroundColor:colors.key},error:{fontSize:15,lineHeight:22,color:colors.redPen},link:{fontSize:15,lineHeight:22,color:colors.ink,fontWeight:'700',textDecorationLine:'underline',paddingVertical:8},rule:{height:1,backgroundColor:colors.gridMajor,marginVertical:8}});
