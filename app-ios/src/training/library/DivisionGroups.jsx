/** @jsxImportSource ../localized */
import React from'react';

export function DivisionGroups({q,children}){
 const [total,groups]=q.prompt.match(/\d+/g).map(Number),perGroup=total/groups,columns=Math.min(groups>5?3:4,perGroup);
 return <div className="as-sequence division-groups">
  <p className="dg-caption"><strong>{total} ô</strong> · chia đều thành {groups} cụm</p>
  <div className={'dg-clusters'+(groups>5?' dg-many':'')} role="img" aria-label={`${total} ô chia đều thành ${groups} cụm bằng nhau`}>
   {Array.from({length:groups},(_,i)=><div className="dg-cluster" data-division-group={i+1} key={i}>
    <small>Cụm {i+1}</small>
    <div className="dg-cells" aria-hidden="true" style={{gridTemplateColumns:`repeat(${columns},14px)`}}>
     {Array.from({length:perGroup},(_,j)=><span data-division-cell="true" key={j}/>)}
    </div>
   </div>)}
  </div>
  <p className="rv-copy">Đếm số ô trong một cụm.</p>
  {children}
 </div>;
}
