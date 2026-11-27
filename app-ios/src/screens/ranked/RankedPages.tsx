import {t as tr} from '../../i18n/core';
import type {ReactNode} from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import Svg,{Circle,Line,Path,Text as SvgText} from 'react-native-svg';
import { Text, Pressable, View } from '../../i18n/ui';
import {MODES,type ModeId} from '../../engine/modes';
import {RANKED_TIERS,type RankedBoard,type RankedProfile,type RankedResult} from '../../engine/ranked';
import {RankedBadge,RankedScene} from './RankedArtwork';
import {BAD,Card,Chip,GOOD,GROUP_NAMES,SERIF,clock,dayLabel,hhmm,type Pal} from './ui';

const signed=(n:number)=>`${n>0?'+':n<0?'−':''}${Math.abs(n)}`;
const req=(i:number)=>i===0?`Dưới ${RANKED_TIERS[1].min} điểm`:i===17?`Từ ${RANKED_TIERS[17].min} điểm và nằm top 10`:`Từ ${RANKED_TIERS[i].min} điểm`;
const ww={width:'100%' as const,maxWidth:1100,alignSelf:'center' as const,paddingHorizontal:32,paddingTop:26,paddingBottom:40,gap:22};

/** Các bậc: đầu màn bậc đang chọn; danh sách chia nhóm có chip trạng thái; web lưới ô theo nhóm. */
export function TiersPage({pal,profile,selected,wide,onSelect}:{pal:Pal;profile:RankedProfile|null;selected:number;wide:boolean;onSelect:(i:number)=>void}){
 const cur=profile?.tier??-1,rating=profile?Math.round(profile.rating):0;
 const status=(i:number):[string,string]=>i===cur?['me','Bạn đang ở đây']:i<cur?['done','Đã qua']:i===17?['todo','Top 10']:['todo',cur<0?(i===0?`Dưới ${RANKED_TIERS[1].min}`:`Từ ${RANKED_TIERS[i].min}`):`Còn ${RANKED_TIERS[i].min-rating} điểm`];
 const chip=(i:number)=>{const [k,l]=status(i);return k==='me'?<Chip label={l} color="#1C2A4A" bg={pal.accent}/>:k==='done'?<Chip label={l} color={GOOD} border={GOOD+'66'}/>:<Chip label={l} color={pal.muted} border={pal.line}/>;};
 const t=RANKED_TIERS[selected];
 const hero=<View style={{height:wide?330:300,overflow:'hidden',borderBottomWidth:1,borderColor:pal.line}}><View pointerEvents="none" style={StyleSheet.absoluteFill}><RankedScene tier={selected} wide={wide}/></View>
  <View style={{position:'absolute',left:0,right:0,top:wide?22:14,alignItems:'center',gap:4}}><RankedBadge tier={selected} size={wide?180:168}/><Text style={[s.heroName,{color:pal.parch}]}>{t.name}</Text><Text style={{fontSize:13,color:pal.muted}}>{`${req(selected)} · nhóm ${GROUP_NAMES[t.group]}`}</Text><Text style={{fontSize:13,fontWeight:'800',color:pal.accent}}>{status(selected)[1]}</Text></View></View>;
 const note=<Text style={{fontSize:12,lineHeight:18,color:pal.muted}}>Bậc đi theo điểm. Lên lớp ngay khi chạm mốc; chỉ xuống lớp khi thấp hơn mốc quá 15 điểm. Khoảng 10 trận đầu, bậc có nhãn “tạm tính”.</Text>;
 const groups=[5,4,3,2,1,0].map(g=>({g,ids:RANKED_TIERS.map((x,i)=>x.group===g?i:-1).filter(i=>i>=0).reverse()}));
 if(wide)return <View>{hero}<View style={ww}>{note}{groups.map(({g,ids})=><View key={g} style={{gap:10}}><Text style={[s.h2,{color:pal.accent}]}>{GROUP_NAMES[g]}</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>{ids.map(i=><Pressable key={i} accessibilityRole="button" accessibilityState={{selected:i===selected}} onPress={()=>onSelect(i)} style={[s.tile,{borderColor:i===selected?'#B49B5D':pal.line,backgroundColor:i===selected?'#E6C88714':pal.panel}]}><RankedBadge tier={i} size={70}/><Text style={{fontSize:13.5,fontWeight:'700',color:pal.parch}}>{tr(RANKED_TIERS[i].name)}</Text><Text style={{fontSize:11.5,color:pal.muted,textAlign:'center'}}>{req(i)}</Text>{chip(i)}</Pressable>)}</View></View>)}</View></View>;
 return <View>{hero}<View style={{padding:16,gap:14}}>{groups.map(({g,ids})=><View key={g} style={{gap:6}}><Text style={[s.h2,{color:pal.accent}]}>{GROUP_NAMES[g]}</Text>{ids.map(i=><Pressable key={i} accessibilityRole="button" accessibilityState={{selected:i===selected}} onPress={()=>onSelect(i)} style={[s.trow,{borderColor:i===selected?'#B49B5D88':'transparent',backgroundColor:i===selected?'#E6C88710':'transparent'}]}><View style={{opacity:cur>=0&&i>cur?.8:1}}><RankedBadge tier={i} size={58}/></View><View style={{flex:1,minWidth:0}}><Text style={{fontSize:15,fontWeight:'800',color:pal.parch}}>{tr(RANKED_TIERS[i].name)}</Text><Text style={{fontSize:12,color:pal.muted}}>{req(i)}</Text></View>{chip(i)}</Pressable>)}</View>)}{note}</View></View>;
}

