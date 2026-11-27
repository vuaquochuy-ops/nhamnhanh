import {nativeReturn} from './formReturn';
import {KeyboardScroll} from './KeyboardScroll';
import { Pressable, View } from 'react-native';
import { Pressable as CopyPressable, Text, TextInput } from '../i18n/ui';
import { ScrollView, StyleSheet } from 'react-native';
import {useRef,useState} from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import {GridPaper} from '../components/GridPaper';
import {colors,num} from '../theme';
import {NativeButton,NativeIcon,nativeColors} from './NativeChrome';

/** Mã phòng 6 số: server cấp 100000–499999 cho 1v1, 500000–999999 cho nhóm (server/roomCodes.ts). */
export const roomKind=(code:string)=>Number(code)<500000?'versus':'group' as const;

/* Cùng bạn B (Huy chốt 27/10): một ô mã dùng chung cho 1v1 và nhóm, đủ 6 số tự vào đúng phòng.
   Phòng chờ/sảnh/trận giữ nguyên; lỗi mã sai hiện ở màn phòng như hiện tại. */
export function NativeFriendsScreen({onGroup,onVersus,onJoin,onAccount}:{onGroup:()=>void;onVersus:()=>void;onJoin?:(kind:'versus'|'group',code:string)=>void;onAccount:()=>void}){
 const [code,setCode]=useState(''),[focused,setFocused]=useState(false),input=useRef<TextInput>(null);
 const change=(value:string)=>{const next=value.replace(/\D/g,'').slice(0,6);setCode(next);if(next.length===6&&onJoin){input.current?.blur();onJoin(roomKind(next),next);}};
 const kind=code.length?roomKind(code.padEnd(6,'0')):null;
 return <View style={s.root}><GridPaper/><SafeAreaView edges={['top','left','right']} style={{flex:1}}><KeyboardScroll bottomOffset={96} keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
  <View style={s.header}><Text accessibilityRole="header" style={s.title}>Cùng bạn</Text><CopyPressable accessibilityRole="button" accessibilityLabel="Mở cài đặt và tài khoản" onPress={onAccount} style={s.avatar}><NativeIcon name="settings" size={22}/></CopyPressable></View>
  {onJoin&&<Pressable accessibilityRole="button" accessibilityLabel="Nhập mã phòng 6 số" onPress={()=>input.current?.focus()} style={[s.card,s.join,focused&&s.joinFocus]}>
   <View style={s.row}><Text style={s.joinTitle}>Có mã phòng?</Text>{kind&&<View style={s.kinds}><Text style={[s.kind,kind==='versus'&&s.kindOn]}>1v1</Text><Text style={[s.kind,kind==='group'&&s.kindOn]}>Nhóm</Text></View>}</View>
   <View style={s.slots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{Array.from({length:6},(_,i)=><View key={i} style={[s.slot,i===3&&{marginLeft:6}]}><Text verbatim style={s.digit}>{code[i]??''}</Text></View>)}</View>
   <Text style={s.note}>{code.length?(code.length<6?`${6-code.length} số nữa`:'Đang vào phòng…'):'Mã 1v1 hay nhóm đều được, tự vào đúng phòng.'}</Text>
   <TextInput {...nativeReturn('go',()=>{if(code.length===6&&onJoin){input.current?.blur();onJoin(roomKind(code),code);}})} ref={input} value={code} onChangeText={change} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} keyboardType="number-pad" inputMode="numeric" maxLength={6} textContentType="oneTimeCode" autoComplete="off" accessibilityLabel="Mã phòng" style={s.hidden}/>
  </Pressable>}
  <Text style={s.or}>HOẶC TẠO PHÒNG</Text>
  <View style={[s.card,s.mode]}>
   <View style={s.modeTop}><View style={[s.icon,{backgroundColor:colors.highlighter}]}><NativeIcon name="friends" size={24}/></View><View style={{flex:1}}><Text style={s.name}>Đua nhóm</Text><Text style={s.people}>2–8 người · 3 tim</Text></View></View>
   <Text style={s.desc}>Chơi nhiều ván, xem ai giữ ngôi. Cuối buổi chốt điểm, người nhất lên ngai.</Text>
   <NativeButton onPress={onGroup}>Tạo phòng nhóm</NativeButton>
  </View>
  <View style={[s.card,s.mode]}>
   <View style={s.modeTop}><View style={s.icon}><NativeIcon name="play" size={24}/></View><View style={{flex:1}}><Text style={s.name}>Đấu 1v1</Text><Text style={s.people}>2 người</Text></View></View>
   <Text style={s.desc}>Tạo phòng, gửi mã cho bạn và đua xem ai nhẩm nhanh hơn.</Text>
   <NativeButton light onPress={onVersus}>Tạo phòng 1v1</NativeButton>
  </View>
 </KeyboardScroll></SafeAreaView></View>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:nativeColors.paper},content:{padding:20,maxWidth:560,width:'100%',alignSelf:'center',gap:14},header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12},title:{fontSize:30,fontWeight:'900',letterSpacing:-1.2,color:colors.ink},avatar:{height:44,width:44,borderRadius:22,borderWidth:1.5,borderColor:nativeColors.edge,backgroundColor:colors.highlighter,alignItems:'center',justifyContent:'center'},avatarText:{fontSize:17,fontWeight:'800',color:colors.ink},
 card:{borderWidth:1.5,borderColor:nativeColors.edge,borderRadius:16,backgroundColor:nativeColors.surface,shadowColor:nativeColors.edge,shadowOffset:{width:3,height:3},shadowOpacity:1,shadowRadius:0},
 join:{padding:14,gap:10},joinFocus:{backgroundColor:'#FFF6C7'},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},joinTitle:{fontSize:17,fontWeight:'900',color:colors.ink},kinds:{flexDirection:'row',gap:6},kind:{fontSize:11,fontWeight:'800',borderRadius:6,paddingHorizontal:8,paddingVertical:3,backgroundColor:colors.paper,color:colors.inkSoft,overflow:'hidden'},kindOn:{backgroundColor:colors.ink,color:colors.key},
 slots:{flexDirection:'row',gap:8},slot:{flex:1,height:52,borderBottomWidth:4,borderColor:colors.ink,alignItems:'center',justifyContent:'center'},digit:{fontSize:36,fontWeight:'900',color:colors.ink,...num},note:{fontSize:12,lineHeight:18,color:colors.inkSoft},hidden:{position:'absolute',width:1,height:1,opacity:0},
 or:{fontSize:12,fontWeight:'800',letterSpacing:.7,color:colors.inkSoft,textAlign:'center',marginTop:4},
 mode:{padding:14,gap:10},modeTop:{flexDirection:'row',alignItems:'center',gap:12},icon:{width:44,height:44,borderRadius:12,borderWidth:1.5,borderColor:nativeColors.edge,backgroundColor:colors.paper,alignItems:'center',justifyContent:'center'},name:{fontSize:19,fontWeight:'900',color:colors.ink,letterSpacing:-.4},people:{fontSize:12,fontWeight:'700',color:colors.inkSoft},desc:{fontSize:14,lineHeight:20,color:colors.ink}});
