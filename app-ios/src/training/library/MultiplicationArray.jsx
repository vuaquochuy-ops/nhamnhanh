/** @jsxImportSource ../localized */
import React,{useState}from'react';
export const arraySize=n=>Math.max(1,Math.min(12,n));
export function arrayDimensions(rows,cols){return {rows:arraySize(rows),cols:arraySize(cols),total:arraySize(rows)*arraySize(cols)};}
export const sourceArray=c=>{const nums=c.q.prompt.match(/\d+/g).map(Number);return c.id==='S1'?arrayDimensions(nums[0],nums[0]):arrayDimensions(...nums.reverse());};
export const initialArray=c=>c.preview?sourceArray(c):arrayDimensions(1,1);
export function MultiplicationArrayView({rows,cols,originalRows,originalCols,onChange,onReset,practice=false,square=false,children}){
 const {total}=arrayDimensions(rows,cols),changed=practice?rows!==1||cols!==1:rows!==originalRows||cols!==originalCols;
 return <div className="as-sequence multiplication-array">
  <p className="rv-copy">{square?(practice?'Tăng cạnh để dựng hình vuông. Số hàng luôn bằng số ô mỗi hàng.':'Hai cạnh bằng nhau: số hàng bằng số ô mỗi hàng.'):practice?'Tự chỉnh hình theo phép nhân ở trên.':'Nhìn hai cạnh để biết số hàng và số ô mỗi hàng.'}</p>
  <div className="ma-picture-and-total">
   <div className="ma-grid-space"><div className="ma-annotated-grid" style={{'--array-cols':cols,'--array-rows':rows}}>
    <div className="ma-column-label"><strong>{cols}</strong> ô mỗi hàng</div>
    <div className="ma-column-bracket" aria-hidden="true"/>
    <div className="ma-row-dimension"><span><strong>{rows}</strong><small>hàng</small></span><i aria-hidden="true"/></div>
    <div className="ma-grid rv-dot-grid" role="img" aria-label={`${rows} hàng và ${cols} cột, tổng ${total} ô`} style={{gridTemplateColumns:`repeat(${cols},minmax(0,1fr))`}}>{Array.from({length:total},(_,i)=><span key={i} data-array-cell="true" className={i<cols?'ma-first-row':i%cols===0?'ma-first-column':''}/>)}</div>
   </div></div>
   <div className="ma-side"><div className="ma-total" role="status" aria-live="polite" aria-atomic="true"><small>{practice?'Tổng hình đang thử':'Tổng số ô'}</small><strong>{total}</strong><span>{cols} × {rows} = {total}</span>{square&&<span>{rows}² = {total}</span>}</div>{changed?<button type="button" className="text-button ma-reset-link" onClick={onReset}>{practice?'Dựng lại từ 1 ô':'Về ví dụ ban đầu'}</button>:<span className="ma-reset-link ma-reset-slot" aria-hidden="true"/>}</div>
  </div>
  {square?<div className="ma-controls" aria-label="Thay đổi cạnh hình vuông"><div className="ma-control" role="group" aria-label="Cạnh hình vuông"><span>Cạnh</span><button type="button" aria-label="Bớt một ô mỗi cạnh" disabled={rows<=1} onClick={()=>onChange(rows-1,rows-1)}>−</button><output aria-label="Số ô mỗi cạnh">{rows}</output><button type="button" aria-label="Thêm một ô mỗi cạnh" disabled={rows>=12} onClick={()=>onChange(rows+1,rows+1)}>+</button></div></div>:<div className="ma-controls" aria-label="Thay đổi số hàng và số cột">
   <div className="ma-control" role="group" aria-label="Số hàng"><span>Hàng</span><button type="button" aria-label="Bớt một hàng" disabled={rows<=1} onClick={()=>onChange(rows-1,cols)}>−</button><output aria-label="Số hàng">{rows}</output><button type="button" aria-label="Thêm một hàng" disabled={rows>=12} onClick={()=>onChange(rows+1,cols)}>+</button></div>
   <div className="ma-control" role="group" aria-label="Số cột"><span>Cột</span><button type="button" aria-label="Bớt một cột" disabled={cols<=1} onClick={()=>onChange(rows,cols-1)}>−</button><output aria-label="Số cột">{cols}</output><button type="button" aria-label="Thêm một cột" disabled={cols>=12} onClick={()=>onChange(rows,cols+1)}>+</button></div>
  </div>}

  {children}
 </div>;
}
export function MultiplicationArray({c,children}){
 const original=sourceArray(c),originalCols=original.cols,originalRows=original.rows,[size,setSize]=useState(()=>initialArray(c));
 const change=(rows,cols)=>{setSize(arrayDimensions(rows,cols));c.onExplore?.();};
 return <MultiplicationArrayView {...size} originalRows={originalRows} originalCols={originalCols} square={c.id==='S1'} practice={!c.preview} onChange={change} onReset={()=>{const initial=initialArray(c);change(initial.rows,initial.cols);}}>{children}</MultiplicationArrayView>;
}