/** Đường điểm có tô nền, chấm vàng ở trận cuối, vạch mốc bậc có tên. */
function Spark({pal,rows,profile}:{pal:Pal;rows:RankedResult[];profile:RankedProfile|null}){
 const pts=[...rows].reverse().map(r=>r.after.rating);if(rows.length)pts.unshift(rows[rows.length-1].before.rating);
 if(pts.length<2)return <Text style={{fontSize:13,color:pal.muted}}>Chơi thêm vài trận để có biểu đồ.</Text>;
 const W=320,H=84,pad=6,mn=Math.min(...pts),mx=Math.max(...pts,mn+1),xy=pts.map((v,i)=>[pad+i*(W-2*pad)/(pts.length-1),pad+(mx-v)/(mx-mn)*(H-2*pad)]),d=xy.map((p,i)=>`${i?'L':'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' '),last=xy[xy.length-1];
 const tier=profile?.tier,lines=tier==null?[]:[RANKED_TIERS[tier].min,RANKED_TIERS[tier+1]?.min].filter((v):v is number=>!!v&&v>mn&&v<mx);
 return <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">{lines.map(v=>{const y=pad+(mx-v)/(mx-mn)*(H-2*pad),name=RANKED_TIERS.findLast(t=>t.min<=v)?.name??'';return [<Line key={'l'+v} x1={0} x2={W} y1={y} y2={y} stroke={pal.line} strokeDasharray="3 3"/>,<SvgText key={'t'+v} x={W-2} y={y-3} textAnchor="end" fontSize={9} fill={pal.muted}>{name}</SvgText>];})}
  <Path d={`${d} L${last[0].toFixed(1)} ${H} L${pad} ${H}Z`} fill="#E6C887" opacity={.1}/><Path d={d} fill="none" stroke="#E6C887" strokeWidth={2} strokeLinejoin="round"/><Circle cx={last[0]} cy={last[1]} r={3.5} fill="#FFE45C" stroke={pal.bg} strokeWidth={1.5}/></Svg>;
}

/** Lịch sử đấu: thẻ biểu đồ; trận gom theo ngày; dòng có ô Thắng/Thua, huy hiệu đối thủ, tỉ số. Web: bảng 8 cột. */
export function HistoryPage({pal,rows,profile,wide,more,onOpen}:{pal:Pal;rows:RankedResult[];profile:RankedProfile|null;wide:boolean;more:ReactNode;onOpen:(r:RankedResult)=>void}){
 const wins=rows.filter(r=>r.won).length,pct=rows.length?Math.round(wins/rows.length*100):0;
 const summary=<Card pal={pal} style={{padding:14,gap:8}}><View style={s.row}><Text style={[s.h2,{color:pal.accent}]}>{`Điểm ${rows.length} trận`}</Text><Text style={{fontSize:13,color:pal.muted}}><Text style={{fontWeight:'800',color:pal.parch}}>{rows.length}</Text> trận · <Text style={{fontWeight:'800',color:pal.parch}}>{wins}</Text>{` thắng · ${pct}%`}</Text></View><Spark pal={pal} rows={rows} profile={profile}/></Card>;
 const note=<Text style={{fontSize:12,lineHeight:18,color:pal.muted}}>Chỉ có trận Đấu hạng. Trận 1v1 mời bạn không tính điểm nên không nằm ở đây.</Text>;
 const res=(r:RankedResult)=><View style={[s.res,{backgroundColor:r.won?GOOD+'22':r.won===null?'#ffffff14':BAD+'22'}]}><Text style={{fontSize:11.5,fontWeight:'900',color:r.won?GOOD:r.won===null?pal.muted:BAD}}>{r.won===null?'Hòa':r.won?'Thắng':'Thua'}</Text></View>;
 const tag=(r:RankedResult)=>!r.before.placed?<Text style={[s.tag,{borderColor:pal.accent+'99',color:pal.accent}]}> xếp lớp </Text>:null;
 const score=(r:RankedResult)=>`${r.stats[r.side].correct}–${r.stats[1-r.side].correct}`;
 if(wide){const th=(l:string,right=false,w?:number)=><Text style={[s.th,{color:pal.accent,textAlign:right?'right':'left'},w?{width:w}:{flex:1}]}>{l}</Text>;
  return <View style={[ww,{flexDirection:'row',alignItems:'flex-start',gap:24}]}><View style={{width:260,gap:14}}>{summary}{note}</View>
   <Card pal={pal} style={{flex:1,minWidth:0,paddingHorizontal:6,paddingVertical:4}}><ScrollView horizontal contentContainerStyle={{minWidth:'100%'}}><View style={{flex:1,minWidth:780}}><View style={[s.tr,{borderColor:pal.line}]}>{th('Kết quả',false,64)}{th('Đối thủ')}{th('Bậc',false,84)}{th('Tỉ số',true,52)}{th('Thời lượng',true,80)}{th('Thời gian',false,118)}{th('Điểm',true,50)}{th('Sau trận',true,66)}</View>
    {rows.map(r=><Pressable key={r.id} accessibilityRole="button" onPress={()=>onOpen(r)} style={[s.tr,{borderColor:pal.line}]}><View style={{width:64}}>{res(r)}</View><View style={{flex:1,minWidth:150,flexDirection:'row',alignItems:'center',gap:10}}><RankedBadge tier={r.opp?.tier??null} size={30}/><Text numberOfLines={1} style={{fontWeight:'800',color:pal.text,flexShrink:1}}><Text verbatim>{r.names[1-r.side]}</Text></Text>{tag(r)}</View><Text style={[s.td,{width:84,color:pal.text}]}>{r.opp?.tier!=null?tr(RANKED_TIERS[r.opp.tier].name):'—'}</Text><Text style={[s.td,s.num,{width:52,color:pal.text}]}>{score(r)}</Text><Text style={[s.td,s.num,{width:80,color:pal.text}]}>{clock(r.durationMs)}</Text><Text style={[s.td,{width:118,color:pal.text}]}>{`${dayLabel(r.created)} ${hhmm(r.created)}`}</Text><Text style={[s.td,s.num,{width:50,fontWeight:'900',color:r.delta>=0?GOOD:BAD}]}>{signed(r.delta)}</Text><Text style={[s.td,s.num,{width:66,color:pal.text}]}>{Math.round(r.after.rating)}</Text></Pressable>)}
    {!rows.length&&<Text style={{padding:14,color:pal.muted}}>Chưa có trận đấu. Trận đầu tiên đang chờ bạn.</Text>}</View></ScrollView>{more}</Card></View>;}
 const days:{day:string;rows:RankedResult[]}[]=[];for(const r of rows){const d=dayLabel(r.created);if(days[days.length-1]?.day!==d)days.push({day:d,rows:[]});days[days.length-1].rows.push(r);}
 return <View style={{padding:16,paddingTop:12,gap:10}}>{summary}
  {days.map(({day,rows:list})=><View key={day} style={{gap:6}}><Text style={{fontSize:12,fontWeight:'800',letterSpacing:.6,color:pal.accent,textTransform:'uppercase',marginTop:4}}>{day}</Text><Card pal={pal}>{list.map((r,i)=><Pressable key={r.id} accessibilityRole="button" onPress={()=>onOpen(r)} style={[s.hrow,i>0&&{borderTopWidth:1,borderColor:pal.line}]}>{res(r)}<RankedBadge tier={r.opp?.tier??null} size={34}/><View style={{flex:1,minWidth:0}}><Text numberOfLines={1} style={{fontSize:14,fontWeight:'800',color:pal.text}}><Text verbatim>{r.names[1-r.side]}</Text>{tag(r)}</Text><Text style={{fontSize:12,color:pal.muted}}>{`${score(r)} · ${clock(r.durationMs)} · ${hhmm(r.created)}`}</Text></View><View style={{alignItems:'flex-end'}}><Text style={{fontWeight:'900',color:r.delta>=0?GOOD:BAD,fontVariant:['tabular-nums']}}>{signed(r.delta)}</Text><Text style={{fontSize:11,fontWeight:'600',color:pal.muted}}>{Math.round(r.after.rating)}</Text></View></Pressable>)}</Card></View>)}
  {!rows.length&&<Text style={{color:pal.muted}}>Chưa có trận đấu. Trận đầu tiên đang chờ bạn.</Text>}{more}{note}</View>;
}

/** Ngôi đền · Đấu hạng: tab chế độ gạch chân (Đấu hạng cuối), dòng của mình ghim đáy; web bảng 6 cột. */
export function boardView({pal,board,profile,wide,guestCard,meName,onTemple,onHub}:{pal:Pal;board:RankedBoard|null;profile:RankedProfile|null;wide:boolean;guestCard:ReactNode;meName:string;onTemple?:(mode:ModeId|'nq')=>void;onHub:()=>void}):{body:ReactNode;dock:ReactNode}{
 const modes=<View style={{flexDirection:'row',gap:6,flexWrap:'wrap'}}>{(['sprint','blitz','zen','nq'] as const).map(m=><Pressable key={m} accessibilityRole="tab" onPress={()=>onTemple?.(m)} style={s.mode}><Text style={{fontSize:13,fontWeight:'700',color:pal.muted}}>{m==='nq'?'NQ':MODES[m].name}</Text></Pressable>)}<View accessibilityRole="tab" accessibilityState={{selected:true}} style={[s.mode,{borderColor:pal.accent}]}><Text style={{fontSize:13,fontWeight:'700',color:pal.accent}}>Đấu hạng</Text></View></View>;
 const head=<View style={{gap:8}}><Text style={{fontFamily:SERIF,fontSize:30,fontWeight:'700',color:pal.accent}}>Ngôi đền</Text>{modes}</View>;
 const note=<Text style={{fontSize:12,lineHeight:18,color:pal.muted,textAlign:wide?'left':'center'}}>{`Chỉ hiện tài khoản đã chơi từ 5 trận và chơi trong 14 ngày. Thiên tài: từ ${RANKED_TIERS[17].min} điểm và nằm top 10.`}</Text>;
 const rows=board?.rows??[],me=board?.me;
 const mine=me&&!profile?.guest?<View style={[s.mine,{borderColor:'#B49B5D88'}]}><Text style={{width:30,textAlign:'center',fontFamily:SERIF,fontWeight:'700',color:pal.accent}}>{me.rank}</Text><View style={{flex:1,flexDirection:'row',alignItems:'center',gap:8,minWidth:0}}><RankedBadge tier={profile?.tier??null} size={38}/><Text numberOfLines={1} style={{fontWeight:'800',color:pal.text}}><Text verbatim>{meName}</Text> {' '+tr('(bạn)')}{me.estimated?' · '+tr('ước tính'):''}</Text></View><Text style={{fontWeight:'900',color:pal.text,fontVariant:['tabular-nums']}}>{Math.round(me.rating)}</Text></View>:guestCard;
 if(wide){const th=(l:string,right=false,w?:number)=><Text style={[s.th,{color:pal.accent,textAlign:right?'right':'left'},w?{width:w}:{flex:1}]}>{l}</Text>;
  return {dock:null,body:<View style={ww}>{head}<View style={{flexDirection:'row',gap:24,alignItems:'flex-start'}}><Card pal={pal} style={{flex:1,minWidth:0,paddingHorizontal:6,paddingVertical:4}}><View style={[s.tr,{borderColor:pal.line}]}>{th('#',true,40)}{th('Người chơi')}{th('Bậc',false,110)}{th('Điểm',true,70)}{th('Trận',true,60)}</View>
   {rows.map(r=><View key={r.id} style={[s.tr,{borderColor:pal.line},me&&!me.estimated&&r.rank===me.rank&&{backgroundColor:'#E6C88714'}]}><Text style={[s.num,{width:40,fontFamily:SERIF,fontWeight:'700',color:pal.accent}]}>{r.rank}</Text><View style={{flex:1,minWidth:0,flexDirection:'row',alignItems:'center',gap:10}}><RankedBadge tier={r.tier} size={34}/><Text numberOfLines={1} style={{fontWeight:'800',color:pal.text}}><Text verbatim>{r.name}</Text></Text></View><Text style={[s.td,{width:110,color:pal.text}]}>{tr(RANKED_TIERS[r.tier].name)}</Text><Text style={[s.td,s.num,{width:70,fontWeight:'900',color:pal.text}]}>{Math.round(r.rating)}</Text><Text style={[s.td,s.num,{width:60,color:pal.text}]}>{r.matches}</Text></View>)}
   {!rows.length&&<Text style={{padding:14,color:pal.muted}}>Bảng đang chờ những người đầu tiên.</Text>}</Card>
   <View style={{width:320,gap:14}}>{mine}<Pressable accessibilityRole="button" onPress={onHub} style={s.goldBtn}><Text style={s.goldText}>Vào đấu hạng</Text></Pressable>{note}</View></View></View>};}
 return {body:<View style={{padding:16,gap:12}}>{head}<Card pal={pal}>{rows.map((r,i)=><View key={r.id} style={[s.lbrow,i>0&&{borderTopWidth:1,borderColor:pal.line}]}><Text style={{width:30,textAlign:'center',fontFamily:SERIF,fontSize:16,fontWeight:'700',color:pal.accent}}>{r.rank}</Text><View style={{flex:1,flexDirection:'row',alignItems:'center',gap:8,minWidth:0}}><RankedBadge tier={r.tier} size={38}/><Text numberOfLines={1} style={{fontSize:15,fontWeight:'800',color:pal.text}}><Text verbatim>{r.name}</Text></Text></View><Text style={{fontSize:15,fontWeight:'900',color:pal.text,fontVariant:['tabular-nums']}}>{Math.round(r.rating)}</Text></View>)}{!rows.length&&<Text style={{padding:14,color:pal.muted}}>Bảng đang chờ những người đầu tiên.</Text>}</Card>{note}</View>,dock:mine};
}
const s=StyleSheet.create({
 h2:{fontFamily:SERIF,fontSize:19,fontWeight:'700'},heroName:{fontFamily:SERIF,fontSize:28,fontWeight:'700'},
 row:{flexDirection:'row',justifyContent:'space-between',alignItems:'baseline',gap:8},
 trow:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:8,paddingHorizontal:12,borderRadius:14,borderWidth:1},
 tile:{width:118,alignItems:'center',gap:4,paddingVertical:12,paddingHorizontal:6,borderRadius:14,borderWidth:1},
 res:{minWidth:46,height:26,paddingHorizontal:6,borderRadius:8,alignItems:'center',justifyContent:'center'},
 tag:{fontSize:10,fontWeight:'800',borderWidth:1,borderStyle:'dashed',borderRadius:5},
 hrow:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:10,paddingHorizontal:12},
 tr:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:10,paddingHorizontal:12,borderBottomWidth:1},
 th:{fontSize:11.5,letterSpacing:.6,textTransform:'uppercase',fontWeight:'800'},
 td:{fontSize:14},num:{textAlign:'right',fontVariant:['tabular-nums']},
 mode:{paddingVertical:8,paddingHorizontal:6,borderBottomWidth:2,borderColor:'transparent'},
 lbrow:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:9,paddingHorizontal:12},
 mine:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:10,paddingHorizontal:12,backgroundColor:'#E6C88714',borderRadius:14,borderWidth:1},
 goldBtn:{minHeight:52,borderRadius:14,borderWidth:1.5,borderColor:'#000',backgroundColor:'#FFE45C',boxShadow:'0px 3px 0 #000',alignItems:'center',justifyContent:'center'},goldText:{color:'#1C2A4A',fontSize:17,fontWeight:'800'},
});
