import {t} from '../i18n/core';
import {useLanguage} from '../i18n/store';
import { View } from 'react-native';
import { Pressable as CopyPressable, Text } from '../i18n/ui';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import Svg,{Path} from 'react-native-svg';
import { AppState, StyleSheet } from 'react-native';
import {colors} from '../theme';
import {PencilCanvas} from './native';
import {completeWrittenAnswer,numericInk,writtenSettleMs} from './recognition';
import type {InputStamp} from '../engine/inputGuard';
import type {InkEvent,RecognitionEvent} from './types';
import {pencilControlLayout} from './layout';
interface Props {version:number;answerLength:number;enabled:boolean;question?:ReactNode;questionFontSize?:number;onAnswer:(text:string,stamp:InputStamp)=>void;onBegin:(stamp:InputStamp)=>void}
export function PencilAnswer({version,answerLength,enabled,onAnswer,onBegin,question,questionFontSize=64}:Props){
  useLanguage();
  const [clearVersion,setClear]=useState(0),[status,setStatus]=useState('');
  const [hasInk,setHasInk]=useState(false),[writing,setWriting]=useState(false);
  const layout=pencilControlLayout(questionFontSize);
  const current=useRef({version,enabled,onAnswer,onBegin,answerLength});current.current={version,enabled,onAnswer,onBegin,answerLength};
  const latestRevision=useRef(-1),submitted=useRef(''),alive=useRef(true);
  const clearEpoch=useRef(0);
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
  useEffect(()=>{latestRevision.current=-1;submitted.current='';setHasInk(false);setStatus('');if(!enabled)setWriting(false);},[version,enabled]);
  useEffect(()=>{const sub=AppState.addEventListener('change',()=>{clearEpoch.current++;latestRevision.current=-1;setClear(clearEpoch.current);setHasInk(false);setStatus('Viết lại đáp án');});return()=>sub.remove();},[]);
  // The native clear may wait for tool-up. Show the empty canvas only on its ack.
  const clear=()=>{clearEpoch.current++;latestRevision.current=-1;setClear(clearEpoch.current);submitted.current='';};
  const ink=({nativeEvent:e}:{nativeEvent:InkEvent})=>{
    if(!alive.current||!current.current.enabled||e.version!==current.current.version||e.clearVersion!==clearEpoch.current||e.revision<latestRevision.current)return;
    latestRevision.current=e.revision;
    if(e.status==='cleared'||e.status==='reset'){
      submitted.current='';setWriting(false);setHasInk(false);setStatus(e.status==='cleared'?'Đã xóa · viết lại':'');return;
    }
    if(e.status==='recognizing'){setWriting(false);setHasInk(true);setStatus('Đang nhận dạng…');return;}
    setWriting(true);setHasInk(true);setStatus('');current.current.onBegin({version:e.version});
  };
  const recognize=({nativeEvent:e}:{nativeEvent:RecognitionEvent})=>{
    const c=current.current;if(!alive.current||!c.enabled||e.version!==c.version||e.clearVersion!==clearEpoch.current||e.revision<latestRevision.current||AppState.currentState!=='active')return;
    latestRevision.current=e.revision;const id=e.version+':'+e.revision;if(submitted.current===id)return;
    setWriting(false);
    const value=numericInk(e.text);
    // Native has already cleared unreadable ink at tool-up. Never enqueue a JS clear:
    // it could arrive after the next Pencil stroke and erase the fresh attempt.
    if(e.status==='unreadable'){setHasInk(false);setStatus('Chưa đọc được · viết lại nhé');return;}
    if(e.status==='pending'&&value!==null){setStatus(`Đang đọc: ${value} · viết tiếp`);return;}
    if(e.status!=='recognized'||value===null){setStatus('Chưa nhận dạng được · thử lại hoặc dùng bàn phím');return;}
    if(completeWrittenAnswer(value,c.answerLength)===null){setStatus(`Đang đọc: ${value} · viết tiếp`);return;}
    submitted.current=id;setStatus(`Đã đọc: ${value}`);c.onAnswer(value,{version:e.version});
  };
  return <View pointerEvents="box-none" style={[s.root,{height:layout.height}]}>
    <View style={[s.row,{height:layout.paperHeight}]} pointerEvents="box-none">
      <View pointerEvents="none" style={[s.equation,{paddingRight:layout.equalsWidth+questionFontSize*0.3}]}>
        {question}
        <Text testID="pencil-equals" style={[s.equals,{width:layout.equalsWidth,top:layout.equalsTop,fontSize:questionFontSize,lineHeight:layout.lineHeight,letterSpacing:-questionFontSize/64}]}>=</Text>
      </View>
    <View style={[s.paper,{height:layout.paperHeight}]}>
      <View pointerEvents="none" style={[s.baseline,{bottom:layout.baselineBottom}]}/>
      <PencilCanvas canvasLabel={t('Vùng viết đáp án bằng Apple Pencil')} questionVersion={version} clearVersion={clearVersion} enabled={enabled} inkColor={colors.ink} settleMs={writtenSettleMs(answerLength)} completionDigitCount={answerLength>=3?answerLength:0} style={s.canvas} onRecognition={recognize} onInk={ink}/>
      {enabled&&!hasInk&&!writing&&<Text testID="pencil-hint" pointerEvents="none" style={[s.hint,{bottom:layout.hintBottom}]}>Viết ở đây</Text>}
    </View>
    </View>
    <CopyPressable testID="pencil-clear" accessibilityRole="button" accessibilityLabel="Xoá nét viết" accessibilityState={{disabled:!enabled||!hasInk}} disabled={!enabled||!hasInk} onPressIn={event=>event.stopPropagation()} onTouchStart={event=>event.stopPropagation()} onPress={clear} style={({pressed})=>[s.clear,{top:layout.buttonTop,marginLeft:-layout.equalsWidth/2-layout.buttonSize/2,width:layout.buttonSize,height:layout.buttonSize,opacity:enabled&&hasInk?1:.4},pressed&&{backgroundColor:colors.highlighter}]}>
      <Svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" accessible={false} aria-hidden>
        <Path d="M20 20H9l-5.3-5.3a1.5 1.5 0 0 1 0-2.1l8.9-8.9a1.5 1.5 0 0 1 2.1 0l5.6 5.6a1.5 1.5 0 0 1 0 2.1L12 20M6.5 11.5l6 6"/>
      </Svg>
    </CopyPressable>
    <Text testID="pencil-status" accessibilityLiveRegion="polite" pointerEvents="none" style={[s.status,{top:layout.statusTop,marginLeft:-layout.equalsWidth/2-128}]}>{enabled?status:'Chờ bắt đầu…'}</Text>
  </View>;
}
const s=StyleSheet.create({root:{width:'100%',minWidth:0,position:'relative'},row:{flexDirection:'row',alignItems:'center',gap:16},equation:{width:'44%',height:180,justifyContent:'center'},equals:{position:'absolute',right:0,fontWeight:'800',color:colors.ink,textAlign:'center'},paper:{flex:1,minWidth:0},baseline:{position:'absolute',left:12,right:12,borderBottomWidth:1,borderColor:colors.gridMajor},hint:{position:'absolute',left:12,right:12,textAlign:'center',fontSize:14,lineHeight:20,color:colors.inkSoft,opacity:.45},canvas:{flex:1},status:{position:'absolute',left:'44%',width:256,textAlign:'center',fontSize:12,lineHeight:17,color:colors.inkSoft},clear:{position:'absolute',left:'44%',zIndex:2,borderRadius:32,borderWidth:1,borderColor:colors.gridMajor,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'}});
