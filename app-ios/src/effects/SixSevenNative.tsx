import {useEffect,useRef,useSyncExternalStore} from 'react';
import {Animated,AppState,Easing,StyleSheet,View} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {Text} from '../i18n/ui';
import {nativeReduceMotion} from '../components/useNativeMotion';
import {play} from '../audio/sounds';
import {duckMusic} from '../audio/music';
import {createNativeSixSeven} from './nativeSixSevenPort';
import {colors} from '../theme';

export const nativeSixSeven=createNativeSixSeven(nativeReduceMotion,milestone=>{if(!milestone){duckMusic(1500);play('sixSeven',{volume:.8,priority:2});}});
const hand=<Svg width={84} height={36} viewBox="0 0 120 46" accessible={false}><Path d="M8 14 Q60 54 112 14 L112 20 Q60 62 8 20 Z" fill="#fff" stroke={colors.ink} strokeWidth={4}/><Path d="M8 14 Q2 4 14 6 M112 14 Q118 4 106 6" fill="none" stroke={colors.ink} strokeWidth={4} strokeLinecap="round"/></Svg>;
/** Nhịp 130/260/510/760ms rồi đóng dấu ở 1060ms, như bản web 375px. */
export function SixSevenNative(){
 const state=useSyncExternalStore(nativeSixSeven.subscribe,nativeSixSeven.snapshot,nativeSixSeven.snapshot);
 const progress=useRef(new Animated.Value(0)).current;
 useEffect(()=>{const sub=AppState.addEventListener('change',s=>{if(s!=='active')nativeSixSeven.port.cancel();});return()=>sub.remove();},[]);
 useEffect(()=>{if(!state)return;progress.setValue(0);const animation=Animated.timing(progress,{toValue:1,duration:state.duration,easing:Easing.linear,useNativeDriver:true});animation.start();return()=>animation.stop();},[state?.id,progress]);
 if(!state)return null;
 const calm=state.duration===900;
 const opacity=progress.interpolate({inputRange:[0,.1,.8,1],outputRange:[0,1,1,0]});
 const stampOpacity=progress.interpolate({inputRange:calm?[0,.12,.8,1]:[0,.64,.707,.907,1],outputRange:calm?[0,1,1,0]:[0,0,1,1,0]});
 return <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={s.overlay}>
  <Animated.View style={[s.wash,{opacity}]}/>
  {!calm&&[-1,1].map((sign,i)=><Animated.View key={sign} style={[s.side,{opacity:progress.interpolate({inputRange:[0,.087,.627,.667,1],outputRange:[0,1,1,0,0]}),transform:[{translateX:progress.interpolate({inputRange:[0,.087,.507,.627,1],outputRange:[sign*160,sign*100,sign*100,sign*25,0]})},{translateY:progress.interpolate({inputRange:[0,.173,.34,.507,.627,1],outputRange:[0,sign*26,-sign*18,sign*26,0,0]})},{scale:progress.interpolate({inputRange:[0,.087,.627,1],outputRange:[.3,1.08,.9,.6]})}]}]}><Text verbatim style={s.digit}>{i===0?'6':'7'}</Text>{hand}</Animated.View>)}
  <Animated.View style={[s.stamp,{opacity:stampOpacity,transform:[{rotate:'-6deg'},{scale:calm?1:progress.interpolate({inputRange:[0,.64,.707,.76,1],outputRange:[2.6,2.6,.92,1,1.05]})}]}]}><Text verbatim style={s.number}>67</Text><View style={s.ribbon}><Text verbatim style={s.caption}>SIX SEVEN!</Text></View></Animated.View>
 </View>;
}
const s=StyleSheet.create({overlay:{position:'absolute',top:0,bottom:0,left:0,right:0,zIndex:90,alignItems:'center',justifyContent:'center'},wash:{position:'absolute',width:340,height:300,borderRadius:150,backgroundColor:'#FFE45C88'},side:{position:'absolute',alignItems:'center'},digit:{fontSize:78,lineHeight:84,fontWeight:'900',color:colors.ink,backgroundColor:colors.highlighter},stamp:{borderWidth:5,borderRadius:18,borderColor:colors.redPen,paddingHorizontal:14,backgroundColor:'#EEF2F7EE'},number:{fontSize:110,lineHeight:126,fontWeight:'900',color:colors.redPen},ribbon:{position:'absolute',top:'105%',alignSelf:'center',backgroundColor:colors.ink,paddingVertical:4,paddingHorizontal:12},caption:{fontSize:18,fontWeight:'900',color:colors.highlighter}});
