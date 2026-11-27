/** @jsxImportSource ../localized */
import React from'react';
const known=s=>s?.value!==null&&s?.value!==undefined;
function Power({exponent}){return <span>2<sup>{exponent}</sup></span>}
export function DoublingModel({c,Value}){
 const done=c.nodes.filter(n=>Object.hasOwn(c.values,n.id)),current=c.task??done.at(-1),exponent=current?Math.round(Math.log2(current.value)):1;
 const arg=current?.args?.[0],before=typeof arg==='string'?c.values[arg]:arg;
 const after=current?c.slot(current.id):null;
 return <div className="as-sequence power-doubling" data-power-model="doubling">
  {!c.preview&&<p className="rv-copy">Bắt đầu với 2¹ = 2. Tăng số mũ thêm 1 thì nhân kết quả với 2.</p>}
  <div className="power-transition"><section><small><Power exponent={Math.max(1,exponent-1)}/></small><strong>{before??2}</strong></section><span className="power-times">× 2</span><section className={!known(after)?'power-current':''}><small><Power exponent={exponent}/></small><strong>{known(after)?after.value:'?'}</strong></section></div>
  <div className="power-trail" aria-label="Các mốc gấp đôi đã biết"><div className="power-chip power-given"><small><Power exponent={1}/></small><strong>2</strong></div>{done.map(n=><div className="power-chip" key={n.id}><small><Power exponent={Math.round(Math.log2(n.value))}/></small><Value slot={c.slot(n.id)} final={n.id===c.final.id}/></div>)}</div>
 </div>;
}
export function CubeModel({c,Value}){
 const a=Number(c.q.prompt.match(/\d+/)[0]),floor=c.slot('cube_square'),final=c.final;
 if(Object.hasOwn(c.values,'final')&&!known(floor))return <div className="pr-combine"><span>{c.q.prompt} =</span><Value slot={final} final/></div>;
 return <div className="as-sequence power-cube" data-power-model="cube">
  <section className={'pc-step'+(c.active==='cube_square'?' pc-active':'')}><div className="pc-title"><span>1</span><strong>Một tầng</strong></div><div className="pc-floor-content">
   <div className="pc-floor-grid" role="img" aria-label={`Một tầng có ${a} hàng, mỗi hàng ${a} khối`} style={{gridTemplateColumns:`repeat(${a},minmax(0,1fr))`,maxWidth:16*a-2}}>{Array.from({length:a*a},(_,i)=><span key={i} data-cube-cell="true"/>)}</div>
   <div className="pc-floor-math"><small>{a} hàng · {a} khối mỗi hàng</small><strong>{a} × {a}{known(floor)?' =':''}</strong>{known(floor)&&<Value slot={floor}/>}</div>
  </div></section>
  <section className={'pc-step'+(c.active?.startsWith('n1')?' pc-active':'')}><div className="pc-title"><span>2</span><strong>{a} tầng bằng nhau</strong></div><div className="pc-total-math"><span>{known(floor)?floor.value:'Số khối một tầng'} × {a}{known(final)?' =':''}</span>{known(final)&&<Value slot={final} final/>}</div><p className="rv-copy">{known(floor)?`${a} tầng, mỗi tầng ${floor.value} khối.`:'Lấy số khối của một tầng nhân với số tầng.'}</p></section>
 </div>;
}
