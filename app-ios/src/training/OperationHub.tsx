import {useState} from 'react';
import {Pressable,StyleSheet,View} from 'react-native';
import {PracticeText as Text} from '../components/practiceTablet';
import {colors} from '../theme';
import {methodName} from './operationFlow';
import {practiceName} from './OperationCatalog';
import type {OperationItem,OperationSessionView} from './operationTypes';
import type {Suggestion,TrainingState} from './types';

type Mode='sprint'|'blitz'|'zen';
export type HubGoal={mode:Mode;goal:Suggestion};
export interface HubSuggestion {item:OperationItem;goals:HubGoal[]}
const modeName=(mode:Mode)=>mode==='zen'?'Leo Tháp':mode==='blitz'?'Cháy Não':'Nước Rút';
export function operationHubModel(data:TrainingState){
 const items=data.operationCatalog??[],bySkill=new Map<string,HubSuggestion>();
 for(const mode of ['sprint','blitz','zen'] as const)for(const goal of data.operationSuggestions?.[mode]??(mode==='sprint'?data.suggestions:mode==='blitz'?data.blitzSuggestions:[])??[]){
  const item=items.find(i=>i.id===goal.skill);if(!item)continue;
  const row=bySkill.get(item.id)??{item,goals:[]};
  if(!row.goals.some(g=>g.mode===mode))row.goals.push({mode,goal});bySkill.set(item.id,row);
 }
 const saved=[...(data.operationSession&&data.operationSession.phase!=='done'?[data.operationSession]:[]),...(data.operationSaved??[])].filter((s,i,all)=>s.phase!=='done'&&all.findIndex(x=>x.id===s.id)===i).sort((a,b)=>a.id===data.operationSession?.id?-1:b.id===data.operationSession?.id?1:(b.createdAt??0)-(a.createdAt??0)).filter((row,i,all)=>all.findIndex(s=>s.skill===row.skill&&s.methodId===row.methodId&&s.stages[s.stageIndex]?.id===row.stages[row.stageIndex]?.id&&s.contentVersion===row.contentVersion)===i);
 return {suggestions:[...bySkill.values()],saved};
}
export function operationExample(data:TrainingState,item:OperationItem,method?:string){
 if(item.id==='M4')return '34 × 11';
 if(item.id==='M5')return method==='times25'?'36 × 25':'246 × 5';
 const grouped:Record<string,string>={G_POWER_RECALL:'8²',G_ROOT_RECALL:'√144',G_SQUARE_METHOD:'34²'};
 return item.methods.find(m=>m.id===method)?.lesson?.prompt??item.methods[0]?.lesson?.prompt??grouped[item.id]??data.catalog.find(c=>c.id===item.id)?.example.q??item.methods[0]?.stages.at(-1)?.example??'';
}
const actionName=(item:OperationItem)=>item.id==='M4'?'Luyện nhân 11':/^C/.test(item.id)?'Luyện cộng, trừ':/^M/.test(item.id)?'Luyện nhân':/^D/.test(item.id)?'Luyện chia':/^P/.test(item.id)?'Luyện phần trăm':'Bắt đầu luyện';
function Action({label,onPress,featured=false,busy}:{label:string;onPress:()=>void;featured?:boolean;busy:boolean}){return <Pressable accessibilityRole="button" disabled={busy} onPress={onPress} style={({pressed})=>[s.action,featured&&s.primary,pressed&&{transform:[{translateY:2}],borderBottomWidth:1},busy&&{opacity:.5}]}><Text style={s.actionText}>{label} →</Text></Pressable>;}
function SkillCard({title,expression,description,tags,featured,action,onPress,busy,desktop}:{title:string;expression:string;description:string;tags:string[];featured:boolean;action:string;onPress:()=>void;busy:boolean;desktop:boolean}){
 return <View testID="practice-skill-card" style={[s.card,featured&&s.featured]}>
  <View style={[s.cardBody,desktop&&s.cardWide]}>
   <View style={s.cardCopy}><View style={s.labelRow}><Text style={s.skillTitle}>{title}</Text><View style={s.tags}>{tags.map(tag=><Text key={tag} style={[s.tag,featured&&s.featuredTag]}>{tag}</Text>)}</View></View>
    <Text style={[s.equation,desktop&&s.equationWide]}>{expression}{expression.includes('?')?'':' = ?'}</Text>
    <Text style={s.description}>{description}</Text>
   </View>
   <View style={desktop?s.wideAction:undefined}><Action label={action} onPress={onPress} featured={featured} busy={busy}/></View>
  </View>
 </View>;
}
export function OperationHub({data,desktop,busy,onChoose,onResume,onCatalog,onPlay}:{onPlay?:(mode:Mode)=>void;data:TrainingState;desktop:boolean;busy:boolean;onChoose:(item:OperationItem,goal?:HubGoal)=>void;onResume:(saved:OperationSessionView)=>void;onCatalog:()=>void}){
 const [savedOpen,setSavedOpen]=useState(false),{suggestions,saved}=operationHubModel(data),catalog=data.operationCatalog??[];
 return <View style={s.hub}>
  <Text style={s.intro}>Gợi ý từ các ván Nước Rút, Cháy Não và Leo Tháp của bạn.</Text>
  <View style={s.cards}>
   {suggestions.map(({item,goals},i)=>{const chosen=goals.find(g=>g.goal.mode==='accuracy')??goals[0];return <SkillCard key={item.id} title={practiceName(item)} expression={operationExample(data,item,chosen.goal.operationMethodId)} tags={goals.map(g=>modeName(g.mode))} description={chosen.mode==='zen'?chosen.goal.reason:goals.some(g=>g.goal.mode==='accuracy')?'Còn nhầm, mình tập từng bước nhé.':'Bạn tính đúng, cần nhanh hơn.'} featured={i===0} action={actionName(item)} onPress={()=>onChoose(item,chosen)} busy={busy} desktop={desktop}/>;})}
   {!suggestions.length&&<View testID="practice-no-suggestions" style={s.empty}>
    <Text style={s.emptyTitle}>Chưa có gợi ý luyện tập lúc này</Text>
    <Text style={s.description}>Gợi ý sẽ cập nhật từ kết quả chơi tiếp theo. Bạn vẫn có thể tự chọn dạng muốn giỏi hơn.</Text>
    <Action label="Tự chọn dạng luyện" onPress={onCatalog} busy={busy} featured/>{onPlay&&<View style={s.tags}>{(['sprint','blitz','zen'] as const).map(mode=><Pressable key={mode} accessibilityRole="button" disabled={busy} onPress={()=>onPlay(mode)} style={s.other}><Text style={s.otherText}>Chơi {modeName(mode)} →</Text></Pressable>)}</View>}
   </View>}
  </View>
  {suggestions.length>0&&<Pressable accessibilityRole="button" onPress={onCatalog} style={s.other}><Text style={s.otherText}>Tự chọn dạng khác →</Text></Pressable>}
  {!!data.towerSelection?.unavailableNeeds.length&&<Text style={s.description}>Một số câu Leo Tháp bạn vừa vướng chưa có bài luyện tương ứng.</Text>}
  {saved.length>0&&<View style={s.savedArea}><Pressable accessibilityRole="button" accessibilityState={{expanded:savedOpen}} onPress={()=>setSavedOpen(!savedOpen)} style={s.savedToggle}><Text style={s.savedHeading}>Bài đang luyện</Text><Text style={s.savedCount}>{saved.length} bài · {savedOpen?'Thu gọn':'Xem thêm'}</Text></Pressable>
   {savedOpen&&saved.map(row=><Pressable key={row.id} accessibilityRole="button" disabled={busy} onPress={()=>onResume(row)} style={s.savedRow}><View style={{flex:1,gap:4}}><Text style={s.savedTitle}>{(()=>{const it=catalog.find(i=>i.id===row.skill);return it?practiceName(it):row.title;})()}</Text><Text style={s.savedCount}>{(()=>{const m=catalog.find(i=>i.id===row.skill)?.methods.find(m=>m.id===row.methodId);return m?methodName(m):'';})()} · {row.stages[row.stageIndex]?.title}</Text><Text style={s.savedCount}>Bước {row.stageIndex+1}/{row.stages.length} · {row.index}/20 câu</Text></View><Text style={s.otherText}>Tiếp tục →</Text></Pressable>)}
  </View>}
 </View>;
}
const s=StyleSheet.create({hub:{gap:16},intro:{fontSize:15,lineHeight:22,color:colors.inkSoft,marginBottom:4},cards:{gap:12},empty:{gap:14,padding:20,backgroundColor:'#fff',borderWidth:1,borderColor:colors.gridMajor,borderRadius:12},emptyTitle:{fontSize:18,lineHeight:26,fontWeight:'800',color:colors.ink},card:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.ink,borderRadius:12,padding:20},featured:{backgroundColor:'#fff6c9',borderBottomWidth:2},cardBody:{gap:18},cardWide:{flexDirection:'row',alignItems:'center',gap:32},cardCopy:{flexGrow:1,flexShrink:1,gap:10},labelRow:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:8},skillTitle:{fontSize:15,lineHeight:22,fontWeight:'700',color:colors.ink},tags:{flexDirection:'row',gap:6,flexWrap:'wrap'},tag:{fontSize:12,lineHeight:17,fontWeight:'600',color:colors.inkSoft,backgroundColor:'#edf2f8',borderWidth:1,borderColor:colors.gridMajor,borderRadius:5,paddingHorizontal:8,paddingVertical:3},featuredTag:{backgroundColor:'#fff9df'},equation:{fontSize:32,lineHeight:42,fontWeight:'900',letterSpacing:-.7,color:colors.ink},equationWide:{fontSize:38,lineHeight:48},description:{fontSize:15,lineHeight:22,color:colors.inkSoft},action:{minHeight:48,backgroundColor:'#fff',borderWidth:1,borderBottomWidth:3,borderColor:colors.ink,borderRadius:8,paddingHorizontal:16,paddingVertical:11,justifyContent:'center',alignItems:'center'},primary:{backgroundColor:colors.highlighter},actionText:{fontSize:16,lineHeight:22,fontWeight:'800',color:colors.ink,textAlign:'center'},wideAction:{width:236,flexShrink:0},other:{alignSelf:'flex-end',minHeight:44,justifyContent:'center',paddingHorizontal:4},otherText:{fontSize:14,lineHeight:20,fontWeight:'700',color:colors.ink},savedArea:{borderTopWidth:1,borderColor:colors.gridMajor,paddingTop:4},savedToggle:{minHeight:48,flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:12},savedHeading:{fontSize:15,lineHeight:22,fontWeight:'700',color:colors.ink},savedCount:{fontSize:13,lineHeight:19,color:colors.inkSoft},savedRow:{paddingVertical:14,borderTopWidth:StyleSheet.hairlineWidth,borderColor:colors.gridMajor,flexDirection:'row',gap:12,alignItems:'center'},savedTitle:{fontSize:15,lineHeight:21,fontWeight:'700',color:colors.ink}});
