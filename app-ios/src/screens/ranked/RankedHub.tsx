import {t as tr} from '../../i18n/core';
import {useEffect,useRef,type ReactNode} from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Text, Pressable, View } from '../../i18n/ui';
import {RANKED_TIERS,type RankedBoard,type RankedProfile,type RankedResult} from '../../engine/ranked';
import {RankedBadge,RankedScene} from './RankedArtwork';
import {RankedForm} from './RankedForm';
import {BAD,Card,GOOD,GoldButton,GoldLink,PlaceCells,SERIF,SecHead,hhmm,type Pal} from './ui';

const shadow={textShadowColor:'rgba(0,0,0,0.6)',textShadowOffset:{width:0,height:1},textShadowRadius:4};
/** Kết quả ba trận xếp lớp, cũ trước. */
export const placementResults=(rows:RankedResult[])=>rows.filter(r=>!r.before.placed).slice(0,3).reverse().map(r=>r.won===null?'draw' as const:r.won?'win' as const:'loss' as const);
const signed=(n:number)=>`${n>0?'+':n<0?'−':''}${Math.abs(n)}`;
const scoreLine=(r:RankedResult)=>`${r.stats[r.side].correct}–${r.stats[1-r.side].correct}`;

/** Đầu sảnh (cảnh + huy hiệu lớn), theo mockup bản 15/16. */
export function HubHero({pal,profile,wide,guest,onTiers}:{pal:Pal;profile:RankedProfile;wide:boolean;guest:boolean;onTiers:()=>void}){
 const placing=profile.tier===null,t=profile.tier===null?null:RANKED_TIERS[profile.tier],day=(profile.tier??6)<5;
 return <View style={{height:wide?400:280,overflow:'hidden',borderBottomWidth:1,borderColor:pal.line}}>
  <View pointerEvents="none" style={StyleSheet.absoluteFill}><RankedScene tier={profile.tier} wide={wide}/></View>
  <View style={{position:'absolute',left:0,right:0,top:wide?34:22,alignItems:'center',gap:2}}>
   <Text style={{fontFamily:SERIF,fontWeight:'700',fontSize:13,letterSpacing:3,color:day?'#1C2A4A':pal.accent}}>ĐẤU HẠNG</Text>
   <Pressable accessibilityRole="button" accessibilityLabel="Xem các bậc" onPress={onTiers}><RankedBadge tier={profile.tier} size={wide?180:136}/></Pressable>
   <View style={{flexDirection:'row',alignItems:'center',gap:6}}><Text style={[{fontFamily:SERIF,fontWeight:'700',fontSize:wide?34:26,color:pal.parch},shadow]}>{placing?'Đang xếp lớp':t!.name}</Text>{!placing&&profile.provisional&&<View style={{borderWidth:1,borderStyle:'dashed',borderColor:pal.accent+'99',borderRadius:6,paddingHorizontal:6,paddingVertical:1}}><Text style={{fontSize:11,fontWeight:'800',color:pal.accent}}>tạm tính</Text></View>}</View>
   {placing?<Text style={[{fontSize:15,fontWeight:'600',color:pal.muted},shadow]}>{`${profile.placement}/3 trận · bậc hiện sau trận thứ 3`}</Text>
    :<Text style={[{fontSize:wide?16:15,fontWeight:'800',color:pal.accent,fontVariant:['tabular-nums']},shadow]}>{Math.round(profile.rating)} <Text style={{color:pal.muted,fontWeight:'600'}}>{tr('điểm')+(profile.rank?' · '+tr('hạng #{0}',{0:profile.rank}):'')+(guest?' '+tr('(ước tính)'):'')}</Text></Text>}
   <GoldLink pal={pal} label="Các bậc ›" onPress={onTiers}/>
  </View>
 </View>;
}

