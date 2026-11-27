import {Pressable, View, Animated, Easing, Platform, StyleSheet, useWindowDimensions, type ViewStyle} from 'react-native';
import {t} from '../../i18n/core';
import {AnimatedText, Pressable as CopyPressable, Text, View as CopyView} from '../../i18n/ui';

import {questionScale} from '../../components/questionTypography';
import {useDesktopSize} from '../../components/layout';
import {useEffect, useRef, useState} from 'react';

import {type useVersus} from '../../net/useVersus';
import {QuestionBoard} from '../../components/QuestionBoard';
import {PlaySurface} from '../../components/PlaySurface';
import {NumPad} from '../../components/NumPad';
import {Countdown} from '../../components/Countdown';
import {AudioToggle} from '../../components/AudioToggle';
import {useKeyboardKeys} from '../../components/useKeyboardKeys';
import {useWebMotion} from '../../components/useWebMotion';
import {useMusicScene} from '../../audio/useMusicScene';
import {setMusicIntensity} from '../../audio/music';
import {budgetMsForD} from '../../engine/speed';
import {comboFeel} from '../../engine/feel';
import {CombatHealthBackground} from './CombatHealthBackground';
import {colors, num} from '../../theme';
type V=ReturnType<typeof useVersus>;
const WEB=Platform.OS==='web';
const hpColor=(hp:number)=>hp>60?colors.tick:hp>40?'#BA981B':hp>24?'#E6821F':colors.redPen;
function HealthBar({hp,name,mine}:{hp:number;name:string;mine?:boolean}){
 const fill=useRef(new Animated.Value(hp/100)).current;
 useEffect(()=>{if(WEB)return;const animation=Animated.timing(fill,{toValue:hp/100,duration:180,useNativeDriver:true});animation.start();return()=>animation.stop();},[hp,fill]);
 return <View style={s.health}><View style={s.healthLabels}><Text verbatim={!mine} numberOfLines={1} style={s.healthName}>{mine?'Bạn':name}</Text><Text style={[s.healthValue,{color:hpColor(hp)}]}>{hp}/100</Text></View><CopyView accessibilityRole="progressbar" accessibilityLabel={mine?'Máu của bạn':'Máu đối thủ'} accessibilityValue={{min:0,max:100,now:hp}} style={s.healthTrack}><Animated.View style={[s.healthFill,{width:WEB?`${hp}%`:'100%',backgroundColor:hpColor(hp)},WEB?({transition:'width 180ms ease-out'} as ViewStyle):{transformOrigin:'left center',transform:[{scaleX:fill}]}]}/></CopyView></View>;
}
function CombatEnergy({v,compact}:{v:V;compact:boolean}){
 const combo=v.run?.combo??0,feedback=v.feedback,gain=feedback.energyDelta??0,feel=comboFeel(combo);
 const chargeNative=useRef(new Animated.Value(1)).current,gainNative=useRef(new Animated.Value(1)).current,blastNative=useRef(new Animated.Value(1)).current,impactNative=useRef(new Animated.Value(1)).current,energyNative=useRef(new Animated.Value(v.energy/100)).current;
 const [trackWidth,setTrackWidth]=useState(0);
 useEffect(()=>{if(WEB||!feedback.id)return;chargeNative.setValue(0);gainNative.setValue(0);const animation=Animated.parallel([Animated.timing(chargeNative,{toValue:1,duration:180,useNativeDriver:true}),Animated.timing(gainNative,{toValue:1,duration:600,useNativeDriver:true})]);animation.start();return()=>animation.stop();},[feedback.id,chargeNative,gainNative]);
 useEffect(()=>{if(WEB)return;const animation=Animated.timing(energyNative,{toValue:v.energy/100,duration:100,useNativeDriver:true});animation.start();return()=>animation.stop();},[v.energy,energyNative]);
 const palette=[colors.ink,'#B49A16','#FF982A','#F04F48','#439CFF','#956AFF'],color=palette[feel.stage];
 const charge=useWebMotion(feedback.id||null,[{transform:'scaleX(.99)'},{transform:'scaleX(1.02)',offset:.35},{transform:'scaleX(1)'}],{duration:180});
 const pop=useWebMotion(feedback.id||null,[{opacity:1,transform:'translateY(4px)'},{opacity:1,offset:.5},{opacity:0,transform:'translateY(-12px)'}],{duration:600});
 const index=v.live.findIndex(p=>p.id===v.myId),shot=v.combatFx.events.some(e=>e.i===index&&e.attack);
 const blast=useWebMotion(shot?v.combatFx.id:null,[{opacity:.85,transform:'translateX(0) scaleX(.4)'},{opacity:0,transform:'translateX(150%) scaleX(2)'}],{duration:260,easing:'ease-out'});
 const impact=useWebMotion(v.combatFx.noticeId??null,[{opacity:0,transform:'translateY(5px) scale(.98)'},{opacity:1,transform:'translateY(0) scale(1.03)',offset:.1},{opacity:1,transform:'scale(1)',offset:.8},{opacity:0}],{duration:1500});
 useEffect(()=>{if(WEB||!shot||!v.combatFx.id)return;blastNative.setValue(0);const animation=Animated.timing(blastNative,{toValue:1,duration:260,easing:Easing.out(Easing.cubic),useNativeDriver:true});animation.start();return()=>animation.stop();},[v.combatFx.id,shot,blastNative]);
 useEffect(()=>{if(WEB||!v.combatFx.noticeId)return;impactNative.setValue(0);const animation=Animated.timing(impactNative,{toValue:1,duration:1500,useNativeDriver:true});animation.start();return()=>animation.stop();},[v.combatFx.noticeId,impactNative]);
 return <View style={[s.energyArea,compact&&{height:78,paddingTop:2,paddingBottom:0}]}>
  <View style={[s.energyLabels,compact&&{height:18}]}><Text style={s.energyLabel}>LỰC · ĐỦ 100 TỰ ĐÁNH</Text><Text style={[s.combo,{color}]}>{combo?`×${combo}`:' '}</Text></View>
  <Animated.View ref={charge} onLayout={e=>setTrackWidth(e.nativeEvent.layout.width)} accessibilityRole="progressbar" accessibilityLabel={t('Năng lượng tấn công')} accessibilityValue={{min:0,max:100,now:v.energy}} style={[s.energyTrack,compact&&{height:10},!WEB&&{transform:[{scaleX:chargeNative.interpolate({inputRange:[0,.35,1],outputRange:[.99,1.02,1]})}]}]}><Animated.View style={[s.energyFill,{width:WEB?`${v.energy}%`:'100%',backgroundColor:color},WEB?({transition:'width 100ms ease-out'} as ViewStyle):{transformOrigin:'left center',transform:[{scaleX:energyNative}]}]}/><Animated.View ref={blast} pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:colors.highlighter,opacity:WEB?0:blastNative.interpolate({inputRange:[0,1],outputRange:[.85,0]})},!WEB&&{transform:[{translateX:blastNative.interpolate({inputRange:[0,1],outputRange:[0,trackWidth*1.5]})},{scaleX:blastNative.interpolate({inputRange:[0,1],outputRange:[.4,2]})}]}]}/></Animated.View>
  <AnimatedText ref={pop} pointerEvents="none" style={[s.gain,{color:gain<0?colors.redPen:colors.tick},!WEB&&{opacity:gainNative.interpolate({inputRange:[0,.5,1],outputRange:[1,1,0]}),transform:[{translateY:gainNative.interpolate({inputRange:[0,1],outputRange:[4,-12]})}]}]}>{gain>0?`+${gain}`:gain<0?`−${-gain}`:''}</AnimatedText>
  <View style={s.impactLane}><AnimatedText ref={impact} accessibilityLiveRegion="polite" pointerEvents="none" numberOfLines={3} style={[s.impact,compact&&{fontSize:12,lineHeight:15},!WEB&&{opacity:impactNative.interpolate({inputRange:[0,.1,.8,1],outputRange:[0,1,1,0]}),transform:[{translateY:impactNative.interpolate({inputRange:[0,.1,1],outputRange:[5,0,0]})},{scale:impactNative.interpolate({inputRange:[0,.1,.8,1],outputRange:[.98,1.03,1,1]})}]}]}>{v.combatFx.text??''}</AnimatedText></View>
 </View>;
}
export function CombatGame({v,onForfeit,desktop,safety}:{v:V;onForfeit:()=>void;desktop?:boolean;safety?:React.ReactNode}){
 const {roomy}=useDesktopSize();
 const run=v.run,{height,width}=useWindowDimensions(),compact=height<(WEB?650:700),landscape=width>height&&height<600;
 useKeyboardKeys(v.press,!desktop||v.phase!=='playing',undefined,v.skip,v.inputVersion);useMusicScene('game');
 useEffect(()=>()=>setMusicIntensity(0),[]);
 const mine=v.live.find(p=>p.id===v.myId),rival=v.live.find(p=>p.id!==v.myId),index=v.live.findIndex(p=>p.id===v.myId);
 const ownFx={...v.combatFx,events:v.combatFx.events.map(e=>({...e,i:e.i===index?0:1}))};
 if(!run)return null;
 const playing=v.phase==='playing',opponent=v.room?.players.find(p=>p.id!==v.myId)?.name??t('Đối thủ');
 const healthBars=<><HealthBar hp={mine?.combat?.hp??100} name="Bạn" mine/><HealthBar hp={rival?.combat?.hp??100} name={opponent}/></>;
 const board=<View style={s.board}>
  <View style={s.questionArea}><QuestionBoard question={run.question} input={v.input} inputStore={v.inputStore} level={run.level} combo={run.combo} feedback={v.feedback} questionKey={`${v.inputVersion}:${run.question.text}`} active={playing} durationMs={budgetMsForD(run.question.d??1.2)} scale={questionScale(!!desktop,roomy)} stableLayout/></View>
  <CombatEnergy v={v} compact={compact}/>
 </View>;
 const skip=<CopyPressable accessibilityRole="button" accessibilityLabel="Bỏ qua câu này, phạt 4 máu" onPress={()=>v.skip({version:v.inputVersion})} disabled={!playing} style={s.skip}><Text style={s.topText}>Bỏ qua · −4 máu{desktop?' · Tab':''}</Text></CopyPressable>;
 return <View style={s.root}>
  <CombatHealthBackground hp={mine?.combat?.hp??100} fx={ownFx} active={playing}/>
  {!WEB&&compact&&!desktop?<View style={s.compactHeader}>
    <CopyPressable onPress={onForfeit} accessibilityRole="button" accessibilityLabel="Bỏ cuộc" style={s.compactQuit}><Text style={s.topText}>←</Text></CopyPressable>
    <View style={[s.healthRow,s.compactHealth]}>{healthBars}</View>{safety}<AudioToggle/>
  </View>:<>
    <View style={s.top}><Pressable onPress={onForfeit} accessibilityRole="button" style={s.quit}><Text style={s.topText}>← Bỏ cuộc</Text></Pressable><Text style={s.title}>Đấu 1v1</Text>{safety}<AudioToggle/></View>
    <View style={s.healthRow}>{healthBars}</View>
  </>}
  {desktop?<View style={s.desktop}>{board}{skip}{!compact&&<Text style={s.keyboard}>0–9 nhập · Delete xóa · Space xóa hết</Text>}</View>:<PlaySurface minimumBoardHeight={landscape?220:compact?220:300} board={board} controls={skip} pad={<NumPad onPress={v.press} inputVersion={v.inputVersion} disabled={!playing}/>}/>}
  {v.phase==='countdown'&&<Countdown value={v.countdown}/>}
 </View>;
}
const s=StyleSheet.create({
 compactHeader:{minHeight:50,flexDirection:'row',alignItems:'center',paddingHorizontal:12,gap:8},compactQuit:{minWidth:44,minHeight:44,justifyContent:'center'},compactHealth:{flex:1,paddingHorizontal:0,paddingBottom:0,gap:10},
 root:{flex:1,minHeight:0,position:'relative'},top:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:16,minHeight:44,gap:12},quit:{minHeight:44,justifyContent:'center'},topText:{fontSize:12,color:colors.inkSoft,fontWeight:'600'},title:{fontSize:13,fontWeight:'800',color:colors.ink},healthRow:{flexDirection:'row',gap:20,paddingHorizontal:22,paddingBottom:5},health:{flex:1,minWidth:0},healthLabels:{flexDirection:'row',alignItems:'center',gap:6,marginBottom:3},healthName:{flex:1,fontSize:12,color:colors.ink,fontWeight:'700'},healthValue:{fontSize:12,fontWeight:'800',...num},healthTrack:{height:7,borderRadius:4,backgroundColor:colors.gridMajor,overflow:'hidden'},healthFill:{height:'100%',borderRadius:4},
 desktop:{flex:1,minHeight:0,alignItems:'center',paddingBottom:4},board:{flex:1,minHeight:0,width:'100%',alignItems:'center'},questionArea:{flex:1,minHeight:0,width:'100%',maxWidth:760},energyArea:{width:'100%',maxWidth:540,paddingHorizontal:22,paddingTop:4,paddingBottom:4,height:92,flexShrink:0},energyLabels:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',height:22},energyLabel:{fontSize:10,fontWeight:'800',color:colors.inkSoft,letterSpacing:.5},combo:{fontSize:17,fontWeight:'900',...num},energyTrack:{height:13,backgroundColor:colors.gridMajor,borderRadius:5,overflow:'hidden'},energyFill:{height:'100%',borderRadius:5},gain:{position:'absolute',left:'46%',top:2,fontSize:13,fontWeight:'800',opacity:0,...num},impactLane:{height:46,justifyContent:'center',paddingTop:3},impact:{fontSize:13,lineHeight:16,fontWeight:'800',textAlign:'center',color:colors.ink,opacity:0,...num},skip:{minHeight:44,alignItems:'center',justifyContent:'center'},keyboard:{fontSize:12,color:colors.inkSoft,marginTop:2}
});
