import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import { Text } from '../src/i18n/ui';
import { AccountProvider } from '../src/account/AccountProvider';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RoomView } from '../src/screens/versus/RoomView';
import { GroupResults } from '../src/group/GroupResults';
import type { EndMsg, RoomMsg } from '../src/net/useVersus';
import type { GroupSnapshot } from '../src/net/groupProtocol';
import { GROUP_POINTS, type GroupStanding } from '../src/engine/groupSession';
import { colors } from '../src/theme';
import { Narrow } from '../src/components/layout';

/** Chỉ bản phát triển web (`?resultFixture=1`): dựng màn kết quả 1v1/nhóm bằng dữ liệu giả, không mở mạng phòng. */
const stat=(id:string,name:string,o:Partial<EndMsg['stats'][number]>={})=>({id,name,correct:0,wrong:0,bestCombo:0,sent:0,received:0,blocked:0,...o});
const room=(wins:[number,number]):RoomMsg=>({t:'room',code:'482913',status:'lobby',players:[{id:'me',name:'Huy',ready:false,wins:wins[0]},{id:'op',name:'Minh',ready:false,wins:wins[1]}]});
const history=(before:[number,number],after:[number,number]):EndMsg['history']=>({pairId:'p',players:[{id:'me',name:'Huy',wins:after[0]},{id:'op',name:'Minh',wins:after[1]}],before,startedAt:Date.now()-6*864e5,total:9,completed:8,next:null,
  rows:[{id:'a',seq:9,created:Date.now()-6e4,names:['Huy','Minh'],winner:0,cause:'finish',durationMs:102000,score:after},{id:'b',seq:8,created:Date.now()-4e5,names:['Huy','Minh'],winner:1,cause:'finish',durationMs:88000,score:before}]});
const versus:Record<string,(n:number)=>{room:RoomMsg;end:EndMsg}>={
  'Thắng (câu phạt)':n=>({room:room([3,1]),end:{t:'end',resultId:'v1-'+n,winner:'me',reason:'finish',cause:'finish',durationMs:102000,
    headline:{id:'lead-4',text:'MINH, ĐẤU TIẾP HAY XIN HUY CHỈ BÀI?',effect:'burst',winnerCta:'Cho Minh gỡ',loserCta:'Gỡ lại ngay',detail:'Huy đã thắng 3 trận liên tiếp trước Minh.'},
    history:history([5,2],[6,2]),stats:[stat('me','Huy',{correct:18,wrong:2,bestCombo:9,sent:7,received:3}),stat('op','Minh',{correct:14,wrong:5,bestCombo:4,sent:3,received:7})]}}),
  'Thua, lật kèo':n=>({room:room([1,2]),end:{t:'end',resultId:'v2-'+n,winner:'op',reason:'finish',cause:'finish',durationMs:131000,
    headline:{id:'reversal',text:'HUY, HẾT CƯỜI CHƯA? MINH LẬT KÈO RỒI.',effect:'surge',winnerCta:'Cho Huy gỡ',loserCta:'Gỡ lại ngay'},
    history:history([4,4],[4,5]),stats:[stat('me','Huy',{correct:15,wrong:4,bestCombo:6,sent:3,received:6}),stat('op','Minh',{correct:19,wrong:2,bestCombo:11,sent:6,received:3})]}}),
  'Hòa, chưa có lịch sử':n=>({room:room([0,0]),end:{t:'end',resultId:'v3-'+n,winner:'',reason:'finish',cause:'finish',durationMs:95000,
    headline:{id:'draw',text:'CẢ HAI CÙNG GỤC. AI CŨNG CHƯA CHỊU THUA.',effect:'burst',winnerCta:'Phân cao thấp',loserCta:'Phân cao thấp'},
    stats:[stat('me','Huy',{correct:12,wrong:3,bestCombo:5,sent:2,received:2}),stat('op','Một cái tên rất dài để thử tràn',{correct:12,wrong:3,bestCombo:6,sent:2,received:2})]}}),
};
// [tên, điểm trước ván, hạng trước, hạng ván này]; điểm ván theo GROUP_POINTS.
const PLAYERS:[string,number,number,number][]=[['Tú',24,2,1],['Lan',27,1,3],['Huy',16,4,2],['Khoa',17,3,4],['Vy',9,5,5],['Minh',6,6,6],['An',4,7,7],['Bảo',2,8,8]];
function group(n:number,size:number,cancelled=false):GroupSnapshot{
  const rid=`r-${n}-${size}-${cancelled}`,players=PLAYERS.slice(0,size).map(([name,before,previousRank,place],i)=>{
    const award=cancelled?0:GROUP_POINTS[place-1];return {id:'g'+[0,1,2,3,4,5,6,7][i],name,before,previousRank,place:size===2?(i===0?1:2):place,award};});
  const after=[...players].sort((a,b)=>b.before+b.award-(a.before+a.award));
  const rows:GroupStanding[]=after.map((p,i)=>({id:p.id,name:p.name,points:p.before+p.award,played:5,places:[p.place===1?2:1,1,1,1,0],rank:size===2?1:i+1,previousRank:p.previousRank,lastPlace:p.place,lastAward:p.award,lastRound:rid,bottomStreak:0}));
  if(size===2)rows.forEach(r=>{r.points=34;});
  const last=players.map(p=>({id:p.id,name:p.name,place:p.place,award:p.award,left:false,correct:30-p.place*3,score:900-p.place*100,hearts:Math.max(0,3-p.place),debt:p.place-1,bestCombo:13-p.place,sent:7-p.place,received:p.place}));
  const bottom=cancelled?null:players.reduce((a,b)=>b.place>a.place?b:a).id;
  return {t:'g_state',rules:'g3',code:'551203',status:'ended',startAt:0,now:0,racers:[],reason:cancelled?'cancelled':'finish',
    members:players.map(p=>({id:p.id,name:p.name,ready:false,connected:true})),
    session:{id:'s',createdAt:Date.now(),rounds:5,standings:rows,streakOwner:'g0',streak:1,recentCopies:[],
      last:{id:rid,number:5,startAt:0,endedAt:0,reason:cancelled?'cancelled':'finish',winner:cancelled?null:'g0',bottom,players:last,leaderChanged:!cancelled&&size>2,
        headline:cancelled?{id:'cancelled',text:'VÁN NÀY HUỶ. KHÔNG AI ĐƯỢC ĐIỂM.',detail:'',effect:'stamp'}:{id:'streak-broken',text:'TÚ CẮT CHUỖI 3 VÁN CỦA LAN.',detail:'Ngôi đầu buổi đổi chủ.',effect:'surge'}}}};
}
const groups:Record<string,(n:number)=>GroupSnapshot>={'Nhóm 5 người':n=>group(n,5),'Nhóm 8 người':n=>group(n,8),'Nhóm 2 người, đồng hạng':n=>group(n,2),'Nhóm 3 người, ván huỷ':n=>group(n,3,true)};

