import {useState} from 'react';
import {Modal,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
import {api} from '../account/api';
import {colors} from '../theme';
import {SuggestionEvidence} from './SuggestionEvidence';
import {seconds,type CatalogItem,type FixtureContext,type TrainingState,type Suggestion} from './types';

type FixtureCase = FixtureContext['cases'][number];
const caseName = (c:FixtureCase,catalog:CatalogItem[]) => {
  if(c.source==='real')return c.label;
  const skill=c.id==='control-p2'?'P2':c.id==='control-c8'?'C8':null;
  return `Thử luyện nhanh: ${catalog.find(item=>item.id===skill)?.title??'dạng toán mẫu'}`;
};
const compare=(a:Suggestion[],b:Suggestion[])=>{
  const fields=['skill','mode','meanMs','targetMs','milestones','stage','credits','evidenceQuality','budgetMeasured'] as const;
  const select=(xs:Suggestion[])=>JSON.stringify(xs.map(x=>fields.map(k=>x[k]??null)));
  return select(a)===select(b);
};
function Goal({goal,catalog,evidence=goal}:{goal:Suggestion;catalog:CatalogItem[];evidence?:Suggestion}) {
  const item=catalog.find(item=>item.id===goal.skill),stage=item?.stages.find(stage=>stage.id===goal.stage);
  const example=stage?.example??item?.example;
  return <View style={s.goal}>
    <Text style={s.title}>{item?.title??'Dạng toán cần luyện'}</Text>
    {example&&<Text style={s.text}>Ví dụ: {example.q}{example.q.includes('?')?'':' = ?'}</Text>}
    <Text style={s.text}>{goal.mode==='accuracy'?'Mục tiêu: tự làm đúng, chưa yêu cầu tốc độ.':'Mục tiêu: làm nhanh hơn và giữ độ chính xác.'}</Text>
    {stage&&<Text style={s.text}>Nội dung cần luyện: {stage.title}.</Text>}
    {goal.meanMs!=null&&<Text style={s.text}>Hiện tại: trung bình {seconds(goal.meanMs)} giây cho mỗi câu đúng.</Text>}
    {goal.targetMs!=null&&<Text style={s.text}>Đích cuối: trung bình không quá {seconds(goal.targetMs)} giây cho mỗi câu đúng.</Text>}
    {!!goal.milestones.length&&<Text style={s.note}>Các mốc luyện: {goal.milestones.map(x=>seconds(x)).join(' → ')} giây/câu.</Text>}
    {goal.mode==='speed'&&item?.benchmark&&<Text style={s.note}>Mỗi bộ có {item.benchmark.total} câu; cần tự làm đúng ít nhất {item.benchmark.minCorrect} câu và đạt mốc thời gian trung bình.</Text>}
    <SuggestionEvidence suggestion={evidence}/>
  </View>;
}
export function TrainingFixtures({data,busy,onSelect,onReset}:{data:TrainingState;busy:boolean;onSelect:(id:string)=>void;onReset:()=>void}) {
  const f=data.fixture!,selected=f.cases.find(c=>c.id===f.selected)!;
  const [audit,setAudit]=useState<any[]|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(false),[expanded,setExpanded]=useState<number|null>(null),[details,setDetails]=useState(false),[choose,setChoose]=useState(false);
  const inspect=async()=>{setLoading(true);setError('');try{setAudit(await api<any[]>('training-fixtures'));setExpanded(null);}catch(e){setError(e instanceof Error?e.message:'Chưa tải được lịch sử.');}finally{setLoading(false);}};
  const modeName=(mode:string)=>({sprint:'Nước Rút',blitz:'Cháy Não',zen:'Leo Tới Nóc'}[mode]??'Chơi đơn');
  return <View style={s.panel}>
    <View style={s.buttons}>
      <Text style={s.title}>Đang trải nghiệm: {caseName(selected,data.catalog)}</Text>
      <Pressable accessibilityRole="button" disabled={busy} onPress={()=>setChoose(!choose)} style={s.button}><Text style={s.buttonText}>{choose?'Đóng chọn hồ sơ':'Đổi hồ sơ'}</Text></Pressable>
    </View>
    {choose&&<View style={s.buttons}>{f.cases.map(c=><Pressable key={c.id} accessibilityRole="button" accessibilityState={{selected:c.id===f.selected,disabled:busy}} disabled={busy} onPress={()=>onSelect(c.id)} style={[s.button,c.id===f.selected&&s.selected]}><Text style={s.buttonText}>{caseName(c,data.catalog)}</Text></Pressable>)}</View>}
    {details&&<Text style={s.note}>Mỗi hồ sơ giữ tiến độ riêng.</Text>}
    {details&&<Pressable accessibilityRole="button" disabled={busy||loading} onPress={()=>void inspect()} style={s.button}><Text style={s.buttonText}>{loading?'Đang tải…':'Xem lịch sử và lý do gợi ý'}</Text></Pressable>}
    <Pressable accessibilityRole="button" accessibilityState={{expanded:details}} onPress={()=>setDetails(!details)} style={s.button}><Text style={s.buttonText}>{details?'Đóng công cụ kiểm thử':'Công cụ kiểm thử'}</Text></Pressable>
    {details&&<>
    <Text style={s.title}>{caseName(selected,data.catalog)} · Bậc {selected.tier}/5</Text>
    <Text style={s.note}>{selected.runCount} lượt chơi · {selected.questionCount} câu trong dữ liệu mẫu.</Text>
    <Text style={s.note}>{selected.source==='real'?'Lịch sử này chưa đủ thông tin để đánh giá tốc độ, nên chỉ dùng để gợi ý luyện làm đúng.':'Đây là hồ sơ mô phỏng để thử luyện nhanh, không phải lịch sử của người chơi thật.'}</Text>
    <Text style={s.text}>Kết quả cần xuất hiện khi kiểm tra hồ sơ này:</Text>
    {selected.expected.length?selected.expected.map(g=><Goal key={g.skill} goal={g} catalog={data.catalog} evidence={data.suggestions.find(actual=>actual.skill===g.skill&&actual.mode===g.mode)??g}/>):<Text style={s.text}>Chưa đủ bằng chứng để chọn dạng cần luyện. Hệ thống nên chờ thêm lượt chơi.</Text>}
    <Text style={s.text}>{compare(data.suggestions,selected.expected)?'✓ Gợi ý hiện tại khớp kết quả đối chiếu đã chuẩn bị.':'⚠ Gợi ý hiện tại khác kết quả đối chiếu; cần kiểm tra lại.'}</Text>
    <Pressable accessibilityRole="button" disabled={busy} onPress={onReset} style={s.button}><Text style={s.buttonText}>Bắt đầu lại trải nghiệm hồ sơ này</Text></Pressable>
    <Text style={s.note}>Bắt đầu lại bài luyện, tiến độ và các đề đã xem của riêng hồ sơ đang chọn; giữ lịch sử gốc và các hồ sơ khác. Bản tiến độ cũ được lưu dự phòng trên staging.</Text>
      <Text style={s.note}>Bộ thử gồm 10 hồ sơ lịch sử đã ẩn thông tin nhận dạng và 2 hồ sơ mô phỏng. Dữ liệu được giữ nguyên từ {new Date(f.asOf).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})} (giờ Việt Nam); các ván chơi thêm không làm đổi gợi ý của bộ thử này.</Text>
      <Text style={s.note}>Kết quả đối chiếu kiểm tra hệ thống có làm theo các quy tắc đã chốt. Kết quả khớp chưa chứng minh bài luyện giúp người chơi tiến bộ hoặc hệ thống luôn gợi ý đúng với mọi người.</Text>
    </>}
    {!!error&&<Text style={s.text}>{error}</Text>}
    <Modal visible={audit!==null} onRequestClose={()=>setAudit(null)} animationType="slide">
      <ScrollView contentContainerStyle={s.modal}>
        <Pressable accessibilityRole="button" onPress={()=>setAudit(null)} style={s.button}><Text style={s.buttonText}>Đóng lịch sử</Text></Pressable>
        <Text style={s.title}>{caseName(selected,data.catalog)} · Vì sao có gợi ý này?</Text>
        <Text style={s.text}>Hệ thống đang gợi ý:</Text>
        {data.suggestions.length?data.suggestions.map(g=><View key={g.skill} style={s.run}>
          <Goal goal={g} catalog={data.catalog}/>
          <Text style={s.note}>{g.evidenceQuality==='direct'?'Dựa trên lịch sử Nước Rút.':'Có đối chiếu thêm các ván ở chế độ khác.'} {g.budgetMeasured?'Có ván hoàn thành để ước lượng phần thời gian có thể cải thiện.':'Chưa đủ dữ liệu để ước lượng số giây có thể cải thiện trong cả ván.'}</Text>
          <Text style={s.note}>{g.credits?.length?`Lịch sử cho thấy đã tự làm đúng ${g.credits.length} kiểu câu; các phần còn thiếu sẽ được kiểm tra khi luyện.`:'Chưa có phần nào được ghi nhận là đã tự làm đúng từ lịch sử.'}</Text>
        </View>):<Text style={s.text}>Chưa đủ bằng chứng để chọn dạng cần luyện.</Text>}
        <Text style={s.note}>Xét lịch sử trong 7 ngày, tối đa 5 lượt Nước Rút cùng bậc và cùng luật chơi, kèm các ván ở chế độ khác khi cần. Thời gian trong lịch sử thật chỉ để tham khảo vì chưa biết có bị gián đoạn hay không. Không dùng các số này để giao mục tiêu tốc độ.</Text>
        {audit?.map((r,i)=><View style={s.run} key={i}>
          <Pressable accessibilityRole="button" onPress={()=>setExpanded(expanded===i?null:i)} style={s.button}><Text style={s.buttonText}>{r.id} · {modeName(r.result.mode)} · {r.result.log.length} câu · {expanded===i?'Thu lại':'Xem câu đã chơi'}</Text></Pressable>
          {expanded===i&&r.result.log.map((q:any,j:number)=><View key={j} style={s.historyQuestion}>
            <Text style={s.note}>{data.catalog.find(item=>item.id===q.skill)?.title??'Câu tính nhẩm'}</Text>
            <Text style={s.text}>{j+1}. {q.q} → {q.timedOut?'hết giờ':q.skipped?'bỏ qua':q.correct?'đúng':'sai'} · {q.ms==null?'không có thời gian trả lời':seconds(q.ms)+' giây'}</Text>
          </View>)}
        </View>)}
      </ScrollView>
    </Modal>
  </View>;
}
const s=StyleSheet.create({panel:{borderWidth:1,borderColor:colors.ink,borderRadius:16,padding:16,gap:12,backgroundColor:'#fff'},title:{fontSize:19,fontWeight:'800',color:colors.ink},text:{fontSize:15,lineHeight:22,color:colors.ink},note:{fontSize:13,lineHeight:19,color:colors.inkSoft},buttons:{flexDirection:'row',flexWrap:'wrap',gap:8},button:{borderWidth:1,borderColor:colors.ink,borderRadius:8,padding:10,minHeight:44,maxWidth:'100%',justifyContent:'center'},buttonText:{fontSize:14,fontWeight:'700',color:colors.ink},selected:{backgroundColor:colors.highlighter},goal:{gap:6,borderLeftWidth:3,borderColor:colors.highlighter,paddingLeft:12,paddingVertical:4},modal:{padding:24,paddingTop:50,gap:16,maxWidth:1000,width:'100%',alignSelf:'center'},run:{gap:8,borderTopWidth:1,borderColor:colors.gridMajor,paddingTop:12},historyQuestion:{gap:2,paddingVertical:6}});
