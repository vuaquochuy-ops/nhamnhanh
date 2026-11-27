import {useEffect,useState} from 'react';
import {View,StyleSheet} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {Pressable,Text} from '../i18n/ui';
import {colors} from '../theme';
import {api} from '../account/api';
import {useIsDesktop} from '../components/layout';
import {cachedSummary,retryPending,cacheSummary,prefetchHocHanh,hydrateHocHanh,type HomeSummary} from './client';
import type {Progress} from './types';
import {hocHanhText} from './i18n';
import {t} from '../i18n/core';
import {useLanguage} from '../i18n/store';


/** Tiến độ cho ô Home: bản lưu trên máy hiện ngay, rồi gửi lại lượt chờ và lấy tiến độ mới từ server. */
function useHomeSummary(owner:string|null){
 const [summary,setSummary]=useState<HomeSummary|null>(null);
 useEffect(()=>{let active=true;
  void cachedSummary(owner).then(s=>{if(active&&s)setSummary(s);});
  void (async()=>{
   try{await retryPending(owner);}catch{/* giữ lượt chờ để gửi lại sau */}
   try{const {progress}=await api<{progress:Progress}>('hoc-hanh');const s=await cacheSummary(owner,progress);if(active)setSummary(s);}catch{/* không có mạng: giữ bản trên máy */}
  })();
  // App: nạp ngay bản đồ + tiến độ đã lưu trên máy (lần mở trước) để bấm vào là có bản đồ, kể cả khi mạng chậm.
  void hydrateHocHanh(owner);
  // Home đã hiện xong thì tải sẵn màn Học Hành + bản đồ để bấm vào là thấy ngay (Huy 17/11).
  const warm=setTimeout(()=>prefetchHocHanh(owner),1500);
  return()=>{active=false;clearTimeout(warm);};},[owner]);
 return summary;
}

/** Ô Học Hành 3/4 trên Home, đúng mẫu đã duyệt (W0 điện thoại, B máy tính): nhãn nhỏ, lớp chữ to, màn · loại màn, thanh tiến độ lớp, nút tròn mũi tên. */
export function HocHanhTile({owner,onPress}:{owner:string|null;onPress:()=>void}){
 const summary=useHomeSummary(owner),desk=useIsDesktop(),z=desk?big:small;
 const T=hocHanhText(useLanguage().language),unlocked=summary?.unlocked??1,titleVi=summary?.title??(unlocked===1?'Thành thạo':undefined),title=titleVi&&T.title(titleVi),done=summary?.done??0,total=summary?.total??14;
 return <Pressable accessibilityRole="button" accessibilityLabel="Học Hành" onPress={onPress} style={({pressed})=>[s.hh,z.hh,pressed&&s.pressed]}>
  <Text style={[s.k,z.k]}>Học Hành</Text>
  <Text style={[s.grade,z.grade]} numberOfLines={1}>{T.gradeLabel(summary?.gradeLabel??'Lớp 1')}</Text>
  <Text style={[s.where,z.where]} numberOfLines={1}>{title?t('Màn {0} · {1}',{0:unlocked,1:title}):t('Màn {0}',{0:unlocked})}</Text>
  <View style={[s.track,z.track]}><View style={[s.fill,{width:`${Math.min(100,done/Math.max(1,total)*100)}%`}]}/></View>
  <View style={[s.go,z.go]}><Svg viewBox="0 0 14 14" width={desk?15:14} height={desk?15:14} fill="none" stroke={colors.highlighter} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><Path d="M5 2.5L9.5 7 5 11.5"/></Svg></View>
 </Pressable>;
}

/** Dòng Home: Học Hành 3/4 + Luyện tập 1/4 (bản main; staging dùng khe `learn` của HomePracticeRow). */
export function HocHanhEntry({owner,onPress,onPractice}:{owner:string|null;onPress:()=>void;onPractice:()=>void}){
 const desk=useIsDesktop();
 return <View style={[s.row,desk?{gap:12,marginTop:22}:{gap:10,marginTop:16,marginBottom:8}]}>
  <View style={{flex:3,minWidth:0}}><HocHanhTile owner={owner} onPress={onPress}/></View>
  <Pressable accessibilityRole="button" accessibilityLabel="Luyện tập" onPress={onPractice} style={({pressed})=>[s.practice,{gap:desk?8:6},pressed&&s.pressed]}>
   <Svg width={desk?28:24} height={desk?28:24} viewBox="0 0 24 24" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d="M2.5 5.5C5.5 4 9 4 12 6.5c3-2.5 6.5-2.5 9.5-1v13c-3-1.5-6.5-1.5-9.5 1-3-2.5-6.5-2.5-9.5-1z"/><Path d="M12 6.5v12.5"/></Svg>
   <Text style={[s.small,desk&&{fontSize:14}]}>Luyện tập</Text>
  </Pressable>
 </View>;
}

const shadow={shadowColor:colors.ink,shadowOffset:{width:3,height:4},shadowOpacity:1,shadowRadius:0} as const;
const s=StyleSheet.create({
 row:{flexDirection:'row',alignItems:'stretch'},
 hh:{flex:1,position:'relative',borderWidth:2.5,borderColor:colors.ink,borderRadius:16,backgroundColor:colors.highlighter,minWidth:0,...shadow},
 pressed:{transform:[{translateY:2}]},
 k:{fontWeight:'900',letterSpacing:.7,textTransform:'uppercase',color:colors.ink},
 grade:{fontWeight:'900',letterSpacing:-.5,color:colors.ink},
 where:{fontWeight:'800',color:colors.ink},
 track:{borderRadius:4,backgroundColor:'white',borderWidth:1.5,borderColor:colors.ink,overflow:'hidden'},
 fill:{height:'100%',backgroundColor:colors.tick},
 go:{position:'absolute',borderRadius:999,backgroundColor:colors.ink,alignItems:'center',justifyContent:'center'},
 practice:{flex:1,minWidth:0,borderWidth:2.5,borderColor:colors.ink,borderRadius:16,backgroundColor:'white',alignItems:'center',justifyContent:'center',paddingVertical:8,paddingHorizontal:4,...shadow},
 small:{fontSize:12,fontWeight:'900',textAlign:'center',color:colors.ink},
});
/** Kích thước theo mẫu W0 (điện thoại). */
const small=StyleSheet.create({
 hh:{paddingTop:12,paddingBottom:12,paddingLeft:14,paddingRight:12,gap:6},
 k:{fontSize:11,lineHeight:14},grade:{fontSize:22,lineHeight:24,paddingRight:40},where:{fontSize:13,lineHeight:17},
 track:{height:7},go:{right:10,top:10,width:30,height:30},
});
/** Kích thước theo mẫu B (máy tính). */
const big=StyleSheet.create({
 hh:{paddingVertical:14,paddingHorizontal:16,gap:7},
 k:{fontSize:12,lineHeight:15},grade:{fontSize:28,lineHeight:30,paddingRight:48},where:{fontSize:14,lineHeight:18},
 track:{height:8,marginRight:48},go:{right:14,top:14,width:36,height:36},
});
