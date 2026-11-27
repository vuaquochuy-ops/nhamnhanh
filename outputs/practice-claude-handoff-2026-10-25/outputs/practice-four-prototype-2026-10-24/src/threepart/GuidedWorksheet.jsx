import React,{useRef,useEffect}from'react';
import{worksheetRows}from'./worksheet.js';import{tasks,currentTask,band,hasTrialTable,nice}from'./engine.js';
export function GuidedWorksheet({state:s,question:q,send,Pad,Btn,onKey,onSubmit,canType}){
 const rows=worksheetRows(s),task=currentTask(s),activeEl=useRef(null),scroll=useRef(null),level=s.phase==='learn'?0:band(s.index);
 useEffect(()=>{const el=activeEl.current,container=scroll.current;if(!el||!container)return;const top=el.offsetTop-container.offsetTop;if(top<container.scrollTop||top+el.offsetHeight>container.scrollTop+container.clientHeight)container.scrollTo({top:Math.max(0,top-container.clientHeight/3),behavior:'instant'});},[s.step,s.index,s.id,s.phase]);
 const display=(row)=>{const pieces=nice(row.expression).split('□');return <>{pieces[0]}<span className={'tp-inline-slot'+(row.done?' is-filled':'')} {...(row.active?{role:'textbox','aria-label':'Đáp án đang nhập','aria-readonly':true,tabIndex:0}:{'aria-label':row.done?`Kết quả ${row.value}`:'Chưa làm'})}>{row.value===''?'\u00a0':row.value}</span>{pieces[1]??''}</>};
 return <section className="tp-stacked" aria-label="Bảng giải từng bước">
  <div className="tp-destination"><div className="eyebrow">PHÉP TÍNH CẦN GIẢI</div><div className="tp-destination-equation">{q.prompt}<span> = {s.solved?q.answer:'?'}</span></div><p>{s.id==='D6'?hasTrialTable(s)?'Tính thử 10, 20, 30 nhóm. Chọn số nhóm chưa vượt tổng, rồi chia phần còn lại.':'Vẫn chọn số nhóm tròn chục như trước. Lần này tự thử mốc trong đầu; cần thì mở gợi ý.':s.phase==='learn'?'Cùng điền từng dòng để hiểu cách tính.':level===0?'Làm theo từng bước; có mốc để dựa vào.':level===1?'Tự tìm mốc, rồi hoàn thành các bước.':'Tự tách và chọn mốc. Chỉ mở gợi ý khi cần.'}</p></div>
  <div className="tp-stacked-body"><div className="tp-calculation-column">
   <div className="tp-rows-heading"><strong>Các bước tính</strong><span>{s.solved?'Đã hoàn thành':`Đang làm bước ${s.step+1}/${rows.length}`}</span></div>
   <ol className="tp-solution-rows" ref={scroll} aria-label="Các bước giải phép tính">{rows.map(row=><li key={row.id} ref={row.active?activeEl:null} aria-current={row.active?'step':undefined} className={'tp-solution-row '+(row.active?'is-active':row.done?'is-done':'is-next')}><span className="tp-row-index">{row.index+1}</span><div><div className="tp-row-label">{nice(row.label)}<small>{row.done?'Đã tính':row.active?'Đang làm':'Tiếp theo'}</small></div><div className="tp-row-equation">{display(row)}</div></div></li>)}</ol>
  </div>
  <div className="tp-input-column"><div className={'tp-stacked-status '+(s.feedback?(s.feedback.correct?'is-good':'is-bad'):'')} role="status">{s.solved?'Bạn đã làm được cả câu!':s.feedback?.correct?'Đúng rồi!':s.feedback?'Thử lại nhé':'Điền vào dòng màu vàng'}</div>
   {!s.solved&&s.feedback&&!s.feedback.correct&&<div className="tp-inline-feedback" role="alert"><strong>Bạn nhập {s.feedback.typed}.</strong><p>{nice(s.feedback.message)}</p></div>}
   {!s.solved&&s.hint>0&&<div className="tp-hint" role="status">{nice(task?.hints[Math.min(s.hint-1,1)])}</div>}
   {!s.solved&&s.peek&&<div className="tp-hint">{nice(task?.expression.replace('□',String(task.answer)))}{task?.expression.includes('□')?'':` = ${task?.answer}`}<p>Tự nhập lại để đi tiếp.</p></div>}
   <Pad onKey={onKey} disabled={!canType}/>
   {s.solved?<Btn onClick={()=>send({type:'QUESTION_NEXT'})}>{s.phase==='learn'?'Sang phần tập làm':s.index===19?'Xong20 câu luyện':'Câu tiếp theo'}</Btn>:s.feedback?.correct?<><p className="tp-next-copy">{nice(s.feedback.message)}</p><Btn onClick={()=>send({type:'STEP_NEXT'})}>{s.step+1===tasks(s).length?'Ghép lại cả câu':'Bước tiếp theo'}</Btn></>:<Btn disabled={!s.input||!canType} onClick={onSubmit}>Kiểm tra</Btn>}
   {!s.solved&&!s.feedback?.correct&&<div className="tp-help-actions"><button className="text-button" onClick={()=>send({type:'HINT'})}>Gợi ý thêm</button>{(s.questionMistakes>1||s.hint===2)&&<button className="text-button" onClick={()=>send({type:'PEEK'})}>Xem bước này</button>}</div>}
  </div></div>
 </section>
}
