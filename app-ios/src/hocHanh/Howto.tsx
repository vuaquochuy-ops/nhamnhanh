import {useEffect,useRef,useState} from 'react';
import {Platform,ScrollView,View,useWindowDimensions} from 'react-native';
import {Text,Pressable} from '../i18n/ui';
import {NumPad} from '../components/NumPad';
import {InputGuard,type InputStamp} from '../engine/inputGuard';
import type {Key} from '../engine/useGame';
import * as E from '../training/library/engine';
import {colors} from '../theme';
import {HHButton,u} from './ui';
import type {Nac} from './types';
import {howtoCourse} from './howtoCourse';
import {useLanguage} from '../i18n/store';
import {hocHanhText} from './i18n';
export {howtoCourse};
const fill=(e:string,values:Record<string,any>)=>e.replace(/\{(\w+)\}/g,(_:string,k:string)=>values[k]??'□');
const mono={fontVariant:['tabular-nums' as const]};

/**
 * "Xem cách làm" theo mẫu đã duyệt (ui.html, Huy chọn 1A 17/11): thẻ phủ lên bản đồ.
 * Điện thoại: tấm thẻ trượt từ dưới, bàn phím số của game nằm trong thẻ.
 * Máy tính: hộp giữa màn, gõ bằng bàn phím máy tính, Enter để kiểm tra.
 */
