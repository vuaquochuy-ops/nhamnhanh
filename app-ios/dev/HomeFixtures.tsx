import { Pressable, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import { Text } from '../src/i18n/ui';
import { AccountProvider } from '../src/account/AccountProvider';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NativeHomeScreen } from '../src/native/NativeHomeScreen';
import { NativeFriendsScreen } from '../src/native/NativeFriendsScreen';
import { AccountScreen } from '../src/screens/AccountScreen';
import { GroupScreen } from '../src/screens/GroupScreen';
import { VersusFlow } from '../src/screens/versus/VersusFlow';
import { NativePracticeScreen } from '../src/training/NativePracticeScreen';
import { ScrollView } from 'react-native';
import { RoomView } from '../src/screens/versus/RoomView';
import { GroupResults } from '../src/group/GroupResults';
import { completeGroupRound, newGroupSession } from '../src/engine/groupSession';
import { newRacer } from '../src/engine/group';
import type { EndMsg } from '../src/net/useVersus';
import type { GroupSnapshot } from '../src/net/groupProtocol';

/** Kết quả giả để xem bố cục màn kết quả 1v1/Đua nhóm, không cần chơi trận thật. */
const VS_ROOM={code:'465689',rules:'vs7',players:[{id:'a',name:'Huy',ready:false,wins:2,connected:true},{id:'b',name:'Alex',ready:true,wins:1,connected:true}]} as never;
const VS_END={t:'end',winner:'a',reason:'finish',durationMs:61000,resultId:'fixture-vs',stats:[{id:'a',name:'Huy',correct:24,wrong:3,bestCombo:11,sent:4,received:2},{id:'b',name:'Alex',correct:19,wrong:6,bestCombo:7,sent:2,received:4}]} as unknown as EndMsg;
const groupRoom=():GroupSnapshot=>{const racers=['a','b','c'].map((id,i)=>newRacer(id,['Huy','Alex','Minh'][i],42+i,1000));racers[0].correct=30;racers[0].finishedAt=2000;racers[1].correct=22;racers[2].correct=14;
  const session=completeGroupRound(newGroupSession('fixture',1000),racers,[],'finish',1000,2000);
  return {code:'731589',status:'ended',members:racers.map(r=>({id:r.id,name:r.name,ready:false,connected:true})),session} as unknown as GroupSnapshot;};
import type { ModeId } from '../src/engine/modes';
import type { SprintMasteryState } from '../src/engine/sprintMastery';
import { colors } from '../src/theme';

/** Chỉ bản phát triển web (`?homeFixture=1`): dựng Home, Cùng bạn, Tài khoản native bằng dữ liệu giả để xem bố cục, không mở ván. */
const MASTERY:Record<string,SprintMasteryState|undefined>={
  'Bậc 2 · 1/2 đạt':{version:'sprint-mastery-v3',tier:2,completed:false,passes:1,recent:[true,false],best:{1:37000,2:51200},verified:true,attempts:4} as SprintMasteryState,
  'Chưa xác nhận':{version:'sprint-mastery-v3',tier:2,completed:false,passes:1,recent:[true,false],best:{1:37000,2:51200},verified:false,attempts:4} as SprintMasteryState,
  'Đã chinh phục':{version:'sprint-mastery-v3',tier:5,completed:true,passes:2,recent:[true,true,false],best:{1:37000,5:58400},verified:true,attempts:20} as SprintMasteryState,
  'Đang tải':undefined,
};
export function HomeFixtures(){
  const [mode,setMode]=useState<ModeId>('sprint'),[state,setState]=useState('Bậc 2 · 1/2 đạt'),[screen,setScreen]=useState('Home');
  return <SafeAreaProvider><AccountProvider><View style={{flex:1}}>
    {screen==='Home'&&<NativeHomeScreen mastery={MASTERY[state]} mode={mode} starting={false} onSelect={setMode} onPlay={()=>{}} onAccount={()=>{}} onFriends={()=>{}} onPractice={()=>{}}/>}
    {screen==='Cùng bạn'&&<NativeFriendsScreen onGroup={()=>{}} onVersus={()=>{}} onJoin={()=>{}} onAccount={()=>{}}/>}
    {screen==='Tài khoản'&&<AccountScreen onBack={()=>{}} onDeleted={()=>{}}/>}
    {screen==='Đua nhóm'&&<GroupScreen onExit={()=>setScreen('Home')}/>}
    {screen==='1v1'&&<VersusFlow onExit={()=>setScreen('Home')}/>}
    {screen==='KQ 1v1'&&<View style={{flex:1,backgroundColor:colors.paper,paddingTop:20}}><RoomView room={VS_ROOM} myId="a" end={VS_END} onReady={()=>{}} onLeave={()=>{}}/></View>}
    {screen==='KQ nhóm'&&<ScrollView style={{flex:1,backgroundColor:colors.paper}} contentContainerStyle={{padding:20,paddingBottom:120}}><GroupResults room={groupRoom()} myId="a"/></ScrollView>}
    {screen==='Luyện tập'&&<NativePracticeScreen entry={{visit:'fixture',owner:null,source:'menu',mode:'blitz'}} onBack={()=>setScreen('Home')}/>}
    <View style={s.bar}>{['Home','Cùng bạn','Tài khoản','Đua nhóm','1v1','Luyện tập','KQ 1v1','KQ nhóm'].map(k=><Pressable key={k} onPress={()=>setScreen(k)} style={[s.chip,screen===k&&s.on]}><Text verbatim style={[s.text,screen===k&&{color:colors.key}]}>{k}</Text></Pressable>)}{Object.keys(MASTERY).map(k=><Pressable key={k} onPress={()=>setState(k)} style={[s.chip,state===k&&s.on]}><Text verbatim style={[s.text,state===k&&{color:colors.key}]}>{k}</Text></Pressable>)}</View>
  </View></AccountProvider></SafeAreaProvider>;
}
const s=StyleSheet.create({bar:{position:'absolute',left:0,right:0,bottom:0,flexDirection:'row',flexWrap:'wrap',gap:4,padding:4,backgroundColor:'#ffffffcc'},chip:{paddingHorizontal:8,paddingVertical:4,borderRadius:8,borderWidth:1,borderColor:colors.ink},on:{backgroundColor:colors.ink},text:{fontSize:11,color:colors.ink}});
