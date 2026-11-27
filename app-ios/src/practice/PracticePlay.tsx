import {usePracticeTablet,PracticeColumn} from '../components/practiceTablet';
import type {PracticeRunTracker} from './telemetry';
import {useEffect,useState} from 'react';
import {AppState,Modal,ScrollView,StyleSheet,View,useWindowDimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Pressable} from '../i18n/ui';
import {PracticeText as Text} from '../components/practiceTablet';
import {t} from '../i18n/core';
import {MODES} from '../engine/modes';
import type {Key} from '../engine/input';
import type {InputStamp} from '../engine/inputGuard';
import {SKILLS,tierOfD} from '../engine/skills';
import {QuestionBoard} from '../components/QuestionBoard';
import {NumPad} from '../components/NumPad';
import {PlaySurface} from '../components/PlaySurface';
import {GridPaper} from '../components/GridPaper';
import {HeatBackground,HeatBanner} from '../components/HeatBackground';
import {AudioToggle} from '../components/AudioToggle';
import {ProgressTrack} from '../components/live';
import {Kbd,useDesktopSize,useIsDesktop} from '../components/layout';
import {questionScale} from '../components/questionTypography';
import {mobileSoloLayout,desktopSoloLayout} from '../components/soloPlayLayout';
import {useKeyboardKeys,useShortcuts} from '../components/useKeyboardKeys';
import {useMusicScene} from '../audio/useMusicScene';
import {answerFeedback,failureFeedback} from '../audio/feedback';
import {colors,num} from '../theme';
import type {Attempt} from './model';
import {method} from './methods';
import {PracticeSession} from './session';
function Action({children,onPress,primary=false,disabled=false}:{children:React.ReactNode;onPress:()=>void;primary?:boolean;disabled?:boolean}){return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[s.action,primary&&s.primary,disabled&&{opacity:.4}]}><Text style={[s.actionText,primary&&{color:'white'}]}>{children}</Text></Pressable>;}
// Only the time text ticks. Its position and type size follow the real solo HUD.
function Clock({session,big=false}:{session:PracticeSession;big?:boolean}){const[,tick]=useState(0);useEffect(()=>{const timer=setInterval(()=>tick(n=>n+1),100);return()=>clearInterval(timer);},[]);const left=session.softMs-session.ms;return <Text style={[big?s.primaryTime:s.clock,left<0&&{color:colors.redPen}]}>{left<0?'+':''}{(Math.abs(left)/1000).toFixed(1)}s</Text>;}
function DesktopInput({press,skip,disabled,version}:{press:(key:Key,stamp?:InputStamp)=>void;skip:()=>void;disabled:boolean;version:number}){useKeyboardKeys(press,disabled,undefined,skip,version);return null;}
export function PracticePlay({session,tracker,onRows,onDone,onExit,error,onFoundation,onCheckpoint,onPace}:{session:PracticeSession;tracker?:PracticeRunTracker;onRows:(r:Attempt[])=>void;onDone:()=>void;onExit:()=>void;error:string;onFoundation?:()=>void;onCheckpoint:()=>void;onPace:(pace:'train'|'target')=>void}){
 const tablet=usePracticeTablet();
 const {height}=useWindowDimensions(),desktop=useIsDesktop(),{roomy,side}=useDesktopSize();
 const[,render]=useState(0),[steps,setSteps]=useState(false),[options,setOptions]=useState(false);const refresh=()=>render(n=>n+1);
 useMusicScene('game');
 useEffect(()=>()=>{onCheckpoint();tracker?.finish(session.phase==='summary','unmount');},[session]);
 useEffect(()=>{const timer=setInterval(()=>tracker?.checkpoint(),15000);return()=>clearInterval(timer);},[session]);
 useEffect(()=>{const hide=()=>{tracker?.action('pagehide',{reason:'pagehide'});onCheckpoint();};if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('pagehide',hide);return()=>{if(typeof window!=='undefined'&&typeof window.removeEventListener==='function')window.removeEventListener('pagehide',hide);};},[session]);
 const next=()=>{session.next();setSteps(false);if(session.phase==='summary')onDone();else refresh();};
 useEffect(()=>{if(session.phase!=='feedback'||session.help||session.paused)return;const timer=setTimeout(next,180);return()=>clearTimeout(timer);},[session.index,session.phase,session.paused]);
 useEffect(()=>{const pause=()=>{if(session.help){onCheckpoint();return;}if(session.phase==='active'&&!session.paused){session.togglePause();onCheckpoint();refresh();}else if(session.phase==='feedback'){session.paused=true;onCheckpoint();refresh();}};
 const listener=AppState.addEventListener('change',state=>{tracker?.suspend(state!=='active');if(state!=='active')pause();});const hide=()=>{if(typeof document!=='undefined'){tracker?.suspend(document.hidden);if(document.hidden)pause();}};if(typeof document!=='undefined')document.addEventListener('visibilitychange',hide);return()=>{listener.remove();if(typeof document!=='undefined')document.removeEventListener('visibilitychange',hide);};},[session]);
 const commit=(row:Attempt|null,before:number)=>{if(row)onRows([{...row}]);if(session.feedback.id!==before){if(session.feedback.kind==='skip')failureFeedback(session.feedback.prevCombo,'skip');else answerFeedback({ok:session.feedback.kind==='correct',combo:session.combo,prevCombo:session.feedback.prevCombo,milestone:session.feedback.milestone});refresh();}};
 const skip=()=>{const id=session.feedback.id;commit(session.submit(null),id);};
 const press=(key:Key,stamp?:InputStamp)=>{const before=session.feedback.id;commit(session.key(key,stamp?.version??session.inputVersion),before);};
 const blocked=session.phase!=='active'||session.help||session.paused||options;
 useShortcuts({enter:()=>{if(session.input){const id=session.feedback.id;commit(session.submit(session.input),id);}}},!blocked);
 const q=session.question,skill=SKILLS.find(s=>s.id===q.context.skill),question={text:q.q,answer:q.answer,skill:q.context.skill,d:skill?.d??3,diff:tierOfD(skill?.d??3),tower:q.context.tower};
 const help=()=>{session.toggleHelp();setSteps(false);const row=session.rows.find(r=>r.id===session.questionId);if(row)onRows([{...row}]);refresh();};
 const pause=()=>{if(session.phase==='feedback'){session.paused=true;tracker?.action('pause');}else if(!session.help&&!session.paused)session.togglePause();setOptions(true);onCheckpoint();refresh();};
 const resume=()=>{if(session.phase==='feedback'){session.paused=false;tracker?.action('resume');}else if(session.paused)session.togglePause();setOptions(false);refresh();};
 const board=<QuestionBoard practiceTablet={tablet.enabled} question={question} input={session.input} inputStore={session.inputStore} level={question.diff} combo={session.combo} feedback={session.feedback} questionKey={session.questionId} durationMs={session.softMs} startedAt={session.displayStartedAt} active={!blocked} freezeSpeedWhenInactive scale={tablet.enabled?tablet.questionScale:questionScale(desktop,roomy)} onSkip={skip}/>;
 const helpButton=<Pressable accessibilityRole="button" accessibilityLabel="Cách giải" disabled={blocked} onPress={help} style={[s.helpButton,session.wrongTries>=2&&{backgroundColor:colors.highlighter}]}><Text style={s.helpText}>Cách giải</Text></Pressable>;
 const overlay=<Modal transparent visible={session.help||session.paused||options} animationType="fade" onRequestClose={session.help?help:resume}>
  <SafeAreaView style={s.overlay}><View accessibilityViewIsModal accessibilityRole="none" style={[s.sheet,tablet.enabled&&{maxWidth:tablet.width},{maxHeight:Math.max(160,height-48)}]}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.sheetContent}>
   {session.help?<>
    <View style={s.sheetHead}><Text style={s.sheetTitle}>Cách giải</Text><Pressable accessibilityRole="button" accessibilityLabel="Đóng cách giải" onPress={help} style={s.icon}><Text style={s.close}>×</Text></Pressable></View>
    <Text verbatim style={s.solutionQuestion}>{t(q.q)}</Text><Text style={s.tip}>{method(q).tip}</Text>
    {steps&&method(q).steps.map((line,i)=><Text key={i} verbatim style={s.step}>{t(line)}</Text>)}
    {!steps?<Action primary onPress={()=>{tracker?.action('help_steps');setSteps(true);}}>Xem từng bước</Action>:<Action primary onPress={()=>{const row=session.completeAssisted();if(row)onRows([{...row}]);session.retrySimilar();setSteps(false);refresh();}}>Tự làm câu tương tự →</Action>}
   </>:<>
    <Text style={s.sheetTitle}>Đã tạm dừng</Text><Text style={s.tip}>Đồng hồ dừng. Câu này không xác nhận tốc độ.</Text>
    <View style={s.actions}>{(['train','target'] as const).map(pace=><Action key={pace} primary={session.pace===pace} disabled={session.phase!=='active'} onPress={()=>{session.setPace(pace);onPace(pace);refresh();}}>{pace==='train'?'Nhịp tập':'Nhịp mục tiêu'}</Action>)}</View>
    {onFoundation&&session.needsFoundation&&<Action onPress={onFoundation}>Thử bước nền dễ hơn</Action>}
    <Action primary onPress={resume}>Tiếp tục luyện</Action><Action onPress={onExit}>Về góc luyện</Action>
   </>}
  </ScrollView></View></SafeAreaView>
 </Modal>;
 const errorView=!!error&&<View pointerEvents="none" style={s.error}><Text accessibilityRole="alert" style={{color:colors.redPen}}>{error}</Text></View>;
 if(desktop)return <View style={desktopSoloLayout.root}>
  <HeatBackground combo={session.combo} fixed/>{errorView}<DesktopInput press={press} skip={skip} disabled={blocked} version={session.inputVersion}/>
  <View style={desktopSoloLayout.top}><Pressable accessibilityRole="button" accessibilityLabel="Rời lượt luyện" onPress={onExit} style={s.desktopExit}><Text style={s.desktopExitText}>← Thoát</Text></Pressable><Text style={s.desktopMode}>Luyện · {MODES[q.context.mode].name}</Text><View style={s.desktopActions}>{helpButton}<Pressable accessibilityRole="button" accessibilityLabel="Tùy chọn lượt luyện" disabled={session.help} onPress={pause} style={s.icon}><Text style={s.desktopExitText}>Ⅱ</Text></Pressable></View></View>
  <View style={desktopSoloLayout.main}>
   <View style={{width:side}}><Text style={s.primaryLabel}>Mốc câu này</Text><Clock session={session} big/><View style={{marginTop:8}}><ProgressTrack progress={session.index/session.plan.questions.length} height={6}/></View>
    <View style={s.stats}>{[[t('Tiến độ'),`${session.index+1}/${session.plan.questions.length}`],[t('Câu đúng'),String(session.rows.filter(r=>r.status==='correct'&&!r.hint).length)],[t('Câu sai'),String(session.rows.filter(r=>r.status==='wrong').length)]].map(([label,value])=><View key={label} style={s.statRow}><Text style={s.statLabel}>{label}</Text><Text style={s.statValue}>{value}</Text></View>)}</View>
    <Pressable accessibilityRole="button" accessibilityLabel="Tùy chọn lượt luyện" onPress={pause} style={s.pace}><Text style={s.statLabel}>{session.pace==='train'?'Nhịp tập':'Nhịp mục tiêu'} · Ⅱ</Text></Pressable>
   </View>
   <View style={desktopSoloLayout.center}>{board}</View>
   {roomy&&<View style={{width:side}}><Text style={s.feedTitle}>Vừa trả lời</Text>{!session.rows.length&&<Text style={s.statLabel}>Chưa có câu nào.</Text>}{session.rows.slice(-9).reverse().map((row,i)=><View key={row.id} style={[s.feedRow,{opacity:1-i*.09}]}><Text verbatim numberOfLines={1} style={[s.feedQ,row.status!=='correct'&&{color:colors.redPen}]}>{t(row.q)} = {row.typed??'—'}</Text><Text style={[s.feedMark,{color:row.status==='correct'?colors.tick:colors.redPen}]}>{row.status==='correct'?'✓':row.status==='wrong'?'✗':'↷'}</Text></View>)}</View>}
  </View>
  <View style={desktopSoloLayout.legend}><Kbd>0–9</Kbd><Text style={s.legendText}>nhập</Text><Kbd>delete</Kbd><Text style={s.legendText}>xoá một số</Text><Kbd>Space</Kbd><Text style={s.legendText}>xoá hết</Text><Kbd>Tab</Kbd><Text style={s.legendText}>bỏ qua</Text><Text style={s.legendHint}>Gõ đủ số là tự chấm.</Text></View>
  <HeatBanner combo={session.combo} big/>{overlay}
 </View>;
 return <View style={mobileSoloLayout.root}><HeatBackground combo={session.combo}/><GridPaper/>{errorView}<SafeAreaView style={mobileSoloLayout.safe} edges={['top','bottom']}><PracticeColumn contentsWhenDisabled style={[{flex:1,minHeight:0},tablet.enabled&&{paddingTop:tablet.short?12:24,paddingBottom:tablet.short?12:26}]}>
  <View style={mobileSoloLayout.topBar}><View style={s.actions}><Pressable accessibilityRole="button" accessibilityLabel="Rời lượt luyện" onPress={onExit} style={s.icon}><Text style={s.back}>←</Text></Pressable>{helpButton}</View><Text numberOfLines={1} adjustsFontSizeToFit style={s.headline}>Luyện · {session.index+1}/{session.plan.questions.length}</Text><Pressable accessibilityRole="button" accessibilityLabel="Tùy chọn lượt luyện" disabled={session.help} onPress={pause} style={s.timeButton}><Clock session={session}/></Pressable><AudioToggle/></View>
  <View style={mobileSoloLayout.trackWrap}><ProgressTrack progress={session.index/session.plan.questions.length}/></View>
  <PlaySurface board={board} pad={<NumPad practiceTablet={tablet.enabled?tablet:undefined} inputVersion={session.inputVersion} disabled={blocked} onSkip={skip} onPress={press}/>}/>
 </PracticeColumn></SafeAreaView><HeatBanner combo={session.combo}/>{overlay}</View>;
}
const s=StyleSheet.create({
 icon:{width:44,height:44,alignItems:'center',justifyContent:'center'},back:{fontSize:20,fontWeight:'600',color:colors.inkSoft},headline:{flex:1,minWidth:0,textAlign:'center',fontSize:18,fontWeight:'800',color:colors.ink,...num},clock:{fontSize:16,fontWeight:'700',color:colors.ink,minWidth:56,textAlign:'right',...num},timeButton:{minWidth:56,minHeight:44,justifyContent:'center'},actions:{flexDirection:'row',alignItems:'center'},helpButton:{height:44,paddingHorizontal:7,justifyContent:'center',borderRadius:8},helpText:{fontSize:13,fontWeight:'600',color:colors.inkSoft},action:{minHeight:44,justifyContent:'center',alignItems:'center',borderWidth:1,borderColor:colors.gridMajor,borderRadius:10,paddingHorizontal:14,paddingVertical:10,backgroundColor:'white'},primary:{backgroundColor:colors.ink,borderColor:colors.ink},actionText:{fontSize:14,fontWeight:'800',color:colors.ink,textAlign:'center'},overlay:{flex:1,justifyContent:'center',alignItems:'center',padding:16,backgroundColor:'rgba(28,42,74,.28)'},sheet:{width:'100%',maxWidth:560,backgroundColor:'white',borderWidth:1,borderColor:colors.gridMajor,borderRadius:16},sheetContent:{padding:20,gap:16},sheetHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},sheetTitle:{fontSize:20,fontWeight:'800',color:colors.ink},solutionQuestion:{fontSize:28,lineHeight:38,fontWeight:'800',color:colors.ink},close:{fontSize:24,fontWeight:'700',color:colors.ink},tip:{fontSize:15,lineHeight:23,color:colors.inkSoft},step:{fontSize:22,lineHeight:30,fontWeight:'800',color:colors.ink},error:{position:'absolute',top:52,left:16,right:16,zIndex:10,backgroundColor:colors.paper,padding:8},
 desktopExit:{width:120,minHeight:44,justifyContent:'center',paddingHorizontal:10},desktopExitText:{fontSize:16,fontWeight:'600',color:colors.inkSoft},desktopMode:{fontSize:18,fontWeight:'800',color:colors.ink},desktopActions:{width:120,flexDirection:'row',alignItems:'center',justifyContent:'flex-end'},primaryLabel:{fontSize:14,fontWeight:'600',color:colors.inkSoft},primaryTime:{fontSize:52,fontWeight:'900',color:colors.ink,letterSpacing:-1,...num},stats:{marginTop:24,borderTopWidth:2,borderColor:colors.ink},statRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',height:44,borderBottomWidth:StyleSheet.hairlineWidth,borderColor:colors.inkSoft},statLabel:{fontSize:15,color:colors.inkSoft},statValue:{fontSize:18,fontWeight:'800',color:colors.ink,...num},pace:{minHeight:44,justifyContent:'center'},feedTitle:{fontSize:14,fontWeight:'600',color:colors.inkSoft,marginBottom:8},feedRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',height:38,borderBottomWidth:StyleSheet.hairlineWidth,borderColor:colors.gridMajor},feedQ:{fontSize:17,fontWeight:'700',color:colors.ink,flex:1,...num},feedMark:{fontSize:17,fontWeight:'900',marginLeft:8},legendText:{fontSize:14,color:colors.ink,marginRight:10},legendHint:{fontSize:14,color:colors.inkSoft,marginLeft:8},
});
