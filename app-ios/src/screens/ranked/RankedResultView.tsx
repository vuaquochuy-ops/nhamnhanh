import {useEffect,useRef,useState,type ReactNode} from 'react';
import {trackEngagement} from '../../account/track';
import { Modal, StyleSheet } from 'react-native';
import Svg,{Defs,G,Mask,Rect,Circle,Text as SvgText,Path,LinearGradient,Stop} from 'react-native-svg';
import { Platform } from 'react-native';
import { Text, Pressable, View } from '../../i18n/ui';
import {t as tr,getLanguage} from '../../i18n/core';
import {RANKED_TIERS,type RankedAnswer,type RankedResult} from '../../engine/ranked';
import {SKILLS} from '../../engine/skills';
import {RankedBadge,RankedScene} from './RankedArtwork';
import {WebMotionView} from '../../components/useWebMotion';
import {BAD,Card,GOOD,GoldButton,PlaceCells,SERIF,SLOW,clock,sec,type Pal} from './ui';

const skillName=(id:string)=>SKILLS.find(k=>k.id===id)?.name??id;
const appear=(delay:number,reduced:boolean,dur=400)=>({motionKey:reduced?null:'a'+delay,frames:[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0px)'}],options:{duration:dur,delay,easing:'ease-out',fill:'both' as FillMode}});

/** Con dấu mực: khung đôi, mực loang (chấm trắng che), chữ có chân. THUA mực xám trên nền tối mờ. */
export function InkStamp({word,lose,small=false}:{word:string;lose:boolean;small?:boolean}){
 const col=lose?'#8A96B0':'#D2402F',fs=small?18:31,w=Math.round(word.length*(small?14:24)+(small?30:44)),h=small?40:62,id='ink'+(lose?'l':'w')+(small?'s':'')+word.length;
 const dots=Array.from({length:Math.round(w/5)},(_,i)=><Circle key={i} cx={(i*53)%w} cy={(i*29)%h} r={.6+(i%4)*.45} fill="#000" opacity={.35+(i%3)*.25}/>);
 return <Svg width={Math.round(w*.92)} height={Math.round(h*.92)} viewBox={`0 0 ${w} ${h}`}><Defs><Mask id={id}><Rect width={w} height={h} fill="#fff"/>{dots}</Mask></Defs><G mask={`url(#${id})`}>
  <Rect x={3} y={3} width={w-6} height={h-6} rx={7} fill={lose?'rgba(20,26,44,0.55)':'rgba(255,246,228,0.9)'} stroke={col} strokeWidth={small?2.5:3.5}/>
  <Rect x={9} y={9} width={w-18} height={h-18} rx={4} fill="none" stroke={col} strokeWidth={1.4}/>
  <SvgText x={w/2} y={h/2+fs*.36} textAnchor="middle" fill={col} fontFamily="Lora, Georgia, serif" fontWeight="700" fontSize={fs} letterSpacing={small?1.5:3}>{tr(word)}</SvgText></G></Svg>;
}

/** Câu dưới con dấu nói về chính trận này. */
function verdictLine(r:RankedResult){
 const opp=r.names[1-r.side],mine=r.stats[r.side].correct,theirs=r.stats[1-r.side].correct,after=r.after.tier;
 if(r.placedNow&&after!==null)return {lead:tr('Bạn học')+' ',bold:tr(RANKED_TIERS[after].name),tail:` · ${Math.round(r.after.rating)} điểm`};
 if(r.demoted&&after!==null){const up=RANKED_TIERS[Math.min(17,after+1)];return {lead:tr('Xuống {0}. Thêm {1} điểm{2} là về lại {3}.',{0:tr(RANKED_TIERS[after].name),1:Math.max(0,r.after.nextPoints),2:up.group===5?tr(' và vào top 10'):'',3:tr(up.name)})};}
 if(r.promoted&&after!==null)return {lead:tr('Về đích trước {0}, lên {1}.',{0:opp,1:tr(RANKED_TIERS[after].name)})};
 if(r.won===null)return {lead:tr('Hòa với {0}.',{0:opp})};
 if(r.won)return {lead:tr('Bạn về đích trước, {0} còn {1} câu.',{0:opp,1:Math.max(1,20-theirs)})};
 // Câu có chỗ trống: dịch câu, giữ nguyên tên người chơi (dòng hiện bằng Text verbatim).
 return {lead:tr('{0} nhanh hơn {1} câu. Gỡ lại ngay?',{0:opp,1:Math.max(1,theirs-mine)})};
}

function Verdict({pal,r,wide,reduced}:{pal:Pal;r:RankedResult;wide:boolean;reduced:boolean}){
 const lose=r.won===false||(r.won===null),size=wide?132:108,swap=r.demoted||r.promoted,line=verdictLine(r),tierWord=r.placedNow?'ĐÃ XẾP LỚP':r.promoted?'LÊN LỚP':r.demoted?'XUỐNG LỚP':'';
 const main=r.won===null?'HÒA':r.won?'THẮNG':'THUA',late=r.demoted?1100:450;
 return <View style={{height:wide?310:244,overflow:'hidden',borderBottomWidth:1,borderColor:pal.line}}>
  <View pointerEvents="none" style={[StyleSheet.absoluteFill,lose&&{filter:'grayscale(0.6) brightness(0.62)'} as any]}><RankedScene tier={r.placedNow?r.before.tier:r.after.tier} wide={wide}/></View>
  <Shade id="verdictShade" stops={[[0,0],[.42,0],[1,.82]]}/>
  <View style={{position:'absolute',left:0,right:0,top:wide?30:18,alignItems:'center',gap:wide?34:28}}>
   <View style={{alignItems:'center',opacity:lose?.85:1}}>
    {swap&&!reduced?<View style={{width:size,height:size*112/120}}>
      <WebMotionView motionKey="was" frames={[{opacity:1,transform:'translateY(0px) scale(1)'},{opacity:0,transform:'translateY(10px) scale(.92)'}]} options={{duration:500,delay:500,easing:'ease-in',fill:'both'}} style={StyleSheet.absoluteFill}><RankedBadge tier={r.before.tier} size={size}/></WebMotionView>
      <WebMotionView motionKey="now" frames={[{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'translateY(0px)'}]} options={{duration:600,delay:700,easing:'ease-out',fill:'both'}}><RankedBadge tier={r.after.tier} size={size}/></WebMotionView>
     </View>:<RankedBadge tier={r.placedNow?null:r.after.tier} size={size}/>}
    <View style={{position:'absolute',bottom:-16,alignItems:'center'}}>
     <WebMotionView motionKey={reduced?null:'stamp'} frames={lose?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'rotate(-8deg) scale(1.9)'},{opacity:1,transform:'rotate(-8deg) scale(1)'}]} options={{duration:lose?700:420,delay:late,easing:lose?'ease-out':'cubic-bezier(.25,1.45,.5,1)',fill:'both'}} style={{transform:[{rotate:lose?'-4deg':'-8deg'}]}}><InkStamp word={main} lose={lose}/></WebMotionView>
     {!!tierWord&&<WebMotionView motionKey={reduced?null:'stamp2'} frames={[{opacity:0,transform:'rotate(6deg) scale(1.6)'},{opacity:1,transform:'rotate(6deg) scale(1)'}]} options={{duration:400,delay:1600,easing:'cubic-bezier(.25,1.45,.5,1)',fill:'both'}} style={{marginTop:-10,transform:[{rotate:'6deg'}]}}><InkStamp word={tierWord} lose={r.demoted} small/></WebMotionView>}
    </View>
   </View>
   <WebMotionView {...appear(r.demoted?1400:800,reduced)} style={{paddingHorizontal:20,alignItems:'center',gap:4,marginTop:tierWord?18:0}}>
    <Text style={[s.vhead,{color:pal.parch,fontSize:wide?20:17}]}><Text verbatim>{line.lead}</Text>{!!line.bold&&<Text style={{fontWeight:'800'}}>{line.bold}</Text>}{line.tail??''}</Text>
    <Text style={{fontSize:13,fontWeight:'700',color:pal.muted}}>{`${r.won===null?'Hòa':r.won?'Thắng':'Thua'} `}<Text verbatim>{r.names[1-r.side]}</Text>{` ${r.stats[r.side].correct} – ${r.stats[1-r.side].correct} câu đúng`}</Text>
   </WebMotionView>
  </View>
 </View>;
}

