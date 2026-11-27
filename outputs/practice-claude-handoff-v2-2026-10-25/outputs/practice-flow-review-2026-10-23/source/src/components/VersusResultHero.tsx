import { View } from 'react-native';
import { Text } from '../i18n/ui';
import { useEffect,useMemo,useRef,useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, useWindowDimensions, type TextStyle } from 'react-native';
import type { VersusHeadline } from '../engine/versusResult';
import { colors } from '../theme';
import { useWebMotion } from './useWebMotion';
import { isOff } from '../debug';
const WEB=Platform.OS==='web';
const seen=new Set<string>();
function Spark({id,index,color,height,nativeMotion}:{id:string;index:number;color:string;height:number;nativeMotion:boolean}) {
  const t=useRef(new Animated.Value(0)).current;
  const motion=useWebMotion(id,[{opacity:0,transform:'translateY(0) rotate(0deg)'},{opacity:0.7,offset:0.15},{opacity:0,transform:`translateY(${height+24}px) rotate(190deg)`}],{duration:850,delay:index*35,easing:'ease-out'});
  useEffect(()=>{if(WEB||!nativeMotion)return;const a=Animated.timing(t,{toValue:1,duration:850,delay:index*35,easing:Easing.out(Easing.quad),useNativeDriver:true});a.start();return()=>a.stop();},[id,nativeMotion,t,index]);
  return <Animated.View ref={motion} pointerEvents="none" style={{position:'absolute',left:`${8+index*13}%`,top:-15,width:5,height:11,borderRadius:1,backgroundColor:color,
    opacity:WEB?0:t.interpolate({inputRange:[0,0.15,1],outputRange:[0,0.7,0]}),
    ...(!WEB&&{transform:[{translateY:t.interpolate({inputRange:[0,1],outputRange:[0,height+24]})},{rotate:t.interpolate({inputRange:[0,1],outputRange:['0deg','190deg']})}]})}}/>;
}
/** Mọi câu kết quả đều có hiệu ứng; chỉ khối tiêu đề chuyển động, nút đấu lại đứng yên. */
export function VersusResultHero({resultId,headline,won}:{resultId:string;headline:VersusHeadline;won:boolean}) {
  const [animate]=useState(()=>!seen.has(resultId)&&!isOff('fx'));
  const [sparkLive,setSparkLive]=useState(animate),[height,setHeight]=useState(200),[nativeMotion,setNativeMotion]=useState(false);
  const small=useWindowDimensions().width<768;
  const value=useRef(new Animated.Value(1)).current,flash=useRef(new Animated.Value(0)).current;
  const neutral=['cancelled','draw'].includes(headline.id);
  const strong=headline.effect==='surge',burst=headline.effect!=='stamp';
  const motion=useWebMotion(animate?resultId:null,[{opacity:0.6,transform:`scale(${strong?0.90:0.95}) rotate(-2deg)`},{opacity:1,transform:`scale(${strong?1.035:1.02}) rotate(1deg)`,offset:0.3},{opacity:1,transform:'scale(1) rotate(0deg)'}],{duration:strong?600:450,easing:'ease-out'});
  const sheen=useWebMotion(animate?resultId:null,[{opacity:0},{opacity:burst?0.24:0.16,offset:0.25},{opacity:0}],{duration:600});
  const palette=useMemo(()=>Array.from({length:small?6:8},(_,i)=>neutral?[colors.ink,colors.highlighter][i%2]:won?[colors.highlighter,colors.tick,colors.redPen][i%3]:[colors.redPen,colors.highlighter][i%2]),[won,small,neutral]);
  useEffect(()=>{
    seen.add(resultId);if(seen.size>100)seen.delete(seen.values().next().value!);
    if(!animate)return;
    const timer=setTimeout(()=>setSparkLive(false),1300);let stopped=false,animation:Animated.CompositeAnimation|undefined;
    if(!WEB)void AccessibilityInfo.isReduceMotionEnabled().then(reduce=>{
      if(stopped)return;flash.setValue(0.16);
      if(reduce){animation=Animated.timing(flash,{toValue:0,duration:180,useNativeDriver:true});}
      else{setNativeMotion(true);value.setValue(0);animation=Animated.parallel([Animated.spring(value,{toValue:1,friction:7,tension:100,useNativeDriver:true}),Animated.timing(flash,{toValue:0,duration:600,useNativeDriver:true})]);}
      animation.start();
    }).catch(()=>{});
    return()=>{stopped=true;clearTimeout(timer);animation?.stop();};
  },[resultId,animate,value,flash]);
  return <Animated.View ref={motion} accessibilityRole="header" onLayout={e=>setHeight(e.nativeEvent.layout.height)} style={[s.hero,neutral?s.neutral:won?s.win:s.lose,!WEB&&{opacity:value.interpolate({inputRange:[0,1],outputRange:[0.6,1]}),transform:[{scale:value.interpolate({inputRange:[0,1],outputRange:[0.94,1]})}]}]}>
    <Animated.View ref={sheen} pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:won||neutral?colors.highlighter:colors.redPen,opacity:WEB?0:flash}]} />
    {sparkLive&&(WEB||nativeMotion)&&<View pointerEvents="none" style={StyleSheet.absoluteFill}>{palette.map((color,index)=><Spark key={index} id={resultId+':'+index} index={index} color={color} height={height} nativeMotion={nativeMotion}/>)}</View>}
    <Text style={[s.headline,WEB&&({overflowWrap:'anywhere'} as TextStyle)]}>{headline.text}</Text>
    {!!headline.detail&&<Text style={s.detail}>{headline.detail}</Text>}
  </Animated.View>;
}
const s=StyleSheet.create({hero:{position:'relative',overflow:'hidden',paddingHorizontal:12,paddingVertical:18,borderTopWidth:4,borderBottomWidth:4},neutral:{borderColor:colors.ink,backgroundColor:colors.paper},win:{borderColor:colors.tick,backgroundColor:'rgba(255,228,92,0.13)'},lose:{borderColor:colors.redPen,backgroundColor:'rgba(214,54,47,0.06)'},headline:{fontSize:36,lineHeight:43,fontWeight:'900',color:colors.ink},detail:{fontSize:15,lineHeight:21,fontWeight:'700',color:colors.inkSoft,marginTop:12}});
