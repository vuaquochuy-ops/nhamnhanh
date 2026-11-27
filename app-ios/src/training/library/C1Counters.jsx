/** @jsxImportSource ../localized */
import React from 'react';
export function c1CounterState(q,values){
 const numbers=q.prompt.match(/\d+/g).map(Number),green=Math.max(...numbers),yellow=Math.min(...numbers),crosses=green+yellow>10&&green<10;
 const moved=crosses?Math.max(0,Math.min(yellow,values.c1_gap??0)):Object.hasOwn(values,'n1')?yellow:0;
 return {green,yellow,crosses,moved,outside:yellow-moved,restKnown:Object.hasOwn(values,'c1_rest')||!crosses&&Object.hasOwn(values,'n1')};
}
function Dots({count,color}){return <div className="c1-dot-group">{Array.from({length:count},(_,i)=><span key={i} className={'c1-counter c1-counter-'+color} data-counter-color={color}/>)}</div>;}
export function C1Counters({c,children}){
 const {green,yellow,crosses,moved,outside,restKnown}=c1CounterState(c.q,c.values);
 return <div className="as-sequence c1-counters">
  {c.preview&&<div className="c1-before" data-counter-stage="before"><small className="c1-stage-label">Ban đầu</small><div className="c1-source-groups"><div role="img" aria-label={`${green} chấm xanh`}><Dots count={green} color="green"/><small>{green} chấm xanh</small></div><span className="c1-plus">+</span><div role="img" aria-label={`${yellow} chấm vàng`}><Dots count={yellow} color="yellow"/><small>{yellow} chấm vàng</small></div></div></div>}
  <p className="rv-copy c1-move-caption">{crosses?moved?`Chuyển ${moved} chấm vàng vào khung, ghép đủ 10.`:`Giữ ${green} chấm xanh. Lấy chấm vàng để làm đầy 10.`:moved?'Gộp các chấm vàng vào cùng khung.':`Gộp ${green} chấm xanh với ${yellow} chấm vàng.`}</p>
  <div className="c1-arranged" data-counter-stage="arranged">
   <div className="c1-frame-group"><div className="rv-ten-frame c1-frame" role="img" aria-label={`${green} chấm xanh và ${moved} chấm vàng trong khung 10`}>{Array.from({length:10},(_,i)=><span key={i} className={i<green?'rv-dot-known c1-counter c1-counter-green':i<green+moved?'rv-dot-added c1-counter c1-counter-yellow':'c1-empty'} data-counter-color={i<green?'green':i<green+moved?'yellow':undefined}/>)}</div><small>{green+moved===10?'Đủ 10 chấm':'Khung 10'}</small></div>
   <div className="c1-outside" role="img" aria-label={restKnown?`${outside} chấm vàng còn ở ngoài khung`:moved?'Các chấm vàng còn ở ngoài khung':`${yellow} chấm vàng ở ngoài khung`}><Dots count={outside} color="yellow"/><small>{outside===0?'Không còn chấm ở ngoài':restKnown?`Còn ${outside} chấm vàng`:moved?'Chấm vàng còn lại':`${yellow} chấm vàng`}</small></div>
  </div>
  {children}
 </div>;
}
