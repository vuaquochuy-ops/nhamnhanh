import {useEffect,useState} from 'react';
import {ScrollView,View} from 'react-native';
import {Text,Pressable} from '../i18n/ui';
import {api} from '../account/api';
import {SPEED_TIERS} from '../engine/speed';
import {colors} from '../theme';
import {GoalBar,HHBack,HHButton,fmt,u} from './ui';
import type {Level,ReplayRow} from './types';
import {t,localeTag} from '../i18n/core';
import {useLanguage} from '../i18n/store';
import {hocHanhText} from './i18n';
type Saved={score:number;counted:number;n:number;finished_at:number;result:string;replay:ReplayRow[]};
export default function Replay({level,onBack,onPlay,onTrack}:{level:Level;onBack:()=>void;onPlay:()=>void;onTrack?:(action:'best'|'recent'|'all',which:'best'|'recent')=>void}){
 const [data,setData]=useState<{best:Saved|null;recent:Saved|null}|null>(null),[which,setWhich]=useState<'best'|'recent'>('best'),[all,setAll]=useState(false),[error,setError]=useState('');
 const load=()=>{setError('');void api<{best:Saved|null;recent:Saved|null}>('hoc-hanh?replay='+level.no).then(setData).catch(e=>setError(e.message));};useEffect(load,[level.no]);
 const {language}=useLanguage(),T=hocHanhText(language),L=(k:string,v?:Record<string,string|number>)=>t(k,v,language);
 const row=data?.[which],late=row?.replay.filter(q=>q.outcome==='late').length??0,bad=row?.replay.filter(q=>!['late','counted'].includes(q.outcome)).length??0;
 return <View style={u.root}><View style={[u.row,{height:48}]}><HHBack onPress={onBack}/><Text style={u.section}>{L('Màn {0} · Xem lại',{0:level.no})}</Text></View>
 <View style={{flexDirection:'row',padding:12,gap:8}}>{(['best','recent'] as const).map(key=><Pressable key={key} accessibilityRole="button" accessibilityState={{selected:which===key}} onPress={()=>{onTrack?.(key,key);setWhich(key);setAll(false);}} style={{flex:1,minHeight:44,justifyContent:'center',alignItems:'center',borderRadius:9,borderWidth:2,borderColor:colors.ink,backgroundColor:which===key?colors.ink:'white'}}><Text style={{fontSize:14,fontWeight:'800',color:which===key?'white':colors.ink}}>{key==='best'?'Tốt nhất':'Gần nhất'}</Text></Pressable>)}</View>
 <ScrollView style={{flex:1}} contentContainerStyle={{paddingHorizontal:14,paddingBottom:20,gap:14}}>
 {error?<><Text style={u.error}>{error}</Text><HHButton secondary onPress={load}>Thử lại</HHButton></>:!data?<Text style={u.body}>Đang tải…</Text>:!row?<Text style={u.body}>Chưa có lượt để xem lại.</Text>:<>
  <View style={[u.panel,u.row]}><Text style={{fontSize:54,fontWeight:'900',fontStyle:'italic',color:colors.redPen}}>{fmt(row.score)}<Text style={u.body}>/10</Text></Text><View style={{flex:1,gap:5}}><Text style={u.body}>{row.counted}/{row.n} câu được tính</Text><Text style={[u.small,{color:row.result==='pass'?colors.tick:colors.redPen}]}>{row.result==='pass'?'ĐẠT':'CHƯA ĐẠT'}</Text><Text style={u.small}>{new Date(row.finished_at).toLocaleString(localeTag(),{timeZone:'Asia/Ho_Chi_Minh'})} · {fmt(Math.round((row.replay.at(-1)?.answeredMs??0)/100)/10)} s</Text></View></View>
  <GoalBar n={row.n} counted={row.counted} missed={row.n-row.counted} outcomes={Array.from({length:row.n},(_,i)=>row.replay[i]?.outcome??'skip')}/>
  <Text style={u.small}>{row.counted} đúng kịp giờ · {late} đúng chậm · {bad} sai/bỏ/hết giờ</Text>
  <View style={{backgroundColor:colors.highlighter,borderWidth:2,borderColor:colors.ink,borderRadius:12,padding:12}}><Text style={u.body}>{row.result==='pass'?row.score===10?L('Đủ cả {0} câu được tính!',{0:row.n}):L('Lên 10 cần cả {0} câu được tính: {1}.',{0:row.n,1:[late?L('làm nhanh hơn ở {0} câu chậm',{0:late}):'',bad?L('làm đúng {0} câu sai',{0:bad}):''].filter(Boolean).join(' '+L('và')+' ')}):L('Cần thêm {0} câu nữa là đạt.',{0:Math.max(0,Math.ceil(.8*row.n)-row.counted)})}</Text></View>
  <Pressable accessibilityRole="button" onPress={()=>{if(!all)onTrack?.('all',which);setAll(!all);}} style={u.link}><Text style={u.linkText}>{all?'Chỉ xem câu mất điểm':L('Xem cả {0} câu',{0:row.n})}</Text></Pressable>
  {row.replay.map((q,i)=>{if(!all&&q.outcome==='counted')return null;const color=q.outcome==='counted'?colors.tick:q.outcome==='late'?'#9D7510':colors.redPen,tier=SPEED_TIERS.find(t=>q.ms/q.budgetMs<t.until)!;return <View key={i} style={{padding:12,borderWidth:1.5,borderColor:color,borderRadius:12,backgroundColor:q.outcome==='late'?'#FFF8D6':'white',gap:5}}><View style={u.between}><Text style={[u.body,{fontSize:18}]}>{i+1}. {q.text} = {q.answer}</Text><Text style={[u.small,{color}]}>{tier.short}</Text></View>{!!q.promptLabel&&<Text style={u.small}>{T.promptLabel(q.nacId,q.promptLabel)}</Text>}<Text style={u.small}>{q.action==='timeout'?'Hết giờ':q.action==='skip'?'Bỏ qua':q.outcome==='wrong'?`Bạn gõ ${q.typed} · đúng là ${q.answer}`:q.outcome==='late'?'Đúng nhưng chậm hơn mốc':'Đúng và kịp giờ'} · {fmt(Math.round(q.ms/100)/10)}s / {fmt(q.budgetMs/1000)}s</Text></View>;})}
 </>}
 </ScrollView><View style={{padding:14,paddingBottom:20}}><HHButton onPress={onPlay}>{L('Chơi lại màn {0}',{0:level.no})}</HHButton></View></View>;
}
