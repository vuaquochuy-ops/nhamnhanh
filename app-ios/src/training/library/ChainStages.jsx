/** @jsxImportSource ../localized */
import React from 'react';
import * as E from './engine.js';
const owns=(c,id)=>Object.hasOwn(c.values,id);
export function chainStages(c){
 return c.q.nodes.map((source,index)=>{
  const nodes=c.nodes.filter(n=>n.id===source.id||n.id.startsWith(source.id+'__')),accepted=nodes.filter(n=>owns(c,n.id)),done=owns(c,source.id),legacy=done&&nodes.some(n=>n.id.includes('__'))&&!accepted.some(n=>n.id.includes('__'));
  return {id:source.id,index,source,nodes,accepted,done,legacy,sign:source.op==='sub'?'−':'+',verb:source.op==='sub'?'Trừ':'Cộng',operand:source.args[1],result:done?c.values[source.id]:null};
 });
}
export function chainTaskLabel(c){
 const t=c.task;if(!t||['select','final'].includes(t.role))return t?.label;
 const stage=chainStages(c).find(s=>s.nodes.some(n=>n.id===t.id));return stage?`${stage.verb} ${stage.operand}: ${stage.sign==='−'?'bớt':'thêm'} ${t.args[1]}`:t.label;
}
function StageRows({c,stage,Value}){
 const nodes=stage.legacy?[stage.source]:stage.accepted;
 return <div className="as-worked-steps chain-worked-steps">{nodes.map((node,i)=><div className="as-worked-step" data-memory-part={node.id} key={node.id}><span className="chain-substep" aria-label={`Phần ${i+1} của bước ${stage.index+1}`}>{stage.index+1}.{i+1}</span><div className="as-complete-equation"><span>{E.format(node.expression,c.values)} =</span><Value slot={c.slot(node.id)} final={stage.index===c.q.nodes.length-1&&node.id===stage.id}/></div></div>)}</div>;
}
export function ChainStages({c,Value}){
 const stages=chainStages(c),whole=owns(c,'final'),mental=c.compact&&(c.task?.id==='final'||whole),current=stages.findIndex(s=>s.nodes.some(n=>n.id===c.task?.id)),active=mental?-1:current>=0?current:c.solved?stages.length-1:stages.findIndex(s=>!s.done);
 return <div className="as-sequence chain-stages" data-add-sub-sequence={c.id} data-chain-stages="true">
  {stages.map(stage=>{
   const isActive=!c.preview&&stage.index===active,expanded=c.preview||isActive,from=stage.index===0?stage.source.args[0]:stages[stage.index-1].result;
   const status=stage.done?'Đã xong':mental?'Nhẩm từng phần':isActive?'Đang làm':'Tiếp theo';
   return <section className={'chain-stage '+(isActive?'chain-stage-active':stage.done?'chain-stage-done':'chain-stage-waiting')} data-chain-stage={stage.id} data-chain-status={stage.done?'done':isActive?'active':'waiting'} key={stage.id} aria-label={`Bước ${stage.index+1}: ${stage.verb.toLowerCase()} ${stage.operand}`} aria-current={isActive?'step':undefined}>
    <div className="chain-stage-heading"><span className="chain-stage-number">{stage.index+1}</span><h3>{stage.verb} {stage.operand}</h3>{stage.done?<span className="chain-result">→ <strong>{stage.result}</strong></span>:<small>{status}</small>}</div>
    {expanded?<div className="chain-stage-body">
     <div className="chain-parts" aria-label={`Tách ${stage.verb.toLowerCase()} ${stage.operand} thành từng phần`}><strong>{stage.sign}{stage.operand}</strong><span>=</span>{stage.nodes.map(node=>{const used=owns(c,node.id)&&!stage.legacy,partActive=c.task?.id===node.id;return <span className={'chain-part '+(partActive?'chain-part-active':used?'chain-part-done':'')} key={node.id} data-chain-part={node.id}>{stage.sign}{node.args[1]}</span>;})}</div>
     {from!==null&&stage.accepted.length===0&&<p className="chain-start">{stage.index===0?'Bắt đầu từ':'Dùng kết quả bước 1'} <strong>{from}</strong></p>}
     <StageRows c={c} stage={stage} Value={Value}/>
    </div>:stage.done?<details className="chain-history"><summary>Xem các phép tính của bước {stage.index+1}</summary><StageRows c={c} stage={stage} Value={Value}/></details>:null}
   </section>;
  })}
  {whole&&!owns(c,c.final.id)&&<div className="as-direct-result"><span>Kết quả cả câu</span><Value slot={c.final} final/></div>}
 </div>;
}

export function ChainExplanation({c}){
 return <ol className="lib-intro-steps chain-intro-groups">{chainStages(c).map(stage=><li key={stage.id}><strong>{stage.verb} {stage.operand}</strong><ol>{stage.nodes.map(node=><li key={node.id}>{E.solutionLine(node,c.values)}</li>)}</ol></li>)}</ol>;
}
