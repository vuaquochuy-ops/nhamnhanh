/** @jsxImportSource ../localized */
import React from'react';
export function SquareArea({c,Value,WorkedRows}){
 const whole=Number(c.q.prompt.match(/\d+/)[0]),base=Math.floor(whole/10)*10,gap=whole-base,known=!gap||c.has('sq_gap');
 const parts=gap?[
  ['sq_base','rv-area-base',`${base} × ${base}`,'Ô vuông mốc'],
  ['sq_right','rv-area-strip',known?`${base} × ${gap}`:'Dải bên phải','Dải bên phải'],
  ['sq_bottom','rv-area-strip',known?`${base} × ${gap}`:'Dải phía dưới','Dải phía dưới'],
  ['sq_corner','rv-area-corner',known?`${gap} × ${gap}`:'Ô góc','Ô góc']
 ]:[[c.nodes[0].id,'rv-area-base',`${whole} × ${whole}`,'Cả hình vuông']];
 return <div className={'as-sequence sq-sequence'+(c.preview?'':' sq-runtime')} data-square-parts="true">
  {c.preview&&<p className="rv-copy">{whole}² là diện tích hình vuông cạnh {whole}.{gap>0&&' Tính từng mảnh rồi cộng đủ bốn mảnh.'}</p>}
  <div className="rv-area-dimensions" style={{gridTemplateColumns:gap?`minmax(0,${base}fr) minmax(64px,${gap}fr)`:'1fr'}}><span>{base}</span>{gap>0&&<span>{known?gap:'?'}</span>}</div>
  <div className="rv-square-area sq-live-area" role="group" aria-label={`Hình vuông cạnh ${whole}, chia theo mốc ${base}`} style={{gridTemplateColumns:gap?`minmax(0,${base}fr) minmax(64px,${gap}fr)`:'1fr',gridTemplateRows:gap?`minmax(0,${base}fr) minmax(58px,${gap}fr)`:'1fr'}}>
   {parts.map(([id,style,expression,label])=><div key={id} className={style+(c.active===id?' sq-part-active':'')+(c.has(id)?' sq-part-done':'')} data-memory-part={id} aria-label={label} aria-current={c.active===id?'step':undefined}>
    <span>{expression}</span>{c.has(id)&&<Value slot={c.slot(id)}/>}
   </div>)}
  </div>
  {gap>0&&c.preview&&<p className="rv-copy">Hai dải chữ nhật bằng nhau: tính {base} × {gap} hai lần.</p>}
  <WorkedRows c={c} Value={Value} skip={['sq_gap',...parts.map(p=>p[0])]} showDirect={gap>0}/>
 </div>;
}
