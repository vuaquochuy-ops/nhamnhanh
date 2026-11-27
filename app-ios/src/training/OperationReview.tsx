import {usePracticeTablet} from '../components/tabletLayout';
import {useRef,useState} from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { Text, Pressable } from './localized/ui';
import {colors,num} from '../theme';
import type {OperationReviewRow} from './operationTypes';

export type ReviewKind='wrong'|'timeout'|'slow'|'interrupted'|'assisted'|'qualified';
export type ReviewSelection=ReviewKind|'all'|null;
const names:Record<ReviewKind,string>={wrong:'Sai',timeout:'Hết giờ',slow:'Đúng nhưng chậm',interrupted:'Bị gián đoạn',assisted:'Đã xem hướng dẫn',qualified:'Đúng và đủ nhanh'};
const tones:Record<ReviewKind,string>={wrong:colors.redPen,timeout:colors.redPen,slow:'#7A5B00',interrupted:colors.inkSoft,assisted:colors.inkSoft,qualified:colors.tick};
const kinds:ReviewKind[]=['wrong','timeout','slow','interrupted','assisted'];
export function reviewKind(row:OperationReviewRow):ReviewKind{
 if(row.assisted)return 'assisted';
 if(!row.correct)return row.typed===null?'timeout':'wrong';
 if(!row.timingValid||row.ms===null)return 'interrupted';
 return row.qualified?'qualified':'slow';
}
export function reviewGroups(rows:OperationReviewRow[]){
 return kinds.map(kind=>({kind,title:names[kind],count:rows.filter(row=>reviewKind(row)===kind).length}));
}
const seconds=(ms:number)=>`${(ms/1000).toFixed(2).replace('.',',')}s`;
function AnswerCell({label,value,tone=colors.ink}:{label:string;value:string;tone?:string}){
 return <View style={s.answerCell}><Text style={s.small}>{label}</Text><Text style={[s.answer,{color:tone}]}>{value}</Text></View>;
}
function QuestionDetail({row,index,expanded,onExpand}:{row:OperationReviewRow;index:number;expanded:boolean;onExpand:()=>void}){
 const kind=reviewKind(row),timed=kind==='slow'||kind==='qualified';
 return <View testID="practice-review-question" style={s.questionCard}>
  <View style={s.row}><Text style={s.small}>Câu {index+1}</Text><Text style={[s.status,{color:tones[kind]}]}>{names[kind]}</Text></View>
  <Text style={s.equation}>{row.prompt}{row.prompt.includes('?')?'':' = ?'}</Text>
  {timed?<>
   <Text style={s.correctAnswer}>Đáp án: {row.answer}</Text>
   <View style={s.answers}><AnswerCell label="Bạn làm" value={seconds(row.ms!)} tone={tones[kind]}/><AnswerCell label="Mốc cần đạt" value={`< ${seconds(row.targetMs)}`}/></View>
  </>:<View style={s.answers}><AnswerCell label="Bạn nhập" value={row.typed??'Chưa trả lời'} tone={kind==='wrong'?colors.redPen:colors.inkSoft}/><AnswerCell label="Đáp án đúng" value={row.answer} tone={colors.tick}/></View>}
  {kind==='interrupted'&&<Text style={s.note}>Câu này bị gián đoạn nên chưa xác nhận được tốc độ.</Text>}
  {kind==='assisted'&&<Text style={s.note}>Câu đã xem hướng dẫn chưa được tính là tự làm.</Text>}
  {row.steps.length>0&&<>
   <Pressable accessibilityRole="button" accessibilityLabel={`${expanded?'Ẩn':'Xem'} cách nhẩm câu ${index+1}`} accessibilityState={{expanded}} onPress={onExpand} style={s.solutionToggle}><Text style={s.link}>{expanded?'Ẩn cách nhẩm':'Xem cách nhẩm'}</Text></Pressable>
   {expanded&&<View testID="practice-review-solution" style={s.solution}>{row.steps.map((line,i)=><View key={i} style={s.step}><Text style={s.stepNumber}>{i+1}.</Text><Text style={s.stepText}>{line}</Text></View>)}</View>}
  </>}
 </View>;
}
export function OperationReviewPanel({rows,selection,expanded,onSelect,onExpand,opened=null,onOpen=()=>{},summaryOnly=false}:{opened?:number|null;onOpen?:(index:number|null)=>void;summaryOnly?:boolean;rows:OperationReviewRow[];selection:ReviewSelection;expanded:number|null;onSelect:(kind:ReviewSelection)=>void;onExpand:(index:number)=>void}){
 const groups=reviewGroups(rows),needsReview=groups.some(g=>g.count>0),visible=rows.map((row,index)=>({row,index})).filter(({row})=>selection==='all'||reviewKind(row)===selection);
 if(!rows.length)return null;
 return <View testID="practice-review" style={s.panel}>
  <Text style={s.heading}>Xem lại bài</Text>
  {needsReview?<>
   <Text style={s.note}>Chọn một nhóm để xem chi tiết.</Text>
   <View style={s.tiles}>{groups.filter(g=>['wrong','timeout','slow'].includes(g.kind)).map(g=>{
    const selected=selection===g.kind;
    return <Pressable key={g.kind} testID={`practice-review-${g.kind}`} accessibilityRole="button" accessibilityLabel={`${g.title}: ${g.count} câu`} accessibilityState={{expanded:selected,disabled:g.count===0}} disabled={!g.count} onPress={()=>onSelect(selected?null:g.kind)} style={({pressed})=>[s.tile,selected&&s.tileSelected,pressed&&{opacity:.75}]}>
     <Text style={[s.count,{color:g.count?tones[g.kind]:colors.inkSoft}]}>{g.count}</Text><Text style={s.tileLabel}>{g.title}</Text>
    </Pressable>;
   })}</View>
   {groups.filter(g=>['interrupted','assisted'].includes(g.kind)&&g.count>0).map(g=><Pressable key={g.kind} accessibilityRole="button" accessibilityLabel={`${g.title}: ${g.count} câu`} accessibilityState={{expanded:selection===g.kind}} onPress={()=>onSelect(selection===g.kind?null:g.kind)} style={[s.extraGroup,selection===g.kind&&s.tileSelected]}><Text style={s.note}>{g.count} câu · {g.title}</Text><Text style={s.link}>{selection===g.kind?'Thu gọn':'Xem'}</Text></Pressable>)}
  </>:<Text style={s.note}>Các câu đều đúng và đủ nhanh. Tốt lắm!</Text>}
  <Pressable accessibilityRole="button" accessibilityState={{expanded:selection==='all'}} onPress={()=>onSelect(selection==='all'?null:'all')} style={s.allToggle}><Text style={s.link}>{selection==='all'?'Ẩn tất cả câu':`Xem cả ${rows.length} câu`}</Text></Pressable>
  {selection&&!summaryOnly&&<View testID="practice-review-details" style={s.details}>
   <View style={s.row}><Text accessibilityRole="header" style={s.detailHeading}>{selection==='all'?'Tất cả câu':names[selection]} · {visible.length} câu</Text><Pressable accessibilityRole="button" accessibilityLabel="Đóng chi tiết câu luyện" onPress={()=>onSelect(null)} style={s.close}><Text style={s.link}>Đóng</Text></Pressable></View>
   {visible.map(({row,index})=><View key={index} style={s.compactItem}><Pressable testID="practice-review-row" accessibilityRole="button" accessibilityLabel={`Câu ${index+1}: ${row.prompt}. ${names[reviewKind(row)]}`} accessibilityState={{expanded:opened===index}} onPress={()=>onOpen(opened===index?null:index)} style={s.compactRow}><View style={{flex:1,gap:3}}><Text style={s.small}>Câu {index+1} · {names[reviewKind(row)]}</Text><Text style={s.compactEquation}>{row.prompt}{row.prompt.includes('?')?'':' = ?'}</Text></View><Text style={s.link}>{opened===index?'Thu gọn':'Chi tiết'}</Text></Pressable>{opened===index&&<QuestionDetail row={row} index={index} expanded={expanded===index} onExpand={()=>onExpand(index)}/>}</View>)}
  </View>}
 </View>;
}
export function OperationReview({rows}:{rows:OperationReviewRow[]}){
 const tablet=usePracticeTablet();
 const [selection,setSelection]=useState<ReviewSelection>(null),[expanded,setExpanded]=useState<number|null>(null),[opened,setOpened]=useState<number|null>(null),closeRef=useRef<View>(null);
 const select=(kind:ReviewSelection)=>{setSelection(kind);setExpanded(null);setOpened(null);};
 return <>
  <OperationReviewPanel rows={rows} selection={selection} expanded={expanded} onSelect={select} onExpand={()=>{}} summaryOnly/>
  <Modal visible={selection!==null} transparent animationType="fade" onRequestClose={()=>select(null)} onShow={()=>closeRef.current?.focus()}>
   <View style={s.backdrop}><View accessibilityViewIsModal style={[s.modal,tablet.enabled&&{maxWidth:tablet.width}]}>
    <View style={s.row}><Text accessibilityRole="header" style={s.heading}>Xem lại từng câu</Text><Pressable ref={closeRef} accessibilityRole="button" accessibilityLabel="Đóng xem lại bài" onPress={()=>select(null)} style={s.close}><Text style={s.link}>Đóng</Text></Pressable></View>
    <ScrollView contentContainerStyle={{paddingBottom:16}}><OperationReviewPanel rows={rows} selection={selection} expanded={expanded} opened={opened} onOpen={index=>{setOpened(index);setExpanded(null);}} onSelect={select} onExpand={index=>setExpanded(expanded===index?null:index)}/></ScrollView>
   </View></View>
  </Modal>
 </>;
}
const s=StyleSheet.create({
 backdrop:{flex:1,backgroundColor:'#0006',justifyContent:'center',alignItems:'center',padding:16},modal:{width:'100%',maxWidth:680,maxHeight:'90%',backgroundColor:colors.paper,borderRadius:14,padding:12,gap:8},compactItem:{gap:6},compactRow:{minHeight:72,paddingVertical:12,flexDirection:'row',gap:12,alignItems:'center',borderBottomWidth:1,borderColor:colors.gridLine},compactEquation:{fontSize:21,lineHeight:29,fontWeight:'800',color:colors.ink},panel:{backgroundColor:'white',borderWidth:1,borderColor:colors.gridMajor,borderRadius:12,padding:18,gap:12},heading:{fontSize:19,lineHeight:26,fontWeight:'800',color:colors.ink},note:{fontSize:14,lineHeight:21,color:colors.inkSoft},tiles:{flexDirection:'row',gap:8},tile:{flex:1,minWidth:0,minHeight:102,padding:12,borderWidth:1,borderColor:colors.gridMajor,borderRadius:9,gap:5},tileSelected:{backgroundColor:'#fff6c9',borderColor:colors.ink,borderBottomWidth:3},count:{fontSize:30,lineHeight:36,fontWeight:'900',...num},tileLabel:{fontSize:13,lineHeight:18,fontWeight:'700',color:colors.ink},extraGroup:{minHeight:44,flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:10,paddingHorizontal:8,borderRadius:6},allToggle:{alignSelf:'flex-start',minHeight:44,justifyContent:'center'},link:{fontSize:14,lineHeight:20,fontWeight:'700',color:colors.ink},details:{borderTopWidth:1,borderColor:colors.gridMajor,gap:12,paddingTop:6},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,flexWrap:'wrap'},detailHeading:{fontSize:16,lineHeight:23,fontWeight:'800',color:colors.ink},close:{minHeight:44,minWidth:44,alignItems:'center',justifyContent:'center'},questionCard:{backgroundColor:'#F4F7FC',borderWidth:1,borderColor:colors.gridMajor,borderRadius:10,padding:16,gap:14},small:{fontSize:13,lineHeight:19,color:colors.inkSoft},status:{fontSize:13,lineHeight:19,fontWeight:'700'},equation:{fontSize:28,lineHeight:38,fontWeight:'900',color:colors.ink,letterSpacing:-.5},answers:{flexDirection:'row',flexWrap:'wrap',gap:12},answerCell:{flex:1,minWidth:104,gap:5},answer:{fontSize:23,lineHeight:31,fontWeight:'800',...num},correctAnswer:{fontSize:16,lineHeight:22,fontWeight:'700',color:colors.tick},solutionToggle:{minHeight:44,justifyContent:'center',alignSelf:'flex-start'},solution:{backgroundColor:'#fff6c9',borderRadius:8,padding:12,gap:10},step:{flexDirection:'row',gap:10,alignItems:'flex-start'},stepNumber:{fontSize:15,lineHeight:24,fontWeight:'700',color:colors.inkSoft},stepText:{flex:1,fontSize:17,lineHeight:25,color:colors.ink}
});
