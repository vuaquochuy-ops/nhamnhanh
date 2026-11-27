import {View, Animated, Platform, StyleSheet, type StyleProp, type TextStyle, type ViewStyle} from 'react-native';
import {Text} from '../i18n/ui';
import {useEffect, useState, type ReactNode} from 'react';

import {colors, num} from '../theme';
import {useWebMotion} from './useWebMotion';
import {useCountUp} from './useCountUp';
import {isOff} from '../debug';
import {scheduleResultCues} from './resultSounds';
import {NativeMotion, at, useNativeTween} from './useNativeMotion';

/** Tỷ số nảy sau khi bóng thoại đã mở để âm không chồng tiếng thắng/thua. */
const SCORE_AT=1150;

const WEB=Platform.OS==='web';
const seen=new Set<string>();
/** Mỗi kết quả chỉ diễn một lần; quay lại màn/reload hiện ngay trạng thái cuối. */
export function useResultReveal(resultId:string){
  const [animate]=useState(()=>!seen.has(resultId)&&!isOff('fx'));
  useEffect(()=>{seen.add(resultId);if(seen.size>100)seen.delete(seen.values().next().value!);},[resultId]);
  return animate;
}

/** Hiện dần từ dưới lên theo lịch cố định; không đổi chỗ của nút ghim ở chân màn. */
export function Reveal({id,delay,children,style}:{id:string|null;delay:number;children:ReactNode;style?:StyleProp<ViewStyle>}){
  const ref=useWebMotion(id,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:340,delay,easing:'cubic-bezier(.2,.7,.2,1)'});
  const v=useNativeTween(id,{duration:340,delay,easing:'reveal'});
  return <Animated.View ref={ref} style={[style,!WEB&&{opacity:v,transform:[{translateY:at(v,[0,1],[12,0])}]}]}>{children}</Animated.View>;
}

const initial=(name:string)=>Array.from(name.trim())[0]?.toLocaleUpperCase()??'?';
function Badge({name,me,crown,animate,id}:{name:string;me:boolean;crown:boolean;animate:boolean;id:string}){
  const drop=useWebMotion<Text>(animate&&crown?id+':crown':null,[{opacity:0,transform:'translateY(-18px) rotate(-25deg)'},{opacity:1,transform:'translateY(2px) rotate(8deg)',offset:.7},{opacity:1,transform:'translateY(0) rotate(0deg)'}],{duration:420,delay:SCORE_AT+250,easing:'ease-out'});
  const v=useNativeTween(animate&&crown?id+':crown':null,{duration:420,delay:SCORE_AT+250,easing:'easeOut'});
  return <View style={st.badge}>
    <NativeMotion style={!WEB&&{opacity:at(v,[0,.7,1],[0,1,1]),transform:[{translateY:at(v,[0,.7,1],[-18,2,0])},{rotate:at(v,[0,.7,1],['-25deg','8deg','0deg'])}]}}>
      <Text ref={drop} style={[st.crown,!crown&&{opacity:0}]}>♛</Text>
    </NativeMotion>
    <View style={[st.avatar,crown&&st.avatarWin]}><Text verbatim style={[st.avatarText,crown&&{color:colors.ink}]}>{initial(name)}</Text></View>
    <Text verbatim numberOfLines={1} style={[st.badgeName,WEB&&({overflowWrap:'anywhere'} as TextStyle)]}>{name}</Text>
    {me&&<Text style={st.you}>BẠN</Text>}
  </View>;
}
function ScoreDigit({value,from,bump,id,animate}:{value:number;from:number;bump:boolean;id:string;animate:boolean}){
  const shown=useCountUp(value,{from,delay:SCORE_AT,duration:200,animate});
  const pop=useWebMotion<Text>(animate&&bump?id:null,[{transform:'scale(1)'},{transform:'scale(1.55)',offset:.4},{transform:'scale(1)'}],{duration:420,delay:SCORE_AT,easing:'ease-out'});
  const v=useNativeTween(animate&&bump?id:null,{duration:420,delay:SCORE_AT,easing:'easeOut'});
  return <View style={[st.digitBox,bump&&st.digitBump]}><NativeMotion style={!WEB&&{transform:[{scale:at(v,[0,.4,1],[1,1.55,1])}]}}><Text ref={pop} style={st.digit}>{shown}</Text></NativeMotion></View>;
}

