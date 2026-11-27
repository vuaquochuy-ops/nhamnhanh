import { Pressable, View } from 'react-native';
import { Pressable as CopyPressable, Text } from '../i18n/ui';
import { useState } from 'react';
import { Modal, ScrollView, StyleSheet } from 'react-native';
import { KEYBOARD_LAYOUTS, setKeyboardLayout, useKeyboardLayout } from '../keyboardLayout';
import { trackEngagement } from '../account/track';
import { colors, num } from '../theme';
import type { ModeId } from '../engine/modes';
import { useIsDesktop } from './layout';

export function KeyboardSettings({compact=false,origin='menu',mode,hint=false,onOpenChange}:{compact?:boolean;origin?:'menu'|'account'|'game';mode?:ModeId;hint?:boolean;onOpenChange?:(open:boolean)=>void}){
 const layout=useKeyboardLayout(),[open,setOpen]=useState(false);
 const desktop=useIsDesktop();
 // Máy tính dùng bàn phím vật lý; chỉ thiết bị cảm ứng cần đổi lưới số trên màn hình.
 if(desktop)return null;
 const close=()=>{setOpen(false);onOpenChange?.(false);};
 const choices=<View style={s.card}>
  <Text style={s.title}>Bạn quen cách xếp số nào?</Text>
  <Text style={s.desc}>Chọn cách xếp số quen tay. Dùng cho mọi chế độ và được nhớ trên thiết bị này.</Text>
  <View accessibilityRole="radiogroup" style={s.choices}>{(['phone','calculator'] as const).map(value=><CopyPressable key={value} accessibilityRole="radio" aria-checked={layout===value} accessibilityState={{checked:layout===value}} accessibilityLabel={KEYBOARD_LAYOUTS[value].name} onPress={()=>{if(value!==layout){setKeyboardLayout(value);trackEngagement('layout_change',mode,{layout:value,origin});}}} style={[s.choice,layout===value&&s.selected]}>
   <Text  style={s.name}>{KEYBOARD_LAYOUTS[value].name}</Text>
   <View accessible={false} style={s.preview}>{KEYBOARD_LAYOUTS[value].rows.map((row,i)=><View key={i} style={s.row}>{row.map(k=><View key={k} style={s.keyCell}><Text style={[s.key,(k==='clear'||k==='del')&&s.smallKey]}>{k==='clear'?'Xoá':k==='del'?'⌫':k}</Text></View>)}</View>)}</View>
   <Text style={s.selection}>{layout===value?'✓ Đang chọn':'Chọn bố cục này'}</Text>
  </CopyPressable>)}</View>
  <Text accessibilityLiveRegion="polite" style={s.desc}>Đang dùng: <Text >{KEYBOARD_LAYOUTS[layout].name}</Text></Text>
 </View>;
 if(!compact)return choices;
 return <><CopyPressable accessibilityRole="button" accessibilityLabel={hint?'Bấm chưa quen? Đổi cách xếp số':'Đổi bàn phím'} onPress={()=>{trackEngagement('layout_open',mode,{origin});setOpen(true);onOpenChange?.(true);}} style={[s.open,hint&&s.hint]}>
  <Text style={s.openLabel}>{hint?'Bấm chưa quen? Đổi cách xếp số':'Đổi bàn phím'}</Text>
  {!hint&&<Text accessible={false} style={s.openPreview}>123 ↔ 789</Text>}
 </CopyPressable>
 <Modal transparent visible={open} animationType="fade" onRequestClose={close}><View style={s.overlay}><View accessibilityViewIsModal style={s.dialog}>
  <ScrollView bounces={false} style={s.scroll}>{choices}</ScrollView>
  <Pressable accessibilityRole="button" onPress={close} style={s.close}><Text style={s.name}>Xong, dùng bàn phím này</Text></Pressable>
 </View></View></Modal></>;
}
const s=StyleSheet.create({
 card:{gap:12,padding:16,borderWidth:1.5,borderColor:colors.ink,borderRadius:14,backgroundColor:colors.paper},
 title:{fontSize:22,lineHeight:28,fontWeight:'900',color:colors.ink},desc:{fontSize:14,lineHeight:21,color:colors.inkSoft},
 choices:{flexDirection:'row',gap:10},choice:{flex:1,minWidth:0,gap:10,padding:10,borderWidth:2,borderColor:colors.inkSoft,borderRadius:12},
 selected:{borderColor:colors.ink,backgroundColor:colors.highlighter},name:{fontSize:14,fontWeight:'800',color:colors.ink},
 preview:{gap:4},row:{flexDirection:'row',gap:4},keyCell:{flex:1,minWidth:0,height:34,alignItems:'center',justifyContent:'center',backgroundColor:colors.paper,borderRadius:5,borderWidth:1,borderColor:colors.inkSoft},
 key:{fontSize:20,color:colors.ink,...num},smallKey:{fontSize:12},selection:{fontSize:12,fontWeight:'700',color:colors.ink},
 open:{minHeight:44,minWidth:96,paddingHorizontal:8,paddingVertical:5,borderRadius:9,borderWidth:1.5,borderColor:colors.ink,backgroundColor:colors.highlighter,alignItems:'center',justifyContent:'center',flexShrink:0},
 openLabel:{fontSize:12,fontWeight:'800',color:colors.ink},openPreview:{fontSize:10,lineHeight:14,fontWeight:'700',color:colors.inkSoft,...num},
 hint:{alignSelf:'flex-start',minWidth:0,marginTop:12,paddingHorizontal:12},
 overlay:{flex:1,justifyContent:'center',padding:16,backgroundColor:'rgba(0,0,0,0.35)'},dialog:{width:'100%',maxWidth:480,maxHeight:'92%',alignSelf:'center',gap:10},scroll:{flexGrow:0},
 close:{backgroundColor:colors.highlighter,minHeight:48,padding:14,borderRadius:12,borderWidth:1.5,borderColor:colors.ink,alignItems:'center'},
});
