import React,{useState}from'react';
import * as E from './engine.js';
import{C1Counters}from'./C1Counters.jsx';
import{MultiplicationArray}from'./MultiplicationArray.jsx';
import{ProductBranches}from'./ProductBranches.jsx';
import{ElevenModel}from'./ElevenModel.jsx';
const has=slot=>slot?.value!==null&&slot?.value!==undefined;
import{REVIEWED_IDS}from'./review-scope.js';
export{REVIEWED_IDS};
export function WorkedRows({c,Value,nodes=c.nodes,skip=[],showDirect=true}){
 const done=nodes.filter(n=>!n.automatic&&!skip.includes(n.id)&&Object.hasOwn(c.values,n.id));
 const equation=node=>{const slot=c.slot(node.id),expr=E.format(node.expression,c.values);
  if(expr.includes('□')){const [a,b]=expr.split('□');return <><span>{a}</span><Value slot={slot}/><span>{b}</span></>;}
  if(expr.includes('n × n'))return <><Value slot={slot}/><span>× {slot.value} = {node.args[0]}</span></>;
  return <><span>{expr} =</span><Value slot={slot} final={node.id===c.final.id}/></>;
 };
 return <><div className="as-worked-steps">{done.map((node,i)=><div className="as-worked-step" key={node.id} data-memory-part={node.id}><span className="as-step-number">{i+1}</span><div className="as-complete-equation">{equation(node)}</div></div>)}</div>{showDirect&&Object.hasOwn(c.values,'final')&&!Object.hasOwn(c.values,c.final.id)&&<div className="as-direct-result"><span>{c.q.prompt.includes('?')?'Kết quả':c.q.prompt+' ='}</span><Value slot={c.final} final/></div>}</>;
}
export function ProductSequence({c,m,Value}){
 if(['M3','M4a','M6','M7'].includes(c.id))return <ProductBranches c={c} m={m} Value={Value}/>;
 if(c.id==='M4')return <ElevenModel c={c} m={m} Value={Value}/>;
 const [a,b]=c.q.prompt.match(/\d+/g).map(Number),right=['M4','M7','M10','M11','M12'].includes(c.id),parts=m.parts.map(p=>p.part).join(' + '),active=c.task?.id?.split('__')[0];
 return <div className="as-sequence rv-products"><div className="rv-formula">{a} × {b} =<br/>{right?`${a} × (${parts})`:`(${parts}) × ${b}`}</div><div className="rv-part-labels">{m.parts.map(p=><span key={p.id} className={active===p.id?'rv-active':Object.hasOwn(c.values,p.id)?'rv-known':''}>{p.expression}</span>)}</div><WorkedRows c={c} Value={Value}/></div>;
}
export function CompensationSequence({c,m,Value}){
 const [a,b]=c.q.prompt.match(/\d+/g).map(Number),gap=has(m.gap)?m.gap.value:null;
 return <div className="as-sequence"><div className="rv-formula">{a} × {b}</div><p className="rv-copy">{b<100?'Lấy 100 phần trước, rồi bớt phần lấy dư.':'Lấy 100 phần trước, rồi thêm phần còn thiếu.'}</p><div className="rv-whole-track" aria-label="Mốc 100 phần"><span>{a} × 100</span><span className="rv-adjust">{gap===null?'Phần chênh với 100':`${m.sign} ${gap} phần`}</span></div>{gap!==null&&<p className="rv-formula">{b} = 100 {m.sign} {gap}</p>}<WorkedRows c={c} Value={Value}/></div>;
}
function DotGrid({rows,cols,group=0,label}){return <div role="img" aria-label={label||`${rows} hàng, mỗi hàng ${cols} ô`} className={'rv-dot-grid'+(group?' rv-group-grid':'')} style={{gridTemplateColumns:`repeat(${cols},minmax(0,1fr))`}}>{Array.from({length:rows*cols},(_,i)=><span key={i} className={group&&Math.floor(i/cols)<group?'rv-dot-known':''}/>)}</div>;}
export function RecallPicture({c,Value}){
 const id=c.id,nums=c.q.prompt.match(/\d+/g).map(Number),square=id==='S1',division=id.startsWith('D'),givenRows=square?nums[0]:division?c.q.answer:nums[1],cols=nums[0]&&(division?nums[1]:nums[0]);
 const [rows,setRows]=useState(givenRows),[grouped,setGrouped]=useState(false);
 const change=n=>{setRows(Math.max(1,Math.min(12,n)));c.onExplore?.();};
 if(['C1','S3','S5'].includes(id)&&Object.hasOwn(c.values,'final')&&!Object.hasOwn(c.values,'n1'))return <div className="as-sequence"><WorkedRows c={c} Value={Value}/></div>;
 if(['M1','M2'].includes(id))return <MultiplicationArray c={c}><WorkedRows c={c} Value={Value}/></MultiplicationArray>;
 if(id==='C1')return <C1Counters c={c}><WorkedRows c={c} Value={Value}/></C1Counters>;
 if(id==='S3'){
  const done=c.nodes.filter(n=>Object.hasOwn(c.values,n.id)),current=c.task??done.at(-1),arg=current?.args?.[0],before=typeof arg==='string'?c.values[arg]??2:arg??2;
  return <div className="as-sequence"><p className="rv-copy">Bắt đầu từ 2. Mỗi lần tăng số mũ là gấp đôi kết quả trước.</p><div className="rv-double-blocks"><span>{before}</span><span>{before}</span></div><p className="rv-copy">Hai phần bằng nhau → nhân 2.</p><WorkedRows c={c} Value={Value}/></div>;
 }
 if(id==='S5'){
  const a=nums[0];return <div className="as-sequence"><p className="rv-copy">{a}³ là {a} tầng; mỗi tầng có {a} × {a} ô.</p><div className="rv-cube-layers">{Array.from({length:a},(_,i)=><div key={i}><small>Tầng {i+1}</small><DotGrid rows={a} cols={a}/></div>)}</div><WorkedRows c={c} Value={Value}/></div>;
 }
 return <div className="as-sequence"><p className="rv-copy">{division?`${nums[0]} ô, mỗi nhóm ${cols} ô. Đếm xem có bao nhiêu nhóm.`:square?`${nums[0]} hàng, mỗi hàng ${nums[0]} ô.`:`Mỗi hàng ${cols} ô. Có ${rows} hàng.`}</p><DotGrid rows={rows} cols={square?rows:cols} group={division&&grouped?rows:0}/>{division?<button className="text-button rv-explore" onClick={()=>{setGrouped(!grouped);c.onExplore?.();}}>{grouped?'Bỏ đánh dấu nhóm':'Đánh dấu các nhóm bằng nhau'}</button>:<div className="rv-array-controls" aria-label={square?'Thử đổi cạnh hình vuông':'Thử đổi số hàng'}><button aria-label="Bớt một hàng" disabled={rows<=1} onClick={()=>change(rows-1)}>−</button><span>{rows} {square?'ô mỗi cạnh':'hàng'}</span><button aria-label="Thêm một hàng" disabled={rows>=12} onClick={()=>change(rows+1)}>+</button>{rows!==givenRows&&<button className="text-button" onClick={()=>change(givenRows)}>Về ví dụ</button>}</div>}{rows!==givenRows&&<p className="rv-copy">Hình đang thử: {square?rows:cols} × {rows} = {(square?rows:cols)*rows}. Câu cần giải vẫn ở trên.</p>}<WorkedRows c={c} Value={Value}/></div>;
}
export function SquarePicture({c,Value,embedded=false}){
 const nodes=c.q.nodes,base=nodes[0].op==='pow'?nodes[0].args[0]:nodes[0].args[1],whole=nodes[0].op==='pow'?base:nodes[0].args[0],gap=whole-base,gapKnown=nodes[0].op==='pow'||c.has(nodes[0].id),part=(i,label)=>c.has(nodes[i]?.id)?c.slot(nodes[i].id).value:label;
 return <div className="as-sequence"><p className="rv-copy">{whole}² là diện tích hình vuông cạnh {whole}. {gap?'Chia cạnh theo mốc '+base+' để tính từng mảnh.':''}</p><div className="rv-area-dimensions"><span>{base}</span>{gap>0&&<span>{gapKnown?gap:'Phần hơn mốc'}</span>}</div><div role="img" aria-label={`Hình vuông cạnh ${whole}, chia theo mốc ${base}`} className="rv-square-area" style={{gridTemplateColumns:gap?`minmax(0,${base}fr) minmax(42px,${gap}fr)`:'1fr',gridTemplateRows:gap?`minmax(0,${base}fr) minmax(42px,${gap}fr)`:'1fr'}}><div className="rv-area-base"><span>{base} × {base}</span>{c.has(nodes[gap?1:0].id)&&<strong>{c.slot(nodes[gap?1:0].id).value}</strong>}</div>{gap>0&&<><div className="rv-area-strip"><span>{gapKnown?`${base} × ${gap}`:'Dải cạnh'}</span></div><div className="rv-area-strip"><span>{gapKnown?`${gap} × ${base}`:'Dải cạnh'}</span></div><div className="rv-area-corner"><span>{gapKnown?`${gap}²`:'Góc nhỏ'}</span>{c.has(nodes[3].id)&&<strong>{c.slot(nodes[3].id).value}</strong>}</div></>}</div>{gap>0&&gapKnown&&<p className="rv-copy">Hai dải cạnh: {base} × {gap} + {base} × {gap}.</p>}{gap>0&&c.has(nodes[2].id)&&<p className="rv-copy">Hai dải cạnh ghép lại: {c.slot(nodes[2].id).value}.</p>}<WorkedRows c={c} Value={Value} showDirect={!embedded} nodes={embedded?c.nodes.filter(n=>nodes.slice(0,6).some(x=>x.id===n.id)):c.nodes}/></div>;
}
export function RootPicture({c,Value}){
 const {radicand,lo,hi}=c.q.config,[candidate,setCandidate]=useState(c.preview?c.final.value:Math.max(1,lo)),side=Math.max(1,candidate),area=side*side;
 return <div className="as-sequence"><p className="rv-copy">√{radicand}: tìm cạnh của hình vuông có {radicand} ô. Cạnh × cạnh phải bằng {radicand}.</p><div className="rv-root-stage"><div className="rv-root-square" style={{width:`${Math.max(25,100*side/hi)}%`,backgroundSize:`${100/side}% ${100/side}%`}} role="img" aria-label={`Thử cạnh ${side}, diện tích ${area}`}><span>{side} × {side}</span><strong>{area}</strong></div></div><label className="rv-root-control">Thử cạnh: {side}<input type="range" min={Math.max(1,lo)} max={hi} step="1" value={candidate} onChange={e=>{setCandidate(Number(e.target.value));c.onExplore?.();}}/></label><p className="rv-copy" role="status">{area<radicand?'Hình còn nhỏ: thử cạnh lớn hơn.':area>radicand?'Hình đang lớn: thử cạnh nhỏ hơn.':'Diện tích đã khớp. Dùng số đo cạnh để trả lời.'}</p><WorkedRows c={c} Value={Value}/></div>;
}
export function InversePicture({c,Value}){
 const {a,total}=c.q.config,mul=c.id==='X4';return <div className="as-sequence"><div className="rv-total">Toàn bộ: <strong>{total}</strong></div><div className="rv-inverse-bar" role="img" aria-label={mul?`Các nhóm bằng nhau, mỗi nhóm ${a}`:`Phần đã biết ${a}, phần còn thiếu cần tìm`} style={mul?{}:{gridTemplateColumns:`${a}fr ${Math.max(1,total-a)}fr`}}>{mul?<>{Array.from({length:total/a},(_,i)=><span key={i}>{a}</span>)}</>:<><span>{a}</span><span>Phần cần tìm</span></>}</div><p className="rv-formula">{mul?`${total} ÷ ${a}`:`${total} − ${a}`}</p><p className="rv-copy">{mul?'Tổng chia cho số ô mỗi nhóm → số nhóm.':'Bớt phần đã biết khỏi tổng → phần còn thiếu.'}</p><WorkedRows c={c} Value={Value}/></div>;
}
export function SymmetricPicture({c,Value}){
 const [a,b]=c.q.prompt.match(/\d+/g).map(Number),mid=c.slot('n1'),gap=c.slot('n2');
 return <div className="as-sequence"><div className="rv-symmetric-line"><span>{b}</span><span>{has(mid)?mid.value:'Mốc giữa'}</span><span>{a}</span></div>{has(mid)&&has(gap)&&<><p className="rv-formula">({mid.value} + {gap.value}) × ({mid.value} − {gap.value})</p><div className="rv-difference-square" role="img" aria-label={`Hình vuông cạnh ${mid.value}, bớt hình vuông cạnh ${gap.value}`}><span>Giữ hình vuông {mid.value}²</span><div style={{width:`${100*gap.value/mid.value}%`,height:`${100*gap.value/mid.value}%`}} aria-label={`Bớt hình vuông cạnh ${gap.value}`}/></div><p className="rv-copy">Bớt hình vuông cạnh {gap.value} khỏi hình vuông cạnh {mid.value}. Diện tích còn lại bằng {a} × {b}.</p></>}<WorkedRows c={c} Value={Value}/></div>;
}
function MiniMath({n,c}){
 const args=n.args.map(a=>typeof a==='number'?a:c.values[a]);if(args.some(a=>a===undefined))return null;const [a,b]=args;
 if(n.op==='pow'&&b===2&&a<=12)return <div className="rv-mini-square"><DotGrid rows={a} cols={a}/></div>;
 if(n.op==='root')return <div className="rv-mini-area" role="img" aria-label={`Hình vuông diện tích ${a}, tìm cạnh`}><small>Diện tích</small><strong>{a}</strong><small>{c.has(n.id)?`Cạnh ${c.slot(n.id).value}`:'Tìm cạnh'}</small></div>;
 if(n.op==='div'&&a<=100&&Number.isInteger(a/b)&&b<=12)return <div className="rv-mini-division"><DotGrid rows={a/b} cols={b}/></div>;
 if(n.op==='mul')return <div className="rv-mini-product" role="img" aria-label={`Hình chữ nhật ${a} nhân ${b}`}><span>{a}</span><div/><span>{b}</span></div>;
 return null;
}
export function ExpressionPicture({c,Value,Tree,expressionTree}){
 const source=c.q.nodes,ready=source.filter(n=>n.dependsOn.every(id=>c.has(id))),specialSquare=c.id==='T1-square-product';
 return <div className="as-sequence"><div className="pr-expression-live" aria-label="Biểu thức thay kết quả tại chỗ"><Tree node={expressionTree({...c,nodes:c.q.nodes})} plain/></div>{specialSquare&&<SquarePicture c={c} Value={Value} embedded/>}<div className="rv-expression-parts">{ready.filter(n=>n.id!==source.at(-1).id&&(!specialSquare||source.indexOf(n)>5)).map(n=><div key={n.id} className={c.task?.id?.split('__')[0]===n.id?'rv-active':''}><small>{n.op==='root'?'Tìm cạnh hình vuông':n.op==='pow'?'Diện tích hình vuông':n.op==='mul'?'Tích cần tính':n.op==='div'?'Phần cần chia':'Phần cần ghép'}</small><MiniMath n={n} c={c}/><strong>{E.format(n.expression,c.values)}</strong>{c.has(n.id)&&<span>= {c.slot(n.id).value}</span>}</div>)}</div><WorkedRows c={c} Value={Value} skip={specialSquare?source.slice(0,6).map(n=>n.id):[]}/></div>;
}