/** Tỷ số đối đầu của cặp; người vừa được cộng trận nảy số và nhận vương miện. */
export function VersusFaceoff({resultId,animate,left,right,winner,label}:{resultId:string;animate:boolean;
  left:{id:string;name:string;me:boolean;wins?:number;before?:number};right:{id:string;name:string;me:boolean;wins?:number;before?:number};winner:string;label:string}){
  const scored=left.wins!==undefined&&right.wins!==undefined;
  const bumped=scored&&((left.before??left.wins)!==left.wins||(right.before??right.wins)!==right.wins);
  useEffect(()=>animate?scheduleResultCues([...(bumped?[{at:SCORE_AT,sound:'count' as const,volume:.5}]:[]),...(winner?[{at:SCORE_AT+250,sound:'tick' as const,volume:.3,rate:.8}]:[])]):undefined,[resultId,animate]);// eslint-disable-line react-hooks/exhaustive-deps
  return <Reveal id={animate?resultId+':face':null} delay={520} style={st.face}>
    <Badge name={left.name} me={left.me} crown={winner===left.id} animate={animate} id={resultId+':l'}/>
    <View style={st.scoreCol}>
      {scored?<View style={st.scoreRow}>
        <ScoreDigit value={left.wins!} from={left.before??left.wins!} bump={(left.before??left.wins!)!==left.wins} id={resultId+':ls'} animate={animate}/>
        <Text style={st.dash}>–</Text>
        <ScoreDigit value={right.wins!} from={right.before??right.wins!} bump={(right.before??right.wins!)!==right.wins} id={resultId+':rs'} animate={animate}/>
      </View>:<Text style={st.vs}>VS</Text>}
      <Text style={st.scoreLabel}>{label}</Text>
    </View>
    <Badge name={right.name} me={right.me} crown={winner===right.id} animate={animate} id={resultId+':r'}/>
  </Reveal>;
}

export interface DuelStat {label:string;mine:number;theirs:number;lowerBetter?:boolean;prefix?:string;}
function DuelRow({stat,index,id}:{stat:DuelStat;index:number;id:string|null}){
  const max=Math.max(stat.mine,stat.theirs,1);
  const better=stat.mine===stat.theirs?0:(stat.mine>stat.theirs)!==!!stat.lowerBetter?1:-1;
  const delay=900+index*90;
  const grow=(origin:string)=>[{transform:'scaleX(0)',transformOrigin:origin},{transform:'scaleX(1)',transformOrigin:origin}];
  const leftBar=useWebMotion(id&&id+':a',grow('right center'),{duration:520,delay:delay+80,easing:'cubic-bezier(.2,.8,.2,1)'});
  const rightBar=useWebMotion(id&&id+':b',grow('left center'),{duration:520,delay:delay+80,easing:'cubic-bezier(.2,.8,.2,1)'});
  const width=(v:number)=>v<=0?'0%':`${Math.max(6,Math.round(v/max*100))}%` as const;
  const barIn=useNativeTween(id&&id+':bars',{duration:520,delay:delay+80,easing:'grow'});
  const nativeBar=(origin:string)=>!WEB&&{transformOrigin:origin,transform:[{scaleX:barIn}]};
  return <Reveal id={id} delay={delay} style={st.duel}>
    <View style={st.duelText}>
      <Text style={[st.duelValue,better>0&&st.duelWin,better<0&&st.duelLose]}>{(stat.prefix??'')+stat.mine}</Text>
      <Text style={st.duelLabel}>{stat.label}</Text>
      <Text style={[st.duelValue,{textAlign:'right'},better<0&&st.duelWin,better>0&&st.duelLose]}>{(stat.prefix??'')+stat.theirs}</Text>
    </View>
    <View style={st.bars}>
      <View style={st.half}><Animated.View ref={leftBar} style={[st.bar,{width:width(stat.mine),backgroundColor:better>0?colors.tick:colors.gridMajor,alignSelf:'flex-end'},nativeBar('right')]}/></View>
      <View style={st.axis}/>
      <View style={st.half}><Animated.View ref={rightBar} style={[st.bar,{width:width(stat.theirs),backgroundColor:better<0?colors.redPen:colors.gridMajor},nativeBar('left')]}/></View>
    </View>
  </Reveal>;
}
/** Bảng so kè: mỗi chỉ số là hai thanh mọc từ giữa, bên hơn được tô màu. */
export function StatDuel({resultId,animate,stats,theirName}:{resultId:string;animate:boolean;stats:DuelStat[];theirName:string}){
  return <View style={st.duelBox}>
    <View style={st.duelHead}><Text style={st.duelHeadText}>Bạn</Text><Text verbatim numberOfLines={1} style={[st.duelHeadText,{textAlign:'right',flex:1}]}>{theirName}</Text></View>
    {stats.map((stat,i)=><DuelRow key={stat.label} stat={stat} index={i} id={animate?`${resultId}:duel:${i}`:null}/>)}
  </View>;
}

