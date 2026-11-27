import {t as tr} from '../../i18n/core';
import {useEffect,useState} from 'react';
import { Platform, StyleSheet } from 'react-native';
import Svg,{Circle} from 'react-native-svg';
import { Text, Pressable, View } from '../../i18n/ui';
import {RANKED_TIERS,type RankedProfile} from '../../engine/ranked';
import {RankedBadge} from './RankedArtwork';
import {WebMotionView} from '../../components/useWebMotion';

// Mẹo nhẩm đổi mỗi 5 giây trong lúc chờ (Huy chọn 2A 17/11).
const TIPS=[
 'Nhân 5: nhân 10 rồi chia đôi. 5 × 46 = 460 : 2 = 230.',
 'Nhân 25: chia 4 rồi thêm hai số 0. 25 × 36 = 900.',
 'Cộng 9: cộng 10 rồi bớt 1. 47 + 9 = 56.',
 'Trừ 99: trừ 100 rồi cộng 1. 352 − 99 = 253.',
 'Nhân 11 số hai chữ số: chèn tổng hai chữ số vào giữa. 11 × 34 = 374.',
 'Bình phương số tận cùng 5: a × (a+1) rồi viết 25. 35² = 1225.',
 'Nhân 9: nhân 10 rồi bớt chính số đó. 9 × 27 = 270 − 27 = 243.',
 'Combo càng dài, câu phạt gửi sang đối thủ càng nhiều.',
];
// Chữ cái chạy trong ô đối thủ như vòng quay, không phải người thật đang chờ.
const LETTERS='ABCDGHKLMNPQSTV';

export function RankedQueue({profile,name,joined,now,reduced,accent,text,muted,onCancel}:{profile:RankedProfile|null;name:string;joined:number;now:number;reduced:boolean;accent:string;text:string;muted:string;onCancel:()=>void}){
 const elapsed=Math.max(0,Math.floor((now-joined)/1000)),[spin,setSpin]=useState(0);
 useEffect(()=>{if(reduced)return;const id=setInterval(()=>setSpin(n=>n+1),160);return()=>clearInterval(id);},[reduced]);
 const tip=TIPS[Math.floor(elapsed/5)%TIPS.length],letter=LETTERS[spin%LETTERS.length];
 const r=40,c=2*Math.PI*r,arc=c*((elapsed%15)/15||0.02);
 const tier=profile?.tier??null;
 return <View style={s.root}>
  <View style={s.vs}>
   <View style={s.side}><RankedBadge tier={tier} size={84}/><Text style={[s.name,{color:text}]} numberOfLines={1}><Text verbatim>{name||'Bạn'}</Text></Text><Text style={[s.meta,{color:muted}]}>{profile?`${Math.round(profile.rating)} điểm · ${tr(tier===null?'Xếp lớp':RANKED_TIERS[tier].name)}`:''}</Text></View>
   <Text style={[s.vsText,{color:'#F5CF5A'}]}>VS</Text>
   <View style={s.side}><WebMotionView motionKey={reduced?'still':'pulse'} frames={[{transform:'scale(1)'},{transform:'scale(1.05)'},{transform:'scale(1)'}]} options={{duration:1200,iterations:reduced?1:Infinity}}><View style={[s.mystery,{borderColor:muted}]}><Text verbatim style={[s.mysteryText,{color:muted}]}>{reduced?'?':letter}</Text></View></WebMotionView><Text style={[s.name,{color:muted}]}>Đang tìm…</Text><Text style={[s.meta,{color:muted}]}>Gần trình độ của bạn</Text></View>
  </View>
  <View style={s.ring} accessibilityLabel={`Đã chờ ${elapsed} giây`}>
   <Svg width={104} height={104} viewBox="0 0 104 104"><Circle cx={52} cy={52} r={r} stroke={muted+'40'} strokeWidth={7} fill="none"/><Circle cx={52} cy={52} r={r} stroke="#F5CF5A" strokeWidth={7} fill="none" strokeDasharray={`${arc} ${c}`} strokeLinecap="round" rotation={-90} origin="52,52"/></Svg>
   <View style={s.ringText}><Text style={[s.seconds,{color:text}]}>{elapsed}</Text><Text style={[s.meta,{color:muted}]}>giây</Text></View>
  </View>
  <View style={[s.tip,{borderColor:muted+'40'}]}><Text style={[s.tipLabel,{color:'#F5CF5A'}]}>Mẹo nhẩm</Text><Text style={[s.tipText,{color:text}]}>{tip}</Text></View>
  <Text style={[s.meta,{color:muted,textAlign:'center'}]}>Hai bên cùng bộ đề · Đua 20 câu đúng · Combo gửi câu phạt</Text>
  <Pressable accessibilityRole="button" onPress={onCancel} style={s.cancel}><Text style={{color:accent,fontSize:15,fontWeight:'700'}}>Hủy tìm trận</Text></Pressable>
 </View>;
}
const s=StyleSheet.create({
 root:{alignItems:'center',gap:18,paddingVertical:8,width:'100%',maxWidth:560,alignSelf:'center'},
 vs:{flexDirection:'row',alignItems:'center',justifyContent:'space-evenly',width:'100%'},
 side:{flex:1,alignItems:'center',gap:6,minWidth:0},
 vsText:{fontFamily:Platform.OS==='web'?'Georgia, "Times New Roman", serif':'Georgia',fontSize:30,fontWeight:'700'},
 name:{fontSize:16,fontWeight:'700',maxWidth:'100%'},meta:{fontSize:12,lineHeight:18},
 mystery:{width:84,height:84,borderRadius:42,borderWidth:2,borderStyle:'dashed',alignItems:'center',justifyContent:'center'},
 mysteryText:{fontSize:32,fontWeight:'800'},
 ring:{width:104,height:104,alignItems:'center',justifyContent:'center'},ringText:{position:'absolute',alignItems:'center'},
 seconds:{fontSize:30,fontWeight:'800',fontVariant:['tabular-nums']},
 tip:{width:'100%',borderWidth:1,borderRadius:12,padding:14,gap:4,minHeight:84},tipLabel:{fontSize:12,fontWeight:'800',letterSpacing:1},tipText:{fontSize:15,lineHeight:22},
 cancel:{minHeight:44,justifyContent:'center',paddingHorizontal:12},
});