/** Thẻ điểm: điểm chạy (sau 0,5 s, 0,9 s), chip ±, bậc + hạng bên phải, thanh gọn huy chương — thanh — huy chương. */
function RateCard({pal,r,reduced,animate}:{pal:Pal;r:RankedResult;reduced:boolean;animate:boolean}){
 const [val,setVal]=useState(animate&&!reduced?Math.round(r.before.rating):Math.round(r.after.rating));
 useEffect(()=>{if(!animate||reduced){setVal(Math.round(r.after.rating));return;}let timer:ReturnType<typeof setInterval>;const start=setTimeout(()=>{const at=Date.now();timer=setInterval(()=>{const p=Math.min(1,(Date.now()-at)/900);setVal(Math.round(r.before.rating+(r.after.rating-r.before.rating)*(1-(1-p)**3)));if(p===1)clearInterval(timer);},16);},500);return()=>{clearTimeout(start);clearInterval(timer);};},[r.id]);
 if(!r.before.placed&&!r.placedNow){const done=r.after.placement;return <Card pal={pal} style={s.pad}><View style={s.row}><Text style={[s.h2,{color:pal.accent}]}>Xếp lớp</Text><Text style={[s.cap,{color:pal.muted}]}><Text style={{fontWeight:'800',color:pal.parch}}>{done}</Text>/3 trận</Text></View><PlaceCells pal={pal} results={Array.from({length:3},(_,i)=>i<done?(i===done-1?(r.won===null?'draw':r.won?'win':'loss'):'win'):null)}/><Text style={[s.cap,{color:pal.muted}]}>{`Còn ${Math.max(0,3-done)} trận nữa là biết bạn học lớp mấy.`}</Text></Card>;}
 const tier=r.after.tier??0,next=RANKED_TIERS[tier+1],lo=RANKED_TIERS[tier].min,hi=next?.min??RANKED_TIERS[17].min,cl=(v:number)=>Math.max(0,Math.min(100,(v-lo)/Math.max(1,hi-lo)*100)),a=cl(r.before.rating),b=cl(r.after.rating),gain=r.delta>0;
 const note=r.promoted?' · lên lớp':r.demoted?' · xuống lớp':r.placedNow?' · vừa xếp lớp xong':'';
 return <Card pal={pal} style={s.pad}>
  <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
   <Text style={{fontSize:42,lineHeight:46,fontWeight:'900',color:pal.parch,fontVariant:['tabular-nums']}}>{val}</Text>
   <WebMotionView motionKey={reduced?null:'delta'} frames={[{transform:'scale(2)',opacity:0},{transform:'scale(1)',opacity:1}]} options={{duration:400,delay:1300,easing:'cubic-bezier(.2,1.6,.4,1)',fill:'both'}}><Text style={{fontSize:15,fontWeight:'900',borderRadius:8,paddingHorizontal:8,paddingVertical:3,overflow:'hidden',color:gain?'#0B2B1E':'#3A0B08',backgroundColor:gain?GOOD:BAD,fontVariant:['tabular-nums']}}>{`${r.delta>0?'+':r.delta<0?'−':''}${Math.abs(r.delta)}`}</Text></WebMotionView>
   {/* Tên bậc một dòng, ghi chú (lên lớp/tạm tính) xuống dòng dưới để không tràn chữ trên điện thoại (QA 39 #6). */}<View style={{marginLeft:'auto',alignItems:'flex-end',flexShrink:1,minWidth:0}}><Text style={{fontFamily:SERIF,fontSize:18,fontWeight:'700',color:pal.parch}}>{tr(RANKED_TIERS[tier].name)}</Text>{(!!note||r.after.provisional)&&<Text style={{fontSize:13,color:pal.muted,textAlign:'right'}}>{[note&&tr(note.replace(/^ · /,'')),r.after.provisional&&tr('tạm tính')].filter(Boolean).join(' · ')}</Text>}{!!r.after.rank&&<Text style={{fontSize:13,color:pal.muted}}>{tr('hạng #{0}',{0:r.after.rank})}</Text>}</View>
  </View>
  {!r.rated&&<Text style={[s.cap,{color:pal.muted}]}>{`Trận không tính điểm · ${r.unratedReason==='pair_daily_limit'?'Cặp này đã đủ 3 trận tính điểm trong 24 giờ':r.unratedReason}`}</Text>}
  {next&&<View style={{flexDirection:'row',alignItems:'center',gap:8}}><RankedBadge tier={tier} size={52}/><View style={{flex:1,height:16,borderRadius:8,backgroundColor:'#ffffff0f',overflow:'hidden'}}>
   <View style={{position:'absolute',left:0,top:0,bottom:0,width:`${gain?a:b}%`,backgroundColor:'#B98A12'}}/>
   {gain?<WebMotionView motionKey={reduced?null:'gain'} frames={[{transform:'scaleX(0)'},{transform:'scaleX(1)'}]} options={{duration:900,delay:1100,easing:'ease-out',fill:'both'}} style={{position:'absolute',top:0,bottom:0,left:`${a}%`,width:`${b-a}%`,backgroundColor:'#F5CF5A',boxShadow:'0 0 10px #F5CF5A88',transformOrigin:'left'} as any}/>
    :<View style={{position:'absolute',top:0,bottom:0,left:`${b}%`,width:`${a-b}%`,...(Platform.OS==='web'?{backgroundImage:'repeating-linear-gradient(135deg,#FF8E8655 0 4px,transparent 4px 8px)'}:{backgroundColor:'#FF8E8640'})} as any}/>}
   <Text style={{position:'absolute',right:8,top:0,bottom:0,lineHeight:16,fontSize:11,fontWeight:'700',color:pal.muted}}>{`còn ${Math.max(0,hi-Math.round(r.after.rating))}`}</Text>
  </View><RankedBadge tier={tier+1} size={52}/></View>}
 </Card>;
}

