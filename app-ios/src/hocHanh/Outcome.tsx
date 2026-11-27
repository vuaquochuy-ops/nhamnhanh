import {useEffect,useRef,useState} from 'react';
import {Animated,Pressable,View} from 'react-native';
import {Text} from '../i18n/ui';
import {colors} from '../theme';
import {HandScore} from './HandScore';
import {HHButton,u} from './ui';
import {hocHanhSound,stopHocHanhAudio} from './audio';
import type {Receipt,Score} from './types';
export function Outcome({predicted,receipt,error,reduced,onRetry,onReplay,onMap,onAward,onReveal,onInk,onNext,target}:{predicted:Score;receipt:Receipt|null;error:string;reduced:boolean;onRetry:()=>void;onReplay:()=>void;onMap:()=>void;onAward:(grade:number)=>void;onReveal:()=>void;onInk:()=>void;onNext:()=>void;target?:{x:number;y:number}}){
 const [written,setWritten]=useState(reduced),[stamped,setStamped]=useState(false),[leaving,setLeaving]=useState(false),[ink,setInk]=useState(false),[delayed,setDelayed]=useState(false),fly=useRef(new Animated.Value(0)).current,fade=useRef(new Animated.Value(1)).current,root=useRef<View>(null),origin=useRef({x:0,y:0,width:375,height:700}),started=useRef(false),timers=useRef<ReturnType<typeof setTimeout>[]>([]),goRef=useRef(onNext);goRef.current=onNext;
 const score=receipt??predicted;
 useEffect(()=>{const id=setTimeout(()=>setWritten(true),reduced?0:1300),delay=setTimeout(()=>setDelayed(true),8000);return()=>{clearTimeout(id);clearTimeout(delay);timers.current.forEach(clearTimeout);stopHocHanhAudio();fly.stopAnimation();fade.stopAnimation();};},[]);
 const later=(fn:()=>void,ms:number)=>{timers.current.push(setTimeout(fn,ms));};
 const advance=()=>{if(!receipt||!written||started.current)return;started.current=true;
  if(receipt.awardGrade){onAward(receipt.awardGrade);return;}
  if(reduced){onReveal();onInk();goRef.current();return;}
  setLeaving(true);onReveal();Animated.parallel([Animated.timing(fly,{toValue:1,duration:650,useNativeDriver:false}),Animated.timing(fade,{toValue:0,duration:500,useNativeDriver:false})]).start();
  later(()=>{setInk(true);onInk();hocHanhSound('unlock');},650);
  later(()=>goRef.current(),2100);
 };
 useEffect(()=>{if(!written||!receipt)return;setStamped(true);hocHanhSound(receipt.passed?'stamp':'fail');if(receipt.passed){hocHanhSound('pass');later(advance,reduced?0:1400);}},[written,receipt?.ticketId]);
 const destination=target?{x:target.x-origin.current.x-origin.current.width/2,y:target.y-origin.current.y-origin.current.height/2}:{x:0,y:-110};
 return <View ref={root} onLayout={()=>root.current?.measureInWindow((x,y,width,height)=>{origin.current={x,y,width,height};})} style={[{position:'absolute',inset:0,zIndex:20},ink&&{pointerEvents:'none'}]}>
  <Animated.View style={[{position:'absolute',inset:0,backgroundColor:colors.paper}, {opacity:fade}]}/>
  {!leaving&&<Pressable accessibilityRole="button" accessibilityLabel={receipt&&score.passed?'Chạm để đi tiếp':'Điểm lượt chơi'} onPress={()=>{if(receipt?.passed)advance();}} style={{position:'absolute',inset:0}}/>}
  <View pointerEvents="box-none" style={{flex:1,justifyContent:'center',alignItems:'center',padding:24,gap:18}}>
   <Animated.View pointerEvents="none" style={{transform:[{translateX:fly.interpolate({inputRange:[0,.55,1],outputRange:[0,destination.x*.4,destination.x]})},{translateY:fly.interpolate({inputRange:[0,.5,1],outputRange:[0,destination.y*.5-60,destination.y]})},{scale:fly.interpolate({inputRange:[0,1],outputRange:[1,.16]})}],opacity:ink?0:1}}><HandScore score={score.score} reduced={reduced}/></Animated.View>
   {!leaving&&<>
    <Text style={u.body}>{score.counted}/{score.n} câu được tính</Text>
    {stamped&&receipt?<Text style={[u.stamp,!score.passed&&{color:colors.redPen,borderColor:colors.redPen}]}>{score.passed?'ĐẠT':'CHƯA ĐẠT'}</Text>:written?<View style={{padding:12,borderWidth:2,borderStyle:'dashed',borderColor:colors.inkSoft,borderRadius:10}}><Text style={u.body}>Đang lưu …</Text></View>:null}
    {receipt?.passed&&(receipt.previousBest===null||receipt.score>receipt.previousBest)&&<Text style={{backgroundColor:colors.highlighter,padding:6,borderRadius:6,fontSize:13,fontWeight:'900',color:colors.ink}}>Kỷ lục mới của màn này</Text>}
    {(!!error||delayed&&!receipt)&&<View style={[u.panel,{maxWidth:440}]}><Text style={u.body}>Chưa lưu được vì mất mạng</Text><Text style={u.small}>Điểm vẫn giữ trên máy và sẽ tự gửi lại khi có mạng. Màn kế mở sau khi lưu xong.</Text><HHButton onPress={onRetry}>Thử lại</HHButton>{!receipt&&<HHButton secondary onPress={onMap}>Về bản đồ</HHButton>}</View>}
    {receipt&&!receipt.passed&&<View style={{width:'100%',maxWidth:380,gap:14}}><Text style={[u.body,{textAlign:'center'}]}>Cần thêm {Math.max(0,score.required-score.counted)} câu nữa là đạt</Text><HHButton onPress={onReplay}>Chơi lại</HHButton><HHButton secondary onPress={onMap}>Bản đồ</HHButton></View>}
   </>}
  </View>
 </View>;
}
