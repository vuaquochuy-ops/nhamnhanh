import {useEffect,useRef} from 'react';
import {Animated,ScrollView,View} from 'react-native';
import {Text} from '../i18n/ui';
import {colors} from '../theme';
import {awardFor} from './awards';
import {useLanguage} from '../i18n/store';
import {HHButton,fmt,u} from './ui';
import {HHIcon} from './icons';
import {hocHanhSound} from './audio';
import type {Config,Progress} from './types';
export function Award({grade,config,progress,name,onContinue,onAccount,reduced}:{grade:number;config:Config;progress:Progress;name:string|null;onContinue:()=>void;onAccount:()=>void;reduced:boolean}){
 const a=awardFor(grade,config,progress,useLanguage().language),motion=useRef(new Animated.Value(reduced?1:0)).current;
 useEffect(()=>{if(reduced)return;Animated.timing(motion,{toValue:1,duration:700,useNativeDriver:false}).start();const id=setTimeout(()=>hocHanhSound(a.type==='khen'?'stamp':'level'),1450);return()=>clearTimeout(id);},[]);
 return <ScrollView contentContainerStyle={{flexGrow:1,justifyContent:'center',padding:24,gap:20,alignItems:'center'}} style={u.root}>
 <Animated.View style={{width:'100%',maxWidth:480,backgroundColor:a.type==='tt'?colors.highlighter:'white',borderWidth:a.type==='bang'?5:3,borderColor:colors.ink,borderRadius:8,padding:20,paddingBottom:95,alignItems:'center',gap:12,boxShadow:'5px 6px 0 #1C2A4A',opacity:motion,transform:[{translateY:motion.interpolate({inputRange:[0,1],outputRange:[50,0]})}]}}>
  {a.type==='cn'&&<View style={{height:12,backgroundColor:colors.highlighter,alignSelf:'stretch'}}/>}
  <Text style={[u.small,{fontSize:11}]}>{a.type==='qd'?'Hội đồng Nhẩm học':'Nhẩm Nhanh · Học Hành'}</Text>
  <View style={{alignSelf:'stretch',paddingVertical:10,backgroundColor:a.type==='tn'?colors.ink:'transparent'}}><Text style={{fontSize:a.type==='qd'?26:32,lineHeight:38,fontWeight:'900',textAlign:'center',color:a.type==='tn'?'white':a.type==='khen'?colors.redPen:colors.ink}}>{a.title}</Text></View>
  {a.type==='bang'&&<HHIcon name="award" size={42} color={colors.redPen}/>}
  <Text style={u.small}>{a.type==='khen'?'Khen tặng em':a.type==='qd'?'Công nhận người chơi':a.type==='tt'?'Vinh danh':'Cấp cho'}</Text>
  <Text numberOfLines={2} style={{fontSize:28,fontWeight:'900',textAlign:'center',color:colors.ink,borderBottomWidth:1,borderStyle:'dotted',borderColor:colors.ink}}>{name??'Khách'}</Text>
  <Text style={[u.body,{textAlign:'center'}]}>{a.line}</Text>
  <View style={{paddingHorizontal:15,paddingVertical:7,borderRadius:18,backgroundColor:colors.ink}}><Text style={{fontSize:15,fontWeight:'900',color:colors.highlighter}}>{a.honor}</Text></View>
  <Text style={u.small}>{a.count} màn · {a.label}</Text><View style={{flexDirection:'row',alignItems:'baseline',gap:6}}><Text style={u.small}>Điểm trung bình</Text><Text style={u.score}>{fmt(Math.round(a.average*10)/10)}</Text></View>
  <Text style={{position:'absolute',bottom:25,right:18,fontSize:17,fontWeight:'900',color:colors.redPen,borderWidth:3,borderColor:colors.redPen,borderRadius:a.type==='khen'?8:36,padding:12,transform:[{rotate:'-12deg'}]}}>{a.stamp}</Text>
 </Animated.View>
 {!name&&<View style={{maxWidth:480,gap:10}}><Text style={u.small}>Đăng nhập để ghi tên bạn lên giấy</Text><HHButton secondary onPress={onAccount}>Đăng nhập</HHButton></View>}
 <View style={{width:'100%',maxWidth:480}}><HHButton onPress={onContinue}>{grade===25?'Về bản đồ':'Tiếp tục'}</HHButton></View>
 </ScrollView>;
}
