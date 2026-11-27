/** @jsxImportSource ../localized */
import React from 'react';
import{ADD_SUB_SEQUENCE_IDS,usesAddSubSequence}from'./sequence-scope.js';
export{ADD_SUB_SEQUENCE_IDS,usesAddSubSequence};
const action=step=>step.sign==='−'?'Bớt':'Cộng';
export function addSubIntro(m){return m.steps.map((step,i)=>`${i?action(step).toLowerCase():action(step)} ${step.part}${i===0?' trước':''}`).join(', rồi ')+'. Kết quả bước trước dùng để tính tiếp.';}
export function addSubTaskLabel(c,m){const i=m.steps.findIndex(s=>s.id===c.task?.id);if(i<0)return c.task?.label;const step=m.steps[i],verb=action(step);return i===0?`${verb} phần ${step.part} trước`:i===m.steps.length-1?`${verb} nốt phần ${step.part}`:`${verb} tiếp phần ${step.part}`;}
export function AddSubSequence({c,m,Value}){
 const explicit=step=>Object.hasOwn(c.values,step.id),completed=m.steps.filter(explicit),directResult=Object.hasOwn(c.values,'final');
 const chipStatus=step=>explicit(step)?'done':c.task?.id===step.id?'active':c.compact?'mental':'waiting';
 return <div className="as-sequence" data-add-sub-sequence={c.id}>
  <div className={'as-plan'+(m.steps.length>2?' as-long-plan':'')} aria-label={m.mixed?'Các thao tác theo thứ tự':`${m.operand} gồm ${m.steps.map(s=>s.part).join(' và ')}`}>
   {!m.mixed&&<><strong>{m.sign==='−'?'−':''}{m.operand}</strong><span>=</span></>}{m.steps.map((step,i)=><React.Fragment key={step.id}>{!m.mixed&&<span>{m.sign==='−'?'−':i>0?'+':''}</span>}<span className={'as-part as-part-'+chipStatus(step)} data-source-part={step.id} aria-label={`${chipStatus(step)==='done'?'Đã dùng':chipStatus(step)==='active'?'Đang dùng':'Còn'} phần ${step.part}`}>{m.mixed?`${step.sign} ${step.part}`:step.part}</span></React.Fragment>)}
  </div>
  <p className="as-explanation">{m.steps.map((step,i)=>`${i?action(step).toLowerCase():action(step)} ${step.part}`).join(', rồi ')}.</p>
  {!completed.length&&!directResult&&<div className="as-start"><span>Bắt đầu từ</span><strong>{m.start}</strong></div>}
  <div className="as-worked-steps">{completed.map(step=>{
   const i=m.steps.indexOf(step),from=i===0?m.start:m.steps[i-1].result.value;
   return <div key={step.id} className="as-worked-step" data-memory-part={step.id}>
    <span className="as-step-number" aria-label={`Bước ${i+1}`}>{i+1}</span>
    <div className="as-complete-equation"><span>{from} {step.sign} <span className="as-used-part">{step.part}</span> =</span><Value slot={step.result} final={i===m.steps.length-1}/></div>
   </div>;
  })}</div>
  {directResult&&!explicit(m.steps.at(-1))&&<div className="as-direct-result"><span>Kết quả cả câu</span><Value slot={m.final} final/></div>}
 </div>;
}
