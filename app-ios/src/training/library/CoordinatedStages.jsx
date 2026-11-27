/** @jsxImportSource ../localized */
import React from'react';
import * as E from'./engine.js';
import{coordinatedStages}from'./coordinated-program.js';
import{AddSubSequence}from'./AddSubSequence.jsx';
import{ProductBranches}from'./ProductBranches.jsx';
import{SquareArea}from'./SquareArea.jsx';
import{Scale25Plan}from'./Scale25Plan.jsx';
const own=(c,id)=>Object.hasOwn(c.values,id);
const value=(c,a)=>typeof a==='string'?c.values[a]:a;
function StageBody({c,stage,Value,WorkedRows}){
 const {nodes,source}=stage,values=Object.fromEntries(Object.entries(c.values).filter(([k])=>k!=='final'));
 const sub={...c,nodes,values,final:c.slot(stage.id)},first=c.id.startsWith('X5a');
 if(c.id==='T1-square-product'&&stage.index===0&&nodes.some(n=>n.id.startsWith('sq_'))){
  const q={...c.q,prompt:source.original,nodes:c.q.nodes.slice(0,-2),answer:source.value};return <SquareArea c={{...sub,q}} Value={Value} WorkedRows={WorkedRows}/>;
 }
 if((first&&stage.index!==1)&&nodes.every(n=>['add','sub'].includes(n.op))){
  const steps=nodes.map(n=>({id:n.id,part:n.args[1],sign:n.op==='sub'?'−':'+',result:c.slot(n.id)})),m={start:value(c,source.args[0]),operand:source.args[1],sign:source.op==='sub'?'−':'+',steps,compact:c.compact,final:sub.final};
  return <AddSubSequence c={sub} m={m} Value={Value}/>;
 }
 const product=(first&&stage.index===1)||(c.id==='T1-square-product'&&stage.index===1);
 if(product&&nodes.some(n=>n.id.includes('__part_'))){
  const [a,b]=source.args.map(x=>value(c,x)),right=c.id==='T1-square-product',parts=nodes.filter(n=>n.op==='mul').map(n=>({id:n.id,part:n.args[right?1:0],expression:E.format(n.expression,c.values),result:c.slot(n.id)}));
  const m={parts,merges:[{id:stage.id}],final:sub.final};
  return <ProductBranches c={{...sub,id:right?'M7':'M6',q:{...c.q,prompt:`${a} × ${b}`}}} m={m} Value={Value}/>;
 }
 if(c.id==='T1-times25-root'&&stage.index===0)return <div className="co-scale"><Scale25Plan c={{...sub,id:'M5-25'}}/><WorkedRows c={sub} Value={Value} showDirect={false}/>{!nodes.some(n=>own(c,n.id))&&<p className="chain-start">Bắt đầu từ <strong>{c.q.nodes[0].args[0]}</strong></p>}</div>;
 if(source.op==='root'){
  const area=source.args[0],known=c.has(stage.id),side=known?c.slot(stage.id).value:null;
  return <div className="co-root"><div className="co-root-square" role="img" aria-label={`Hình vuông diện tích ${area}, tìm cạnh`}><small>Diện tích</small><strong>{area}</strong><span>{known?`${side} × ${side}`:'cạnh × cạnh'}</span></div>{!known&&<p className="rv-copy">Tìm số nhân với chính nó bằng {area}.</p>}<WorkedRows c={sub} Value={Value} showDirect={false}/></div>;
 }
 return <WorkedRows c={sub} Value={Value} showDirect={false}/>;
}
export function CoordinatedStages({c,Value,Tree,expressionTree,WorkedRows}){
 const stages=coordinatedStages(c),active=stages.find(s=>s.nodes.some(n=>n.id===c.task?.id)),mental=c.compact&&(c.task?.id==='final'||own(c,'final'));
 return <div className="as-sequence co-stages" data-coordinated-stages={c.id}>
  {!c.preview&&!c.solved&&stages.some(stage=>stage.done)&&<div className="pr-expression-live" aria-label="Biểu thức thay kết quả tại chỗ"><Tree node={expressionTree({...c,nodes:c.q.nodes})} plain/></div>}
  {stages.filter(stage=>c.preview||mental||!active||stage.index<=active.index||stage.nodes.some(n=>own(c,n.id))).map(stage=>{
   const current=!mental&&active?.id===stage.id,expanded=c.preview||current;
   return <section key={stage.id} className={'chain-stage co-stage '+(current?'chain-stage-active':stage.done?'chain-stage-done':'chain-stage-waiting')} aria-current={current?'step':undefined} data-co-stage={stage.id}>
    <div className="chain-stage-heading"><span className="chain-stage-number">{stage.index+1}</span><h3>{stage.title}</h3>{stage.done?<span className="chain-result">→ <strong>{c.values[stage.id]}</strong></span>:<small>{current?'Đang làm':mental?'Nhẩm':'Tiếp theo'}</small>}</div>
    {expanded?<div className="chain-stage-body"><StageBody c={c} stage={stage} Value={Value} WorkedRows={WorkedRows}/></div>:stage.nodes.some(n=>own(c,n.id))?<details className="chain-history"><summary>Xem các phép tính của chặng {stage.index+1}</summary><StageBody c={c} stage={stage} Value={Value} WorkedRows={WorkedRows}/></details>:null}
   </section>;
  })}
  {own(c,'final')&&<div className="as-direct-result"><span>Kết quả cả câu</span><Value slot={c.final} final/></div>}
 </div>;
}