const st=StyleSheet.create({
  face:{flexDirection:'row',alignItems:'flex-start',justifyContent:'space-between',gap:8,marginTop:14},
  badge:{width:92,alignItems:'center'},
  crown:{fontSize:22,lineHeight:24,color:'#C99A06'},
  avatar:{width:54,height:54,borderRadius:27,borderWidth:2,borderColor:colors.gridMajor,backgroundColor:colors.key,alignItems:'center',justifyContent:'center'},
  avatarWin:{borderColor:colors.ink,backgroundColor:colors.highlighter},
  avatarText:{fontSize:24,fontWeight:'900',color:colors.inkSoft},
  badgeName:{marginTop:6,fontSize:15,fontWeight:'800',color:colors.ink,textAlign:'center',maxWidth:92},
  you:{marginTop:2,fontSize:10,fontWeight:'900',letterSpacing:1,color:colors.inkSoft},
  scoreCol:{flex:1,minWidth:0,alignItems:'center',paddingTop:24},
  scoreRow:{flexDirection:'row',alignItems:'center',gap:6},
  digitBox:{minWidth:46,paddingHorizontal:6,borderRadius:6,alignItems:'center'},
  digitBump:{backgroundColor:'rgba(255,228,92,0.55)'},
  digit:{fontSize:44,lineHeight:52,fontWeight:'900',color:colors.ink,...num},
  dash:{fontSize:30,fontWeight:'900',color:colors.inkSoft},
  vs:{fontSize:28,lineHeight:52,fontWeight:'900',color:colors.inkSoft,letterSpacing:2},
  scoreLabel:{fontSize:12,lineHeight:17,color:colors.inkSoft,textAlign:'center',marginTop:2},
  duelBox:{marginTop:8,gap:10},
  duelHead:{flexDirection:'row',justifyContent:'space-between',gap:8},
  duelHeadText:{fontSize:13,fontWeight:'800',color:colors.inkSoft},
  duel:{gap:4},
  duelText:{flexDirection:'row',alignItems:'baseline'},
  duelValue:{width:56,fontSize:18,fontWeight:'900',color:colors.ink,...num},
  duelWin:{color:colors.ink},
  duelLose:{color:colors.inkSoft,fontWeight:'700'},
  duelLabel:{flex:1,textAlign:'center',fontSize:13,color:colors.inkSoft},
  bars:{flexDirection:'row',alignItems:'center',height:10},
  half:{flex:1,height:10,justifyContent:'center'},
  axis:{width:2,height:14,backgroundColor:colors.ink,marginHorizontal:3,borderRadius:1},
  bar:{height:10,borderRadius:5},
});
