import {t} from '../i18n/core';
import {useLanguage} from '../i18n/store';
import { View } from 'react-native';

import {useEffect,useRef,useState} from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';
import {DROP_MS,GroundSmash} from '../components/GroundSmash';
import {QUAKE,useWebMotion} from '../components/useWebMotion';
import {play} from '../audio/sounds';
import {haptic} from '../audio/haptics';
import {isOff} from '../debug';

/** Đợt NGU độc lập với câu mới và màn bị loại/kết quả; không chặn ô nhập. */
export function GroupTimeoutSmash({event,anchor}:{event:string|null;anchor:{x:number;y:number}|null}){
 useLanguage();
 const root=useRef<View>(null),[frame,setFrame]=useState({x:0,y:0,w:0,h:0}),[shown,setShown]=useState<string|null>(null);
 const quake=useRef(new Animated.Value(0)).current;
 const motion=useWebMotion(shown,QUAKE,{duration:260,delay:DROP_MS});
 useEffect(()=>{
  if(!event||isOff('fx')){setShown(null);return;}
  setShown(event);
  const impact=setTimeout(()=>{play('smash',{volume:.72,priority:4});haptic('smash');if(Platform.OS!=='web'){quake.setValue(0);Animated.sequence([18,-16,13,-11,8,-6,4,-2,0].map(v=>Animated.timing(quake,{toValue:v,duration:38,useNativeDriver:true}))).start();}},DROP_MS);
  const clear=setTimeout(()=>setShown(null),1500);
  return()=>{clearTimeout(impact);clearTimeout(clear);quake.stopAnimation();quake.setValue(0);};
 },[event,quake]);
 return <View ref={root} pointerEvents="none" style={[StyleSheet.absoluteFill,{zIndex:30}]} onLayout={()=>root.current?.measureInWindow((x,y,w,h)=>setFrame({x,y,w,h}))}>
  {shown&&<Animated.View key={shown} ref={motion} testID="group-timeout-smash" accessibilityLabel={t('NGU! Hết giờ · −1 tim')} style={[StyleSheet.absoluteFill,Platform.OS!=='web'&&{transform:[{translateX:quake}]}]}>
   <GroundSmash trigger={1} clearKey={shown} originX={anchor?anchor.x-frame.x:frame.w/2} originY={anchor?anchor.y-frame.y:frame.h*.32}/>
  </Animated.View>}
 </View>;
}
