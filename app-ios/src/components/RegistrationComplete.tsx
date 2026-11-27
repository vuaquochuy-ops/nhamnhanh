import {useState} from 'react';
import {Pressable,StyleSheet,View} from 'react-native';
import {Text} from '../i18n/ui';
import {t} from '../i18n/core';
import {formatRecord} from '../i18n/format';
import {useAccount} from '../account/AccountProvider';
import {api} from '../account/api';
import {Button} from './AuthButton';
import {colors} from '../theme';
import type {ModeId} from '../engine/modes';
export function RegistrationComplete({claim,onContinue}:{claim?:{mode:ModeId;pb:number};onContinue:()=>void}){
 const a=useAccount(),[consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const confirmed=claim?a.records.find(row=>row.mode===claim.mode&&(row.mode==='sprint'?row.value<=claim.pb:row.value>=claim.pb)):a.records[0];
 const best=confirmed?{mode:confirmed.mode,pb:confirmed.value}:undefined;
 const changeConsent=async()=>{if(busy)return;setBusy(true);setError('');const next=!consent;try{await api('feedback-consent',{enabled:next,account:a.user?.id});setConsent(next);void a.refresh(false).catch(()=>{});}catch(e){setError(e instanceof Error?e.message:'Chưa lưu được lựa chọn. Bấm lại để thử.');}finally{setBusy(false);}};
 return <View style={s.body}><Text accessibilityRole="header" style={s.title}>{best?t('✓ Đã lưu kỷ lục {pb}',{pb:formatRecord(best.mode,best.pb)}):'✓ Đã tạo tài khoản'}</Text>{!!a.syncMessage&&<Text accessibilityLiveRegion="polite" style={s.desc}>{a.syncMessage}</Text>}<Text style={s.desc}>Tên đăng nhập của bạn: <Text verbatim style={s.username}>@{a.user?.username}</Text></Text><Text style={s.desc}>Đăng nhập bằng email hoặc tên này.</Text><View style={s.choice}><Pressable accessibilityRole="checkbox" accessibilityLabel={t("Cho phép người làm game gửi email hỏi góp ý (tùy chọn).")} accessibilityState={{checked:consent,disabled:busy}} disabled={busy} onPress={()=>void changeConsent()} style={{minHeight:48,justifyContent:'center'}}><Text style={s.desc}>{consent?'☑':'☐'} Cho phép người làm game gửi email hỏi góp ý (tùy chọn).</Text></Pressable></View>{!!error&&<Text accessibilityLiveRegion="polite" style={s.error}>{error}</Text>}<Button label="Chơi tiếp" disabled={busy} onPress={onContinue}/></View>;
}
const s=StyleSheet.create({body:{gap:16,paddingVertical:16},title:{fontSize:28,lineHeight:35,fontWeight:'800',color:colors.ink},desc:{fontSize:15,lineHeight:23,color:colors.inkSoft},username:{fontWeight:'800',color:colors.ink},choice:{padding:14,borderRadius:12,backgroundColor:colors.highlighter},error:{color:colors.redPen,fontSize:15,lineHeight:22}});
