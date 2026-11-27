import { Pressable, View } from 'react-native';
import {t} from '../i18n/core';
import {localeTag} from '../i18n/core';
import { Pressable as CopyPressable, Text } from '../i18n/ui';
import { StyleSheet, useWindowDimensions } from 'react-native';
import {AudioToggle} from '../components/AudioToggle';
import {LiveTime} from '../components/live';
import {PenaltyTicker} from '../components/PenaltyTicker';
import type {BoardFeedback} from '../components/QuestionBoard';
import {MODES,type ModeId} from '../engine/modes';
import {colors,num} from '../theme';
import {NativeIcon,nativeColors} from './NativeChrome';

/** Same arena materials as Home; live clocks stay isolated from the question/input tree. */
export function NativeGameHeader({mode,tier,correct,target,score,playing,getElapsed,durationMs,feedback,record,onQuit,onRestart}:{
 mode:ModeId;tier?:number;correct:number;target:number;score:number;playing:boolean;
 getElapsed:()=>number;durationMs?:number;feedback:BoardFeedback;record:boolean;onQuit:()=>void;onRestart:()=>void;
}){
 // Keep the approved progress/time card; only short screens need a single-row HUD.
 const {width,height}=useWindowDimensions();
 const compact=height<700;
 const phone=width<768;
 if(compact)return <View style={s.smallHeader}>
  <CopyPressable accessibilityRole="button" accessibilityLabel={mode==='zen'?'Kết thúc ván':'Thoát về màn hình chính'} onPress={onQuit} style={s.iconButton}><NativeIcon name="back" size={20}/></CopyPressable>
  <View style={s.identity}><Text numberOfLines={1} adjustsFontSizeToFit style={s.smallTitle}>{mode==='zen'?'Leo Tháp':MODES[mode].name}</Text><Text style={[s.smallValue,record&&s.record]}>{mode==='sprint'?`${correct}/${target}${tier?` · ${t('B{0}',{'0':tier})}`:''}`:score.toLocaleString(localeTag())}</Text></View>
  <View style={s.time}><LiveTime active={playing} getElapsed={getElapsed} kind={mode==='blitz'?'left':'up'} durationMs={durationMs} short={mode==='blitz'} style={s.smallClock}/><PenaltyTicker feedback={feedback}/></View>
  <CopyPressable accessibilityRole="button" accessibilityLabel="Chơi lại ngay" accessibilityState={{disabled:!playing}} disabled={!playing} onPress={onRestart} style={[s.iconButton,!playing&&s.disabled]}><NativeIcon name="refresh" size={18}/></CopyPressable><AudioToggle/>
 </View>;
 return <View style={[s.header,phone&&s.phoneHeader]}>
  <View style={s.top}>
   <CopyPressable accessibilityRole="button" accessibilityLabel={mode==='zen'?'Kết thúc ván':'Thoát về màn hình chính'} onPress={onQuit} style={({pressed})=>[s.iconButton,pressed&&s.pressed]}><NativeIcon name="back" size={20}/></CopyPressable>
   <View style={s.identity}><Text style={s.title}>{mode==='zen'?'Leo Tháp':MODES[mode].name}</Text><Text style={s.subtitle}>{mode==='sprint'?`${t(String(tier?`Bậc ${tier} · `:''))}${target} câu`:mode==='blitz'?'60 giây · Giữ combo':'3 tim · Leo tới đâu, nhẩm tới đó'}</Text></View>
   <CopyPressable accessibilityRole="button" accessibilityLabel="Chơi lại ngay" accessibilityState={{disabled:!playing}} disabled={!playing} onPress={onRestart} style={({pressed})=>[s.iconButton,!playing&&s.disabled,pressed&&s.pressed]}><NativeIcon name="refresh" size={19}/></CopyPressable>
   <AudioToggle/>
  </View>
  <View style={[s.stats,phone&&s.statsPhone]}>
   <View><Text style={s.label}>{mode==='sprint'?'ĐÃ NHẨM':mode==='blitz'?'ĐIỂM':'ĐIỂM TẦNG'}</Text><Text style={[s.value,record&&s.record]}>{mode==='sprint'?<>{correct}<Text style={s.target}> / {target}</Text></>:score.toLocaleString(localeTag())}</Text></View>
   <View style={s.time}><Text style={s.label}>{mode==='blitz'?'CÒN LẠI':'THỜI GIAN'}</Text><LiveTime active={playing} getElapsed={getElapsed} kind={mode==='blitz'?'left':'up'} durationMs={durationMs} short={mode==='blitz'} style={s.clock}/><PenaltyTicker feedback={feedback}/></View>
  </View>
 </View>;
}
const s=StyleSheet.create({
 header:{paddingHorizontal:20,paddingTop:4,paddingBottom:10},phoneHeader:{paddingBottom:6},top:{flexDirection:'row',alignItems:'center',gap:7},
 iconButton:{height:44,width:44,alignItems:'center',justifyContent:'center',borderRadius:14,backgroundColor:nativeColors.surface,borderWidth:1,borderColor:nativeColors.line},pressed:{opacity:.65},disabled:{opacity:.4},
 identity:{flex:1,minWidth:0,paddingLeft:4},title:{fontSize:18,fontWeight:'800',color:colors.ink,letterSpacing:-.5},subtitle:{fontSize:11,lineHeight:16,color:colors.inkSoft},
 stats:{marginTop:12,paddingVertical:11,paddingHorizontal:16,borderRadius:20,borderWidth:1,borderColor:nativeColors.line,backgroundColor:nativeColors.surface,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},statsPhone:{marginTop:6,paddingVertical:6},
 label:{fontSize:10,lineHeight:15,fontWeight:'700',letterSpacing:1,color:colors.inkSoft},value:{fontSize:28,lineHeight:33,fontWeight:'800',letterSpacing:-1,color:colors.ink,...num},target:{fontSize:17,fontWeight:'600',letterSpacing:0,color:colors.inkSoft},
 time:{alignItems:'flex-end'},clock:{fontSize:26,lineHeight:33,fontWeight:'800',letterSpacing:-.7,color:colors.ink,...num},record:{color:colors.redPen},
 smallHeader:{paddingHorizontal:14,paddingBottom:6,flexDirection:'row',alignItems:'center',gap:4},smallTitle:{fontSize:13,fontWeight:'800',color:colors.ink},smallValue:{fontSize:12,fontWeight:'700',color:colors.inkSoft,...num},smallClock:{fontSize:20,fontWeight:'800',letterSpacing:-.7,color:colors.ink,...num},
});
