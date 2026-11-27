/** @jsxImportSource ../localized */
import React from 'react';

const known=slot=>slot?.value!==null&&slot?.value!==undefined;

// Keep the approved M4 pilot's “10 lần + 1 lần nữa” structure.
// Only accepted answers (or the explicit ×1 given at level 1) enter the cards.
export function ElevenModel({c,m,Value}){
 const both=m.parts.every(part=>known(part.result)),finalKnown=known(m.final);
 return <div className="as-sequence eleven-model" aria-label="Nhân 11 gồm nhân 10 và thêm một lần số ban đầu">
  <div className="eleven-parts">
   {m.parts.map((part,i)=>{
    const active=c.task?.id===part.id,slot=part.result;
    return <React.Fragment key={part.id}>
     {i>0&&<span className="eleven-plus" aria-hidden="true">+</span>}
     <div className={'eleven-card'+(active?' eleven-active':known(slot)?' eleven-known':'')} data-memory-part={part.id} aria-current={active?'step':undefined}>
      <small>{i===0?'10 lần':'1 lần nữa'}{slot.status==='given'?' · Cho sẵn':''}</small>
      <strong>{part.expression}</strong>
      {known(slot)&&<Value slot={slot}/>}
     </div>
    </React.Fragment>;
   })}
  </div>
  {(both||finalKnown)&&<div className="eleven-merge" data-memory-part={m.merges.at(-1).id}>
   {both?<span>{m.parts.map(part=>part.result.value).join(' + ')}{finalKnown?' =':''}</span>:<small>Kết quả cả câu</small>}
   {finalKnown&&<Value slot={m.final} final/>}
  </div>}
 </div>;
}
