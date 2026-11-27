import { Pressable, View } from 'react-native';
import { Text } from '../i18n/ui';
import { ActivityIndicator, StyleSheet } from 'react-native';
import {colors} from '../theme';
import {choosePencilMode,usePencilPreference} from './preference';
export function PencilSettings(){
  const p=usePencilPreference();if(!p.available)return null;
  return <View style={s.root}>
    <Text style={s.title}>Chơi bằng bút trên iPad</Text>
    <Text style={s.note}>Viết đáp án bằng Apple Pencil. Nhấc bút một nhịp để gửi. Dùng cho Nước Rút, Cháy Não, Leo Tháp và Học Hành.</Text>
    <View accessibilityRole="radiogroup" style={s.row}>{(['keys','pencil'] as const).map(mode=><Pressable key={mode} accessibilityRole="radio" accessibilityState={{checked:p.mode===mode,disabled:mode==='pencil'&&p.preparing}} disabled={mode==='pencil'&&p.preparing} onPress={()=>void choosePencilMode(mode)} style={[s.choice,p.mode===mode&&s.selected]}><Text style={s.label}>{mode==='keys'?'Bàn phím số':p.preparing?'Đang chuẩn bị…':'Apple Pencil'}</Text></Pressable>)}</View>
    {p.preparing?<View style={s.row}><ActivityIndicator color={colors.ink}/><Text style={s.note}>Đang tải bộ nhận chữ. Chỉ cần mạng ở lần chuẩn bị đầu.</Text></View>:p.error?<Text accessibilityLiveRegion="polite" style={s.error}>{p.error}</Text>:<Text style={s.note}>{p.ready?'Bộ nhận chữ sẵn sàng · xử lý ngay trên iPad.':'Chọn Apple Pencil để chuẩn bị trước khi chơi. Nên chọn khi có Wi-Fi.'}</Text>}
  </View>;
}
const s=StyleSheet.create({root:{gap:12,paddingVertical:16},title:{fontSize:18,fontWeight:'800',color:colors.ink},note:{fontSize:14,lineHeight:21,color:colors.inkSoft,flexShrink:1},row:{flexDirection:'row',gap:12,alignItems:'center'},choice:{flex:1,minHeight:48,padding:12,borderWidth:1.5,borderRadius:12,borderColor:colors.inkSoft,justifyContent:'center',alignItems:'center'},selected:{backgroundColor:colors.keyPressed,borderColor:colors.ink},label:{fontSize:14,fontWeight:'700',color:colors.ink},error:{fontSize:14,lineHeight:21,color:colors.redPen}});