/** Tổng kết hai bên: số mình — nhãn — số đối thủ, bên hơn sáng chữ. */
function Summary({pal,r}:{pal:Pal;r:RankedResult}){
 const me=r.stats[r.side],op=r.stats[1-r.side];
 const rows:[string,number|string,number|string,'hi'|'lo',number,number][]=[['Câu đúng',me.correct,op.correct,'hi',me.correct,op.correct],['Câu sai',me.wrong,op.wrong,'lo',me.wrong,op.wrong],['Bỏ qua',me.skipped,op.skipped,'lo',me.skipped,op.skipped],['Trung bình mỗi câu',sec(me.meanMs),sec(op.meanMs),'lo',me.meanMs,op.meanMs],['Combo cao nhất',me.bestCombo,op.bestCombo,'hi',me.bestCombo,op.bestCombo],['Câu phạt gửi đi',me.sent,op.sent,'hi',me.sent,op.sent]];
 return <Card pal={pal} style={[s.pad,{gap:0}]}>
  <View style={[s.row,{paddingBottom:6}]}><Text style={[s.h2,{color:pal.accent}]}>Tổng kết trận</Text><Text style={[s.cap,{color:pal.muted}]}>{`Thời gian ${clock(r.durationMs)}`}</Text></View>
  <View style={{flexDirection:'row',alignItems:'center',paddingBottom:8,borderBottomWidth:1,borderColor:pal.line}}>
   <View style={{flex:1,flexDirection:'row',alignItems:'center',gap:6,minWidth:0}}><RankedBadge tier={r.before.tier} size={40}/><Text numberOfLines={1} style={{fontSize:13,fontWeight:'800',color:pal.text}}>Bạn</Text></View>
   <View style={{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'flex-end',gap:6,minWidth:0}}><Text numberOfLines={1} style={{fontSize:13,fontWeight:'800',color:pal.text,flexShrink:1}}><Text verbatim>{r.names[1-r.side]}</Text></Text><RankedBadge tier={r.opp?.tier??null} size={40}/></View>
  </View>
  {rows.map(([k,a,b,dir,x,y],i)=>{const w=x===y?0:(dir==='hi'?(x>y?1:-1):(x<y?1:-1));return <View key={k} style={[{flexDirection:'row',alignItems:'center',paddingVertical:7},i<rows.length-1&&{borderBottomWidth:1,borderColor:'#ffffff08'}]}><Text style={[s.sumV,{color:w>0?pal.parch:pal.muted}]}>{a}</Text><Text style={{flex:1,textAlign:'center',fontSize:12.5,color:pal.muted}}>{k}</Text><Text style={[s.sumV,{textAlign:'right',color:w<0?pal.parch:pal.muted}]}>{b}</Text></View>;})}
 </Card>;
}

