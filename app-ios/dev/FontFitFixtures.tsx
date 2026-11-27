import {View,ScrollView,StyleSheet} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {t,getLanguage} from '../src/i18n/core';
import {gameRules} from '../src/engine/gameRules';
import {RulesGate} from '../src/components/RulesCard';
import {QuestionBoard} from '../src/components/QuestionBoard';
import {GroupResults} from '../src/group/GroupResults';
import {ThroneStage} from '../src/group/ThroneStage';
import {NativeHomeScreen} from '../src/native/NativeHomeScreen';
import {PencilAnswer} from '../src/pencil/PencilAnswer';
import {type GroupStanding} from '../src/engine/groupSession';
import {colors} from '../src/theme';
import {Text,TextInput} from '../src/i18n/ui';
import {AnimatedText} from '../src/i18n/ui';
import {Text as PracticeText} from '../src/training/localized/ui';
import {emptyMastery} from '../src/engine/sprintMastery';
import type {GroupSnapshot} from '../src/net/groupProtocol';
const QUESTIONS=[['50% của 460',230],['25% của 132',33],['(12 + 11) × 3 + 15',84],['√9801',99],['7 × 8',56]] as const;
const names=['Huy','Nguyễn Minh Anh','Lan','Khoa','Vy','Minh','An','Bảo'];
export function FontFitFixtures(){
 const params=new URLSearchParams(location.search),kind=params.get('case')??'question',n=Number(params.get('q')??0),size=Number(params.get('size')??8),ties=params.has('ties'),mode=params.get('mode') as 'sprint'|'blitz'|'zen'||'sprint';
 const [text,answer]=QUESTIONS[n]??QUESTIONS[0],question={text,answer,diff:3 as const,skill:'P1',d:4};
 const rows:GroupStanding[]=names.slice(0,size).map((name,i)=>({id:String(i),name,points:ties?30:48-i*5,rank:ties?1:i+1,previousRank:i+1,played:5,places:[1,1,1,1,1],lastPlace:i+1,lastAward:8-i,lastRound:'round',bottomStreak:0}));
 const final={id:'fixture:final',version:'group-throne-v1' as const,closedAt:1,rounds:5,leaders:ties?rows.map(r=>r.id):['0'],standings:rows};
 const room={t:'g_state',rules:'g3',code:'551203',status:'ended',startAt:0,now:0,racers:[],members:rows.map(r=>({id:r.id,name:r.name,ready:false,connected:true})),session:{id:'fixture',createdAt:0,rounds:5,standings:rows,streakOwner:'0',streak:1,recentCopies:[],last:{id:'round',number:5,startAt:0,endedAt:0,reason:'finish',winner:'0',bottom:String(size-1),players:rows.map((r,i)=>({id:r.id,name:r.name,place:i+1,award:8-i,left:false,correct:30-i,score:900,hearts:2,debt:0,bestCombo:8,sent:2,received:1})),leaderChanged:false,headline:{id:'fixture',text:'CẢ PHÒNG CÙNG NHẨM.',detail:'',effect:'stamp'}}}} as unknown as GroupSnapshot;
 return <SafeAreaProvider initialMetrics={{frame:{x:0,y:0,width:innerWidth,height:innerHeight},insets:{top:0,left:0,right:0,bottom:0}}}>
 <View testID="font-fixture" style={{flex:1,backgroundColor:colors.paper}}>
  {kind==='question'&&<QuestionBoard question={question} input="" level={3} combo={0} feedback={{id:0,kind:'correct',tier:0,prevCombo:0,milestone:false,points:0,pop:null}} nativeArena/>}
  {kind==='pencil'&&<QuestionBoard question={question} input="" level={3} combo={0} feedback={{id:0,kind:'correct',tier:0,prevCombo:0,milestone:false,points:0,pop:null}} nativeArena answerSurface={(question,fontSize)=><PencilAnswer version={1} answerLength={String(answer).length} enabled question={question} questionFontSize={fontSize} onAnswer={()=>{}} onBegin={()=>{}}/>}/>}
  {kind==='group'&&<ScrollView contentContainerStyle={{padding:20}}><GroupResults room={room} myId={String(size-1)}/></ScrollView>}
  {kind==='throne'&&<ThroneStage final={final} myId={ties?'0':String(size-1)} phase="done" animate={false}/>}
  {kind==='translations'&&<Text verbatim>{JSON.stringify({language:getLanguage(),rules:gameRules('zen',true).map(r=>({source:r[2],translated:t(r[2])}))})}</Text>}
  {kind==='rules'&&<RulesGate mode={mode} onBack={()=>{}}><View/></RulesGate>}
  {kind==='help'&&<NativeHomeScreen mastery={emptyMastery()} mode={mode} starting={false} onSelect={()=>{}} onPlay={()=>{}} onAccount={()=>{}} onFriends={()=>{}}/>}
  {kind==='wrappers'&&<View style={{padding:24,gap:12}}><Text style={{fontSize:18}}>Cỡ chữ cố định</Text><AnimatedText style={{fontSize:18}}>Đang giải</AnimatedText><PracticeText style={{fontSize:18}}>Bắt đầu luyện</PracticeText><TextInput value="123456" style={{fontSize:18,borderWidth:1,padding:12}} editable={false}/></View>}
 </View></SafeAreaProvider>;
}
