import { Pressable, View } from 'react-native';
import {t} from '../i18n/core';
import {localeTag} from '../i18n/core';
import { Text } from '../i18n/ui';
import { useEffect,useRef,useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet } from 'react-native';
import { colors,num } from '../theme';
import { GROUP_POINTS,groupPersonal,groupPlace,type GroupSessionFinal,type GroupStanding } from '../engine/groupSession';
import type { GroupSnapshot } from '../net/groupProtocol';
import { VersusResultHero } from '../components/VersusResultHero';
import { useWebMotion } from '../components/useWebMotion';
import { play } from '../audio/sounds';
import { haptic } from '../audio/haptics';
import { groupFlow } from './telemetry';
import { isOff } from '../debug';
const seen=new Set<string>();
function StandingRow({row,myId,room}:{row:GroupStanding;myId:string;room:GroupSnapshot}){
 const session=room.session!,result=session.last;
 const participated=row.lastRound===result?.id,place=participated?result?.players.find(p=>p.id===row.id):undefined;
 const delta=row.previousRank?row.previousRank-row.rank:0;
 const [animate]=useState(()=>!!result&&!seen.has(result.id));
 const translation=useRef(new Animated.Value(0)).current;
 const ref=useWebMotion(animate&&delta?result!.id+row.id:null,[{opacity:.6,transform:`translateY(${Math.max(-180,Math.min(180,delta*76))}px)`},{opacity:1,transform:'translateY(0)'}],{duration:600,easing:'cubic-bezier(.2,.7,.2,1)'});
 const stamp=useWebMotion(animate&&result?.bottom===row.id?result.id+':stamp':null,[{opacity:0,transform:'scale(1.8) rotate(-10deg)'},{opacity:1,transform:'scale(.95) rotate(-6deg)',offset:.7},{opacity:1,transform:'scale(1) rotate(-6deg)'}],{duration:350,delay:500});
 useEffect(()=>{if(Platform.OS==='web'||!animate||!delta)return;let stop=false;void AccessibilityInfo.isReduceMotionEnabled().then(reduced=>{if(reduced||stop)return;translation.setValue(Math.max(-180,Math.min(180,delta*76)));Animated.timing(translation,{toValue:0,duration:600,easing:Easing.out(Easing.cubic),useNativeDriver:true}).start();});return()=>{stop=true;translation.stopAnimation();};},[]);
 const soleLeader=row.rank===1&&session.standings.filter(r=>r.rank===1).length===1;
 const present=room.members.find(m=>m.id===row.id);
 return <Animated.View ref={ref} style={[s.row,soleLeader&&s.leader,row.id===myId&&s.me,Platform.OS!=='web'&&{transform:[{translateY:translation}]}]}>
  <Text style={[s.rank,soleLeader&&{color:colors.ink}]}>{soleLeader?'♛':row.rank}</Text>
  <View style={s.identity}><View style={s.nameLine}><Text numberOfLines={1} style={s.name}><Text verbatim>{row.name}</Text>{row.id===myId?' · Bạn':''}</Text>{delta!==0&&participated&&<Text style={[s.movement,{color:delta>0?colors.tick:colors.inkSoft}]}>{delta>0?'↑':'↓'}{Math.abs(delta)}</Text>}</View>
   <Text style={s.meta}>{row.played} ván · {row.places[0]} lần nhất{!present?' · Đã rời':present.connected===false?' · Nối lại…':''}</Text>
   {result?.bottom===row.id&&!place?.left&&<Animated.View ref={stamp} style={s.stamp}><Text style={s.stampText}>BÉT VÁN · NGU NHẤT PHÒNG</Text></Animated.View>}
  </View>
  <View style={s.points}><Text style={s.total}>{row.points}</Text>{place&&<Text style={[s.award,place.left&&{color:colors.inkSoft}]}>{place.left?'Rời trận +0':result?.reason==='cancelled'?'Không tính':`${t(groupPlace(place.place))} +${row.lastAward}`}</Text>}</View>
 </Animated.View>;
}
export function GroupResults({room,myId,onThrone}:{room:GroupSnapshot;myId:string;onThrone?:(final:GroupSessionFinal)=>void}){
 const session=room.session!,result=session.last!,[details,setDetails]=useState(false),[rules,setRules]=useState(false),[history,setHistory]=useState(false);
 const personal=groupPersonal(session,myId),mine=result.players.find(p=>p.id===myId),winner=result.players.find(p=>p.id===result.winner);
 useEffect(()=>{if(seen.has(result.id))return;seen.add(result.id);if(seen.size>128)seen.delete(seen.values().next().value!);if(!isOff('fx')){play('smash',{volume:.5});haptic('heavy');}},[result.id]);
 const hero={...result.headline,id:result.reason==='cancelled'||result.reason==='all_dead'?'cancelled':result.headline.id,winnerCta:'',loserCta:''};
 return <View style={s.root}>
  {!session.closed&&<VersusResultHero key={result.id} resultId={result.id} headline={hero} won={result.winner===myId}/>}
  <View style={s.roundStrip}><Text style={s.roundText}><Text >{result.reason==='cancelled'?'Ván đã huỷ':`Ván ${result.number}: ${t(String(winner?winner.name+' thắng':result.reason==='all_dead'?'Cả phòng hết tim':'Đồng hạng'))}`}</Text>{mine&&!mine.left&&result.reason!=='cancelled'?` · Bạn hạng ${mine.place}`:''}</Text></View>
  <View style={s.board}>
   <View style={s.boardHead}><Text style={s.boardTitle}>{session.closed?'AI ĐÃ LÀM TRÙM?':'AI ĐANG LÀM TRÙM?'}</Text><Text style={s.meta}>CẢ BUỔI · {session.rounds} VÁN</Text></View>
   <View style={s.columns}><Text style={s.meta}>HẠNG</Text><Text style={[s.meta,{flex:1,marginLeft:16}]}>NGƯỜI CHƠI</Text><Text style={s.meta}>ĐIỂM</Text></View>
   {session.standings.length?session.standings.map(row=><StandingRow key={result.id+row.id} row={row} myId={myId} room={room}/>):<Text style={s.empty}>Buổi này chưa có ván tính điểm.</Text>}
   {room.members.filter(m=>!session.standings.some(r=>r.id===m.id)).map(m=><View key={m.id} style={s.newcomer}><Text style={s.secondary}><Text verbatim>{m.name}</Text>{m.id===myId?' · Bạn':''}</Text><Text style={s.meta}>Mới vào · Chưa chơi</Text></View>)}
  </View>
  {!session.closed&&<Text style={s.challenge}>{personal.text}</Text>}
  {mine&&<Pressable accessibilityRole="button" accessibilityState={{expanded:details}} onPress={()=>{setDetails(!details);if(!details)groupFlow('details',room);}} style={s.disclosure}><Text style={s.secondary}>Ván vừa rồi của bạn</Text><Text style={s.secondary}>{details?'⌃':'⌄'}</Text></Pressable>}
  {details&&mine&&<View style={s.detail}><Text style={s.secondary}>Combo tốt nhất {mine.bestCombo} · Gửi phạt {mine.sent} · Nhận phạt {mine.received}</Text><Text style={s.meta}>{mine.correct}/30 câu · {mine.debt} câu phạt còn lại · {mine.hearts} tim · {mine.score.toLocaleString(localeTag())} điểm giải toán</Text><Text style={s.meta}>Điểm giải toán không phải điểm buổi. Thứ hạng ván theo luật đua.</Text>{result.players.map(p=><Text key={p.id} style={s.meta}>{p.place}. <Text verbatim>{p.name}</Text> · {p.left?'Rời trận':`${p.correct}/30 · ${p.debt} câu phạt · ${p.hearts} tim`}</Text>)}</View>}
  <Pressable accessibilityRole="button" accessibilityState={{expanded:rules}} onPress={()=>setRules(!rules)} style={s.disclosure}><Text style={s.meta}>Cách tính điểm buổi</Text><Text style={s.meta}>{rules?'⌃':'⌄'}</Text></Pressable>
  {rules&&<View style={s.detail}><Text style={s.meta}>{GROUP_POINTS.map((p,i)=>`${t(groupPlace(i+1))} +${p}`).join(' · ')}</Text><Text style={s.meta}>Cộng qua từng ván, không bù điểm khi vào muộn. Bằng điểm xét số lần nhất, nhì…; vẫn bằng thì đồng hạng. Rời giữa trận +0. Trận huỷ không tính điểm. Điểm buổi không cộng NQ.</Text></View>}
  {!!room.archives?.length&&<><Pressable accessibilityRole="button" onPress={()=>{setHistory(!history);if(!history)groupFlow('archive',room);}} style={s.disclosure}><Text style={s.meta}>Buổi trước trong phòng ({room.archives.length})</Text><Text style={s.meta}>{history?'⌃':'⌄'}</Text></Pressable>{history&&room.archives.map(a=><View key={a.id} style={s.detail}><Text style={s.secondary}>{a.rounds} ván · {new Date(a.createdAt).toLocaleDateString(localeTag())}</Text>{a.standings.map(p=><Text key={p.id} style={s.meta}>{p.rank}. <Text verbatim>{p.name}</Text> · {p.points} điểm · {p.played} ván</Text>)}{a.closed&&onThrone&&<Pressable accessibilityRole="button" onPress={()=>onThrone(a.closed!)} style={s.disclosure}><Text style={s.secondary}>Xem ngai vàng ↗</Text></Pressable>}</View>)}</>}
 </View>;
}
const s=StyleSheet.create({root:{gap:14},roundStrip:{borderRadius:10,backgroundColor:colors.gridLine,padding:12},roundText:{fontSize:14,lineHeight:21,fontWeight:'700',color:colors.ink,textAlign:'center'},board:{borderWidth:1.5,borderColor:colors.ink,borderRadius:14,overflow:'hidden'},boardHead:{padding:14,gap:5},boardTitle:{fontSize:23,fontWeight:'900',color:colors.ink},columns:{flexDirection:'row',paddingHorizontal:14,paddingBottom:8},row:{minHeight:82,flexDirection:'row',alignItems:'center',gap:10,paddingVertical:13,paddingHorizontal:12,borderTopWidth:1,borderColor:colors.gridMajor,backgroundColor:colors.paper},leader:{backgroundColor:'#FFF6CC'},me:{borderLeftWidth:4,borderLeftColor:colors.ink},rank:{width:28,fontSize:24,fontWeight:'900',color:colors.inkSoft,textAlign:'center',...num},identity:{flex:1,minWidth:0,gap:5},nameLine:{flexDirection:'row',alignItems:'center',gap:6},name:{fontSize:18,fontWeight:'800',color:colors.ink,flexShrink:1},movement:{fontSize:13,fontWeight:'800'},meta:{fontSize:11,lineHeight:17,color:colors.inkSoft},points:{alignItems:'flex-end',minWidth:65},total:{fontSize:30,lineHeight:35,fontWeight:'900',color:colors.ink,...num},award:{fontSize:11,lineHeight:18,fontWeight:'800',color:colors.ink},stamp:{alignSelf:'flex-start',paddingHorizontal:5,paddingVertical:2,borderWidth:1.5,borderColor:colors.redPen,borderRadius:3,transform:[{rotate:'-3deg'}]},stampText:{fontSize:9,fontWeight:'900',color:colors.redPen},challenge:{fontSize:17,lineHeight:25,fontWeight:'800',color:colors.ink,textAlign:'center',paddingVertical:5},secondary:{fontSize:14,lineHeight:21,fontWeight:'700',color:colors.ink},disclosure:{minHeight:44,paddingHorizontal:12,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderWidth:1,borderColor:colors.gridMajor,borderRadius:9},detail:{gap:7,padding:12,backgroundColor:'rgba(255,255,255,.55)',borderRadius:9},empty:{padding:16,fontSize:14,color:colors.inkSoft},newcomer:{padding:12,borderTopWidth:1,borderColor:colors.gridMajor,flexDirection:'row',justifyContent:'space-between',gap:8}});
