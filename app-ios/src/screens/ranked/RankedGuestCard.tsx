import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { trackEngagement } from '../../account/track';
import { Text, Pressable, View } from '../../i18n/ui';
import type {RankedProfile} from '../../engine/ranked';
import {RankedBadge} from './RankedArtwork';

/** Lời mời giữ điểm cho khách (Huy chọn 7A 17/11): "phiếu giữ chỗ" viền vàng đứt nét, có lối Đăng nhập. */
export function RankedGuestCard({profile,panel,text,muted,accent,onRegister,onLogin,surface='hub'}:{profile:RankedProfile|null;panel:string;text:string;muted:string;accent:string;onRegister:()=>void;onLogin?:()=>void;surface?:'hub'|'result'|'board'}){
 const placing=!profile||profile.tier===null;
 // Đo chuyển khách → tài khoản do Đấu hạng (17/11): thẻ đã hiện ở đâu, bấm Tạo tài khoản hay Đăng nhập.
 const log=(rankedAction:'shown'|'register'|'login')=>trackEngagement('ranked_guest_card','versus',{rankedAction,rankedSurface:surface});
 useEffect(()=>{log('shown');},[surface]);
 return <View style={[s.card,{backgroundColor:panel}]}>
  <View style={s.row}><RankedBadge tier={profile?.tier??null} size={48}/><View style={{flex:1,gap:4}}>
   <Text style={[s.title,{color:text}]}>{placing?'Kết quả xếp lớp đang giữ tạm trên máy này':`${Math.round(profile!.rating)} điểm đang giữ tạm trên máy này`}</Text>
   <Text style={[s.body,{color:muted}]}>Tạo tài khoản để không mất điểm và có tên trên Ngôi đền.</Text>
  </View></View>
  <View style={s.actions}>
   <Pressable accessibilityRole="button" onPress={()=>{log('register');onRegister();}} style={({pressed})=>[s.primary,{opacity:pressed?.8:1}]}><Text style={s.primaryText}>Tạo tài khoản</Text></Pressable>
   {onLogin&&<Pressable accessibilityRole="button" onPress={()=>{log('login');onLogin();}} style={s.link}><Text style={[s.linkText,{color:accent}]}>Đã có tài khoản? Đăng nhập</Text></Pressable>}
  </View>
 </View>;
}
const s=StyleSheet.create({
 card:{borderWidth:1.5,borderStyle:'dashed',borderColor:'#F5CF5A',borderRadius:14,padding:18,gap:14},
 row:{flexDirection:'row',alignItems:'center',gap:14},
 title:{fontSize:16,lineHeight:22,fontWeight:'800'},body:{fontSize:14,lineHeight:20},
 actions:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:12},
 primary:{minHeight:46,paddingHorizontal:18,borderRadius:12,borderWidth:2,borderColor:'#F5CF5A',justifyContent:'center'},
 primaryText:{color:'#F5CF5A',fontSize:15,fontWeight:'800'},
 link:{minHeight:44,justifyContent:'center',paddingHorizontal:4},linkText:{fontSize:14,fontWeight:'700'},
});