export function ResultFixtures(){
  const [pick,setPick]=useState(Object.keys(versus)[0]),[n,setN]=useState(1);
  const v=versus[pick],g=groups[pick];
  const choose=(k:string)=>{setPick(k);setN(x=>x+1);};
  return <SafeAreaProvider><AccountProvider><View style={st.root}>
    <View style={st.bar}>{[...Object.keys(versus),...Object.keys(groups)].map(k=><Pressable key={k} onPress={()=>choose(k)} style={[st.tab,k===pick&&st.tabOn]}><Text verbatim style={st.tabText}>{k}</Text></Pressable>)}
      <Pressable onPress={()=>setN(x=>x+1)} style={[st.tab,st.replay]}><Text verbatim style={st.tabText}>Phát lại ↺</Text></Pressable></View>
    {v?(()=>{const f=v(n);return <Narrow><RoomView key={n} room={f.room} end={f.end} myId="me" onReady={()=>{}} onLeave={()=>{}}/></Narrow>;})():
      <ScrollView key={n} contentContainerStyle={st.groupContent}><GroupResults room={g!(n)} myId="g2"/></ScrollView>}
  </View></AccountProvider></SafeAreaProvider>;
}
const st=StyleSheet.create({root:{flex:1,backgroundColor:colors.paper},bar:{flexDirection:'row',flexWrap:'wrap',gap:6,padding:8,borderBottomWidth:1,borderColor:colors.gridMajor},tab:{paddingHorizontal:8,paddingVertical:5,borderRadius:6,borderWidth:1,borderColor:colors.gridMajor,backgroundColor:colors.key},tabOn:{borderColor:colors.ink,backgroundColor:colors.highlighter},replay:{borderColor:colors.ink},tabText:{fontSize:12,color:colors.ink},groupContent:{flexGrow:1,width:'100%',maxWidth:640,alignSelf:'center',padding:20}});