/** Thẻ tới bậc kế: con dấu bậc kế, "Tới X", "N điểm nữa", thanh vàng. Đang xếp lớp: ba ô. */
export function NextCard({pal,profile,placement,onTiers}:{pal:Pal;profile:RankedProfile;placement:('win'|'loss'|'draw')[];onTiers:(sel:number)=>void}){
 if(profile.tier===null)return <Card pal={pal} style={s.next}><View style={{flex:1,gap:6}}><View style={s.row}><Text style={[s.h2,{color:pal.accent}]}>Xếp lớp</Text><Text style={[s.cap,{color:pal.muted}]}><Text style={{color:pal.parch,fontWeight:'800'}}>{profile.placement}</Text>/3</Text></View><PlaceCells pal={pal} results={placement}/><Text style={[s.cap,{color:pal.muted}]}>Ba trận đầu điểm thay đổi nhiều. Xong trận thứ 3 là hiện bậc.</Text></View></Card>;
 const i=profile.tier,next=RANKED_TIERS[i+1];
 if(!next)return <Card pal={pal} style={s.next}><RankedBadge tier={i} size={52}/><View style={{flex:1,gap:4}}><Text style={[s.cap,{color:pal.parch,fontWeight:'800'}]}>Bậc cao nhất</Text><Text style={[s.cap,{color:pal.muted}]}>Giữ top 10 để giữ danh hiệu Thiên tài.</Text></View></Card>;
 const lo=RANKED_TIERS[i].min,pct=Math.max(3,Math.min(100,Math.round((profile.rating-lo)/Math.max(1,next.min-lo)*100)));
 return <Pressable accessibilityRole="button" onPress={()=>onTiers(i+1)} style={{flex:1}}><Card pal={pal} style={[s.next,{flex:1}]}><RankedBadge tier={i+1} size={52}/><View style={{flex:1,gap:6}}><View style={s.row}><Text style={[s.cap,{color:pal.muted}]}>Tới <Text style={{color:pal.parch,fontWeight:'800'}}>{next.name}</Text></Text><Text style={[s.cap,{color:pal.muted}]}><Text style={{color:pal.parch,fontWeight:'800'}}>{Math.max(0,profile.nextPoints)}</Text> điểm nữa</Text></View>
  <View style={{height:10,borderRadius:5,borderWidth:1,borderColor:pal.line,backgroundColor:'#ffffff12',overflow:'hidden'}}><View style={{height:'100%',width:`${pct}%`,backgroundColor:'#F4CD55',backgroundImage:'linear-gradient(90deg,#B98A12,#F4CD55)'} as any}/></View></View></Card></Pressable>;
}

/** Trận gần đây. Điện thoại: chip ± gọn (tối đa 10). Máy tính: 10 dòng có huy hiệu đối thủ và tỉ số. */
export function RecentMatches({pal,rows,wide,onHistory,onOpen}:{pal:Pal;rows:RankedResult[];wide:boolean;onHistory:()=>void;onOpen:(r:RankedResult)=>void}){
 const list=rows.slice(0,10);
 if(!wide)return <View style={{gap:8}}><SecHead pal={pal} title="Trận gần đây" link="Lịch sử ›" onLink={onHistory}/>{list.length?<View style={{flexDirection:'row',gap:4}}>{list.map(r=><Pressable key={r.id} accessibilityRole="button" accessibilityLabel={`Xem trận với ${r.names[1-r.side]}`} onPress={()=>onOpen(r)} style={[s.recent,{borderColor:pal.line}]}><Text style={{fontSize:12,fontWeight:'800',color:r.delta>=0?GOOD:BAD,fontVariant:['tabular-nums']}}>{signed(r.delta)}</Text></Pressable>)}</View>:<Text style={[s.cap,{color:pal.muted}]}>Chưa có trận nào.</Text>}</View>;
 return <Card pal={pal} style={s.wcard}><SecHead pal={pal} title="Trận gần đây" link="Xem lịch sử ›" onLink={onHistory}/>
  <ScrollView style={{maxHeight:420}} nestedScrollEnabled>{list.length?list.map((r,i)=><Pressable key={r.id} accessibilityRole="button" onPress={()=>onOpen(r)} style={[s.wrow,i>0&&{borderTopWidth:1,borderColor:pal.line}]}><RankedBadge tier={r.opp?.tier??null} size={32}/><View style={{flex:1,minWidth:0}}><Text numberOfLines={1} style={{fontSize:14,fontWeight:'800',color:pal.text}}><Text verbatim>{r.names[1-r.side]}</Text></Text><Text style={{fontSize:12,fontWeight:'600',color:pal.muted}}>{`${scoreLine(r)} · ${hhmm(r.created)}`}</Text></View><Text style={{fontWeight:'900',color:r.delta>=0?GOOD:BAD,fontVariant:['tabular-nums']}}>{signed(r.delta)}</Text></Pressable>):<Text style={[s.cap,{color:pal.muted}]}>Chưa có trận nào.</Text>}</ScrollView></Card>;
}

