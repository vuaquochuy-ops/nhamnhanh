import { View } from 'react-native';
import {t} from '../i18n/core';
import { Text } from '../i18n/ui';
import {useEffect} from 'react';
import { StyleSheet } from 'react-native';
import {MASTERY_MEASURE_VERSION,tierConfig,type SprintMasteryState,type MasteryResult} from '../engine/sprintMastery';
import {colors} from '../theme';
import {trackMasteryView} from '../account/track';
export function SprintMasteryCard({state,result,compact=false,pending=false,origin,ticket}:{ticket?:string;origin?:'result'|'sprint-ready';state:SprintMasteryState;result?:MasteryResult;compact?:boolean;pending?:boolean}){
 const cfg=tierConfig(state.tier,state.version);
 useEffect(()=>{const observation=result?.observation;trackMasteryView({masteryMeasure:MASTERY_MEASURE_VERSION,masteryTicket:ticket??observation?.ticket,sprintTier:state.tier,masteryVersion:state.version,origin:origin??(result?'result':'sprint-ready'),masteryPasses:state.passes,masteryCompleted:+state.completed,masteryVerified:+(state.verified&&!pending&&(origin!=='result'||!!result)),masteryPassed:result?+result.passed:undefined,masteryPromoted:observation?+observation.promoted:result?+result.promoted:undefined,masteryPassesBefore:observation?.before?.passes,masteryPassesAfter:observation?.after.passes,masteryTierBefore:observation?.before?.tier,masteryTierAfter:observation?.after.tier,masteryFinishedAt:observation?.finishedAt});},[state.tier,state.version,state.passes,state.completed,state.verified,pending,ticket,origin,result?.passed,result?.promoted,result?.observation?.finishedAt]);
 return <View style={[s.box,compact&&s.compact]} accessibilityLiveRegion="polite">
 <Text style={[s.title,compact&&s.compactTitle]}>{result?.completedNow?'CHINH PHỤC ĐỦ 5 BẬC!':result?.promoted?`LÊN BẬC ${state.tier}!`:`NƯỚC RÚT · BẬC ${state.tier}/5`}</Text>
 {!compact&&<View style={s.steps}>{[1,2,3,4,5].map(n=><View key={n} style={[s.step,n<=state.tier&&s.open]}><Text style={{color:colors.ink,fontWeight:'900'}}>{n<state.tier?'✓':n}</Text></View>)}</View>}
 <Text style={[s.body,compact&&s.compactBody]}>{state.completed?'Đã vượt cả 5 bậc. Tiếp tục phá kỷ lục bậc 5!':compact?`20 câu ≤${cfg.seconds}s · Đạt 2 trong 3 lượt để ${t(String(state.tier===5?'chinh phục bậc 5':`lên bậc ${state.tier+1}`))}.`:`20 câu đúng trong ${cfg.seconds} giây ở 2 trong 3 lượt gần nhất ${t(String(state.tier===5?'để hoàn thành hành trình.':`để lên bậc ${state.tier+1}.`))}`}</Text>
 {result?.passed&&!result.promoted&&!result.completedNow&&<Text style={[s.progress,compact&&s.compactProgress]}>Lượt này đạt chuẩn ✓</Text>}
 {state.best[String(state.tier)]!=null&&<Text style={[s.progress,compact&&s.compactProgress]}>Kỷ lục bậc này: {(state.best[String(state.tier)]/1000).toFixed(2)} giây</Text>}
 {!state.completed&&<Text style={[s.progress,compact&&s.compactProgress]}>Đã đạt {Math.min(2,state.passes)}/2 · {state.recent.length?state.recent.map(v=>v?'✓':'○').join('  '):'Chưa có lượt'}{pending?' · Đang xác nhận…':''}</Text>}
 {result&&!result.passed&&<Text style={[s.body,compact&&s.compactBody]}>Lượt này chưa đạt chuẩn. Thử lại nhé!</Text>}
 {compact&&<Text style={s.note}>Đã tính phạt: sai +2s, bỏ +3s · Không tụt bậc.</Text>}
 {!compact&&<Text style={s.note}>Thời gian đã cộng phạt: sai +2 giây, bỏ qua +3 giây. Bỏ giữa chừng sau đếm ngược tính là lượt chưa đạt. Bậc tự tăng, không tụt bậc.</Text>}
 {(state.previousCompleted||state.previousBest?.[String(state.tier)]!=null)&&<Text style={s.note}>Đề trước: {state.previousCompleted?'đã chinh phục 5 bậc':''}{state.previousCompleted&&state.previousBest?.[String(state.tier)]!=null?' · ':''}{state.previousBest?.[String(state.tier)]!=null?`kỷ lục ${(state.previousBest[String(state.tier)]/1000).toFixed(2)}s`:''}. Thành tích được giữ riêng.</Text>}
 {!state.verified&&<Text style={s.note}>Đang dùng tiến trình trên máy. Cần kết nối để xác nhận lên bậc.</Text>}
 </View>;
}
const s=StyleSheet.create({box:{backgroundColor:colors.highlighter,borderWidth:2,borderColor:colors.ink,borderRadius:12,padding:16,gap:8,marginVertical:12},compact:{padding:10,gap:4,marginVertical:8},compactTitle:{fontSize:16,lineHeight:21},compactBody:{fontSize:13,lineHeight:19},compactProgress:{fontSize:13,lineHeight:19},title:{color:colors.ink,fontSize:20,fontWeight:'900'},body:{color:colors.ink,fontSize:15,lineHeight:22},progress:{color:colors.ink,fontWeight:'800',fontSize:16},note:{color:colors.inkSoft,fontSize:12,lineHeight:18},steps:{flexDirection:'row',gap:8},step:{width:34,height:34,borderWidth:1,borderColor:colors.inkSoft,alignItems:'center',justifyContent:'center',borderRadius:17,opacity:.5},open:{backgroundColor:'white',opacity:1,borderColor:colors.ink,borderWidth:2}});