type HowtoTrack=(action:'step'|'complete'|'play'|'close',extra:{step:number;steps:number;viewMs:number})=>void;
export default function Howto({nac,desktop=false,onBack:back,onPlay:playNow,onTrack}:{nac:Nac;desktop?:boolean;onBack:()=>void;onPlay:()=>void;onTrack?:HowtoTrack}){
 const {height}=useWindowDimensions(),T=hocHanhText(useLanguage().language),H=(v?:string)=>v?T.howto(v):v;
 const course=howtoCourse(nac),data={courses:[course]},[state,setState]=useState(()=>({...E.initial(course.id),view:'run',phase:'learn'})),guard=useRef(new InputGuard()).current,live=useRef(state);live.current=state;
 const q=E.question(data,state),task=E.task(data,state),nodes=E.program(data,state);
 const act=(a:any)=>{const s=E.reduce(data,live.current,a);live.current=s;setState(s);};
 const typing=!!task&&!task.options;
 const check=()=>{const s=live.current;if(!s.solved&&E.task(data,s)&&s.input!==''){act({type:'SUBMIT'});guard.advance();}};
 const press=(key:Key,stamp?:InputStamp)=>{if(!guard.accepts(stamp))return;act({type:'KEY',key});const s=live.current,t=E.task(data,s);if(t&&!t.options&&s.input.length===String(t.value).length)check();};
 // Máy tính: số, xoá, Enter; Esc đóng thẻ.
 useEffect(()=>{if(!desktop||Platform.OS!=='web')return;const key=(e:KeyboardEvent)=>{if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();onBack();return;}
  if(live.current.solved){if(e.key==='Enter'){e.preventDefault();e.stopPropagation();onPlay();}return;}
  if(/^\d$/.test(e.key)){e.preventDefault();act({type:'KEY',key:e.key});}else if(e.key==='Backspace'){e.preventDefault();act({type:'KEY',key:'del'});}else if(e.key==='Delete'){e.preventDefault();act({type:'KEY',key:'clear'});}else if(e.key==='Enter'){e.preventDefault();e.stopPropagation();check();}};
  // Bắt ở pha capture: nút đang có focus phía sau (vd. link Xem cách làm) tự nuốt Enter nếu để nổi bọt.
  (document.activeElement as HTMLElement|null)?.blur?.();document.addEventListener('keydown',key,true);return()=>document.removeEventListener('keydown',key,true);},[desktop]);
 const activeIndex=nodes.findIndex((n:any)=>n.id===task?.id);
 // Đo hướng dẫn (17/11): số bước đã làm/tổng bước, làm xong, bấm Chơi hay Đóng, sau bao lâu. Không ghi số đã gõ.
 const openedAt=useRef(Date.now()),done=nodes.filter((n:any)=>Object.hasOwn(state.values,n.id)&&!n.automatic).length,steps=nodes.filter((n:any)=>!n.automatic).length,counts=useRef({done,steps});counts.current={done,steps};
 // Đọc qua ref: phím Esc/Enter trên máy tính giữ hàm của lần dựng đầu.
 const measure=()=>({step:counts.current.done,steps:counts.current.steps,viewMs:Date.now()-openedAt.current});
 useEffect(()=>{if(done>0&&!state.solved)onTrack?.('step',measure());},[done]);
 useEffect(()=>{if(state.solved)onTrack?.('complete',measure());},[state.solved]);
 const onBack=()=>{onTrack?.('close',measure());back();},onPlay=()=>{onTrack?.('play',measure());playNow();};
 const sheet=<View style={[{backgroundColor:'white',borderColor:colors.ink,gap:12},desktop?{width:'100%',maxWidth:560,maxHeight:Math.round(height*.9),borderWidth:2,borderRadius:22,boxShadow:'4px 6px 0 #1C2A4A',padding:24}:{width:'100%',maxHeight:Math.round(height*.92),borderTopWidth:2,borderTopLeftRadius:22,borderTopRightRadius:22,paddingTop:18}]}>
  <ScrollView style={{flexGrow:0,flexShrink:1}} contentContainerStyle={{gap:12,paddingHorizontal:desktop?0:18}}>
   <Text style={[u.tag,{fontSize:12,fontWeight:'800',color:colors.inkSoft}]}>Xem cách làm · {T.nacName(nac)}</Text>
   <View style={{gap:2}}>{!!q.promptLabel&&<Text style={u.small}>{H(q.promptLabel)}</Text>}<Text style={[{fontSize:30,lineHeight:38,fontWeight:'900',color:colors.ink},mono]}>{q.prompt}<Text style={{color:colors.inkSoft}}>  = {state.solved?q.answer:'?'}</Text></Text></View>
   <Text style={{fontSize:16,lineHeight:23,fontWeight:'700',color:colors.ink}}><Text style={(Platform.OS==='web'?{backgroundImage:'linear-gradient(transparent 62%, #FFE45C 62%)'}:{backgroundColor:'#FFF08A'}) as any}>{H(q.intro??course.idea)}</Text></Text>
   <View style={{gap:10}}>{nodes.map((node:any,i:number)=>{const done=Object.hasOwn(state.values,node.id)||node.automatic,active=i===activeIndex&&!state.solved,later=!done&&!active;
    return <View key={node.id} style={{flexDirection:'row',gap:8,opacity:later?.45:1}}><Text style={[u.body,{fontSize:14,width:18}]}>{i+1}.</Text><View style={{flex:1,gap:3}}>
     <Text style={[u.body,{fontSize:14,fontWeight:'800'}]}>{H(node.label)}</Text>
     {done?<Text style={[{fontSize:18,fontWeight:'800',color:colors.tick},mono]}>{E.solutionLine({...node,value:state.values[node.id]??node.value},state.values)}</Text>
      :(()=>{const expr=fill(node.expression,state.values),box=<View style={{minWidth:84,height:38,borderWidth:2,borderColor:state.error?colors.redPen:colors.ink,borderRadius:8,alignItems:'center',justifyContent:'center',paddingHorizontal:8}}><Text style={[{fontSize:18,fontWeight:'900',color:colors.ink},mono]}>{state.input}</Text></View>,code=(t:string)=>!!t.trim()&&<Text style={[{fontSize:18,fontWeight:'800',color:colors.ink,backgroundColor:colors.paper,borderRadius:6,paddingHorizontal:6},mono]}>{t.trim()}</Text>;
       const slot=active&&node.expression.includes('□')?expr.indexOf('□'):-1;
       return <View style={{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:6}}>{slot>=0?<>{code(expr.slice(0,slot))}{box}{code(expr.slice(slot+1))}</>:<>{code(expr)}{active&&<><Text style={{fontSize:18,fontWeight:'800',color:colors.ink}}>=</Text>{box}</>}</>}</View>;})()}
     {done&&!!node.why&&<Text style={u.small}>{H(node.why)}</Text>}
     {active&&!!state.error&&<Text style={[u.small,{color:colors.redPen}]}>{H(node.why||state.error)}</Text>}
    </View></View>;})}</View>
   {task?.role==='select'&&task.options.map((o:any)=><HHButton key={o.id} secondary onPress={()=>act({type:'CHOOSE',id:o.id})}>{H(o.label)}</HHButton>)}
   {task?.role==='multiple'&&task.options&&task.options.map((o:any)=><HHButton key={o.id} secondary onPress={()=>act({type:'CHOOSE_MULTIPLE',id:o.id})}>{o.label?H(o.label):String(o.value)}</HHButton>)}
   {state.solved&&<View style={{backgroundColor:'#DDF2E8',borderRadius:10,paddingHorizontal:12,paddingVertical:8}}><Text style={[u.body,mono]}>Xong! {q.prompt} = <Text style={{color:colors.tick,fontWeight:'900'}}>{q.answer}</Text></Text></View>}
   {!!course.title&&<Text style={[u.small,{fontSize:11}]}>Hiểu cách làm · bài {H(course.title)}</Text>}
   {desktop&&typing&&!state.solved&&<Text style={u.small}>Gõ số bằng bàn phím · Enter để kiểm tra · Esc để đóng</Text>}
  </ScrollView>
  <View style={{flexDirection:'row',gap:10,paddingHorizontal:desktop?0:18}}><View style={{flex:1}}><HHButton secondary onPress={onBack}>Đóng</HHButton></View><View style={{flex:1}}>{state.solved?<HHButton onPress={onPlay}>Chơi luôn</HHButton>:<HHButton disabled={!typing||state.input===''} onPress={check}>Kiểm tra</HHButton>}</View></View>
  {!desktop&&typing&&!state.solved?<View style={{paddingBottom:6}}><NumPad onPress={press} inputVersion={guard.version} maxKeyHeight={44}/></View>:!desktop&&<View style={{height:14}}/>}
 </View>;
 return <View style={{position:'absolute',top:0,left:0,right:0,bottom:0,zIndex:20,justifyContent:desktop?'center':'flex-end',alignItems:'center',padding:desktop?24:0}}>
  <Pressable accessibilityRole="button" accessibilityLabel="Đóng Xem cách làm" onPress={onBack} style={{position:'absolute',top:0,left:0,right:0,bottom:0,backgroundColor:'rgba(28,42,74,0.45)'}}/>
  <View accessibilityRole={'dialog' as any} accessibilityLabel="Xem cách làm" style={{width:'100%',alignItems:'center',maxHeight:'100%',justifyContent:desktop?'center':'flex-end',flexShrink:1}}>{sheet}</View>
 </View>;
}
