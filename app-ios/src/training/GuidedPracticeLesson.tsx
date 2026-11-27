import {useLanguage} from '../i18n/store';
import {practiceText} from './localized/text';
import {useEffect,useRef,useState} from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text, Pressable } from './localized/ui';
import {QuestionBoard} from '../components/QuestionBoard';
import {NumPad} from '../components/NumPad';
import {PlaySurface} from '../components/PlaySurface';
import {useKeyboardKeys} from '../components/useKeyboardKeys';
import {applyKey,type Key} from '../engine/input';
import {colors} from '../theme';

/** The teaching interaction uses the same board, keypad and shortcuts as play. */
export function GuidedPracticeLesson({prompt,steps,values,onFinish,onRead}:{prompt:string;steps:string[];values:number[];onFinish:()=>void;onRead:()=>void}) {
 const {language}=useLanguage();
 const {width}=useWindowDimensions(),desktop=width>=1000;
 const [step,setStep]=useState(0),[input,setInput]=useState(''),[wrong,setWrong]=useState(false);
 const typed=useRef('');
 const expected=values[step],complete=step>=steps.length;
 useEffect(()=>{typed.current='';setInput('');setWrong(false);},[step]);
 const press=(key:Key)=>{
  if(complete)return;
  const next=applyKey(typed.current,key,String(expected).length),value=next.submit??next.input;
  typed.current=value;setInput(value);setWrong(false);
  if(next.submit!==null){
   if(Number(value)===expected){setStep(n=>n+1);typed.current='';setInput('');}
   else {setWrong(true);typed.current='';setInput('');}
  }
 };
 useKeyboardKeys(press,!desktop||complete,undefined,onFinish,step);
 const board=<View style={[s.card,{marginHorizontal:desktop?136:16,flex:1,minHeight:260}]}>
  <Text style={s.badge}>{complete?'Đã làm được từng bước':'Đang làm quen'}</Text>
  <Text style={s.whole}>Giải câu {prompt}</Text>
  <View style={s.divider}/>
  {steps.slice(0,step).map((line,i)=><Text key={i} style={s.carried}>✓ {line}</Text>)}
  {complete?<View style={{flex:1,justifyContent:'center',gap:16}}><Text style={s.whole}>Giờ tự làm nhé</Text><Text style={s.note}>Tiếp theo là câu mới cùng kiểu, không có gợi ý.</Text><Pressable accessibilityRole="button" onPress={onFinish} style={s.action}><Text style={s.actionText}>Làm câu mới →</Text></Pressable></View>:<>
   <Text style={s.instruction}>Bước {step+1}/{steps.length}</Text>
   <QuestionBoard practice question={{text:practiceText(steps[step].replace(/ = [^=]+$/,''),language),answer:0,diff:1}} answerLength={String(expected).length} input={input} level={1} combo={0} feedback={{id:0,kind:'none',prevCombo:0,milestone:false,points:0,tier:-1,pop:null}} scale={desktop?1.1:0.6} active/>
   {wrong&&<Text accessibilityRole="alert" style={s.error}>Thử lại: {steps[step]}</Text>}
  </>}
 </View>;
 const controls=<View style={s.controls}><Pressable accessibilityRole="button" onPress={onRead} style={s.secondary}><Text style={s.actionText}>Xem cách nhẩm</Text></Pressable><Pressable accessibilityRole="button" onPress={onFinish} style={s.secondary}><Text style={s.actionText}>Tự làm câu mới →</Text></Pressable></View>;
 return <View style={{flex:1,minHeight:0,paddingTop:16}}>{desktop?<>{board}{controls}<Text style={[s.note,{textAlign:'center',padding:20}]}>0–9 nhập · Delete xoá một số · Space xoá hết</Text></>:<PlaySurface minimumBoardHeight={260} board={board} controls={controls} pad={<NumPad maxKeyHeight={54} onPress={press} inputVersion={step} disabled={complete} onSkip={onFinish}/>}/>}</View>;
}
const s=StyleSheet.create({card:{backgroundColor:'#fff',borderRadius:16,borderWidth:1,borderTopWidth:5,borderColor:colors.gridMajor,borderTopColor:colors.highlighter,padding:16,gap:12},badge:{backgroundColor:colors.highlighter,color:colors.ink,fontSize:15,fontWeight:'700',padding:8,alignSelf:'flex-start',borderRadius:6},whole:{fontSize:24,lineHeight:32,fontWeight:'700',color:colors.ink,textAlign:'center',marginTop:12},divider:{height:1,backgroundColor:colors.gridMajor,marginVertical:8},instruction:{fontSize:16,lineHeight:24,color:colors.inkSoft,textAlign:'center'},carried:{fontSize:16,lineHeight:24,color:colors.tick,textAlign:'center'},error:{fontSize:16,lineHeight:24,color:colors.redPen},controls:{flexDirection:'row',gap:12,padding:16},secondary:{flex:1,borderWidth:1,borderColor:colors.ink,borderRadius:9,padding:12,minHeight:44,alignItems:'center'},action:{borderWidth:1,borderBottomWidth:3,borderColor:colors.ink,borderRadius:9,padding:12,minHeight:48,backgroundColor:colors.highlighter},actionText:{fontSize:16,fontWeight:'700',color:colors.ink,textAlign:'center'},note:{fontSize:14,lineHeight:21,color:colors.inkSoft}});
