import type {ReactNode} from 'react';
import { Platform, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Text, Pressable, View } from '../../i18n/ui';
import {RANKED_TIERS} from '../../engine/ranked';

/** Chữ có chân của khu Đấu hạng: Lora như mockup (nạp ở public/index.html), Georgia dự phòng. */
export const SERIF=Platform.OS==='web'?'Lora, Georgia, "Times New Roman", serif':'Georgia';
export const GOOD='#5FD6A8',BAD='#FF8E86',SLOW='#FFB86B',YELLOW='#FFE45C';
export type Pal={bg:string;panel:string;text:string;muted:string;accent:string;edge:string;line:string;parch:string};
export const GROUP_NAMES=['Tiểu học','THCS','THPT','Đại học','Học hàm','Thiên tài'];
export const tierGroupName=(tier:number)=>GROUP_NAMES[RANKED_TIERS[tier].group];
/** "1:04" cho thời lượng trận. */
export const clock=(ms:number)=>{const s=Math.max(0,Math.round(ms/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
/** Giây có dấu phẩy: 3,2s. */
export const sec=(ms:number)=>`${(ms/1000).toFixed(1).replace('.',',')}s`;
export const hhmm=(t:number)=>{const d=new Date(t);return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;};
/** Nhãn ngày kiểu "Hôm nay", "Hôm qua", "13/11". */
export function dayLabel(t:number,now=Date.now()){const a=new Date(t),b=new Date(now),key=(d:Date)=>d.getFullYear()*400+d.getMonth()*32+d.getDate(),y=new Date(now-86400000);
 return key(a)===key(b)?'Hôm nay':key(a)===key(y)?'Hôm qua':`${a.getDate()}/${a.getMonth()+1}`;}

export function Card({pal,children,style}:{pal:Pal;children:ReactNode;style?:StyleProp<ViewStyle>}){return <View style={[{backgroundColor:pal.panel,borderWidth:1,borderColor:pal.edge,borderRadius:16},style]}>{children}</View>;}
export function GoldLink({pal,label,onPress}:{pal:Pal;label:string;onPress:()=>void}){return <Pressable accessibilityRole="button" onPress={onPress} style={s.link}><Text style={[s.linkText,{color:pal.accent}]}>{label}</Text></Pressable>;}
export function SecHead({pal,title,link,onLink}:{pal:Pal;title:string;link?:string;onLink?:()=>void}){return <View style={s.sechead}><Text style={[s.h2,{color:pal.accent}]}>{title}</Text>{!!link&&onLink&&<GoldLink pal={pal} label={link} onPress={onLink}/>}</View>;}
/** Nút vàng chính: viền và đế đen như mockup. */
export function GoldButton({label,onPress,disabled=false,style}:{label:string;onPress:()=>void;disabled?:boolean;style?:StyleProp<ViewStyle>}){return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>[s.btn,{opacity:disabled?.5:1},pressed&&!disabled&&{transform:[{translateY:2}],boxShadow:'0px 1px 0 #000'},style]}><Text style={s.btnText}>{label}</Text></Pressable>;}
export function GhostButton({pal,label,onPress,style}:{pal:Pal;label:string;onPress:()=>void;style?:StyleProp<ViewStyle>}){return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed})=>[s.ghost,{borderColor:pal.edge,backgroundColor:pal.panel,opacity:pressed?.8:1},style]}><Text style={[s.ghostText,{color:pal.text}]}>{label}</Text></Pressable>;}
/** Thanh nút ghim đáy màn (điện thoại). */
export function Dock({pal,children,wide=false}:{pal:Pal;children:ReactNode;wide?:boolean}){return <View style={[s.dock,{backgroundColor:pal.bg,borderColor:pal.line},wide&&{paddingHorizontal:24}]}><View style={{width:'100%',maxWidth:560,alignSelf:'center',gap:8}}>{children}</View></View>;}
export function Chip({label,color,border,bg}:{label:string;color:string;border?:string;bg?:string}){return <View style={[s.chip,{borderColor:border??'transparent',backgroundColor:bg??'transparent'}]}><Text style={[s.chipText,{color}]}>{label}</Text></View>;}
/** Ba ô xếp lớp: thắng xanh, thua xám, chưa đánh để trống. */
export function PlaceCells({results,pal}:{results:('win'|'loss'|'draw'|null)[];pal:Pal}){return <View style={{flexDirection:'row',gap:6}}>{[0,1,2].map(i=>{const r=results[i]??null;return <View key={i} style={{flex:1,height:8,borderRadius:4,borderWidth:1,borderColor:r==='win'?GOOD:r?'#8C97AC':pal.line,backgroundColor:r==='win'?GOOD:r?'#8C97AC':'#ffffff14'}}/>;})}</View>;}
const s=StyleSheet.create({
 link:{minHeight:32,justifyContent:'center',paddingHorizontal:2},linkText:{fontSize:13,fontWeight:'700'},
 sechead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8},
 h2:{fontFamily:SERIF,fontSize:19,fontWeight:'700'},
 btn:{minHeight:52,borderRadius:14,borderWidth:1.5,borderColor:'#000',backgroundColor:YELLOW,boxShadow:'0px 3px 0 #000',alignItems:'center',justifyContent:'center',paddingHorizontal:12},
 btnText:{color:'#1C2A4A',fontSize:17,fontWeight:'800'},
 ghost:{flex:1,minHeight:44,borderRadius:12,borderWidth:1,alignItems:'center',justifyContent:'center',paddingHorizontal:10},ghostText:{fontSize:14,fontWeight:'700'},
 dock:{borderTopWidth:1,paddingTop:10,paddingBottom:14,paddingHorizontal:20},
 chip:{borderWidth:1,borderRadius:999,paddingHorizontal:8,paddingVertical:3,alignSelf:'center'},chipText:{fontSize:11,fontWeight:'800'},
});
