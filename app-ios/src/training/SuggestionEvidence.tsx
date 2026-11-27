import {useState} from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, Pressable } from './localized/ui';
import {colors} from '../theme';
import {seconds,type Suggestion,type SuggestionObservation} from './types';

const modeName=(mode:SuggestionObservation['mode'])=>({sprint:'Nước Rút',blitz:'Cháy Não',zen:'Leo Tới Nóc'}[mode]);
function Observation({row,showTime=false}:{row:SuggestionObservation;showTime?:boolean}) {
  return <View style={s.row}>
    <Text style={s.location}>Lượt {row.runNumber} · {modeName(row.mode)} · câu {row.questionNumber} · {row.outcome==='skipped'?'Bỏ qua':row.outcome==='wrong'?'Trả lời sai':'Làm đúng'}</Text>
    <Text selectable style={s.question}>{row.prompt}</Text>
    <Text selectable style={s.text}>Đáp án đúng: {row.answer}{showTime&&row.elapsedMs!=null?` · Thời gian: ${seconds(row.elapsedMs)} giây`:''}</Text>
  </View>;
}
export function SuggestionEvidence({suggestion,compact=false}:{suggestion:Suggestion;compact?:boolean}) {
  const [expanded,setExpanded]=useState(false);
  const e=suggestion.explanation;
  if(suggestion.targetGame==='blitz'&&suggestion.need){
    const n=suggestion.need;
    return <View style={s.container}>
      <Pressable accessibilityRole="button" accessibilityState={{expanded}} onPress={()=>setExpanded(!expanded)} style={{minHeight:32,justifyContent:'center'}}><Text style={s.heading}>{expanded?'Thu gọn lý do':'Vì sao gợi ý bài này?'} →</Text></Pressable>
      {expanded&&<><Text style={s.text}>Trong {n.runs} ván Cháy Não đang xét: {n.questions} câu khác nhau, {n.errors} câu sai hoặc bỏ qua.</Text>
      <Text style={s.text}>{n.timed} câu đúng có thời gian dùng được; {n.overTarget} câu chưa vào vùng thưởng tốc độ từ ×1,25, gồm {n.ngu} câu đã hết thanh.</Text>
      {n.questions===1&&<Text style={s.note}>Đây là tín hiệu sớm từ một câu, chưa đủ để gọi là thường xuyên.</Text>}
      <Text style={s.note}>Bài luyện giữ phần đã làm được và bổ sung phần còn thiếu trước khi luyện tốc độ Cháy Não.</Text></>}
    </View>;
  }
  if(!e)return null;
  const errors=[...e.errors].sort((a,b)=>a.runNumber-b.runNumber||a.questionNumber-b.questionNumber);
  const supplemental=[...e.supplementalErrors].sort((a,b)=>a.runNumber-b.runNumber||a.questionNumber-b.questionNumber);
  return <View style={s.container}>
    {compact?<Pressable accessibilityRole="button" accessibilityState={{expanded}} onPress={()=>setExpanded(!expanded)} style={{minHeight:28,justifyContent:'center'}}><Text style={s.heading}>{expanded?'Thu gọn lý do':'Vì sao gợi ý bài này? Xem lý do và các câu sai'} →</Text></Pressable>:<Text style={s.heading}>Vì sao gợi ý bài này?</Text>}
    {(!compact||expanded)&&<>
    {suggestion.mode==='accuracy'?<>
      <Text style={s.text}>Trong {e.sprintRuns} ván Nước Rút đang xét, dạng này có {e.wrong} câu sai và {e.skipped} câu bỏ qua trên {e.questions} câu khác nhau; lỗi xuất hiện ở {e.wrongRuns} ván.</Text>
      <Text style={s.text}>{e.wrongRuns>=2?'Đủ căn cứ gợi ý luyện đúng vì lỗi lặp lại ở ít nhất 2 ván Nước Rút.':`Có lỗi ở 1 ván Nước Rút, được củng cố bởi lỗi ở ${e.supplementalRuns} ván thuộc chế độ khác trên nội dung tương đương.`}</Text>
      {e.latestError&&e.stageTitle&&<Text style={s.text}>Chọn nội dung “{e.stageTitle}” vì lỗi gần nhất trong các câu đang xét là “{e.latestError.prompt}” (lượt {e.latestError.runNumber}, câu {e.latestError.questionNumber}).</Text>}
    </>:<>
      <Text style={s.text}>Có {e.validSpeedQuestions} câu đúng với thời gian hợp lệ, và thời gian trung bình của dạng này chậm hơn mốc tham chiếu ở {e.slowRuns} ván Nước Rút. Vì vậy, gợi ý luyện nhanh thay vì học lại cách làm.</Text>
      <Text style={s.text}>Hiện tại trung bình {seconds(suggestion.meanMs)} giây/câu đúng; đích cuối không quá {seconds(suggestion.targetMs)} giây/câu đúng.</Text>
    </>}
    <Text style={s.note}>Ưu tiên {e.rank}. {e.rankingBasis==='budget'?'Thứ tự dựa trên phần thời gian có thể cải thiện trong các ván tham chiếu.':suggestion.budgetMeasured?'Chưa thấy đóng góp thời gian dương ở bước xếp hạng này; thứ tự xét mức lặp lại của vấn đề, độ chắc chắn và độ mới của bằng chứng.':'Chưa đo được số giây có thể cải thiện cả ván; thứ tự xét mức lặp lại của vấn đề, độ chắc chắn và độ mới của bằng chứng.'}</Text>
    {!!errors.length&&<>
      <Text style={s.heading}>Các câu sai/bỏ qua ở Nước Rút</Text>
      {errors.map(row=><Observation key={`${row.runNumber}:${row.questionNumber}`} row={row}/>)}
    </>}
    {!!supplemental.length&&<>
      <Text style={s.heading}>Các câu bổ sung từ chế độ khác</Text>
      <Text style={s.note}>Các câu dưới đây có nội dung tương đương, chỉ dùng củng cố bằng chứng làm đúng; không chuyển thời gian của chế độ khác sang Nước Rút.</Text>
      {supplemental.map(row=><Observation key={`${row.runNumber}:${row.questionNumber}`} row={row}/>)}
    </>}
    {suggestion.mode==='speed'&&!errors.length&&<Text style={s.note}>Gợi ý này dựa trên tốc độ của các câu đúng, không dựa vào câu sai. Đây là dữ liệu mô phỏng khi chọn hồ sơ thử luyện nhanh.</Text>}
    {suggestion.mode==='accuracy'&&<Text style={s.note}>Cũng có {e.correct} câu đã làm đúng. Lỗi lặp lại trong cửa sổ xét không có nghĩa người chơi chưa biết làm toàn bộ dạng này.</Text>}
    {!!e.laterCorrect.length&&<>
      <Text style={s.heading}>Cùng kiểu câu đã làm đúng sau một lỗi cũ</Text>
      <Text style={s.note}>Hệ thống vẫn ghi nhận bằng chứng mới này để chọn phần đã làm được khi bắt đầu luyện.</Text>
      {e.laterCorrect.map(row=><Observation key={`${row.runNumber}:${row.questionNumber}`} row={row}/>)}
    </>}
    <Text style={s.note}>Đã lọc câu trùng và câu hết giờ trước khi đếm. Số lượt/câu trùng với mục lịch sử của hồ sơ này. Bản dữ liệu test không chứa đáp án người chơi đã gõ; các số đáp án ở trên là đáp án đúng.</Text>
    </>}
  </View>;
}
const s=StyleSheet.create({container:{gap:10,marginTop:4,borderColor:colors.gridMajor,paddingTop:4},heading:{fontSize:15,fontWeight:'800',lineHeight:22,color:colors.ink},text:{fontSize:15,lineHeight:22,color:colors.ink},note:{fontSize:13,lineHeight:19,color:colors.inkSoft},row:{gap:3,borderLeftWidth:3,borderColor:colors.gridMajor,paddingLeft:12,paddingVertical:5},location:{fontSize:13,lineHeight:19,color:colors.inkSoft},question:{fontSize:17,lineHeight:24,fontWeight:'700',color:colors.ink}});
