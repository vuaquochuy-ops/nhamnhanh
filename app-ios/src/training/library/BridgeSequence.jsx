/** @jsxImportSource ../localized */
import React from 'react';
import * as E from './engine.js';
const known=slot=>slot.value!==null&&slot.value!==undefined;
// The anchor is already shown in the current source question, not a future answer.
export function bridgeAnchor(c){return Number(c.nodes[0].expression.match(/=\s*(\d+)\s*$/)[1]);}
export function bridgeIntro(c){return c.id==='C3'?'Tìm phần cần thêm để tới chục. Tách số cộng thành hai phần, rồi cộng lần lượt.':'Tìm phần cần bớt để tới chục. Bớt tới chục trước, rồi bớt phần còn lại.';}
export function bridgeTaskLabel(c){
 const labels=c.id==='C3'?['Cần thêm bao nhiêu để tới chục?','Tìm phần còn lại của số cộng','Cộng phần tới chục trước','Cộng nốt phần còn lại']:['Cần bớt bao nhiêu để tới chục?','Bớt phần tới chục trước','Tìm phần còn lại của số trừ','Bớt nốt phần còn lại'];
 const index=c.nodes.findIndex(n=>n.id===c.task?.id);return index<0?c.task?.label:labels[index];
}
export function BridgeSequence({c,m,Value}){
 const accepted=c.nodes.filter(n=>!n.automatic&&Object.hasOwn(c.values,n.id)),direct=Object.hasOwn(c.values,'final'),anchor=bridgeAnchor(c),gapKnown=known(m.gap),restKnown=known(m.rest);
 const gapActive=gapKnown&&!c.solved&&['n2','n3'].includes(c.task?.id)&&!restKnown||gapKnown&&!c.solved&&c.task?.id===m.milestone.id;
 const expression=node=>{
  const expr=E.format(node.expression,c.values),slot=c.slot(node.id);
  if(expr.includes('□')){const [before,after]=expr.split('□');return <><span>{before}</span><Value slot={slot}/><span>{after}</span></>;}
  return <><span>{expr} =</span><Value slot={slot} final={node.id===c.final.id}/></>;
 };
 return <div className="as-sequence bs-sequence" data-bridge-sequence={c.id}>
  <div className="bs-context"><span>Bắt đầu từ <strong>{m.start}</strong></span><span>Mốc chục <strong>{anchor}</strong></span></div>
  {gapKnown&&restKnown&&<div className="as-plan bs-plan" aria-label="Hai phần của số cần cộng hoặc trừ"><strong>{m.operand}</strong><span>=</span><span className={'as-part '+(gapActive?'as-part-active':'as-part-done')} data-source-part={m.gap.id}>{m.gap.value}</span><span>+</span><span className={'as-part '+(c.task?.id===c.final.id&&!c.solved?'as-part-active':'as-part-done')} data-source-part={m.rest.id}>{m.rest.value}</span></div>}
  <div className="as-worked-steps">{accepted.map((node,i)=><div key={node.id} className="as-worked-step" data-memory-part={node.id}><span className="as-step-number" aria-label={`Bước ${i+1}`}>{i+1}</span><div className="as-complete-equation">{expression(node)}</div></div>)}</div>
  {direct&&!Object.hasOwn(c.values,c.final.id)&&<div className="as-direct-result"><span>Kết quả cả câu</span><Value slot={c.final} final/></div>}
 </div>;
}