/** Các câu đã làm: lọc Sai/Chậm/Tất cả có số, dạng câu tên tiếng Việt, gạch số nhập sai. */
function Questions({pal,r,onPractice}:{pal:Pal;r:RankedResult;onPractice:(skill:string)=>void}){
 const [f,setFilter]=useState<'wrong'|'slow'|'all'>('wrong'),review=(rankedAction:'filter'|'practice_question'|'practice_weak',extra:{rankedFilter?:'wrong'|'slow'|'all';skill?:string}={})=>trackEngagement('ranked_review','versus',{rankedAction,rankedMatch:r.id,rankedFilter:f,...extra}),setF=(k:'wrong'|'slow'|'all')=>{review('filter',{rankedFilter:k});setFilter(k);},wr=r.answers.filter(q=>q.outcome!=='correct'),sl=r.answers.filter(q=>q.outcome==='correct'&&q.slow),show=f==='wrong'?wr:f==='slow'?sl:r.answers;
 const row=(q:RankedAnswer,i:number)=>{const bad=q.outcome!=='correct'||!!q.slow;return <View key={q.n} style={[s.qr,i>0&&{borderTopWidth:1,borderColor:pal.line}]}>
  <Text style={{width:22,textAlign:'right',fontSize:11,color:pal.muted,fontVariant:['tabular-nums']}}>{q.n}</Text>
  <View style={{flex:1,minWidth:0,gap:1}}><Text style={{fontSize:16,fontWeight:'800',color:pal.parch,fontVariant:['tabular-nums']}}><Text verbatim>{q.text}</Text> = <Text style={{color:q.outcome!=='correct'?GOOD:pal.parch}}>{q.answer}</Text></Text>
   {q.outcome==='wrong'?<Text style={{fontSize:12,color:pal.muted}}>Bạn nhập <Text style={{color:BAD,textDecorationLine:'line-through'}}>{q.typed??'—'}</Text></Text>:q.outcome==='skip'?<Text style={{fontSize:12,color:pal.muted}}>Bạn bỏ qua</Text>:q.slow?<Text style={{fontSize:12,color:pal.muted}}>{`Chậm · thường ${sec(q.usualMs??0)}`}</Text>:null}
   {bad&&<Text style={{fontSize:11,fontWeight:'700',color:pal.accent}}>{skillName(q.skill)}</Text>}</View>
  <Text style={{fontSize:13,fontWeight:'800',color:q.slow?SLOW:pal.muted,fontVariant:['tabular-nums']}}>{sec(q.ms)}</Text>
  {bad?<Pressable accessibilityRole="button" onPress={()=>{review('practice_question',{skill:q.skill});onPractice(q.skill);}} style={[s.qgo,{borderColor:'#B49B5D88'}]}><Text style={{fontSize:12.5,fontWeight:'800',color:pal.accent}}>Luyện</Text></Pressable>:<Text style={{width:32,textAlign:'center',color:GOOD,fontWeight:'900'}}>✓</Text>}
 </View>;};
 const tab=(k:'wrong'|'slow'|'all',label:string,n:number)=><Pressable key={k} accessibilityRole="tab" accessibilityState={{selected:f===k}} onPress={()=>setF(k)} style={[s.qf,{borderColor:f===k?pal.accent:pal.line,backgroundColor:f===k?pal.accent:'transparent'}]}><Text style={{fontSize:13,fontWeight:'800',color:f===k?'#1C2A4A':pal.muted}}>{`${tr(label)} · ${n}`}</Text></Pressable>;
 const weak=[...new Set([...wr,...sl].map(q=>q.skill))];
 return <Card pal={pal} style={[s.pad,{gap:10}]}>
  <View style={s.row}><Text style={[s.h2,{color:pal.accent}]}>Các câu đã làm</Text><Text style={[s.cap,{color:pal.muted}]}>{`${r.answers.length} câu`}</Text></View>
  <View style={{flexDirection:'row',gap:6}}>{tab('wrong','Sai',wr.length)}{tab('slow','Chậm',sl.length)}{tab('all','Tất cả',r.answers.length)}</View>
  <View>{show.length?show.map(row):<Text style={[s.cap,{color:pal.muted,paddingVertical:10}]}>Không có câu nào.</Text>}</View>
  {f==='slow'&&<Text style={{fontSize:12,lineHeight:18,color:pal.muted}}>Chậm: lâu hơn gấp rưỡi thời gian thường của bạn ở câu cùng độ khó.</Text>}
  {weak.length>0&&<Pressable accessibilityRole="button" onPress={()=>{review('practice_weak',{skill:weak[0]});onPractice(weak[0]);}} style={[s.ghostWide,{borderColor:pal.edge,backgroundColor:pal.panel}]}><Text style={{fontSize:14,fontWeight:'700',color:pal.text}}>Luyện các dạng vừa sai và chậm</Text></Pressable>}
 </Card>;
}


