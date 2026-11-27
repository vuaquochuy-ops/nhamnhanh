import React from'react';
import{currentTask,nice}from'./engine.js';
import{MODEL_LEVELS,modelLevel}from'./division-model.js';
export function DivisionModel({state:s,question:q,send,Pad,Btn,onKey,onSubmit,canType}){
 const level=modelLevel(s),v=s.values,task=currentTask(s),full=level<2,done=id=>Object.hasOwn(v,id),active=id=>!s.solved&&task?.id===id;
 // The diagram stores accepted results; typing happens only in the main step board.
 function Result({id,label}){const filled=done(id),target=active(id);return <span className={'dm-result'+(filled?' dm-result-filled':'')+(target?' dm-result-target':'')} aria-label={`${label}: ${filled?v[id]:'chưa có kết quả'}`} data-target-current={target?'true':undefined}><span>{filled?v[id]:'…'}</span>{target&&<small>Bước này</small>}</span>}
 const amounts=done('chunk')?[v.chunk,q.a-v.chunk]:[1,1];
 const expression=task?.id==='chunk'?`${q.b} × …`:task?.expression.replace(' = □','').replace('□','?');
 const stepLabel=task?.id==='chunk'?`Tìm một tích của ${q.b}, nhỏ hơn ${q.a}`:task?.id==='left'?'Tính phần còn lại':task?.id==='base'?'Phần đầu được bao nhiêu nhóm?':task?.id==='tail'?'Phần còn lại được bao nhiêu nhóm?':level===3?'Tự giải cả phép chia':'Cộng hai phần thương';
 function diagram(){return <aside className="dm-context" aria-label="Sơ đồ tích lũy kết quả"><div className="dm-context-heading"><strong>Lời giải đang ghép</strong><span>Các kết quả đúng sẽ ở lại đây.</span></div><div className={'dm-diagram '+(full?'':'dm-compact')} aria-label={full?'Chia tổng thành hai phần':'Hai phần thương'}>
   {full&&<><div className="dm-total">{q.a}</div><div className="dm-parts" style={{gridTemplateColumns:`minmax(75px,${amounts[0]}fr) minmax(65px,${amounts[1]}fr)`}}><div className="dm-part dm-yellow"><Result id="chunk" label="Lượng ở phần vàng"/>{level===0&&<small>Phần dễ chia</small>}</div><div className="dm-part dm-mint"><Result id="left" label="Lượng ở phần xanh"/>{level===0&&<small>Còn lại</small>}</div></div></>}
   <div className="dm-groups" style={full?{gridTemplateColumns:`minmax(75px,${amounts[0]}fr) minmax(65px,${amounts[1]}fr)`}:undefined}><div className="dm-group"><div><Result id="base" label="Số nhóm phần đầu"/><span>{full?` × ${q.b}`:' nhóm'}</span></div>{level===0&&<small>Số nhóm phần vàng</small>}</div><div className="dm-group"><div><Result id="tail" label="Số nhóm phần còn lại"/><span>{full?` × ${q.b}`:' nhóm'}</span></div>{level===0&&<small>Số nhóm phần xanh</small>}</div></div>
   <div className="dm-sum"><span>{v.base??'…'} + {v.tail??'…'} = </span><Result id="final" label="Tổng hai phần thương"/></div>
  </div></aside>}
 return <section className="dm-step-layout" aria-label="Giải từng bước, ghép lời giải">
  <div className="dm-overall"><span>ĐANG GIẢI</span><strong>{q.prompt} = {s.solved?v.final:'?'}</strong></div>
  {s.modelNotice&&<p className="dm-notice" role="status">{s.modelNotice}</p>}
  <div className="dm-step-grid"><div className="dm-step-main">
   <div className="dm-step-heading" {...(!s.solved?{'aria-current':'step'}:{})}><span className="eyebrow">{s.solved?'ĐÃ HOÀN THÀNH':`BƯỚC ${s.step+1}`}</span><h2>{s.solved?'Bạn đã ghép được cả lời giải!':stepLabel}</h2></div>
   <div className="dm-step-equation">{s.solved?`${q.prompt} = ${v.final}`:task?.id==='base'&&level===2?'Lấy trước ? nhóm':`${nice(expression)} = ?`}</div>
   {!s.solved&&task?.id==='chunk'&&<p className="dm-step-guide">Thử nhân với 10, 20, 30… Chọn một tích nhỏ hơn {q.a}.</p>}
   {!s.solved&&<div className="dm-main-entry-wrap"><span>{task?.id==='chunk'?'Tích bạn chọn':task?.id==='base'&&level===2?'Số nhóm bạn chọn':'Đáp án của bước này'}</span><div className={'dm-main-entry'+(s.feedback?' dm-main-entry-error':'')} role="textbox" aria-label="Đáp án đang nhập" aria-readonly="true" tabIndex={0}>{s.input||'\u00a0'}</div></div>}
   <div className={'dm-status'+(s.feedback?' dm-status-error':'')} role="status">{s.solved?'Các bước đã nối thành kết quả cuối.':s.feedback?'Cùng sửa bước này nhé':s.modelMessage??'Nhập đáp án bằng bàn phím bên dưới.'}</div>
   {s.feedback&&!s.feedback.correct&&<div className="tp-inline-feedback" role="alert"><strong>Bạn nhập {s.feedback.typed}.</strong><p>{nice(s.feedback.message)}</p></div>}
   {s.hint>0&&!s.solved&&<div className="tp-hint">{nice(task?.hints[Math.min(s.hint-1,1)])}</div>}
   {s.peek&&!s.solved&&<div className="tp-hint">{nice(task?.expression.replace('□',String(task.answer)))}<p>Nhập lại đáp án để tiếp tục.</p></div>}
   <Pad onKey={onKey} disabled={!canType}/>
   {s.solved?<Btn onClick={()=>send({type:'QUESTION_NEXT'})}>{s.phase==='learn'?'Xong ví dụ, sang tập làm':s.index===19?'Xong 20 câu luyện':'Câu tiếp theo'}</Btn>:<Btn disabled={!s.input||!canType} onClick={onSubmit}>Kiểm tra</Btn>}
   {!s.solved&&<div className="tp-help-actions"><button className="text-button" onClick={()=>send({type:'HINT'})}>Gợi ý bước này</button>{(s.hint===2||s.questionMistakes>1)&&<button className="text-button" onClick={()=>send({type:'PEEK'})}>Xem cách làm</button>}{level>0&&<button className="text-button" onClick={()=>send({type:'MODEL_EXPAND'})}>Mở lại sơ đồ đầy đủ</button>}</div>}
   <p className="dm-control-note">{s.phase==='learn'?'Thử thoải mái, không tính giờ.':'Không tính giờ. Cấu trúc chỉ gọn dần sau các câu bạn tự làm được.'}</p>
  </div>{level<3&&diagram()}</div>
  <details className="dm-preview-levels"><summary>Xem thử 4 mức hỗ trợ</summary><p>Chọn mức để làm lại câu này với cấu trúc khác.</p><div>{MODEL_LEVELS.map((name,index)=><button key={name} className={level===index?'selected':''} onClick={()=>send({type:'MODEL_LEVEL',level:index})}>{name}</button>)}</div></details>
 </section>
}
