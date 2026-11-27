import {Pressable, View, Animated, Platform, StyleSheet} from 'react-native';
import {t, localeTag} from '../i18n/core';

import {Text,AnimatedText} from '../i18n/ui';
import {useEffect, useMemo, useState} from 'react';

import {colors, num} from '../theme';
import {nativeCard} from '../native/palette';
import {GROUP_POINTS, groupPersonal, groupPlace, type GroupRound, type GroupRoundPlayer, type GroupSession, type GroupSessionFinal, type GroupStanding} from '../engine/groupSession';
import {useCountUp} from '../components/useCountUp';
import {type GroupSnapshot} from '../net/groupProtocol';
import {VersusResultHero} from '../components/VersusResultHero';
import {useWebMotion} from '../components/useWebMotion';
import {scheduleResultCues} from '../components/resultSounds';
import {NativeMotion, at, useNativeTween} from '../components/useNativeMotion';
const WEB=Platform.OS==='web';
import {groupFlow} from './telemetry';
import {isOff} from '../debug';
const seen=new Set<string>();
const awardText=(place:GroupRoundPlayer,row:GroupStanding,result:GroupRound)=>place.left?'Rời trận +0':result.reason==='cancelled'?'Không tính':`${t(groupPlace(place.place))} +${row.lastAward}`;
/** Nhịp bảng đua (ms): thanh dài thêm → hàng đổi chỗ → vương miện nhảy → tem bét. Hàng cao cố định để trượt đúng chỗ. */
const ROW_H=78,GROW_AT=900,GROW_MS=600,SLIDE_AT=1650,SLIDE_MS=650,CROWN_AT=2350,STAMP_AT=2550,MAX_MOVING=8;
interface RaceRow {row:GroupStanding;place?:GroupRoundPlayer;before:number;oldIndex:number;newIndex:number}
function raceRows(session:GroupSession):RaceRow[]{
 const result=session.last!,rows=session.standings;
 const info=rows.map((row,newIndex)=>{const place=row.lastRound===result.id?result.players.find(p=>p.id===row.id):undefined;const gained=place&&!place.left&&result.reason!=='cancelled'?row.lastAward:0;return {row,place,before:row.points-gained,newIndex,oldIndex:0};});
 // Thứ tự trước ván: theo hạng cũ server đã xác nhận; người mới (chưa có hạng) xếp cuối.
 [...info].sort((a,b)=>(a.row.previousRank||99)-(b.row.previousRank||99)||b.before-a.before||a.newIndex-b.newIndex).forEach((r,i)=>{r.oldIndex=i;});
 return info;
}
function RaceLine({r,max,myId,room,animate,crownFrom,ghostCrown}:{r:RaceRow;max:number;myId:string;room:GroupSnapshot;animate:boolean;crownFrom:number|null;ghostCrown:boolean}){
 const session=room.session!,result=session.last!,{row,place}=r;
 const leaders=session.standings.filter(x=>x.rank===1).length,leader=row.rank===1,sole=leader&&leaders===1;
 const delta=place&&row.previousRank?row.previousRank-row.rank:0,present=room.members.find(m=>m.id===row.id);
 const moving=animate&&r.oldIndex<MAX_MOVING&&r.newIndex<MAX_MOVING;
 const key=moving?result.id+':race:'+row.id:null,dy=(r.oldIndex-r.newIndex)*ROW_H,total=SLIDE_AT+SLIDE_MS;
 const slide=useWebMotion(key&&dy?key:null,[{transform:`translateY(${dy}px)`},{transform:`translateY(${dy}px)`,offset:SLIDE_AT/total,easing:'cubic-bezier(.3,.9,.3,1.15)'},{transform:'translateY(0)'}],{duration:total});
 const grow=useWebMotion(key&&r.before!==row.points?key+':g':null,[{transform:`scaleX(${row.points?Math.max(0,r.before)/row.points:0})`,transformOrigin:'left center'},{transform:'scaleX(1)',transformOrigin:'left center'}],{duration:GROW_MS,delay:GROW_AT,easing:'cubic-bezier(.2,.8,.2,1)'});
 const chip=useWebMotion<Text>(key&&place?key+':a':null,[{opacity:0,transform:'translateY(8px) scale(.6)'},{opacity:1,transform:'translateY(-3px) scale(1.15)',offset:.6},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:360,delay:GROW_AT});
 const move=useWebMotion<Text>(key&&delta?key+':m':null,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1.3)',offset:.6},{opacity:1,transform:'scale(1)'}],{duration:340,delay:total});
 const crown=useWebMotion<Text>(key&&sole?key+':c':null,crownFrom!==null?[{opacity:0,transform:`translateY(${crownFrom}px)`},{opacity:0,transform:`translateY(${crownFrom}px)`,offset:CROWN_AT/(CROWN_AT+520)},{opacity:1,transform:`translateY(${crownFrom/2-34}px) rotate(-20deg)`,offset:(CROWN_AT+260)/(CROWN_AT+520)},{opacity:1,transform:'translateY(0) rotate(0deg)'}]:[{transform:'scale(1)'},{transform:'scale(1)',offset:CROWN_AT/(CROWN_AT+400)},{transform:'scale(1.35)',offset:(CROWN_AT+200)/(CROWN_AT+400)},{transform:'scale(1)'}],{duration:CROWN_AT+(crownFrom!==null?520:400),easing:'ease-out'});
 // Trước khi trượt, cột hạng hiện hạng cũ (hoặc vương miện cũ); tắt đúng lúc hàng về chỗ mới.
 const oldBadge=moving&&row.previousRank>0&&(ghostCrown||row.previousRank!==row.rank)?(ghostCrown?'♛':String(row.previousRank)):null,oldUntil=ghostCrown?CROWN_AT:total;
 const ghost=useWebMotion<Text>(oldBadge?key+':old':null,[{opacity:1},{opacity:1,offset:oldUntil/(oldUntil+150)},{opacity:0}],{duration:oldUntil+150});
 const stamp=useWebMotion(animate&&result.bottom===row.id?result.id+':stamp':null,[{opacity:0,transform:'scale(1.9) rotate(-12deg)'},{opacity:1,transform:'scale(.94) rotate(-5deg)',offset:.7},{opacity:1,transform:'scale(1) rotate(-5deg)'}],{duration:320,delay:STAMP_AT});
 const points=useCountUp(row.points,{from:r.before,delay:GROW_AT,duration:GROW_MS,animate:moving});
 // Native: cùng lịch bằng native driver (thanh dài → trượt → vương miện → tem); giảm chuyển động đứng ở trạng thái cuối.
 const slideN=useNativeTween(key&&dy?key:null,{duration:SLIDE_MS,delay:SLIDE_AT,easing:'slide'});
 const growN=useNativeTween(key&&r.before!==row.points?key+':g':null,{duration:GROW_MS,delay:GROW_AT,easing:'grow'});
 const chipN=useNativeTween(key&&place?key+':a':null,{duration:360,delay:GROW_AT});
 const moveN=useNativeTween(key&&delta?key+':m':null,{duration:340,delay:total});
 const crownN=useNativeTween(key&&sole?key+':c':null,{duration:crownFrom!==null?520:400,delay:CROWN_AT,easing:'easeOut'});
 const ghostN=useNativeTween(oldBadge?key+':old':null,{duration:150,delay:oldUntil});
 const stampN=useNativeTween(animate&&result.bottom===row.id?result.id+':stamp':null,{duration:320,delay:STAMP_AT});
 const from=row.points?Math.max(0,r.before)/row.points:0;
 const pop=(v:Animated.Value,o:number[],y:number[],sc:number[])=>({opacity:at(v,[0,.6,1],o),transform:[{translateY:at(v,[0,.6,1],y)},{scale:at(v,[0,.6,1],sc)}]});
 const crownStyle=crownFrom!==null?{opacity:at(crownN,[0,.5,1],[0,1,1]),transform:[{translateY:at(crownN,[0,.5,1],[crownFrom,crownFrom/2-34,0])},{rotate:at(crownN,[0,.5,1],['0deg','-20deg','0deg'])}]}:{transform:[{scale:at(crownN,[0,.5,1],[1,1.35,1])}]};
 const width=`${max?Math.max(row.points?3:0,Math.round(row.points/max*100)):0}%` as const;
 return <Animated.View ref={slide} style={[s.row,sole&&s.leader,row.id===myId&&s.me,dy>0&&{zIndex:2},!WEB&&{transform:[{translateY:at(slideN,[0,1],[dy,0])}]}]}>
  <View style={s.rankCol}>
   <NativeMotion style={!WEB&&sole&&crownStyle}><Text ref={crown} style={[s.rank,sole&&s.crown]}>{sole?'♛':row.rank}</Text></NativeMotion>
   {oldBadge&&(WEB?<Text ref={ghost} style={[s.rank,ghostCrown&&s.crown,s.ghost,{opacity:0},sole&&{backgroundColor:'#FFF6CC'}]}>{oldBadge}</Text>
    :<AnimatedText style={[s.rank,ghostCrown&&s.crown,s.ghost,sole&&{backgroundColor:'#FFF6CC'},{opacity:at(ghostN,[0,1],[1,0])}]}>{oldBadge}</AnimatedText>)}
  </View>
  <View style={s.identity}>
   <View style={s.nameLine}><Text numberOfLines={1} style={s.name}><Text verbatim>{row.name}</Text>{row.id===myId?' · Bạn':''}</Text>
    {place&&<NativeMotion style={!WEB&&[{flexShrink:0},pop(chipN,[0,1,1],[8,-3,0],[.6,1.15,1])]}><Text ref={chip} numberOfLines={1} style={[s.chip,(place.left||result.reason==='cancelled')&&s.chipMuted]}>{awardText(place,row,result)}</Text></NativeMotion>}
    {delta!==0&&!!place&&<NativeMotion style={!WEB&&{opacity:at(moveN,[0,.6,1],[0,1,1]),transform:[{scale:at(moveN,[0,.6,1],[.4,1.3,1])}]}}><Text ref={move} style={[s.movement,{color:delta>0?colors.tick:colors.inkSoft}]}>{delta>0?'↑':'↓'}{Math.abs(delta)}</Text></NativeMotion>}</View>
   <View style={s.track}><Animated.View ref={grow} style={[s.bar,{width},sole?s.barLeader:row.id===myId?s.barMe:null,!WEB&&{transformOrigin:'left',transform:[{scaleX:at(growN,[0,1],[from,1])}]}]}/></View>
   <Text numberOfLines={1} style={s.meta}>{row.played} ván · {row.places[0]} lần nhất{!present?' · Đã rời':present.connected===false?' · Nối lại…':''}</Text>
  </View>
  <Text style={s.total}>{points}</Text>
  {result.bottom===row.id&&!place?.left&&<Animated.View ref={stamp} style={[s.stamp,!WEB&&{opacity:at(stampN,[0,.7,1],[0,1,1]),transform:[{scale:at(stampN,[0,.7,1],[1.9,.94,1])},{rotate:at(stampN,[0,.7,1],['-12deg','-5deg','-5deg'])}]}]}><Text style={[s.stampText,!WEB&&{fontSize:12}]}>BÉT VÁN · NGU NHẤT PHÒNG</Text></Animated.View>}
 </Animated.View>;
}
/** Bảng tổng buổi dạng đua thanh điểm: mở theo thứ tự trước ván, thanh dài thêm điểm vừa cộng rồi các hàng trượt về hạng mới. */
function RaceBoard({room,myId,animate,rows}:{room:GroupSnapshot;myId:string;animate:boolean;rows:RaceRow[]}){
 const session=room.session!,max=Math.max(1,...session.standings.map(r=>r.points));
 const leader=rows.find(r=>r.row.rank===1&&session.standings.filter(x=>x.rank===1).length===1);
 const oldLeader=leader&&session.last!.leaderChanged?rows.find(r=>r.row.previousRank===1&&r.row.id!==leader.row.id):undefined;
 const crownFrom=leader&&oldLeader?(oldLeader.newIndex-leader.newIndex)*ROW_H:null;
 const banner=useWebMotion<Text>(animate&&oldLeader?session.last!.id+':overtake':null,[{opacity:0,transform:'scale(.3) rotate(-8deg)'},{opacity:1,transform:'scale(1.12) rotate(3deg)',offset:.6},{opacity:1,transform:'scale(1) rotate(-2deg)'}],{duration:380,delay:CROWN_AT+200});
 const bannerN=useNativeTween(animate&&oldLeader?session.last!.id+':overtake':null,{duration:380,delay:CROWN_AT+200});
 return <>
  {leader&&oldLeader&&<NativeMotion style={!WEB&&{alignSelf:'flex-start',opacity:at(bannerN,[0,.6,1],[0,1,1]),transform:[{scale:at(bannerN,[0,.6,1],[.3,1.12,1])},{rotate:at(bannerN,[0,.6,1],['-8deg','3deg','-2deg'])}]}}><Text ref={banner} verbatim style={[s.overtake,animate&&WEB&&{opacity:0}]}>{t('{0} vượt {1}!',{'0':leader.row.name,'1':oldLeader.row.name})}</Text></NativeMotion>}
  <View style={s.race}>{rows.map(r=><RaceLine key={session.last!.id+r.row.id} r={r} max={max} myId={myId} room={room} animate={animate} crownFrom={r===leader?crownFrom:null} ghostCrown={r===oldLeader}/>)}</View>
 </>;
}
const hearts=(n:number)=>'♥'.repeat(Math.max(0,n))+'♡'.repeat(Math.max(0,3-n));
/** Chi tiết ván vừa rồi: bốn ô số của bạn rồi bảng hạng ván với thanh câu đúng, tim và câu phạt còn lại. */
function RoundDetail({result,mine,myId}:{result:GroupRound;mine:GroupRoundPlayer;myId:string}){
 const tiles:[string,string][]=[['Câu đúng',`${mine.correct}/30`],['Combo tốt nhất',`×${mine.bestCombo}`],['Gửi phạt',String(mine.sent)],['Nhận phạt',String(mine.received)]];
 return <View style={s.detail}>
  <View style={s.tiles}>{tiles.map(([label,value])=><View key={label} style={s.tile}><Text verbatim style={s.tileValue}>{value}</Text><Text style={s.tileLabel}>{label}</Text></View>)}</View>
  <View style={s.detailLine}><Text verbatim style={s.hearts}>{hearts(mine.hearts)}</Text><Text style={s.meta}>{mine.debt} câu phạt còn lại · {mine.score.toLocaleString(localeTag())} điểm giải toán</Text></View>
  <Text style={s.metaSoft}>Điểm giải toán không phải điểm buổi. Thứ hạng ván theo luật đua.</Text>
  <Text style={s.detailHead}>Thứ hạng ván {result.number}</Text>
  {[...result.players].sort((a,b)=>a.place-b.place).map(p=><View key={p.id} style={[s.placeRow,p.id===myId&&s.placeMe]}>
   <View style={[s.placeBadge,p.place===1&&!p.left&&s.placeFirst]}><Text style={s.placeNum}>{p.place}</Text></View>
   <View style={s.placeMain}>
    <Text numberOfLines={1} style={s.placeName}><Text verbatim>{p.name}</Text>{p.id===myId?' · Bạn':''}</Text>
    {p.left?<Text style={s.meta}>Rời trận</Text>:<View style={s.placeTrack}><View style={[s.placeBar,{width:`${Math.round(Math.min(30,p.correct)/30*100)}%`},p.id===myId&&s.barMe]}/></View>}
   </View>
   {!p.left&&<View style={s.placeStats}><Text verbatim style={s.placeCorrect}>{p.correct}/30</Text><Text verbatim style={s.heartsSmall}>{hearts(p.hearts)}</Text>{p.debt>0&&<Text style={s.debt}>{p.debt} câu phạt</Text>}</View>}
  </View>)}
 </View>;
}
export function GroupResults({room,myId,onThrone}:{room:GroupSnapshot;myId:string;onThrone?:(final:GroupSessionFinal)=>void}){
 const session=room.session!,result=session.last!,[details,setDetails]=useState(false),[rules,setRules]=useState(false),[history,setHistory]=useState(false);
 const personal=groupPersonal(session,myId),mine=result.players.find(p=>p.id===myId),winner=result.players.find(p=>p.id===result.winner);
 const [animate]=useState(()=>!seen.has(result.id)&&!isOff('fx'));
 const rows=useMemo(()=>session.standings.length?raceRows(session):[],[session]);
 useEffect(()=>{
  if(seen.has(result.id))return;seen.add(result.id);if(seen.size>128)seen.delete(seen.values().next().value!);
  if(!animate)return;
  // Âm bám lịch bảng đua; tiếng thắng/thua của ván đã phát lúc kết thúc nên mọi nhịp ở đây bắt đầu sau ~0,9s.
  const me=rows.find(r=>r.row.id===myId),moved=rows.some(r=>r.oldIndex!==r.newIndex&&r.newIndex<MAX_MOVING),grew=rows.some(r=>r.before!==r.row.points);
  return scheduleResultCues([
   ...(grew?[0,180,360].map(d=>({at:GROW_AT+d,sound:'tick' as const,volume:.25,rate:1+d/600})):[]),
   ...(moved?[{at:SLIDE_AT,sound:'go' as const,volume:.3}]:[]),
   ...(me&&me.oldIndex>me.newIndex?[{at:SLIDE_AT+SLIDE_MS,sound:'levelup' as const,volume:.5,haptic:'success' as const}]:[]),
   ...(result.leaderChanged?[{at:CROWN_AT+500,sound:'stamp' as const,volume:.4}]:[]),
   ...(result.bottom?[{at:STAMP_AT+200,sound:'smash' as const,volume:.5,haptic:'heavy' as const}]:[]),
  ]);
 // eslint-disable-next-line react-hooks/exhaustive-deps -- lịch âm chốt một lần theo ID ván
 },[result.id]);
 const hero={...result.headline,id:result.reason==='cancelled'||result.reason==='all_dead'?'cancelled':result.headline.id,winnerCta:'',loserCta:''};
 return <View style={s.root}>
  {!session.closed&&<VersusResultHero key={result.id} resultId={result.id} headline={hero} won={result.winner===myId} speaker={hero.id==='cancelled'?undefined:winner?.name} others={result.players.filter(p=>p.id!==result.winner).map(p=>p.name)}/>}
  <View style={s.roundStrip}><Text style={s.roundText}><Text >{result.reason==='cancelled'?'Ván đã huỷ':`Ván ${result.number}: ${t(String(winner?winner.name+' thắng':result.reason==='all_dead'?'Cả phòng hết tim':'Đồng hạng'))}`}</Text>{mine&&!mine.left&&result.reason!=='cancelled'?` · Bạn hạng ${mine.place}`:''}</Text></View>
  <View style={s.boardShell}><View style={s.board}>
   <View style={s.boardHead}><Text style={s.boardTitle}>{session.closed?'AI ĐÃ LÀM TRÙM?':'AI ĐANG LÀM TRÙM?'}</Text><Text style={s.meta}>CẢ BUỔI · {session.rounds} VÁN</Text></View>
   {rows.length?<RaceBoard room={room} myId={myId} animate={animate} rows={rows}/>:<Text style={s.empty}>Buổi này chưa có ván tính điểm.</Text>}
   {room.members.filter(m=>!session.standings.some(r=>r.id===m.id)).map(m=><View key={m.id} style={s.newcomer}><Text style={s.secondary}><Text verbatim>{m.name}</Text>{m.id===myId?' · Bạn':''}</Text><Text style={s.meta}>Mới vào · Chưa chơi</Text></View>)}
  </View></View>
  {!session.closed&&<Text style={s.challenge}>{personal.text}</Text>}
  {mine&&<Pressable accessibilityRole="button" accessibilityState={{expanded:details}} onPress={()=>{setDetails(!details);if(!details)groupFlow('details',room);}} style={s.disclosure}><Text style={s.secondary}>Ván vừa rồi của bạn</Text><Text style={s.secondary}>{details?'⌃':'⌄'}</Text></Pressable>}
  {details&&mine&&<RoundDetail result={result} mine={mine} myId={myId}/>}
  <Pressable accessibilityRole="button" accessibilityState={{expanded:rules}} onPress={()=>setRules(!rules)} style={s.disclosure}><Text style={s.meta}>Cách tính điểm buổi</Text><Text style={s.meta}>{rules?'⌃':'⌄'}</Text></Pressable>
  {rules&&<View style={s.detail}><Text style={s.meta}>{GROUP_POINTS.map((p,i)=>`${t(groupPlace(i+1))} +${p}`).join(' · ')}</Text><Text style={s.meta}>Cộng qua từng ván, không bù điểm khi vào muộn. Bằng điểm xét số lần nhất, nhì…; vẫn bằng thì đồng hạng. Rời giữa trận +0. Trận huỷ không tính điểm. Điểm buổi không cộng NQ.</Text></View>}
  {!!room.archives?.length&&<><Pressable accessibilityRole="button" onPress={()=>{setHistory(!history);if(!history)groupFlow('archive',room);}} style={s.disclosure}><Text style={s.meta}>Buổi trước trong phòng ({room.archives.length})</Text><Text style={s.meta}>{history?'⌃':'⌄'}</Text></Pressable>{history&&room.archives.map(a=><View key={a.id} style={s.detail}><Text style={s.secondary}>{a.rounds} ván · {new Date(a.createdAt).toLocaleDateString(localeTag())}</Text>{a.standings.map(p=><Text key={p.id} style={s.meta}>{p.rank}. <Text verbatim>{p.name}</Text> · {p.points} điểm · {p.played} ván</Text>)}{a.closed&&onThrone&&<Pressable accessibilityRole="button" onPress={()=>onThrone(a.closed!)} style={s.disclosure}><Text style={s.secondary}>Xem ngai vàng ↗</Text></Pressable>}</View>)}</>}
 </View>;
}
const s=StyleSheet.create({root:{gap:14},roundStrip:{alignSelf:'center',borderRadius:10,borderWidth:1.5,borderColor:colors.ink,backgroundColor:'#FFF6CC',paddingVertical:7,paddingHorizontal:14},roundText:{fontSize:14,lineHeight:21,fontWeight:'700',color:colors.ink,textAlign:'center'},
 boardShell:{...nativeCard,borderWidth:0},board:{borderWidth:1.5,borderColor:colors.ink,borderRadius:18,overflow:'hidden',backgroundColor:colors.key},boardHead:{padding:14,gap:5},boardTitle:{fontSize:23,fontWeight:'900',color:colors.ink},
 race:{position:'relative'},
 row:{height:ROW_H,flexDirection:'row',alignItems:'center',gap:10,paddingHorizontal:12,borderTopWidth:1,borderColor:colors.gridMajor,backgroundColor:colors.key},
 leader:{backgroundColor:'#FFF6CC'},me:{borderLeftWidth:4,borderLeftColor:colors.ink,paddingLeft:8},
 rankCol:{width:30,alignItems:'center',justifyContent:'center'},rank:{fontSize:24,fontWeight:'900',color:colors.inkSoft,textAlign:'center',...num},crown:{color:'#C99A06',fontSize:26},ghost:{position:'absolute',backgroundColor:colors.key,width:30},
 identity:{flex:1,minWidth:0,gap:5},nameLine:{flexDirection:'row',alignItems:'center',gap:6},name:{fontSize:17,fontWeight:'800',color:colors.ink,flexShrink:1},movement:{fontSize:13,fontWeight:'900'},
 chip:{fontSize:11,lineHeight:16,fontWeight:'900',color:colors.tick,backgroundColor:'rgba(30,140,110,0.12)',borderRadius:5,paddingHorizontal:5,overflow:'hidden'},chipMuted:{color:colors.inkSoft,backgroundColor:colors.gridLine},
 track:{height:9,borderRadius:5,backgroundColor:colors.gridLine,overflow:'hidden'},bar:{height:9,borderRadius:5,backgroundColor:'#9FB0C8'},barLeader:{backgroundColor:'#F2C500'},barMe:{backgroundColor:colors.ink},
 meta:{fontSize:11,lineHeight:15,color:colors.inkSoft},total:{minWidth:46,textAlign:'right',fontSize:28,lineHeight:33,fontWeight:'900',color:colors.ink,...num},
 stamp:{position:'absolute',right:60,bottom:7,paddingHorizontal:5,paddingVertical:2,borderWidth:1.5,borderColor:colors.redPen,borderRadius:3,backgroundColor:'rgba(255,255,255,.85)',transform:[{rotate:'-5deg'}]},stampText:{fontSize:9,fontWeight:'900',color:colors.redPen},
 overtake:{alignSelf:'flex-start',marginLeft:14,marginBottom:10,paddingHorizontal:10,paddingVertical:4,borderRadius:8,backgroundColor:colors.highlighter,borderWidth:1.5,borderColor:colors.ink,fontSize:14,fontWeight:'900',color:colors.ink,overflow:'hidden'},
 challenge:{fontSize:17,lineHeight:25,fontWeight:'800',color:colors.ink,textAlign:'center',paddingVertical:10,paddingHorizontal:14,borderRadius:14,borderWidth:1.5,borderColor:colors.ink,backgroundColor:'#FFF6CC',overflow:'hidden'},secondary:{fontSize:14,lineHeight:21,fontWeight:'700',color:colors.ink},disclosure:{minHeight:48,paddingHorizontal:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderWidth:1.5,borderColor:colors.ink,borderRadius:14,backgroundColor:colors.key},detail:{gap:7,padding:14,backgroundColor:colors.key,borderRadius:14,borderWidth:1,borderColor:colors.gridMajor,marginTop:-6},empty:{padding:16,fontSize:14,color:colors.inkSoft},newcomer:{padding:12,borderTopWidth:1,borderColor:colors.gridMajor,flexDirection:'row',justifyContent:'space-between',gap:8},tiles:{flexDirection:'row',flexWrap:'wrap',gap:8},tile:{flexGrow:1,flexBasis:'22%',minWidth:66,paddingVertical:8,paddingHorizontal:6,borderRadius:10,borderWidth:1.5,borderColor:colors.ink,backgroundColor:colors.key,alignItems:'center'},tileValue:{fontSize:20,lineHeight:24,fontWeight:'900',color:colors.ink,...num},tileLabel:{fontSize:10,lineHeight:13,fontWeight:'800',color:colors.inkSoft,textAlign:'center'},
 detailLine:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:8},hearts:{fontSize:16,letterSpacing:1,color:colors.redPen},heartsSmall:{fontSize:11,letterSpacing:.5,color:colors.redPen},metaSoft:{fontSize:11,lineHeight:15,color:colors.inkSoft,fontStyle:'italic'},detailHead:{marginTop:4,fontSize:12,fontWeight:'900',letterSpacing:.6,color:colors.ink},
 placeRow:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:7,paddingHorizontal:6,borderRadius:8},placeMe:{backgroundColor:'rgba(255,228,92,0.45)'},placeBadge:{width:26,height:26,borderRadius:13,borderWidth:1.5,borderColor:colors.gridMajor,backgroundColor:colors.key,alignItems:'center',justifyContent:'center'},placeFirst:{backgroundColor:colors.highlighter,borderColor:colors.ink},placeNum:{fontSize:13,fontWeight:'900',color:colors.ink,...num},
 placeMain:{flex:1,minWidth:0,gap:4},placeName:{fontSize:14,fontWeight:'800',color:colors.ink},placeTrack:{height:6,borderRadius:3,backgroundColor:colors.gridLine,overflow:'hidden'},placeBar:{height:6,borderRadius:3,backgroundColor:'#9FB0C8'},
 placeStats:{alignItems:'flex-end',gap:1,minWidth:62},placeCorrect:{fontSize:14,fontWeight:'900',color:colors.ink,...num},debt:{fontSize:10,fontWeight:'800',color:colors.redPen}});
