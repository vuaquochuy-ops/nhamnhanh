import {usePracticeTablet,PracticeColumn} from '../components/practiceTablet';
import {feedbackLabel} from './operationFlow';
import {useEffect} from 'react';
import {play} from '../audio/sounds';
import {haptic} from '../audio/haptics';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { Text, Pressable } from './localized/ui';
import {QuestionBoard} from '../components/QuestionBoard';
import {PlaySurface} from '../components/PlaySurface';
import {NumPad} from '../components/NumPad';
import {ProgressTrack} from '../components/live';
import {AudioToggle} from '../components/AudioToggle';
import {mobileSoloLayout,desktopSoloLayout} from '../components/soloPlayLayout';
import {useDesktopSize,useIsDesktop} from '../components/layout';
import {questionScale} from '../components/questionTypography';
import {useKeyboardKeys} from '../components/useKeyboardKeys';
import {colors} from '../theme';
import type {Key} from '../engine/input';
import type {InputStamp} from '../engine/inputGuard';
import type {OperationSessionView} from './operationTypes';
export const duration=(ms:number)=>`${(ms/1000).toLocaleString('vi-VN',{maximumFractionDigits:2})}`;
function HardwareInput({press,disabled,version}:{press:(key:Key,stamp?:InputStamp)=>void;disabled:boolean;version:number}){useKeyboardKeys(press,disabled,undefined,undefined,version);return null;}
export function OperationPlay({session,title,press,blocked,input,clockStarted,onLeave,onPause}:{session:OperationSessionView;title:string;press:(key:Key,stamp?:InputStamp)=>void;blocked:boolean;input:string;clockStarted:number;onLeave:()=>void;onPause:()=>void}){
 const tablet=usePracticeTablet();
 const desktop=useIsDesktop(),{roomy,side}=useDesktopSize(),q=session.question,stage=session.stages[session.stageIndex];
 const feedback=session.feedback,responding=session.phase==='feedback';
 useEffect(()=>{if(!responding||!feedback)return;play(feedback.correct?'correct0':'wrong');haptic(feedback.qualified?'success':feedback.correct?'warning':'error');},[responding,session.revision]);
 const label=feedbackLabel(feedback);
 const board=q&&session.phase!=='ready'?<QuestionBoard practiceTablet={tablet.enabled} question={{text:q.prompt,answer:0,diff:1}} answerLength={q.slots} missingAnswer={q.prompt.includes('?')} input={input} level={1} combo={0} feedback={{id:responding?session.revision:0,kind:responding?(feedback?.correct?'correct':'wrong'):'none',advanced:responding,prevCombo:0,milestone:false,points:0,tier:-1,pop:null}} practiceFeedback={responding?{text:label,positive:feedback?.qualified===true}:undefined} benchmarkMs={q.targetMs} scale={tablet.enabled?tablet.questionScale:questionScale(desktop,roomy)} questionKey={q.id} active={!blocked} durationMs={q.budgetMs} startedAt={clockStarted} freezeSpeedWhenInactive/>:<ActivityIndicator style={{flex:1}} color={colors.ink}/>;
 const back=<Pressable accessibilityRole="button" accessibilityLabel="Lưu và về luyện tập" onPress={onLeave} style={s.touch}><Text style={s.back}>←</Text></Pressable>;
 const pause=<Pressable accessibilityRole="button" accessibilityLabel="Tạm dừng bài luyện" disabled={blocked} onPress={onPause} style={s.touch}><Text style={s.small}>Tạm dừng</Text></Pressable>;
 if(desktop)return <View style={desktopSoloLayout.root}>
  <HardwareInput press={press} disabled={blocked} version={session.revision}/>
  <View style={desktopSoloLayout.top}>{back}<Text style={s.title}>{title} · {stage.title}</Text>{pause}</View>
  <View style={desktopSoloLayout.main}>
   <View style={{width:side,gap:16}}><Text style={s.small}>Bước {session.stageIndex+1}/{session.stages.length}</Text><Text style={s.big}>{Math.min(session.index+1,20)}<Text style={s.small}>/20 câu</Text></Text><ProgressTrack progress={session.index/20} height={6}/><Text style={s.small}>Mục tiêu: 18 câu đúng và đủ nhanh</Text><Text style={s.small}>Đã đạt: {session.positions.filter(x=>x==='qualified').length} câu</Text></View>
   <View style={desktopSoloLayout.center}>{board}</View>
   {roomy&&<View style={{width:side,gap:12}}><Text style={s.small}>Cách làm và các câu cần cải thiện sẽ hiện sau bài.</Text></View>}
  </View>
  <View style={desktopSoloLayout.legend}><Text style={s.small}>0–9 nhập · Delete xoá một số · Space xoá hết · Gõ đủ số, đáp án tự chấm.</Text></View>
 </View>;
 return <PracticeColumn style={[mobileSoloLayout.safe,tablet.enabled&&{paddingTop:tablet.short?12:24,paddingBottom:tablet.short?12:26}]}>
  <View style={mobileSoloLayout.topBar}>{back}<Text style={s.title} numberOfLines={1}>{title}</Text>{pause}<AudioToggle/></View>
  <View style={mobileSoloLayout.trackWrap}><View style={s.meta}><Text style={[s.small,{flex:1,fontSize:12}]} numberOfLines={1}>{stage.title} · {session.stageIndex+1}/{session.stages.length}</Text><Text style={[s.small,{fontSize:12}]}>Câu {Math.min(session.index+1,20)}/20 · Đạt {session.positions.filter(x=>x==='qualified').length}/18</Text></View><ProgressTrack progress={session.index/20}/></View>
  <PlaySurface board={board} pad={<><NumPad practiceTablet={tablet.enabled?tablet:undefined} onPress={press} inputVersion={session.revision} disabled={blocked}/><Text style={s.hint}>Gõ đủ số, đáp án tự chấm.</Text></>}/>
 </PracticeColumn>;
}
const s=StyleSheet.create({touch:{minWidth:44,minHeight:44,justifyContent:'center',paddingHorizontal:8},back:{fontSize:26,color:colors.ink},title:{fontSize:17,fontWeight:'800',color:colors.ink,flexShrink:1},meta:{flexDirection:'row',justifyContent:'space-between',gap:8,paddingBottom:8},small:{fontSize:14,lineHeight:20,color:colors.inkSoft},big:{fontSize:52,fontWeight:'900',color:colors.ink},hint:{fontSize:12,color:colors.inkSoft,textAlign:'center',paddingBottom:6}});