/** Dãy bậc: bậc mình sáng vàng, bậc đã qua mờ vừa, chưa tới mờ; tự cuộn tới bậc mình. */
export function Ladder({pal,tier,wide,onTiers}:{pal:Pal;tier:number|null;wide:boolean;onTiers:(sel:number)=>void}){
 const ref=useRef<ScrollView>(null),size=wide?60:56,w=wide?76:64,ids=wide?RANKED_TIERS.map((_,i)=>i):Array.from({length:9},(_,k)=>Math.min(Math.max(0,(tier??0)-4),9)+k);
 useEffect(()=>{if(tier===null)return;const at=ids.indexOf(tier);if(at>2)setTimeout(()=>ref.current?.scrollTo({x:Math.max(0,(at-2)*(w+(wide?6:10))),animated:false}),0);},[tier,wide]);
 const items=<ScrollView ref={ref} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:wide?6:10,paddingVertical:4,paddingHorizontal:2}}>{ids.map(i=>{const me=tier===i,done=tier!==null&&i<tier;return <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Xem bậc ${tr(RANKED_TIERS[i].name)}`} onPress={()=>onTiers(i)} style={[{width:w,alignItems:'center',gap:4,paddingVertical:wide?6:0,borderRadius:12,opacity:me?1:done?.85:wide?.55:.5},wide&&me&&{backgroundColor:'#E6C88714',borderWidth:1,borderColor:'#B49B5D66'}]}><RankedBadge tier={i} size={size}/><Text numberOfLines={2} style={{fontSize:wide?11.5:11,textAlign:'center',color:me?pal.accent:pal.muted,fontWeight:me?'800':'400'}}>{tr(RANKED_TIERS[i].name)}</Text></Pressable>;})}</ScrollView>;
 const head=<SecHead pal={pal} title="Dãy bậc" link={wide?'Xem chi tiết ›':'Xem tất cả ›'} onLink={()=>onTiers(tier??0)}/>;
 return wide?<Card pal={pal} style={[s.wcard,{paddingVertical:16}]}>{head}{items}</Card>:<View style={{gap:8}}>{head}{items}</View>;
}

/** Top đấu hạng: hạng chữ có chân màu vàng, huy hiệu, tên, điểm. */
export function TopCard({pal,board,count,wide,onBoard}:{pal:Pal;board:RankedBoard|null;count:number;wide:boolean;onBoard:()=>void}){
 const rows=board?.rows.slice(0,count)??[];
 const list=rows.length?rows.map((r,i)=><View key={r.id} style={[s.podium,i>0&&{borderTopWidth:1,borderColor:pal.line}]}><Text style={{width:22,textAlign:'center',fontFamily:SERIF,fontWeight:'700',color:pal.accent}}>{r.rank}</Text><RankedBadge tier={r.tier} size={wide?30:34}/><Text numberOfLines={1} style={{flex:1,fontSize:14,fontWeight:'800',color:pal.text}}><Text verbatim>{r.name}</Text></Text><Text style={{fontWeight:'900',color:pal.text,fontVariant:['tabular-nums']}}>{Math.round(r.rating)}</Text></View>):<Text style={[s.cap,{color:pal.muted,padding:wide?0:12}]}>Chơi đủ 5 trận để có tên trên bảng.</Text>;
 const head=<SecHead pal={pal} title="Top đấu hạng" link="Bảng xếp hạng ›" onLink={onBoard}/>;
 return wide?<Card pal={pal} style={s.wcard}>{head}{list}</Card>:<View style={{gap:8}}>{head}<Card pal={pal}>{list}</Card></View>;
}

export const RULES:[string,string][]=[['⚔','Đua 20 câu đúng, combo gửi câu phạt sang đối thủ.'],['⚖','Đề theo bậc: hai người cùng một bộ đề, độ khó theo trình độ của trận.'],['3','Ba trận đầu là xếp lớp, xong trận thứ 3 thì hiện bậc.'],['!','Thoát sau khi đếm ngược bắt đầu là tính thua.']];
export function RuleList({pal}:{pal:Pal}){return <View style={{gap:8}}>{RULES.map(([icon,text])=><View key={icon} style={{flexDirection:'row',gap:10}}><Text style={{width:16,textAlign:'center',color:pal.accent,fontWeight:'800'}}>{icon}</Text><Text style={{flex:1,fontSize:13.5,lineHeight:20,color:pal.text}}>{text}</Text></View>)}</View>;}

/** Sảnh Đấu hạng (thân trang). Nút Tìm trận: điện thoại ghim đáy (RankedFlow), máy tính nằm cạnh thẻ tới bậc kế. */
export function RankedHubBody({pal,profile,rows,board,wide,guestCard,searchArea,onTiers,onHistory,onBoard,onOpen}:{pal:Pal;profile:RankedProfile;rows:RankedResult[];board:RankedBoard|null;wide:boolean;guestCard:ReactNode;searchArea:ReactNode;onTiers:(sel:number)=>void;onHistory:()=>void;onBoard:()=>void;onOpen:(r:RankedResult)=>void}){
 const placement=placementResults(rows),next=<NextCard pal={pal} profile={profile} placement={placement} onTiers={onTiers}/>;
 if(wide)return <View style={s.ww}>
  <View style={{flexDirection:'row',gap:16,alignItems:'stretch'}}><View style={{flex:1,minWidth:0}}>{next}</View><View style={{width:260,gap:8,justifyContent:'center'}}>{searchArea}</View></View>
  {guestCard}
  <RankedForm profile={profile} wide placement={placement}/>
  <View style={{flexDirection:'row',gap:18,alignItems:'flex-start'}}>
   <View style={{flex:1,minWidth:0}}><RecentMatches pal={pal} rows={rows} wide onHistory={onHistory} onOpen={onOpen}/></View>
   <View style={{flex:1,minWidth:0}}><TopCard pal={pal} board={board} count={5} wide onBoard={onBoard}/></View>
   <View style={{flex:1,minWidth:0}}><Card pal={pal} style={s.wcard}><Text style={[s.h2,{color:pal.accent}]}>Luật đấu hạng</Text><RuleList pal={pal}/></Card></View>
  </View>
  <Ladder pal={pal} tier={profile.tier} wide onTiers={onTiers}/>
 </View>;
 return <View style={{padding:16,paddingTop:12,gap:16}}>{next}{guestCard}<RankedForm profile={profile} wide={false} placement={placement}/><RecentMatches pal={pal} rows={rows} wide={false} onHistory={onHistory} onOpen={onOpen}/><Ladder pal={pal} tier={profile.tier} wide={false} onTiers={onTiers}/><TopCard pal={pal} board={board} count={3} wide={false} onBoard={onBoard}/></View>;
}
const s=StyleSheet.create({
 next:{paddingHorizontal:14,paddingVertical:12,flexDirection:'row',alignItems:'center',gap:12},
 row:{flexDirection:'row',justifyContent:'space-between',alignItems:'baseline',gap:8},
 h2:{fontFamily:SERIF,fontSize:19,fontWeight:'700'},cap:{fontSize:13,lineHeight:19},
 recent:{flex:1,minWidth:0,borderWidth:1,borderRadius:10,paddingVertical:6,alignItems:'center'},
 wcard:{paddingHorizontal:18,paddingVertical:16,gap:10},
 wrow:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:7},
 podium:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:8,paddingHorizontal:12},
 ww:{width:'100%',maxWidth:1100,alignSelf:'center',paddingHorizontal:32,paddingTop:26,paddingBottom:40,gap:22},
});
