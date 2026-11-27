/** @jsxImportSource ../localized */
import React from 'react';

const known=slot=>slot.value??'…';
function Parts({parts,take,done=false}){
 return <div className="vm-equal-parts" style={{gridTemplateColumns:`repeat(${parts},minmax(0,1fr))`}} aria-label={`${take} trong ${parts} phần bằng nhau`}>{Array.from({length:parts},(_,i)=><span key={i} className={i<take?(done?'vm-piece-done':'vm-piece-taken'):''}/>)}</div>;
}
export function Bridge({m,Value}){
 return <>
  <div className="vm-bridge-split"><strong>{m.operand}</strong><span>=</span><div className="vm-bridge-piece"><small>Phần tới chục</small><Value slot={m.gap}/></div><span>+</span><div className="vm-bridge-piece"><small>Phần còn lại</small>{m.compact?<b>Nhẩm</b>:<Value slot={m.rest}/>}</div></div>
  <div className={'vm-bridge-track vm-bridge-'+m.direction} aria-label={m.direction==='back'?'Lùi về chục rồi trừ nốt':'Tới chục rồi cộng nốt'}>
   <div className="vm-bridge-stop"><small>Bắt đầu</small><strong>{m.start}</strong></div>
   <div className="vm-bridge-arrow"><span>{m.sign}{known(m.gap)}</span><b aria-hidden="true">{m.direction==='back'?'←':'→'}</b></div>
   <div className="vm-bridge-stop"><small>Mốc chục</small>{m.compact?<b>Nhẩm</b>:<Value slot={m.milestone}/>}</div>
   <div className="vm-bridge-arrow"><span>{m.sign}{m.compact?'…':known(m.rest)}</span><b aria-hidden="true">{m.direction==='back'?'←':'→'}</b></div>
   <div className="vm-bridge-stop"><small>Kết quả</small><Value slot={m.final} final/></div>
  </div>
 </>;
}
export function Compensate({m,Value}){
 return <>
  <div className="vm-compensation-rule"><strong>{m.operand} = 100 {m.sign}</strong><Value slot={m.gap}/></div>
  <div className={'vm-area-model'+(m.sign==='−'?' vm-area-remove':' vm-area-add')} aria-label="Tích ở mốc 100 và phần chênh">
   <div className={'vm-area-base vm-step-'+m.base.status}><small>Tích ở mốc 100</small><strong>{m.factor} × 100</strong>{!m.compact&&<Value slot={m.base}/>}</div>
   <div className={'vm-area-adjust vm-step-'+m.adjustment.status}><small>{m.sign==='−'?'Bớt phần thừa':'Thêm phần thiếu'}</small><strong>{m.factor} × {known(m.gap)}</strong>{!m.compact&&<Value slot={m.adjustment}/>}</div>
  </div>
  <div className="vm-unit-merge"><span>{m.compact?'Nhẩm hai tích rồi ghép':`${known(m.base)} ${m.sign} ${known(m.adjustment)} =`}</span><Value slot={m.final} final/></div>
 </>;
}
export function Scale({m,Value}){
 return <>
  <div className="vm-scale-rule"><strong>×{m.multiplier}</strong><span>=</span><strong>÷{m.divisions.reduce((p,x)=>p*x.divisor,1)} rồi ×{m.scale}</strong></div>
  <div className="vm-whole"><small>Số ban đầu</small><strong>{m.start}</strong></div>
  {m.compact?<p className="vm-compact-caption vm-center">Chia trong đầu, rồi đưa về tích tròn.</p>:<div className="vm-scale-parts">{m.divisions.map((step,i)=><div className={'vm-portion-row vm-step-'+step.result.status} key={step.result.id} data-model-step={step.result.id}><div className="vm-portion-caption"><strong>÷{step.divisor}</strong><small>{i?'Chia đôi lần nữa':'Chia đôi'}</small></div><Parts parts={2**(i+1)} take={1} done={step.result.value!==null}/><Value slot={step.result}/></div>)}</div>}
  <div className="vm-scale-finish"><span>{m.compact?'Phần đã chia':known(m.divisions.at(-1).result)} × {m.scale} =</span><Value slot={m.final} final/></div>
 </>;
}
export function Portion({m,Value}){
 return <>
  <div className="vm-whole"><small>Số gốc · 100%</small><strong>{m.whole}</strong></div>
  {m.doubled&&!m.compact&&<div className={'vm-double-whole vm-step-'+m.doubled.status} data-model-step={m.doubled.id}><div><small>Hai lần số gốc</small><div className="vm-double-bars"><span>{m.whole}</span><span>{m.whole}</span></div><strong>{m.whole} × 2</strong></div><Value slot={m.doubled}/></div>}
  <div className="vm-portion-rows">{m.rows.map((row,i)=><div key={row.slot.id} className={'vm-portion-row vm-step-'+row.slot.status} data-model-step={row.slot.id} aria-current={row.slot.status==='active'?'step':undefined}><div className="vm-portion-caption"><strong>{row.percent}%</strong><small>{m.compact?'Tự nhẩm':row.caption}</small></div><Parts parts={row.parts} take={row.take} done={row.slot.value!==null}/><Value slot={row.slot} final={i===m.rows.length-1}/></div>)}</div>
  <p className="vm-portion-note">{m.percent===20?'20% là 2 trong 10 phần bằng nhau của số gốc.':`${m.percent}% lấy từ cùng số gốc ${m.whole}.`}</p>
 </>;
}
