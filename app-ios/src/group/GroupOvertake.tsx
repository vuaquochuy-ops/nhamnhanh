import { View } from 'react-native';
import { Text } from '../i18n/ui';
import {useEffect,useRef,useState} from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';
import {useWebMotion} from '../components/useWebMotion';
import {colors} from '../theme';
const WEB=Platform.OS==='web';
function Spark({i,motion,t}:{i:number;motion:boolean;t:Animated.Value}){
 const x=(i-2.5)*22,y=i%2?-18:16;
 const ref=useWebMotion('spark',[{opacity:0,transform:'translate(0,0)'},{opacity:1,offset:.15},{opacity:0,transform:`translate(${x}px,${y}px) rotate(120deg)`}],{duration:750});
 return <Animated.View ref={ref} style={{position:'absolute',left:'50%',top:10,width:4,height:7,backgroundColor:i%2?colors.highlighter:colors.tick,opacity:WEB?0:motion?t.interpolate({inputRange:[0,.15,1],outputRange:[0,1,0]}):0,...(!WEB&&{transform:[{translateX:t.interpolate({inputRange:[0,1],outputRange:[0,x]})},{translateY:t.interpolate({inputRange:[0,1],outputRange:[0,y]})}]})}}/>;
}
/** Hiệu ứng gọn trong dải xếp hạng, không dịch phép tính hay bàn phím. */
export function GroupOvertake({rank}:{rank:number}){
 const t=useRef(new Animated.Value(0)).current,[motion,setMotion]=useState(false);
 const ref=useWebMotion('rise',[{opacity:0,transform:'scale(.85)'},{opacity:1,transform:'scale(1.05)',offset:.2},{opacity:1,transform:'scale(1)',offset:.8},{opacity:0}],{duration:950});
 useEffect(()=>{if(WEB)return;let stopped=false;void AccessibilityInfo.isReduceMotionEnabled().then(reduced=>{if(stopped)return;if(reduced){t.setValue(.5);return;}setMotion(true);Animated.timing(t,{toValue:1,duration:950,easing:Easing.out(Easing.cubic),useNativeDriver:true}).start();});return()=>{stopped=true;t.stopAnimation();};},[]);
 return <View pointerEvents="none" style={{position:'absolute',inset:0,overflow:'hidden'}}>{rank===1&&Array.from({length:6},(_,i)=><Spark key={i} i={i} motion={motion} t={t}/>)}<Animated.View ref={ref} style={[{alignItems:'center'},!WEB&&{opacity:t.interpolate({inputRange:[0,.2,.8,1],outputRange:[0,1,1,0]}),...(motion&&{transform:[{scale:t.interpolate({inputRange:[0,.2,1],outputRange:[.85,1.05,1]})}]})}]}><Text accessibilityLiveRegion="polite" style={{fontSize:13,lineHeight:24,fontWeight:'900',color:colors.ink}}>{rank===1?'♛ CƯỚP NGÔI!':`↑ LÊN HẠNG ${rank}!`}</Text></Animated.View></View>;
}
