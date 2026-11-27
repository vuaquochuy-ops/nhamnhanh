import {View, Animated, Platform, StyleSheet, useWindowDimensions, type ViewStyle} from 'react-native';
import {View as CopyView} from '../../i18n/ui';
import {useEffect, useLayoutEffect, useRef, useState} from 'react';

import {useWebMotion} from '../../components/useWebMotion';
import {duelImpact} from '../../audio/duel';
import {HeatGlow, HeatEmbers, type HeatTone} from '../../components/HeatBackground';
import {type CombatEvent} from '../../engine/versusCombat';

const WEB=Platform.OS==='web';
// Máu quyết định màu; combo không nhuộm lại viền và không che mức nguy hiểm.
const PALETTE:readonly HeatTone[]=[
 {color:'#43B774',spark:'#A9EBC5',reach:.35,alpha:.24},
 {color:'#FFD84D',spark:'#FFF0A0',reach:.55,alpha:.54},
 {color:'#FF982A',spark:'#FFD4A0',reach:.65,alpha:.62},
 {color:'#F04F48',spark:'#FFB5AE',reach:.85,alpha:.73},
];
function HealthLayer({level,active}:{level:number;active:boolean}){
 const nativeFade=useRef(new Animated.Value(active?1:0)).current;
 useEffect(()=>{if(WEB)return;const animation=Animated.timing(nativeFade,{toValue:active?1:0,duration:320,useNativeDriver:true});animation.start();return()=>animation.stop();},[active,nativeFade]);
 const fade=useWebMotion(active?'on':'off',[{opacity:active?0:1},{opacity:active?1:0}],{duration:320,easing:'ease-out'});
 return <Animated.View ref={fade} style={[StyleSheet.absoluteFill,{opacity:WEB?(active?1:0):nativeFade}]}><HeatGlow tone={PALETTE[level]}/></Animated.View>;
}

export function CombatHealthBackground({hp,fx,active}:{hp:number;fx:{id:number;events:CombatEvent[]};active:boolean}){
 const mobile=useWindowDimensions().width<768;
 const level=hp>60?0:hp>40?1:hp>24?2:3,danger=hp<=24&&hp>0;
 const previous=useRef(level),[fading,setFading]=useState<number|null>(null);
 useLayoutEffect(()=>{if(previous.current===level)return;setFading(previous.current);previous.current=level;const timer=setTimeout(()=>setFading(null),340);return()=>clearTimeout(timer);},[level]);
 const hit=fx.events.some(e=>e.i!==0&&e.attack||e.i===0&&e.selfDamage),heal=fx.events.some(e=>e.i===0&&e.heal);
 const tone=heal&&!hit?PALETTE[0].color:PALETTE[level].color;
 const flash=useWebMotion(hit||heal?fx.id:null,[{opacity:0},{opacity:hit?.85:.55,offset:.18},{opacity:0}],{duration:hit?280:500});
 const pulse=useWebMotion(danger&&active?'danger':null,[{opacity:0},{opacity:.35,offset:.5},{opacity:0}],{duration:1100,iterations:Infinity});
 const nativeFlash=useRef(new Animated.Value(0)).current,nativePulse=useRef(new Animated.Value(0)).current;
 useEffect(()=>{
  if(WEB||!fx.id||(!hit&&!heal))return;
  nativeFlash.setValue(0);const duration=hit?280:500;
  const animation=Animated.sequence([Animated.timing(nativeFlash,{toValue:hit?.85:.55,duration:duration*.18,useNativeDriver:true}),Animated.timing(nativeFlash,{toValue:0,duration:duration*.82,useNativeDriver:true})]);
  animation.start();return()=>{animation.stop();nativeFlash.setValue(0);};
 },[fx.id,hit,heal,nativeFlash]);
 useEffect(()=>{
  if(WEB||!danger||!active)return;
  nativePulse.setValue(0);const animation=Animated.loop(Animated.sequence([Animated.timing(nativePulse,{toValue:.35,duration:550,useNativeDriver:true}),Animated.timing(nativePulse,{toValue:0,duration:550,useNativeDriver:true})]));
  animation.start();return()=>{animation.stop();nativePulse.setValue(0);};
 },[danger,active,nativePulse]);
 useEffect(()=>{if(!danger||!active)return;const warn=()=>{if(typeof document==='undefined'||!document.hidden)duelImpact('danger');};warn();const timer=setInterval(warn,2000);return()=>clearInterval(timer);},[danger,active]);
 return <CopyView pointerEvents="none" style={[StyleSheet.absoluteFill,WEB&&({position:'fixed'} as unknown as ViewStyle)]} accessibilityLabel={danger?'Máu nguy hiểm':level>0?'Máu đã giảm':'Máu ổn định'}>
  {[0,1,2,3].filter(i=>i===level||i===fading).map(i=><HealthLayer key={i} level={i} active={i===level}/>)}
  <HeatEmbers count={mobile?(danger?10:8):(danger?22:12)} active={active} tone={PALETTE[level]}/>
  {danger&&<Animated.View ref={pulse} style={[StyleSheet.absoluteFill,{opacity:WEB?0:nativePulse}]}><HeatGlow tone={PALETTE[3]}/></Animated.View>}
  <Animated.View ref={flash} style={[StyleSheet.absoluteFill,{opacity:WEB?0:nativeFlash}]}><HeatGlow tone={{...PALETTE[level],color:tone}}/></Animated.View>
 </CopyView>;
}
