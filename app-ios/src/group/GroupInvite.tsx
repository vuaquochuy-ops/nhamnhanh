import { Pressable, View } from 'react-native';
import {t} from '../i18n/core';
import { Pressable as CopyPressable, Text } from '../i18n/ui';
import {CopyFallback,InviteNotice,LobbyButton,useGroupInviteActions} from './GroupLobbyParts';
import { useEffect,useRef } from 'react';
import { Modal, Platform, ScrollView, Share, StyleSheet, useWindowDimensions } from 'react-native';
import { colors,num } from '../theme';
import type { GroupSnapshot } from '../net/groupProtocol';
import { groupInviteUrl } from './invite';
import { groupFlow } from './telemetry';
export {GroupQR} from './GroupQR';
import {GroupQR} from './GroupQR';
export function GroupInvite({room,open,onClose}:{room:GroupSnapshot;open:boolean;onClose:()=>void}){
 const url=groupInviteUrl(room.code),a=useGroupInviteActions(room,onClose),width=useWindowDimensions().width,closeRef=useRef<View>(null);
 useEffect(()=>{if(!open||Platform.OS!=='web')return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();onClose();}};window.addEventListener('keydown',key,true);return()=>window.removeEventListener('keydown',key,true);},[open,onClose]);
 return <Modal transparent visible={open} animationType="none" onRequestClose={onClose} onShow={()=>{(closeRef.current as unknown as HTMLElement)?.focus?.();}}><View style={s.overlay}><ScrollView aria-modal accessibilityViewIsModal style={s.scroll} contentContainerStyle={s.sheet} bounces={false}>
  <View style={s.head}><Text style={s.eyebrow}>NHẨM NHANH · ĐUA NHÓM</Text><CopyPressable ref={closeRef} accessibilityRole="button" accessibilityLabel="Đóng lời mời" onPress={onClose} style={s.close}><Text style={s.closeText}>×</Text></CopyPressable></View>
  <Text style={s.title}>Quét là vào phòng</Text><Text style={s.sub}>Đưa máy cho bạn ngồi cạnh quét · Chơi khách</Text>
  <View style={s.qr}><GroupQR value={url} size={Math.min(200,width-112)}/></View>
  <Text style={s.eyebrow}>MÃ PHÒNG</Text><Text selectable style={[s.code,{fontSize:40}]}>{room.code.slice(0,3)} {room.code.slice(3)}</Text>
  <View style={{width:'100%',gap:8}}><LobbyButton kind={a.copied==='link'?'copied':'ink'} label={a.copied==='link'?'✓ Đã chép, dán vào nhóm chat':'Sao chép link mời'} onPress={()=>void a.copy('link','qr_modal')}/>{(Platform.OS!=='web'||typeof navigator.share==='function')&&<LobbyButton label="Gửi" onPress={()=>void a.share('qr_modal')}/>}<LobbyButton label={a.copied==='code'?'✓ Đã chép':'Sao chép mã'} onPress={()=>void a.copy('code','qr_modal')}/>{Platform.OS==='web'&&a.failed&&<CopyFallback url={url}/>}<InviteNotice actions={a}/></View>
 </ScrollView></View></Modal>;
}
const s=StyleSheet.create({overlay:{flex:1,backgroundColor:'rgba(28,42,74,.55)',justifyContent:'center',padding:16},scroll:{maxHeight:'94%',width:'100%',maxWidth:430,alignSelf:'center',flexGrow:0,borderRadius:20},sheet:{width:'100%',maxWidth:430,alignSelf:'center',backgroundColor:colors.paper,borderWidth:2,borderColor:colors.ink,borderRadius:20,padding:20,gap:10,alignItems:'center'},head:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',width:'100%'},eyebrow:{fontSize:11,fontWeight:'800',letterSpacing:1,color:colors.inkSoft},close:{width:44,height:44,alignItems:'center',justifyContent:'center'},closeText:{fontSize:30,color:colors.ink},title:{fontSize:27,fontWeight:'900',color:colors.ink,textAlign:'center'},sub:{fontSize:14,lineHeight:20,fontWeight:'600',color:colors.ink,textAlign:'center'},qr:{padding:5,borderRadius:12,borderWidth:2,borderColor:colors.ink,backgroundColor:'white'},code:{fontSize:46,lineHeight:55,fontWeight:'900',letterSpacing:3,color:colors.ink,backgroundColor:colors.highlighter,paddingHorizontal:16,borderRadius:6,...num},note:{fontSize:12,lineHeight:18,color:colors.inkSoft,textAlign:'center'},primary:{width:'100%',minHeight:48,padding:12,borderRadius:10,backgroundColor:colors.ink,alignItems:'center',justifyContent:'center'},primaryText:{fontSize:16,fontWeight:'800',color:'white'},actions:{flexDirection:'row',gap:8,width:'100%'},secondary:{flex:1,minHeight:44,borderWidth:1,borderColor:colors.gridMajor,borderRadius:10,alignItems:'center',justifyContent:'center'},secondaryText:{fontSize:13,fontWeight:'700',color:colors.ink}});
