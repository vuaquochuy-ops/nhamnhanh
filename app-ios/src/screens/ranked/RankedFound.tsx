import {t as tr} from '../../i18n/core';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../i18n/ui';
import {RANKED_TIERS,type RankedCard} from '../../engine/ranked';
import {RankedBadge} from './RankedArtwork';
import {WebMotionView} from '../../components/useWebMotion';
import {BAD,GOOD,SERIF,type Pal} from './ui';

/** Thẻ "Đã tìm thấy đối thủ" theo mockup: không cảnh sảnh, hai huy hiệu trượt vào, chữ VS, chip thắng/thua, số đếm ngược to. */
export function RankedFound({pal,players,myId,difficulty,startsAt,now,reduced}:{pal:Pal;players:RankedCard[];myId:string|null;difficulty:string;startsAt:number;now:number;reduced:boolean}){
 const me=players.find(p=>p.id===myId)??players[0],opp=players.find(p=>p!==me)??players[1],placing=me.tier===null,left=Math.max(1,Math.min(3,Math.ceil((startsAt-now)/1000)));
 const side=(p:RankedCard,from:number)=><WebMotionView motionKey={reduced?null:'in'+from} frames={[{transform:`translateX(${from}px)`,opacity:0},{transform:'translateX(0px)',opacity:1}]} options={{duration:450,easing:'ease-out',fill:'both'}} style={s.side}>
  <RankedBadge tier={p.tier} size={100}/>
  <Text numberOfLines={1} style={[s.name,{color:pal.parch}]}><Text verbatim>{p.name}</Text></Text>
  <Text style={[s.rt,{color:pal.muted}]}>{p.tier===null?'Đang xếp lớp':`${Math.round(p.rating)} · ${tr(RANKED_TIERS[p.tier].name)}`}</Text>
 </WebMotionView>;
 const chip=(label:string,color:string)=><View key={label} style={[s.chip,{borderColor:pal.line,backgroundColor:pal.panel}]}><Text style={{fontSize:13,fontWeight:'800',color}}>{label}</Text></View>;
 return <View style={s.root}>
  <Text style={[s.title,{color:pal.accent}]}>Đã tìm thấy đối thủ</Text>
  <View style={s.vs}>{side(me,-60)}<WebMotionView motionKey={reduced?null:'vs'} frames={[{transform:'scale(2.4)',opacity:0},{transform:'scale(1)',opacity:1}]} options={{duration:500,easing:'cubic-bezier(.2,1.6,.4,1)',fill:'both'}}><Text style={[s.vsWord,{color:pal.accent}]}>VS</Text></WebMotionView>{side(opp,60)}</View>
  <View style={s.stakes}>{placing?chip('Trận xếp lớp: điểm thay đổi nhiều hơn',pal.text):[chip(`Thắng +${me.win}`,GOOD),chip(`Thua −${Math.abs(me.loss)}`,BAD)]}{chip(tr('Đề {0}',{0:tr(String(difficulty))}),pal.text)}</View>
  <WebMotionView motionKey={reduced?null:'cd'+left} frames={[{transform:'scale(1.5)',opacity:.2},{transform:'scale(1)',opacity:1}]} options={{duration:600,easing:'ease-out'}}><Text accessibilityLiveRegion="polite" style={[s.cd,{color:pal.parch}]}>{left}</Text></WebMotionView>
 </View>;
}
const s=StyleSheet.create({
 root:{alignItems:'center',justifyContent:'center',gap:16,paddingHorizontal:18,paddingVertical:28,width:'100%',maxWidth:560,alignSelf:'center',minHeight:460},
 title:{fontFamily:SERIF,fontSize:22,fontWeight:'700'},
 vs:{flexDirection:'row',alignItems:'center',width:'100%',gap:8},
 side:{flex:1,minWidth:0,alignItems:'center',gap:6},
 name:{fontSize:17,fontWeight:'900',maxWidth:'100%'},rt:{fontSize:13,fontWeight:'700'},
 vsWord:{fontFamily:SERIF,fontSize:40,fontWeight:'700'},
 stakes:{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:8},
 chip:{borderWidth:1,borderRadius:8,paddingHorizontal:10,paddingVertical:4},
 cd:{fontSize:72,lineHeight:80,fontWeight:'900',fontVariant:['tabular-nums']},
});
