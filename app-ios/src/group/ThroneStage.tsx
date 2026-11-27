import { View } from 'react-native';
import { Text } from '../i18n/ui';
import {useEffect,useState} from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';
import Svg,{Defs,LinearGradient,RadialGradient,Stop,Ellipse,Path,G,Polygon,Line} from 'react-native-svg';
import type {GroupSessionFinal,GroupStanding} from '../engine/groupSession';
import {colors,num} from '../theme';
import {useWebMotion,QUAKE} from '../components/useWebMotion';
import {SphereDummy,ROBES} from './SphereDummy';
import type {ThronePhase} from './throneTimeline';
export type {ThronePhase} from './throneTimeline';
const WEB=Platform.OS==='web';
export function SessionNameplate({row,myId,winner=false,compact=false}:{row:GroupStanding;myId:string;winner?:boolean;compact?:boolean}){
 if(WEB)return <View style={[s.plate,winner&&s.winnerPlate,compact&&{paddingHorizontal:3}]}><Text numberOfLines={1} style={[s.name,winner&&s.winnerName,compact&&{fontSize:winner?10:8}]}>#{row.rank} <Text verbatim>{compact?row.name.trim().split(/\s+/).at(-1):'· '+row.name}</Text></Text><Text numberOfLines={1} style={[s.points,compact&&{letterSpacing:0}]}>{row.points}{compact?'đ':' ĐIỂM'}</Text>{row.id===myId&&<View style={s.me}><Text style={s.meText}>BẠN ĐÓ!</Text></View>}</View>;
 const nativeCompact=compact;
 return <View style={[s.plate,winner&&s.winnerPlate,compact&&{paddingHorizontal:3}]}>
  <Text numberOfLines={1} style={[s.name,winner&&s.winnerName,compact&&{fontSize:winner?10:8},nativeCompact&&{fontSize:winner?12:10}]}>
   {nativeCompact?(winner?'#1 · ':''):`#${row.rank} `}<Text verbatim>{compact?row.name.trim().split(/\s+/).at(-1):'· '+row.name}</Text>
  </Text>
  <Text numberOfLines={1} style={[s.points,compact&&{letterSpacing:0},nativeCompact&&{fontSize:10}]}>{row.points}{compact?'đ':' ĐIỂM'}</Text>
  {row.id===myId&&<View style={[s.me,nativeCompact&&{top:-22,right:undefined,alignSelf:'center',minWidth:72,alignItems:'center'}]}><Text numberOfLines={nativeCompact?1:undefined} style={[s.meText,nativeCompact&&{fontSize:10}]}>BẠN ĐÓ!</Text></View>}
 </View>;
}
export function Stone({x=500,y=285,scale=1}:{x?:number;y?:number;scale?:number}){
 return <G transform={`translate(${x} ${y}) scale(${scale})`}>
  <Path d="M-148 82 L148 82 L184 127 L-184 127Z" fill="#26364C" stroke="#080D1A" strokeWidth="4"/>
  <Path d="M-184 127 H184 V145 H-184Z" fill="#101C2E"/>
  <Path d="M-105 -183 L-81 -215 H81 L105 -183 V64 H-105Z" fill="url(#stone)" stroke="#080D1A" strokeWidth="5"/>
  <Path d="M-105 -183 L-128 -163 V82 L-105 64Z" fill="#101C2E" stroke="#080D1A" strokeWidth="3"/>
  <Path d="M105 -183 L128 -163 V82 L105 64Z" fill="#435369" stroke="#080D1A" strokeWidth="3"/>
  <Path d="M-76 -174 L-61 -190 H61 L76 -174 V7 H-76Z" fill="#111B2D" stroke="#708098" strokeWidth="2"/>
  <Path d="M-76 -155 L0 -184 L76 -155 M-76 -120 L0 -149 L76 -120" fill="none" stroke="#96A7BC" strokeWidth="2" opacity=".17"/>
  <Path d="M-129 -11 H-72 V55 H-129Z M72 -11 H129 V55 H72Z" fill="url(#stone)" stroke="#0A1220" strokeWidth="4"/>
  <Path d="M-141 -25 H-65 V-7 H-141Z M65 -25 H141 V-7 H65Z" fill="#6E8096" stroke="#172339" strokeWidth="3"/>
  <Path d="M-103 42 H103 V85 H-103Z" fill="#384B64" stroke="#080D1A" strokeWidth="4"/>
  {[-85,-65,-45,45,65,85].map(x=><Line key={x} x1={x} x2={x} y1="48" y2="76" stroke="#101A2D" strokeWidth="3" opacity=".65"/>)}
  <Path d="M-22 83 L-13 50 L-2 76 L7 57 L24 83" fill="none" stroke="#B9C6D5" opacity=".2"/>
 </G>;
}
function Bow({row,index,count,myId,phase,width,height,animate}:{row:GroupStanding;index:number;count:number;myId:string;phase:ThronePhase;width:number;height:number;animate:boolean}){
 const t=count===1?0:(index/(count-1)-.5)*2;
 const x=500+t*365,y=562+(1-t*t)*100,unit=1.02+(1-Math.abs(t))*.24;
 const bowDuration=Math.min(420,800-Math.max(0,count-1)*90);
 const ref=useWebMotion(animate&&phase!=='intro'?'bow':null,[{transform:'translateY(-14px) scaleY(1)'},{transform:'translateY(0) scaleY(.72)',offset:.8},{transform:'translateY(0) scaleY(.76)'}],{duration:bowDuration,delay:index*90});
 const shake=useWebMotion(animate&&phase==='impact'?'impact':null,QUAKE,{duration:240});
 const native=useState(()=>new Animated.Value(0))[0];
 const lowered=phase!=='intro';
 useEffect(()=>{if(WEB)return;native.stopAnimation();if(!animate){native.setValue(1);return;}if(!lowered){native.setValue(0);return;}const motion=Animated.sequence([Animated.delay(index*90),Animated.timing(native,{toValue:1,duration:bowDuration,useNativeDriver:true})]);motion.start();return()=>motion.stop();},[lowered,animate,index,native,bowDuration]);
 return <View style={{position:'absolute',left:x*width/1000-48*width/1000*unit,top:(y-70)*height/780,width:96*width/1000*unit,height:120*height/780*unit}}>
  <View style={{position:'absolute',left:'50%',width:Math.min(120,width*(count<=3?.24:.73/(count-1))),transform:[{translateX:-Math.min(120,width*(count<=3?.24:.73/(count-1)))/2}],top:-34,zIndex:3}}><SessionNameplate row={row} myId={myId} compact={count>3||width<280}/></View>
  <View ref={shake} style={s.fill}><Animated.View ref={ref as any} style={[s.fill,{transformOrigin:'50% 100%',transform:WEB?[{translateY:lowered?0:-14},{scaleY:lowered?.76:1}]:[{translateY:native.interpolate({inputRange:[0,1],outputRange:[-14,0]})},{scaleY:native.interpolate({inputRange:[0,1],outputRange:[1,.76]})}]}]}><SphereDummy robe={ROBES[index%ROBES.length]} prefix={'bow'+index}/></Animated.View></View>
 </View>;
}
/** Sân khấu phối cảnh: co theo khung, không cập nhật JavaScript từng khung hình. */
export function ThroneStage({final,myId,phase,animate=true}:{final:GroupSessionFinal;myId:string;phase:ThronePhase;animate?:boolean}){
 const [box,setBox]=useState({w:0,h:0});
 const aspect=1000/780,w=Math.min(box.w,box.h*aspect),h=w/aspect;
 const leaders=final.standings.filter(p=>final.leaders.includes(p.id)).slice(0,8),kneel=final.standings.filter(p=>!final.leaders.includes(p.id)).slice(0,Math.max(0,8-leaders.length));
 const nativeCamera=useState(()=>new Animated.Value(animate&&phase==='intro'?0:1))[0];
 useEffect(()=>{if(WEB)return;if(!animate){nativeCamera.setValue(1);return;}nativeCamera.setValue(0);const motion=Animated.timing(nativeCamera,{toValue:1,duration:1100,useNativeDriver:true});motion.start();return()=>motion.stop();},[animate,nativeCamera]);
 const camera=useWebMotion(animate&&phase==='intro'?'intro':null,[{transform:'scale(1.65) translateY(18%)',opacity:0},{opacity:1,offset:.2},{transform:'scale(1) translateY(0)',opacity:1}],{duration:1100,easing:'cubic-bezier(.18,.7,.2,1)'});
 return <View testID="throne-stage" style={s.stage} onLayout={e=>setBox({w:e.nativeEvent.layout.width,h:e.nativeEvent.layout.height})}>
  <Animated.View ref={camera as any} style={{width:w,height:h,position:'relative',transformOrigin:'50% 20%',...(!WEB?{opacity:nativeCamera,transform:[{scale:nativeCamera.interpolate({inputRange:[0,1],outputRange:[1.65,1]})},{translateY:nativeCamera.interpolate({inputRange:[0,1],outputRange:[h*.18,0]})}]}:{})}}>
   <Svg width="100%" height="100%" viewBox="0 0 1000 780" style={s.fill}>
    <Defs><LinearGradient id="stone" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#6D829B"/><Stop offset=".45" stopColor="#3D4E65"/><Stop offset="1" stopColor="#172338"/></LinearGradient><RadialGradient id="floor"><Stop offset="0" stopColor="#273A54"/><Stop offset="1" stopColor="#0A1121"/></RadialGradient><LinearGradient id="light" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#60A5FA" stopOpacity=".02"/><Stop offset="1" stopColor="#60A5FA" stopOpacity=".18"/></LinearGradient></Defs>
    <Polygon points="480,-80 520,-80 875,580 125,580" fill="url(#light)"/>
    <Ellipse cx="500" cy="559" rx="474" ry="205" fill="url(#floor)" stroke="#486382" strokeWidth="2"/>
    {[.25,.45,.65,.85,1].map(n=><Ellipse key={n} cx="500" cy="559" rx={474*n} ry={205*n} fill="none" stroke="#8AA6C7" opacity=".12" strokeWidth="1.5"/>)}
    {[-360,-240,-120,0,120,240,360].map(x=><Path key={x} d={`M${500+x*.35} 360 L${500+x} 750`} stroke="#8AA6C7" opacity=".12"/>)}
    <Ellipse cx="500" cy="509" rx="235" ry="57" fill="#030710" opacity=".65"/>
    {leaders.length===1&&<Stone y={405}/>}
    <Path d="M500 0 V42 M470 5 L480 28 M530 5 L520 28" stroke="#FFE45C" opacity=".24" strokeWidth="2"/>
   </Svg>
   {leaders.map((row,i)=>{
    const single=leaders.length===1,cols=leaders.length>4?4:leaders.length,x=single?500:500+(i%cols-(cols-1)/2)*(850/cols),y=single?330:210+Math.floor(i/cols)*300,scale=single?3.8:leaders.length<=2?2.6:leaders.length>4?1.4:1.7;
    return <View key={row.id} style={{position:'absolute',left:(x-42*scale)*w/1000,top:(y-82*scale+95)*h/780,width:84*scale*w/1000,height:118*scale*h/780}}>
     {!single&&<Svg style={{position:'absolute',left:'-40%',top:'15%',width:'180%',height:'100%'}} viewBox="-190 -220 380 380"><Defs><LinearGradient id={'s'+i}><Stop stopColor="#52657F"/><Stop offset="1" stopColor="#172338"/></LinearGradient><LinearGradient id="stone"><Stop stopColor="#52657F"/><Stop offset="1" stopColor="#172338"/></LinearGradient></Defs><Stone x={0} y={0}/></Svg>}
     <SphereDummy seated style={s.fill} prefix={'king'+i}/>
    </View>;
   })}
   {leaders.map((row,i)=>{const count=leaders.length,cols=count>4?4:count,x=count===1?500:500+(i%cols-(cols-1)/2)*(850/cols),top=count===1?Math.max(8,h*.01):12+Math.floor(i/cols)*h*300/780;return <View key={'name'+row.id} style={{position:'absolute',left:x*w/1000-(count===1?Math.min(90,w*.24):w/cols*.39),top,width:count===1?Math.min(180,w*.48):w/cols*.78,zIndex:5}}><SessionNameplate row={row} myId={myId} winner compact={count>2||w<280}/></View>;})}
   {kneel.map((row,i)=><Bow key={row.id} row={row} index={i} count={kneel.length} myId={myId} phase={phase} width={w} height={h} animate={animate}/>)}
  </Animated.View>
 </View>;
}
const s=StyleSheet.create({fill:{...StyleSheet.absoluteFill},stage:{flex:1,minHeight:0,width:'100%',alignItems:'center',justifyContent:'center',overflow:'hidden'},plate:{alignItems:'center',alignSelf:'center',maxWidth:'100%',paddingHorizontal:7,paddingVertical:4,backgroundColor:'rgba(8,13,26,.86)',borderWidth:1,borderColor:'#405774',borderRadius:5},winnerPlate:{borderColor:'rgba(255,228,92,.55)',backgroundColor:'#111C30'},name:{color:'#E2E8F0',fontSize:10,fontWeight:'800',maxWidth:'100%'},winnerName:{fontSize:13,color:colors.highlighter},points:{fontSize:8,color:'#9EAFCA',fontWeight:'700',letterSpacing:.6,marginTop:2,...num},me:{position:'absolute',top:-13,right:-5,backgroundColor:colors.redPen,paddingHorizontal:4,paddingVertical:2,transform:[{rotate:'-3deg'}]},meText:{color:'white',fontSize:8,fontWeight:'900'}});
