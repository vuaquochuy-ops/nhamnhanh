import {useId,useState} from 'react';
import {Platform,StyleSheet,View} from 'react-native';
import {Text} from '../i18n/ui';
import {Button} from './AuthButton';
import {colors} from '../theme';
import {SUPPORT_ZALO_DISPLAY,SUPPORT_ZALO_NUMBER} from '../engine/supportConfig';
import {trackEngagement} from '../account/track';
export function SupportZalo(){
 const id='support-zalo-'+useId();const [copied,setCopied]=useState(false),[select,setSelect]=useState(false);
 const copy=async()=>{trackEngagement('auth_flow',undefined,{action:'zalo_copy',status:'attempt'});try{if(Platform.OS==='web')await navigator.clipboard.writeText(SUPPORT_ZALO_NUMBER);else await (await import('expo-clipboard')).setStringAsync(SUPPORT_ZALO_NUMBER);setCopied(true);setSelect(false);}catch{setCopied(false);setSelect(true);if(Platform.OS==='web'){const node=document.getElementById(id);if(node){const range=document.createRange();range.selectNodeContents(node);const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(range);}}}};
 return <View style={s.box}><Text style={s.title}>Cần nhanh hơn? Nhắn Zalo hỗ trợ 24/7</Text><Text nativeID={id} selectable verbatim style={s.number}>{SUPPORT_ZALO_DISPLAY}</Text><Button variant="secondary" label={copied?'✓ Đã sao chép':'Sao chép số'} onPress={()=>void copy()}/><Text style={s.hint}>Mở Zalo, tìm số này rồi nhắn tên hiển thị hoặc kỷ lục bạn nhớ.</Text>{select&&<Text accessibilityLiveRegion="polite" style={s.hint}>Đã chọn số. Chạm giữ hoặc nhấn ⌘C / Ctrl+C để sao chép.</Text>}</View>;
}
const s=StyleSheet.create({box:{borderWidth:2,borderColor:colors.ink,borderRadius:12,padding:14,gap:10,backgroundColor:colors.key},title:{fontSize:17,fontWeight:'800',lineHeight:23,color:colors.ink},number:{fontSize:26,fontWeight:'800',color:colors.ink,fontVariant:['tabular-nums']},hint:{fontSize:13,lineHeight:19,color:colors.inkSoft}});
