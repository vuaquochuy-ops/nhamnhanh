import{usesReview,reviewOfferNow}from'./review-ladder.js';
import{usesAmounts,amountCompletion,canOfferDirect}from'./amount-practice.js';
import{isAdaptive,adaptiveLevel,practiceCount}from'./adaptive-practice.js';
import React,{useRef,useEffect}from'react';
import{currentTask,nice}from'./engine.js';
import{TRIAL_GROUPS,usesTrials}from'./division-trials.js';
import{growingScene}from'./growing-scene.js';
export function GrowingDivisionModel({state:s,question:q,send,Pad,Btn,onKey,onSubmit,canType}){
 const work=useRef(null);useEffect(()=>{work.current?.scrollTo({top:0,behavior:'instant'})},[s.id,s.phase,s.index,s.step]);
 const t=currentTask(s),v=s.values,scene=growingScene(s,q),has=id=>Object.hasOwn(v,id);
 const review=usesReview(s),amount=usesAmounts(s),adaptive=isAdaptive(s),level=adaptive?adaptiveLevel(s):0,groupEntry=!amount&&adaptive&&(t?.id==='plan'||level===2&&t?.id==='base'||level===2&&t?.id==='tail'),trying=t?.id.startsWith('trial'),choosing=!s.solved&&(t?.id==='select'||t?.id==='selectAmount'),completedTrials=TRIAL_GROUPS.filter(n=>has('trial'+n));
 const title=s.solved?'Bạn đã ghép được cả câu!':adaptive&&!trying&&!choosing?t.label:trying?t.label:choosing?review?t.label:amount?'Chọn một phần dễ chia':'Lấy nhiều nhất bao nhiêu nhóm?':t.id==='chunk'?'Tách một phần dễ chia':t.id==='left'?'Còn lại bao nhiêu?':t.id==='final'?'Cộng hai phần thương':'Phần này có bao nhiêu nhóm?';
 const expression=adaptive&&!trying?t.expression.replace(' = □','').replace('□','…'):trying?t.expression.replace(' = □',''):t?.id==='chunk'?`${q.b} × …`:t?.id==='left'?`${q.a} − ${v.chunk}`:t?.id==='base'?`${v.chunk} ÷ ${q.b}`:t?.id==='tail'?`${v.left} ÷ ${q.b}`:`${v.base} + ${v.tail}`;
 const completion=amount?amountCompletion(s):adaptive&&s.phase==='practice'?(s.simulated?'Lượt xem thử, không lưu tiến bộ.':s.questionMistakes>0||s.questionHints>0||s.modelExpanded?'Câu này có nhập sửa hoặc trợ giúp; giữ mức hiện tại.':level===3?'Bạn đã tự giải cả câu.':s.supportStreak===1?`${s.index===7?'Lượt sau':'Câu sau'} sẽ bớt một lớp hỗ trợ.`:'Tự làm đúng 1/2 câu liên tiếp để bớt hỗ trợ.'):'Hai phần đã ghép thành đáp án cuối.';
 const hint=s.peek?`${t.expression.replace('□',String(t.answer))}`:s.hint>0?t.hints[Math.min(s.hint-1,1)]:null;
 return <section className={"gm-shell"+(choosing?" gm-select-step":"")+(amount?" gm-amount-mode":"")+(scene.hidden?" gm-direct-step":"")+(review&&level===2&&t.id==='tail'?" gm-compound-step":"")} aria-label="Giải từng bước trên một sơ đồ">
  <div className="gm-top"><strong>{q.prompt} = {s.solved?v.final:'?'}</strong><span>{s.phase==='learn'?'Ví dụ':`${s.index+1}/${practiceCount(s)}`}</span></div>
  <div className="gm-work-area" ref={work}>{s.modelNotice&&<p className="gm-level-notice" role="status">{s.modelNotice}</p>}{!scene.hidden&&<div className={'gm-scene gm-stage-'+scene.stage+(scene.compact?' gm-scene-compact':'')} aria-label="Sơ đồ hình thành từ kết quả đúng">
   {!scene.compact&&<div className="gm-total">{q.a}</div>}
   {!scene.compact&&<div className={'gm-bar'+(scene.split?' gm-is-split':'')} style={scene.split?{gridTemplateColumns:`minmax(100px,${scene.parts[0].value}fr) minmax(65px,${q.a-scene.parts[0].value}fr)`}:undefined}>
    {scene.parts.map(p=><div key={p.id} className={'gm-piece gm-piece-'+p.id+(p.focused?' gm-piece-focus':'')+(p.value===null?' gm-piece-unknown':'')} aria-label={p.id==='whole'?`Tổng ${q.a}`:`${p.id==='chunk'?'Phần đầu':'Phần còn lại'}: ${p.value??'chưa tìm'}`} data-model-part={p.id}><strong>{p.id==='whole'?'':p.value??'?'}</strong></div>)}
   </div>}
   {trying&&completedTrials.length>0&&<div className="gm-trial-memory" aria-label="Các mốc bạn vừa tính">{completedTrials.map(n=><span key={n}>{q.b} × {n} = <strong>{v['trial'+n]}</strong></span>)}</div>}
   {scene.showGroups&&<div className="gm-groups" style={scene.compact?{gridTemplateColumns:'1fr 1fr'}:{gridTemplateColumns:`minmax(100px,${v.chunk}fr) minmax(65px,${q.a-v.chunk}fr)`}} aria-label={amount?"Kết quả hai phép chia":"Số nhóm của từng phần"}>
    {['base','tail'].map(id=><div key={id} className={'gm-group'+(scene.focus===id?' gm-group-focus':'')} data-model-group={id}>{has(id)?<><strong>{v[id]}</strong><span>{scene.compact?' nhóm':` × ${q.b}`}</span></>:scene.focus===id?<span className="gm-group-pending">{amount?'?':'? nhóm'}</span>:null}</div>)}
   </div>}
   {s.solved&&<div className="gm-finished-sum">{v.base} + {v.tail} = {v.final}</div>}
  </div>}
  {review&&reviewOfferNow(s)&&<button className="text-button gm-direct-offer" disabled={s.input!==''} onClick={()=>send({type:'REVIEW_DIRECT_NOW'})}>Thử giải cả câu này</button>}
  <div className={'gm-prompt gm-prompt-'+scene.focus} aria-current={!s.solved?'step':undefined} aria-live="polite"><h2>{title}</h2>
   {choosing?<><p className="gm-choice-rule">{review?`Chọn một bội nhỏ hơn ${q.a}.`:amount?`Chọn phần nhỏ hơn ${q.a}.`:`Tổng của các nhóm chưa vượt ${q.a}.`}</p><div className="gm-choices">{TRIAL_GROUPS.map(n=><button key={n} disabled={!canType} className={s.feedback&&s.input===String(amount?v['trial'+n]:n)?'gm-choice-wrong':''} aria-label={amount?`Chọn ${v['trial'+n]}, kết quả ${q.b} nhân ${n}`:`${n} nhóm, ${q.b} nhân ${n} bằng ${v['trial'+n]}`} onClick={()=>send(amount?{type:'MODEL_PICK_AMOUNT',amount:v['trial'+n]}:{type:'MODEL_PICK_TRIAL',groups:n})}><strong>{amount?v['trial'+n]:`${n} nhóm`}</strong><span>{amount?`${q.b} × ${n}`:`${q.b} × ${n} = ${v['trial'+n]}`}</span></button>)}</div></>:!s.solved&&<><div className="gm-equation"><span>{amount&&t.id==='chunk'?review?'Bội':'Tách':groupEntry?(t.id==='tail'?'Còn':'Lấy trước'):`${expression} = `}</span><span className={'gm-answer'+(s.feedback?' gm-answer-error':'')} role="textbox" aria-label="Đáp án đang nhập" aria-readonly="true" tabIndex={0}>{s.input||'\u00a0'}</span>{groupEntry&&<span>nhóm</span>}</div>{t.id==='chunk'&&!review&&(!adaptive||amount)&&<p className="gm-one-line">{amount?`Nhập phần muốn tách, nhỏ hơn ${q.a}.`:`Chọn một tích nhỏ hơn ${q.a}.`}</p>}</>}
   {s.solved&&<div className="gm-solved-equation">{q.prompt} = {v.final}</div>}
  </div>
  <div className={'gm-feedback'+(s.feedback?' gm-feedback-error':'')} role={s.feedback?'alert':'status'}>{hint?nice(hint):s.feedback?nice(s.feedback.message):s.solved?completion:usesTrials(s)&&(trying||choosing)?s.modelMessage??'':''}</div>
  {amount&&canOfferDirect(s)&&<button className="text-button gm-direct-offer" onClick={()=>send({type:'AMOUNT_DIRECT_NEXT'})}>{s.index===7?'Lượt sau thử giải thẳng':'Thử giải thẳng câu tiếp theo'}</button>}
  </div>
  <div className="gm-dock"><Pad onKey={onKey} disabled={!canType||choosing}/>{s.solved?<Btn onClick={()=>send({type:'QUESTION_NEXT'})}>{s.phase==='learn'?'Sang phần tập làm':s.index===practiceCount(s)-1?`Xong ${practiceCount(s)} câu`:'Câu tiếp theo'}</Btn>:<Btn disabled={!s.input||!canType||choosing} onClick={onSubmit}>{choosing?amount?'Chọn phần ở trên':'Chọn số nhóm ở trên':'Kiểm tra'}</Btn>}
   <div className="gm-help">{!s.solved&&<><button className="text-button" onClick={()=>send({type:'HINT'})}>Gợi ý</button>{(s.hint===2||s.questionMistakes>1)&&<button className="text-button" onClick={()=>send({type:'PEEK'})}>Xem cách làm</button>}{adaptive&&s.phase==='practice'&&(review?level>0:amount?level===2:level>0)&&<button className="text-button" onClick={()=>send({type:'MODEL_EXPAND'})}>{review&&level<3?'Tính từng bước':'Hiện lại sơ đồ'}</button>}</>}</div>
  </div>
 </section>
}
