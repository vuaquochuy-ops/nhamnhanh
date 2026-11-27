import { View } from 'react-native';
import {formatRecord} from '../i18n/format';
import {t} from '../i18n/core';
import { Text } from '../i18n/ui';
import {useEffect} from 'react';
import { StyleSheet } from 'react-native';
import {MASTERY_MEASURE_VERSION,tierConfig,type SprintMasteryState} from '../engine/sprintMastery';
import {trackEngagement} from '../account/track';
import {colors,num} from '../theme';
import {  } from '../engine/modes';

/** Tiến trình nằm trong đúng ô Nước Rút, cả ô vẫn là một nút chơi. */
export function SprintMasterySummary({state,best}:{state:SprintMasteryState;best:number|null}){
 const cfg=tierConfig(state.tier,state.version);
 useEffect(()=>{trackEngagement('mastery_view','sprint',{masteryMeasure:MASTERY_MEASURE_VERSION,sprintTier:state.tier,masteryVersion:state.version,origin:'menu',masteryPasses:state.passes,masteryVerified:+state.verified,masteryCompleted:+state.completed});},[state.tier,state.version,state.passes,state.verified,state.completed]);
 return <View style={s.root}>
  <View style={s.top}><View style={s.heading}><Text style={s.name}>Nước Rút</Text><Text style={s.badge}>Bậc {state.tier}/5</Text></View><View style={s.pb}><Text style={s.pbLabel}>{state.tier>1?`Kỷ lục B${state.tier}`:"Kỷ lục"}</Text><Text style={s.pbValue}>{best==null?"—":formatRecord("sprint",best)}</Text></View></View>
  <Text style={s.desc}>20 câu khó dần, nhẩm nhanh về đích!</Text>
  <Text style={s.progress}>{state.completed?'Đã chinh phục 5 bậc · Phá kỷ lục tiếp!':`${t(String(state.tier===5?'Chinh phục bậc 5':`Lên bậc ${state.tier+1}`))}: ≤${cfg.seconds}s · Đã đạt ${Math.min(2,state.passes)}/2`}</Text>
  {!state.completed&&<Text style={s.note}>Đạt 2 trong 3 lượt gần nhất, tính cả phạt.</Text>}
  {!state.verified&&<Text style={s.note}>Chưa xác nhận được tiến trình với máy chủ.</Text>}
 </View>;
}
const s=StyleSheet.create({root:{flex:1,gap:3,minWidth:0},top:{flexDirection:"row",alignItems:"center",gap:12},pb:{alignItems:"flex-end"},pbLabel:{fontSize:13,color:colors.inkSoft},pbValue:{fontSize:20,fontWeight:"800",color:colors.ink,...num},heading:{flex:1,flexDirection:'row',alignItems:'center',flexWrap:'wrap',columnGap:8,rowGap:3},name:{fontSize:28,fontWeight:'800',color:colors.ink},badge:{fontSize:12,fontWeight:'800',color:colors.ink,backgroundColor:colors.highlighter,paddingHorizontal:7,paddingVertical:3,borderRadius:5},desc:{fontSize:14,lineHeight:20,color:colors.inkSoft},progress:{fontSize:13,lineHeight:19,fontWeight:'800',color:colors.ink},note:{fontSize:12,lineHeight:17,color:colors.inkSoft}});
