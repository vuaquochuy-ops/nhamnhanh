import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, type StyleProp, type ViewStyle, type EasingFunction } from 'react-native';

const NATIVE=Platform.OS!=='web';
/** Đọc sẵn trạng thái giảm chuyển động để màn kết quả quyết định đồng bộ ở lần dựng đầu, không nháy trạng thái cuối rồi ẩn lại. */
let reduced=false;
if(NATIVE){
  void AccessibilityInfo.isReduceMotionEnabled().then(v=>{reduced=v;}).catch(()=>{});
  AccessibilityInfo.addEventListener('reduceMotionChanged',v=>{reduced=v;});
}
export const nativeReduceMotion=()=>reduced;

/** Bản native của một khung useWebMotion: tiến độ 0→1 chạy một lần bằng native driver theo cùng delay/duration.
 *  key=null, web hoặc giảm chuyển động → đứng ở 1 (trạng thái cuối), không chạy gì. */
export function useNativeTween(key:string|null,{delay=0,duration,easing='cubic'}:{delay?:number;duration:number;easing?:Curve}){
  const [live]=useState(()=>NATIVE&&key!==null&&!reduced);
  const [value]=useState(()=>new Animated.Value(live?0:1));
  useEffect(()=>{
    if(!live)return;
    value.setValue(0);
    const animation=Animated.timing(value,{toValue:1,delay,duration,easing:CURVES[easing](),useNativeDriver:true});
    animation.start();
    return()=>animation.stop();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- chạy một lần theo key kết quả
  },[key,live]);
  return value;
}
/** Nội suy theo các mốc offset như keyframe web. */
export const at=(value:Animated.Value,input:number[],output:number[]|string[])=>value.interpolate({inputRange:input,outputRange:output as number[]});
/** Bọc phần tử cần chuyển động trên native; web giữ nguyên DOM để useWebMotion bám ref như cũ. */
export function NativeMotion({style,children}:{style?:StyleProp<ViewStyle>|false;children:ReactNode}){
  return NATIVE?<Animated.View style={style||undefined}>{children}</Animated.View>:<>{children}</>;
}
/** Đường cong tương ứng cubic-bezier của bản web; tạo khi chuyển động thật sự chạy. */
const CURVES={cubic:()=>Easing.out(Easing.cubic),spring:()=>Easing.bezier(.3,1.4,.5,1),pop:()=>Easing.bezier(.3,1.5,.5,1),grow:()=>Easing.bezier(.2,.8,.2,1),slide:()=>Easing.bezier(.3,.9,.3,1.15),reveal:()=>Easing.bezier(.2,.7,.2,1),easeOut:()=>Easing.out(Easing.quad),inOut:()=>Easing.inOut(Easing.quad)} satisfies Record<string,()=>EasingFunction>;
type Curve=keyof typeof CURVES;