/** Lớp tối dọc phủ cảnh để chữ luôn đọc được. Web dùng CSS gradient; app vẽ bằng SVG (CSS backgroundImage bị bỏ qua trên app — QA 39 #8). */
function Shade({id,stops}:{id:string;stops:[number,number][]}){
 if(Platform.OS==='web')return <View pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundImage:`linear-gradient(180deg,${stops.map(([o,a])=>`rgba(6,9,22,${a}) ${o*100}%`).join(',')})`} as any]}/>;
 return <View pointerEvents="none" style={StyleSheet.absoluteFill}><Svg width="100%" height="100%" preserveAspectRatio="none"><Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">{stops.map(([o,a],i)=><Stop key={i} offset={o} stopColor="#060916" stopOpacity={a}/>)}</LinearGradient></Defs><Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`}/></Svg></View>;
}
/** Màn lộ bậc khi lên lớp / xếp lớp xong (toàn màn hình, người chơi bấm Tiếp tục mới đóng). */
export function LevelReveal({pal,r,wide,reduced,visible,onClose}:{pal:Pal;r:RankedResult|null;wide:boolean;reduced:boolean;visible:boolean;onClose:()=>void}){
 // Đo khoảnh khắc thưởng (17/11): đã hiện và bấm Tiếp tục sau bao lâu.
 const shownAt=useRef(0);
 useEffect(()=>{if(!visible||!r||r.after.tier===null)return;shownAt.current=Date.now();trackEngagement('ranked_reveal','versus',{rankedAction:'shown',rankedMatch:r.id,rankedAfterTier:r.after.tier,rankedPlacedNow:+r.placedNow,rankedPromoted:+r.promoted});},[visible,r?.id]);
 const close=()=>{if(r)trackEngagement('ranked_reveal','versus',{rankedAction:'continue',rankedMatch:r.id,rankedAfterTier:r.after.tier??undefined,rankedViewMs:Math.max(0,Date.now()-shownAt.current)});onClose();};
 if(!r||r.after.tier===null)return null;
 const t=RANKED_TIERS[r.after.tier],placed=r.placedNow,d=(ms:number)=>reduced?0:ms;
 const label=placed?`XẾP LỚP XONG · ${r.after.wins} THẮNG, ${Math.max(0,r.after.matches-r.after.wins-r.after.draws)} THUA`:'LÊN LỚP';
 const sub=placed?`${Math.round(r.after.rating)} điểm · từ giờ mỗi trận đều tính điểm`:r.after.tier===17?`Chạm ${RANKED_TIERS[17].min} điểm và vào top 10`:`Chạm mốc ${t.min} điểm`;
 return <Modal visible={visible} transparent={false} animationType={reduced?'none':'fade'} onRequestClose={close}><View style={{flex:1,backgroundColor:pal.bg}}>
  <View pointerEvents="none" style={StyleSheet.absoluteFill}><RankedScene tier={r.after.tier} wide={wide}/></View>
  <Shade id="revealShade" stops={[[0,.25],[.45,.55],[.8,.9],[1,.9]]}/>
  <View style={{flex:1,alignItems:'center',justifyContent:'center',gap:8,paddingHorizontal:24}}>
   <View style={{width:184,height:184,marginBottom:10,alignItems:'center',justifyContent:'center'}}>
    <WebMotionView motionKey={reduced?null:'old'} frames={[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.85)'}]} options={{duration:450,delay:1100,easing:'ease-in',fill:'both'}} style={[StyleSheet.absoluteFill,{alignItems:'center',justifyContent:'center'},reduced&&{opacity:0}]}><RankedBadge tier={placed?null:r.before.tier} size={170}/></WebMotionView>
    <WebMotionView motionKey={reduced?null:'new'} frames={[{opacity:0,transform:'scale(1.7)'},{opacity:1,transform:'scale(1)'}]} options={{duration:450,delay:1150,easing:'cubic-bezier(.25,1.45,.5,1)',fill:'both'}}><RankedBadge tier={r.after.tier} size={170}/></WebMotionView>
    {!reduced&&<WebMotionView motionKey="ring" frames={[{opacity:.75,transform:'scale(.85)'},{opacity:0,transform:'scale(1.6)'}]} options={{duration:1000,delay:1400,easing:'ease-out',fill:'both'}} style={[StyleSheet.absoluteFill,{borderRadius:92,borderWidth:3,borderColor:pal.accent,opacity:0}]}/>}
   </View>
   <WebMotionView {...appear(d(1550),reduced)}><Text style={{fontSize:13,fontWeight:'800',letterSpacing:3,color:pal.accent,textAlign:'center'}}>{label}</Text></WebMotionView>
   <WebMotionView {...appear(d(1650),reduced)}><Text style={{fontFamily:SERIF,fontSize:40,lineHeight:44,fontWeight:'700',color:pal.parch,textAlign:'center',textShadowColor:'rgba(0,0,0,0.6)',textShadowOffset:{width:0,height:2},textShadowRadius:6}}>{t.name}</Text></WebMotionView>
   <WebMotionView {...appear(d(1750),reduced)}><Text style={{fontSize:14,color:pal.text,textAlign:'center'}}>{sub}</Text></WebMotionView>
   <WebMotionView interactive {...appear(d(2100),reduced)} style={{marginTop:18,width:220}}><GoldButton label={getLanguage()==='en'?'Continue':'Tiếp tục'} onPress={close}/></WebMotionView>
  </View>
 </View></Modal>;
}

/** Thân màn kết quả (không gồm thanh nút ghim đáy). */
export function RankedResultView({pal,r,wide,reduced,animate,guestCard,form,onPractice}:{pal:Pal;r:RankedResult;wide:boolean;reduced:boolean;animate:boolean;guestCard:ReactNode;form:ReactNode;onPractice:(skill:string)=>void}){
 const left=<View style={{gap:14}}><RateCard pal={pal} r={r} reduced={reduced} animate={animate}/>{guestCard}{form}<Summary pal={pal} r={r}/></View>,right=<Questions pal={pal} r={r} onPractice={onPractice}/>;
 return <View><Verdict pal={pal} r={r} wide={wide} reduced={reduced||!animate}/>
  {wide?<View style={[s.ww,{flexDirection:'row',gap:22,alignItems:'flex-start'}]}><View style={{flex:1,minWidth:0}}>{left}</View><View style={{flex:1,minWidth:0}}>{right}</View></View>
   :<View style={{padding:16,paddingTop:14,gap:14}}>{left}{right}</View>}
 </View>;
}
const s=StyleSheet.create({
 pad:{padding:14,gap:10},row:{flexDirection:'row',justifyContent:'space-between',alignItems:'baseline',gap:8},
 h2:{fontFamily:SERIF,fontSize:19,fontWeight:'700'},cap:{fontSize:13,lineHeight:19},
 vhead:{fontFamily:SERIF,lineHeight:24,textAlign:'center',textShadowColor:'rgba(0,0,0,0.7)',textShadowOffset:{width:0,height:1},textShadowRadius:4},
 sumV:{width:70,fontSize:16,fontWeight:'900',fontVariant:['tabular-nums']},
 qr:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:9},
 qgo:{minHeight:32,paddingHorizontal:10,borderRadius:9,borderWidth:1,backgroundColor:'#E6C88710',justifyContent:'center'},
 qf:{flex:1,minHeight:36,borderRadius:10,borderWidth:1,alignItems:'center',justifyContent:'center'},
 ghostWide:{minHeight:44,borderRadius:12,borderWidth:1,alignItems:'center',justifyContent:'center',paddingHorizontal:12},
 ww:{width:'100%',maxWidth:1100,alignSelf:'center',paddingHorizontal:32,paddingTop:18,paddingBottom:40},
});
