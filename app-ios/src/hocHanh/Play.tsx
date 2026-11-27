import {useMemo,useRef,useState} from 'react';
import {View,StyleSheet,useWindowDimensions,Platform} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Pressable,Text} from '../i18n/ui';
import {QuestionBoard} from '../components/QuestionBoard';
import {NumPad} from '../components/NumPad';
import {Countdown} from '../components/Countdown';
import {PlaySurface} from '../components/PlaySurface';
import {GridPaper} from '../components/GridPaper';
import {AudioToggle} from '../components/AudioToggle';
import {HeatBackground} from '../components/HeatBackground';
import {colors} from '../theme';
import {useAttempt} from './useAttempt';
import {inputNow} from '../engine/inputGuard';
import {nativeColors} from '../native/palette';
const NATIVE=Platform.OS!=='web';
import {fitNativeQuestion} from './nativeQuestionFit';
import {nativeQuestionFontSize} from '../components/questionTypography';
import {usePencilPreference} from '../pencil/preference';
import {PencilAnswer} from '../pencil/PencilAnswer';
import {failedAlready} from './config';
import {GoalBar,HHBack,u} from './ui';
import {useLanguage} from '../i18n/store';
import {hocHanhText} from './i18n';
import type {Submission,Ticket} from './types';
/** Bảng độ rộng chữ theo nền tảng: app dùng Platform.OS, web đoán theo userAgent. */
const fontPlatform=():'android'|'ios'=>Platform.OS==='android'?'android':Platform.OS==='ios'?'ios':typeof navigator!=='undefined'&&/Android/i.test(navigator.userAgent??'')?'android':'ios';
/** Màn chơi Học Hành: khung 20 ô riêng của Học Hành, còn vùng câu hỏi/bàn phím/hiệu ứng dùng nguyên lõi chơi đơn (Cháy Não, Leo Tháp). Port từ web 229b326. */
export function HocHanhPlay({ticket,onFinish}:{ticket:Ticket;onFinish:(s:Submission)=>void}){
 const g=useAttempt(ticket,onFinish),counted=g.rows.filter((a,i)=>a.action==='answer'&&Number(a.typed)===g.questions[i].answer&&a.answeredMs-a.shownMs<g.questions[i].budgetMs).length,missed=g.rows.length-counted,failed=failedAlready(missed,ticket.N),playing=g.phase==='playing',viewport=useWindowDimensions(),width=viewport.width,T=hocHanhText(useLanguage().language);
 const restart=()=>g.finish('restart');
 // iPad + đã chọn Apple Pencil + mô hình sẵn sàng: viết đáp án như chơi đơn. Chốt một lần mỗi màn; tải muộn không đổi cách nhập giữa chừng (QA 40 #6, Huy: 1.0.2 thêm bút cho Học Hành).
 const pencil=usePencilPreference(),[writing,setWriting]=useState(()=>pencil.available&&pencil.ready&&pencil.mode==='pencil'),writingActive=useRef(writing);writingActive.current=writing;
 // Lúc đếm 3-2-1 và khi lượt đã dừng (đang lấy đề Chơi lại) để trống khu phép tính: phép tính cũ/mới không đổi chỗ dưới lớp số đếm mờ (QA 39 #2).
 const hideBoard=g.phase==='countdown'||g.phase==='done';
 const question=useMemo(()=>({text:g.question.text,answer:g.question.answer,diff:1 as const}),[g.question]);
 // App: cùng trần chữ với chơi đơn (iPhone cao 72, iPad 96 — nativeQuestionFontSize); web giữ 64 như bản web (QA 40 #4, Huy: phép tính Học Hành nhỏ hơn chế độ thường).
 const maxFont=Platform.OS==='web'?64:nativeQuestionFontSize(0,viewport);
 const font=useMemo(()=>fitNativeQuestion(g.question.text,Math.min(width,650)-48,maxFont,fontPlatform()).font,[g.question,width,maxFont]);
 return <View style={u.root}><HeatBackground combo={g.combo}/><GridPaper always/><SafeAreaView style={{flex:1,minHeight:0}} edges={['top','bottom']}>
  <View style={{flex:1,minHeight:0,width:'100%',maxWidth:width>=1024?650:undefined,alignSelf:'center'}}>
   <View style={[u.between,{height:48,paddingHorizontal:8}]}><View style={u.row}><HHBack label="Thoát Học Hành" onPress={()=>g.finish('quit')}/><Pressable accessibilityRole="button" disabled={g.phase==='countdown'} onPress={restart} style={[{minHeight:44,paddingHorizontal:8,justifyContent:'center',borderRadius:8},failed&&{backgroundColor:colors.redPen}]}><Text style={{fontSize:12,fontWeight:'800',color:failed?'white':colors.inkSoft}}>{failed?'Đã trượt · Chơi lại':'Chơi lại'}</Text></Pressable></View><Text style={[u.body,{fontSize:16}]}>Câu {Math.min(g.index+1,ticket.N)}/{ticket.N}</Text><AudioToggle/></View>
   <GoalBar n={ticket.N} counted={counted} missed={missed}/>
   {/* onSkip luôn có (không bật/tắt theo pha) để nút Bỏ qua không làm phép tính nhảy lên xuống mỗi lần chuyển câu. App: Bỏ qua nằm ở hàng điều khiển cố định trên bàn phím như chơi đơn — trong khung câu thì bị bàn phím che nửa trên iPhone (QA 40). */}
   <PlaySurface board={<View style={{flex:1,minHeight:0,opacity:hideBoard?0:1}}><QuestionBoard hideDifficulty question={question} input={g.input} level={1} combo={g.combo} feedback={g.feedback} active={playing} durationMs={g.question.budgetMs} startedAt={g.questionAt||undefined} questionKey={`${ticket.ticketId}:${g.index}`} timeoutLoss quickNgu freezeSpeedWhenInactive onSkip={NATIVE?undefined:g.skip} promptLabel={T.promptLabel(g.question.nacId,g.question.promptLabel)??undefined} questionFontOverride={writing?undefined:font} answerSurface={writing?(q,fontSize)=><PencilAnswer question={q} questionFontSize={fontSize} version={g.inputVersion} answerLength={String(g.question.answer).length} enabled={playing} onAnswer={(text,stamp)=>{if(writingActive.current)g.submitWritten(text,stamp);}} onBegin={stamp=>{if(writingActive.current)g.beginWritten(stamp);}}/>:undefined}/></View>} controls={NATIVE?<View style={{height:48,flexDirection:'row',alignItems:'center',justifyContent:writing?'space-between':'flex-end',paddingHorizontal:12}}>{writing&&<Pressable accessibilityRole="button" accessibilityLabel="Chuyển sang bàn phím số" onPress={()=>{writingActive.current=false;setWriting(false);g.press('clear',{version:g.inputVersion,at:inputNow()});}} style={{minHeight:44,justifyContent:'center'}}><Text style={{fontSize:13,fontWeight:'700',color:colors.inkSoft}}>⌨ Dùng bàn phím</Text></Pressable>}<Pressable accessibilityRole="button" accessibilityLabel="Bỏ qua câu này" disabled={!playing} onPress={()=>g.skip()} style={({pressed})=>[{height:44,paddingHorizontal:14,borderRadius:15,borderWidth:1,borderColor:nativeColors.line,backgroundColor:pressed?colors.keyPressed:nativeColors.surface,justifyContent:'center'},!playing&&{opacity:.45}]}><Text style={{fontSize:13,fontWeight:'700',color:colors.inkSoft}}>Bỏ qua</Text></Pressable></View>:undefined} pad={writing?null:<NumPad inputVersion={g.inputVersion} onPress={g.press} onSkip={g.skip} disabled={!playing}/>}/>
  </View>
 </SafeAreaView>{g.phase==='countdown'&&<View style={StyleSheet.absoluteFill}><Countdown value={g.countdown}/></View>}</View>;
}
