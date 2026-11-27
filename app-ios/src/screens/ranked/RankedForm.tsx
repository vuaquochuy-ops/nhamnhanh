import {getLanguage} from '../../i18n/core';
import {t as tr} from '../../i18n/core';
import {StyleSheet} from 'react-native';
import {View} from '../../i18n/ui';
import Svg,{Circle} from 'react-native-svg';
import {Text} from '../../i18n/ui';
import {RANKED_TIERS,type RankedProfile} from '../../engine/ranked';
import {RankedBadge,RANKED_PALETTES} from './RankedArtwork';

type Outcome='win'|'loss'|'draw';
/**
 * Thẻ Phong độ (mockup bản 16): vòng tỉ lệ thắng, 10 trận gần nhất (cũ trái, mới phải; luôn đủ 10 ô, Huy 5A),
 * câu chuỗi thắng, bậc + điểm cao nhất. Đang xếp lớp: ba ô T/B theo kết quả từng trận xếp lớp.
 */
export function RankedForm({profile:p,wide,highlightLast=false,placement=[]}:{profile:RankedProfile;wide:boolean;highlightLast?:boolean;placement?:Outcome[]}){
 const placing=!p.placed,c=RANKED_PALETTES[RANKED_TIERS[p.tier??6].group];
 const pct=p.matches?Math.round(p.wins/p.matches*100):0;
 const recent=(p.recentResults??[]).slice(-10);
 const cells:(Outcome|'played'|null)[]=placing?Array.from({length:3},(_,i)=>i<p.placement?placement[i]??'played':null):[...recent,...Array.from({length:Math.max(0,10-recent.length)},()=>null)];
 const lastIndex=placing?p.placement-1:recent.length-1,latest=recent[recent.length-1];
 const streak=placing?'':p.streak>=2?`Thắng ${p.streak} trận liền`:latest==='win'?'Vừa thắng':latest==='loss'?'Vừa thua':latest==='draw'?'Vừa hòa':'';
 const circumference=2*Math.PI*32,arc=circumference*(placing?Math.max(.02,p.placement/3):pct/100),size=wide?92:78;
 const best=<View style={[s.best,{borderColor:c.line},wide?{borderLeftWidth:1,paddingLeft:22,minWidth:210}:{borderTopWidth:1,paddingTop:8}]}>
  {placing?<Text style={{color:c.muted,fontSize:13,lineHeight:20}}>Còn <Text style={{color:c.parch,fontWeight:'800'}}>{`${Math.max(0,3-p.placement)} trận`}</Text> nữa là biết bạn học lớp mấy</Text>:<>
   {wide&&<Text style={[s.label,{color:c.muted}]}>CAO NHẤT TỪNG ĐẠT</Text>}
   <View style={s.bestRow}>{p.peakTier!=null&&<RankedBadge tier={p.peakTier} size={wide?46:30}/>}
    <Text style={{color:c.muted,fontSize:13,lineHeight:20}}>{!wide&&p.peakTier!=null&&tr('Cao nhất')+' '}{p.peakTier!=null?<><Text style={{color:c.parch,fontWeight:'700',fontSize:wide?16:13}}>{tr(RANKED_TIERS[p.peakTier].name)}</Text>{wide?'\n':' · '}<Text style={{color:c.parch,fontWeight:'700',fontVariant:['tabular-nums']}}>{Math.round(p.formPeak??p.peak)}</Text>{wide?' điểm':''}</>:'Chưa có trận sau xếp lớp'}</Text>
   </View>
  </>}
 </View>;
 return <View accessibilityLabel="Phong độ" style={[s.card,{backgroundColor:c.panel,borderColor:c.edge},wide&&s.wide]}>
  <View style={{width:size,height:size,justifyContent:'center',alignItems:'center'}} accessibilityLabel={placing?`Xếp lớp ${p.placement}/3`:`Tỉ lệ thắng ${pct}%`}>
   <Svg width={size} height={size} viewBox="0 0 78 78"><Circle cx={39} cy={39} r={32} stroke="rgba(255,255,255,0.08)" strokeWidth={7} fill="none"/><Circle cx={39} cy={39} r={32} stroke={c.accent} strokeWidth={7} fill="none" strokeDasharray={`${arc} ${circumference}`} strokeLinecap="round" rotation={-90} origin="39,39"/></Svg>
   <View style={s.ringText}><Text style={[s.percent,{color:c.parch}]}>{placing?`${p.placement}/3`:`${pct}%`}</Text><Text style={{fontSize:10,color:c.muted}}>{placing?'xếp lớp':`${p.wins}/${p.matches} thắng`}</Text></View>
  </View>
  <View style={[s.body,wide&&{borderLeftWidth:1,borderColor:c.line,paddingLeft:22}]}>
   <View style={s.head}><Text style={[s.label,{color:c.muted}]}>{placing?'XẾP LỚP':'GẦN ĐÂY'}</Text><Text style={{color:c.parch,fontSize:12,fontWeight:'700'}}>{streak}</Text></View>
   <View style={s.pills} accessibilityLabel="Các trận gần nhất, cũ bên trái, mới bên phải">{cells.map((o,i)=><View key={i} accessibilityLabel={o==='win'?'Thắng':o==='loss'?'Thua':o==='draw'?'Hòa':o==='played'?'Đã đấu':'Chưa đấu'} style={[s.pill,{backgroundColor:o==='win'||o==='played'?'rgba(95,214,168,0.3)':o==='loss'?'rgba(255,142,134,0.26)':o==='draw'?'rgba(180,160,230,0.26)':'rgba(255,255,255,0.05)'},!placing&&p.recentPlacement?.slice(-10)[i]&&{borderWidth:1,borderColor:'rgba(245,207,90,.75)'},highlightLast&&i===lastIndex&&{borderWidth:2,borderColor:'#F5CF5A'}]}><Text style={{color:o==='loss'?'#FFA49D':o==='draw'?'#E0CEFF':'#7FF0C2',fontSize:10.5,fontWeight:'900'}}>{o==='played'?'✓':o?(getLanguage()==='vi'?{win:'T',loss:'B',draw:'H'}:{win:'W',loss:'L',draw:'D'})[o as 'win'|'loss'|'draw']??'':''}</Text></View>)}</View>
   {!wide&&best}
  </View>{wide&&best}
 </View>;
}
const s=StyleSheet.create({card:{padding:14,borderRadius:16,borderWidth:1,flexDirection:'row',gap:14,alignItems:'center'},wide:{gap:24,paddingHorizontal:22,paddingVertical:18},ringText:{position:'absolute',alignItems:'center'},percent:{fontSize:20,fontWeight:'900',fontVariant:['tabular-nums']},body:{flex:1,minWidth:0,gap:10},head:{flexDirection:'row',justifyContent:'space-between',alignItems:'baseline',gap:8},label:{fontSize:11,fontWeight:'800',letterSpacing:1},pills:{flexDirection:'row',gap:4},pill:{flex:1,minWidth:0,height:22,borderRadius:5,alignItems:'center',justifyContent:'center'},best:{gap:6},bestRow:{flexDirection:'row',alignItems:'center',gap:9}});
