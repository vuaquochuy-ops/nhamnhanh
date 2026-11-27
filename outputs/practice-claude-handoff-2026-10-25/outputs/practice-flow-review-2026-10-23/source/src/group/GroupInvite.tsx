import { Pressable, View } from 'react-native';
import {t} from '../i18n/core';
import { Pressable as CopyPressable, Text } from '../i18n/ui';
import * as Clipboard from 'expo-clipboard';
import { useMemo,useState } from 'react';
import { Modal, Platform, ScrollView, Share, StyleSheet, useWindowDimensions } from 'react-native';
import Svg,{Path,Rect} from 'react-native-svg';
import qrcode from 'qrcode-generator';
import { colors,num } from '../theme';
import type { GroupSnapshot } from '../net/groupProtocol';
import { groupInviteUrl } from './invite';
import { groupFlow } from './telemetry';
export function GroupQR({value,size=240}:{value:string;size?:number}){
 const matrix=useMemo(()=>{const qr=qrcode(0,'M');qr.addData(value);qr.make();let d='';for(let y=0;y<qr.getModuleCount();y++)for(let x=0;x<qr.getModuleCount();x++)if(qr.isDark(y,x))d+=`M${x+4},${y+4}h1v1h-1z`;return {d,n:qr.getModuleCount()+8};},[value]);
 return <Svg accessible accessibilityLabel={t('Mã QR vào phòng nhóm')} width={size} height={size} viewBox={`0 0 ${matrix.n} ${matrix.n}`}><Rect width={matrix.n} height={matrix.n} fill="white"/><Path d={matrix.d} fill={colors.ink}/></Svg>;
}
export function GroupInvite({room,open,onClose}:{room:GroupSnapshot;open:boolean;onClose:()=>void}){
 const url=groupInviteUrl(room.code),[notice,setNotice]=useState('');
 const width=useWindowDimensions().width;
 const copy=async(value:string)=>{
  try{
   if(Platform.OS==='web'&&typeof navigator!=='undefined'&&navigator.clipboard){await navigator.clipboard.writeText(value);groupFlow('invite_copy',room);setNotice('Đã sao chép. Gửi vào nhóm chat nhé!');}
   else{await Clipboard.setStringAsync(value);groupFlow('invite_copy',room);setNotice('Đã sao chép. Gửi vào nhóm chat nhé!');}
  }catch{setNotice('Chưa chia sẻ được. Bạn có thể gửi mã phòng bên dưới.');groupFlow('invite_failed',room);}
 };
 const share=async()=>{
  groupFlow('invite_share',room);
  const message=`Vào đây xem ai ngu nhất nhóm! Phòng ${room.code} · Chơi khách, không cần cài app. ${url}`;
  try{
   if(Platform.OS==='web'&&navigator.share){await navigator.share({title:t('Nhẩm Nhanh · Đua nhóm'),text:t(message)});groupFlow('invite_shared',room);}
   else if(Platform.OS==='web')await copy(message);
   else{const result=await Share.share({message,title:t('Nhẩm Nhanh · Đua nhóm')});groupFlow(result.action===Share.sharedAction?'invite_shared':'invite_cancel',room);}
  }catch(e){if((e as Error).name==='AbortError')groupFlow('invite_cancel',room);else{groupFlow('invite_failed',room);setNotice('Chưa chia sẻ được. Thử sao chép link nhé.');}}
 };
 return <Modal transparent visible={open} animationType="fade" onRequestClose={onClose}><View style={s.overlay}><ScrollView accessibilityViewIsModal style={s.scroll} contentContainerStyle={s.sheet} bounces={false}>
  <View style={s.head}><Text style={s.eyebrow}>NHẨM NHANH · ĐUA NHÓM</Text><CopyPressable accessibilityRole="button" accessibilityLabel="Đóng lời mời" onPress={onClose} style={s.close}><Text style={s.closeText}>×</Text></CopyPressable></View>
  <Text style={s.title}>RỦ HỘI VÀO NHẨM</Text><Text style={s.sub}>Vào đây xem ai ngu nhất nhóm.</Text>
  <View style={s.qr}><GroupQR value={url} size={Math.min(240,width-112)}/></View>
  <Text style={s.eyebrow}>MÃ PHÒNG</Text><Text selectable style={s.code}>{room.code.slice(0,3)} {room.code.slice(3)}</Text>
  <Text style={s.sub}>{room.members.length}/8 người · {room.status==='playing'?'Đang đấu, vào xem và chờ ván sau':'Đang chờ hội vào'}</Text>
  <Text style={s.note}>Quét mã hoặc mở link để vào đúng phòng.{"\n"}Chơi khách · Không cần cài app</Text>
  <Pressable accessibilityRole="button" onPress={share} style={s.primary}><Text style={s.primaryText}>↗ Chia sẻ lời mời</Text></Pressable>
  <View style={s.actions}><Pressable accessibilityRole="button" onPress={()=>copy(room.code)} style={s.secondary}><Text style={s.secondaryText}>Sao chép mã</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>copy(url)} style={s.secondary}><Text style={s.secondaryText}>Sao chép link</Text></Pressable></View>
  {!!notice&&<Text accessibilityLiveRegion="polite" style={s.note}>{notice}</Text>}
 </ScrollView></View></Modal>;
}
const s=StyleSheet.create({overlay:{flex:1,backgroundColor:'rgba(28,42,74,.55)',justifyContent:'center',padding:16},scroll:{maxHeight:'94%',width:'100%',maxWidth:430,alignSelf:'center',flexGrow:0,borderRadius:20},sheet:{width:'100%',maxWidth:430,alignSelf:'center',backgroundColor:colors.paper,borderWidth:2,borderColor:colors.ink,borderRadius:20,padding:20,gap:10,alignItems:'center'},head:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',width:'100%'},eyebrow:{fontSize:11,fontWeight:'800',letterSpacing:1,color:colors.inkSoft},close:{width:44,height:44,alignItems:'center',justifyContent:'center'},closeText:{fontSize:30,color:colors.ink},title:{fontSize:27,fontWeight:'900',color:colors.ink,textAlign:'center'},sub:{fontSize:14,lineHeight:20,fontWeight:'600',color:colors.ink,textAlign:'center'},qr:{padding:5,borderRadius:12,borderWidth:2,borderColor:colors.ink,backgroundColor:'white'},code:{fontSize:46,lineHeight:55,fontWeight:'900',letterSpacing:3,color:colors.ink,backgroundColor:colors.highlighter,paddingHorizontal:16,borderRadius:6,...num},note:{fontSize:12,lineHeight:18,color:colors.inkSoft,textAlign:'center'},primary:{width:'100%',minHeight:48,padding:12,borderRadius:10,backgroundColor:colors.ink,alignItems:'center',justifyContent:'center'},primaryText:{fontSize:16,fontWeight:'800',color:'white'},actions:{flexDirection:'row',gap:8,width:'100%'},secondary:{flex:1,minHeight:44,borderWidth:1,borderColor:colors.gridMajor,borderRadius:10,alignItems:'center',justifyContent:'center'},secondaryText:{fontSize:13,fontWeight:'700',color:colors.ink}});
