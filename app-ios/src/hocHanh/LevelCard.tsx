import {useEffect,useState} from 'react';
import {View} from 'react-native';
import {Pressable,Text} from '../i18n/ui';
import {colors} from '../theme';
import type {Config,Level,Progress} from './types';
import {HHButton,fmt,u} from './ui';
import {required} from './config';
import {t} from '../i18n/core';
import {useLanguage} from '../i18n/store';
import {hocHanhText} from './i18n';
import {trackEngagement} from '../account/track';
export function LevelCard({level,config,progress,N,desktop,onPlay,onHowto,onReplay,loading,error}:{level:Level;config:Config;progress:Progress;N:number;desktop:boolean;onPlay:()=>void;onHowto:()=>void;onReplay:()=>void;loading:boolean;error?:string}){
 const p=progress.levels.find(x=>x.level_no===level.no),locked=level.no>progress.unlocked,nac=config.nac.find(x=>x.id===level.nac),seen=nac&&progress.levels.some(p=>p.passes&&config.nac.find(x=>x.id===config.levels[p.level_no-1].nac)?.parent===nac.parent);
 const {language}=useLanguage(),T=hocHanhText(language),name=T.name(level);
 const [open,setOpen]=useState(false);
 useEffect(()=>setOpen(false),[level.no]);
 const playLabel=locked?'Chưa mở':loading?'Đang lấy đề…':t(p?.passes?'Chơi lại màn {0}':'Chơi màn {0}',{0:level.no},language);
 // Điện thoại: thẻ thu thành thanh dưới để bản đồ chiếm phần chính; luật, Xem cách làm, Xem lại nằm trong Chi tiết.
 if(!desktop&&!open)return <View style={[u.panel,{borderRadius:0,borderLeftWidth:0,borderRightWidth:0,borderBottomWidth:0,boxShadow:'none',paddingVertical:10,paddingHorizontal:16,gap:8}]}>
  <View style={u.between}><Text numberOfLines={1} style={[u.body,{flex:1}]}>{t('Màn {0} · {1}',{0:level.no,1:name},language)}</Text>{!seen&&level.nac&&<View style={[u.tag,{backgroundColor:colors.highlighter,paddingVertical:2}]}><Text style={[u.small,{fontSize:11}]}>Dạng mới</Text></View>}</View>
  <Text style={u.small}>{t(p?.best_score!=null?'{0} câu · {1} mỗi câu · cao nhất {2}':'{0} câu · {1} mỗi câu',{0:N,1:level.mocCau?fmt(level.mocCau)+'s':t('Theo câu',undefined,language),2:p?.best_score!=null?fmt(p.best_score):''},language)}</Text>
  {(p?.failStreak??0)>=2&&level.nac&&<Text style={{fontSize:12.5,lineHeight:18,fontWeight:'800',color:colors.redPen}}>Chưa đạt 2 lần rồi. Xem cách làm nhé?</Text>}
  {!!error&&<Text accessibilityLiveRegion="polite" style={u.error}>{error}</Text>}
  <View style={{flexDirection:'row',gap:10}}><View style={{flex:1}}><HHButton secondary onPress={()=>{trackEngagement('hoc_hanh_card',undefined,{levelNo:level.no,kind:level.kind,nacId:level.nac,configVersion:config.version,hocAction:'detail'});setOpen(true);}}>Chi tiết</HHButton></View><View style={{flex:1.6}}><HHButton disabled={locked||loading} onPress={onPlay}>{playLabel}</HHButton></View></View>
 </View>;
 return <View style={[u.panel,!desktop&&{borderRadius:0,borderLeftWidth:0,borderRightWidth:0,borderBottomWidth:0,boxShadow:'none',paddingVertical:12,paddingHorizontal:18}]}>
  {!desktop&&<Pressable accessibilityRole="button" onPress={()=>{trackEngagement('hoc_hanh_card',undefined,{levelNo:level.no,kind:level.kind,nacId:level.nac,configVersion:config.version,hocAction:'collapse'});setOpen(false);}} style={[u.link,{alignSelf:'flex-end',minHeight:32,marginBottom:-8}]}><Text style={u.linkText}>Thu gọn</Text></Pressable>}
  <View style={[u.tag,!seen&&level.nac&&{backgroundColor:colors.highlighter}]}><Text style={u.small}>{t('Màn {0} · {1} · {2}',{0:level.no,1:T.grade(level.grade,level.gradeLabel),2:T.title(level.title)},language)}{!seen&&level.nac?' · Dạng mới':''}</Text></View>
  {desktop&&level.example&&<Text style={{fontSize:34,fontWeight:'900',color:colors.ink}}>{T.example(level)}</Text>}
  <Text style={[u.section,{fontSize:desktop?20:19}]}>{name}</Text>
  <View style={u.row}>{[[String(N),'câu'],[level.mocCau?fmt(level.mocCau)+'s':'Theo câu','mỗi câu'],[p?.best_score==null?'—':fmt(p.best_score),'cao nhất']].map(([value,label])=><View key={label} style={{flex:1,borderWidth:1.5,borderColor:colors.ink,borderRadius:11,padding:6,alignItems:'center'}}><Text style={{fontSize:19,fontWeight:'900',color:label==='cao nhất'?colors.redPen:colors.ink}}>{value}</Text><Text style={[u.small,{fontSize:11}]}>{label}</Text></View>)}</View>
  <Text style={[u.small,{fontSize:12}]}>Đúng và kịp giờ {required(N)}/{N} câu là đạt (8 điểm). Hết giờ một câu thì câu đó trượt.</Text>
  {!!p?.attempts&&<Text style={u.small}>{p.attempts} lượt đã chơi</Text>}
  {(p?.failStreak??0)>=2&&level.nac&&<Text style={{fontSize:12.5,lineHeight:18,fontWeight:'800',color:colors.redPen}}>Chưa đạt 2 lần rồi. Xem cách làm nhé?</Text>}
  {/* Mẫu đã duyệt: "Xem cách làm" là nút phụ cạnh nút Chơi, cả điện thoại lẫn máy tính. */}
  {!!error&&<Text accessibilityLiveRegion="polite" style={u.error}>{error}</Text>}
  <View style={{flexDirection:'row',gap:10}}>
   {level.nac&&<View style={{flex:1}}><HHButton secondary onPress={onHowto}>Xem cách làm</HHButton></View>}
   <View style={{flex:1}}><HHButton disabled={locked||loading} onPress={onPlay}>{playLabel}</HHButton></View>
  </View>
  {!!p?.attempts&&<View style={{flexDirection:'row',justifyContent:'center'}}>{!!p?.attempts&&<Pressable accessibilityRole="button" onPress={onReplay} style={u.link}><Text style={u.linkText}>Xem lại</Text></Pressable>}</View>}
 </View>;
}
