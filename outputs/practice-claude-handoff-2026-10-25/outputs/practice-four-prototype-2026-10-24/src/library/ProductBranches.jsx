import React from'react';
const known=s=>s?.value!==null&&s?.value!==undefined;
export function ProductBranches({c,m,Value}){
 const [a,b]=c.q.prompt.match(/\d+/g).map(Number),parts=m.parts.map(p=>p.part).join(' + '),right=c.id==='M7',both=m.parts.every(p=>known(p.result)),merge=m.merges.at(-1),finalKnown=known(m.final);
 return <div className="as-sequence product-branches" data-product-branches={c.id}>
  <div className="pb-origin" aria-label="Tách số trước khi nhân">{a} × {b} = {right?`${a} × (${parts})`:`(${parts}) × ${b}`}</div>
  <div className="pb-parts">{m.parts.map((part,i)=>{
   const done=known(part.result),active=c.task?.id===part.id;
   return <section className={'pb-card '+(active?'pb-card-active':done?'pb-card-done':'pb-card-waiting')} data-product-step={i+1} data-memory-part={part.id} key={part.id} aria-label={`Bước ${i+1}: ${part.expression}`} aria-current={active?'step':undefined}>
    <div className="pb-step-title"><span>{i+1}</span><small>Bước {i+1}</small></div>
    <strong className="pb-operation">{part.expression}</strong>
    {done&&<div className="pb-part-answer"><span>=</span><Value slot={part.result}/></div>}
   </section>;
  })}</div>
  {(both||finalKnown)&&<div className="pb-merge" data-product-step="3" data-memory-part={merge.id}><div className="pb-merge-label"><span>3</span><small>{both?'Ghép hai phần':'Kết quả cả câu'}</small></div><div className="pb-merge-equation">{both&&<span>{m.parts.map(p=>p.result.value).join(' + ')}{finalKnown?' =':''}</span>}{finalKnown&&<Value slot={m.final} final/>}</div></div>}
 </div>;
}
