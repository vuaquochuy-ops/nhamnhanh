/** @jsxImportSource ../localized */
import React from'react';
const known=s=>s?.value!==null&&s?.value!==undefined;
export function ProductBranches({c,m,Value}){
 const [a,b]=c.q.prompt.match(/\d+/g).map(Number),parts=m.parts.map(p=>p.part).join(' + '),right=['M7','M10','M11','M12'].includes(c.id),both=m.parts.every(p=>known(p.result)),merge=m.merges.at(-1),finalKnown=known(m.final),meaningful=['M9','M10','M11','M12'].includes(c.id),step=m.parts.length+1;
 return <div className={'as-sequence product-branches'+(m.parts.length===3?' pb-three':'')+(meaningful?' pb-meaningful':'')} data-product-branches={c.id}>
  <div className="pb-origin" aria-label="Tách số trước khi nhân">{a} × {b}{m.parts.length>1&&<> = {right?`${a} × (${parts})`:`(${parts}) × ${b}`}</>}</div>
  <div className="pb-parts">{m.parts.map((part,i)=>{
   const done=known(part.result),active=c.task?.id===part.id;
   return <section className={'pb-card '+(active?'pb-card-active':done?'pb-card-done':'pb-card-waiting')} data-product-step={i+1} data-memory-part={part.id} key={part.id} aria-label={`Bước ${i+1}: ${meaningful?c.nodes.find(n=>n.id===part.id).expression:part.expression}`} aria-current={active?'step':undefined}>
    <div className="pb-step-title"><span>{i+1}</span><small>Bước {i+1}</small></div>
    <strong className="pb-operation">{meaningful?c.nodes.find(n=>n.id===part.id).expression:part.expression}</strong>
    {done&&<div className="pb-part-answer"><span>=</span><Value slot={part.result} final={m.parts.length===1}/></div>}
   </section>;
  })}</div>
  {merge&&(both||finalKnown)&&<div className="pb-merge" data-product-step={step} data-memory-part={merge.id}><div className="pb-merge-label"><span>{step}</span><small>{both?(m.parts.length===3?'Ghép ba phần':'Ghép hai phần'):'Kết quả cả câu'}</small></div><div className="pb-merge-equation">{both&&<span>{m.parts.map(p=>p.result.value).join(' + ')}{finalKnown?' =':''}</span>}{finalKnown&&<Value slot={m.final} final/>}</div></div>}
 </div>;
}
