/** @jsxImportSource ../localized */
import React from 'react';
import * as E from './engine.js';
import{modelState}from'./visual-models.js';
import{progressiveState,expressionTree}from'./progressive-state.js';
import{AddSubSequence,usesAddSubSequence}from'./AddSubSequence.jsx';
import{BridgeSequence}from'./BridgeSequence.jsx';
import{ChainStages}from'./ChainStages.jsx';
import{Scale25Plan}from'./Scale25Plan.jsx';
import{REVIEWED_IDS,WorkedRows,ProductSequence,CompensationSequence,RecallPicture,SquarePicture,RootPicture,InversePicture,SymmetricPicture,ExpressionPicture}from'./ReviewedModels.jsx';

const has=slot=>slot?.value!==null&&slot?.value!==undefined;
function Value({slot,final=false}){
 if(!has(slot))return null;
 return <output className={'vm-value vm-'+slot.status+(final?' vm-final-value':'')} data-model-node={slot.id} data-model-status={slot.status} aria-label={`${slot.label??'Kết quả'}: ${slot.value}`}><span key={slot.value}>{slot.value}</span></output>;
}
function Source({c,slot}){
 if(!c.preview)return null;
 const n=c.nodes.find(n=>n.id===slot.id);if(!n)return null;
 const expr=E.format(n.expression,c.values);
 return <small className="pr-source">{expr.includes('□')?expr.replaceAll('□',String(slot.value)):n.role==='root-candidate'?expr.replaceAll('n',String(slot.value)):expr}</small>;
}
function Card({c,slot,label,final=false,children}){
 if(!has(slot))return null;
 return <div className={'pr-card pr-'+slot.status+(final?' pr-final':'')} data-memory-part={slot.id}><small>{label??slot.label}{slot.status==='given'?' · Cho sẵn':''}</small>{children}<Source c={c} slot={slot}/><Value slot={slot} final={final}/></div>;
}
function Seed({label,children}){return <div className="pr-seed"><small>{label}</small><strong>{children}</strong></div>}
function Relation({children}){return <div className="pr-relation">{children}</div>}
function Parts({count,take}){return <div className="pr-equal-parts" style={{gridTemplateColumns:`repeat(${count},minmax(0,1fr))`}} aria-label={`${take} trong ${count} phần bằng nhau`}>{Array.from({length:count},(_,i)=><span key={i} className={i<take?'pr-taken':''}/>)}</div>}

function Units({m,preview=false}){
 const unitKnown=has(m.unitResult),finalKnown=has(m.final);
 return <div className="vm-units-progressive" data-unit-stage={finalKnown?'done':unitKnown?'merge':m.compact?'mental':'units'}>
  {preview&&<div className="vm-decomposition"><strong>{m.start}</strong><span>=</span><div className="vm-parts"><span className="vm-part">{m.tens}</span><span className="vm-part-plus">+</span><span className="vm-part">{m.units}</span></div></div>}
  <div className="vm-units-memory" aria-label="Các phần cần giữ để ghép kết quả">
   <div className="vm-units-tens"><small>Giữ phần chục</small><strong>{m.tens}</strong></div>
   {unitKnown&&<div className="vm-units-accepted"><small>{preview?'Cộng phần đơn vị':'Phần đơn vị đã tìm'}</small><div className="vm-units-origin">{preview&&<span>{m.units} + {m.added} =</span>}<Value slot={m.unitResult}/></div></div>}
  </div>
  {finalKnown&&<div className="vm-units-finished">{unitKnown&&<span>{m.tens} + {m.unitResult.value} =</span>}<Value slot={m.final} final/></div>}
 </div>;
}
function Accumulate({c,m}){
 if(usesAddSubSequence(c.id))return <AddSubSequence c={c} m={m} Value={Value}/>;
 const completed=m.steps.filter(s=>has(s.result));
 return <><Seed label="Giữ số ban đầu">{m.start}</Seed><Relation>{m.operand} = {m.steps.map(s=>s.part).join(' + ')}</Relation>
  <div className="pr-accumulate">{completed.map((step,i)=><div key={step.id} className="pr-accumulate-step"><span className="pr-link">{step.sign}{step.part}</span><Card c={c} slot={step.result} label={step.id===m.final.id?'Kết quả cả câu':`Sau phần ${step.sign}${step.part}`} final={step.id===m.final.id}/></div>)}</div>
 </>;
}
function Products({c,m}){return <ProductSequence c={c} m={m} Value={Value}/>;}
function Bridge({c,m}){return <BridgeSequence c={c} m={m} Value={Value}/>;}
function Compensate({c,m}){return <CompensationSequence c={c} m={m} Value={Value}/>;}
function Scale({c,m}){
 const divided=has(m.divisions.at(-1).result);
 return <>
  <Scale25Plan c={c}/>
  <div className="pr-scale-parts">{m.divisions.map((step,i)=>has(step.result)&&<RateExample key={step.result.id} c={c} row={{s:step.result,label:<span className="scale-inline-label"><b>{i+1}</b>{i?'Chia đôi lần nữa':'Chia đôi'}</span>,count:2**(i+1),take:1}} Value={Value}/>)}</div>
  {has(m.final)&&<div className="pr-combine scale-final">{divided&&<small className="scale-inline-label"><b>{m.divisions.length+1}</b>Nhân {m.scale}</small>}<span>{divided?`${m.divisions.at(-1).result.value} × ${m.scale} =`:'Kết quả'}</span><Value slot={m.final} final/></div>}
 </>;
}
function RateExample({c,row,Value}){
 const n=c.nodes.find(n=>n.id===row.s.id),expression=n.expression,pattern=expression.includes('□'),parts=pattern?expression.split('□'):null;
 return <div className={'pr-card pr-'+row.s.status+' pr-rate-example'+(c.kind==='scale'?' scale-worked-step':'')+(row.s.id===c.final.id?' pr-final':'')} data-memory-part={row.s.id}>
  <small>{row.label}</small>
  {row.count&&<Parts count={row.count} take={row.take}/>}
  <div className="pr-rate-equation">{pattern?<><span>{parts[0]}</span><Value slot={row.s} final={row.s.id===c.final.id}/><span>{parts[1]}</span></>:<><span>{E.format(expression,c.values)} =</span><Value slot={row.s} final={row.s.id===c.final.id}/></>}</div>
 </div>;
}
function Rate({c}){
 const {id,q,slot}=c,nums=q.prompt.match(/\d+/g).map(Number),s=c.nodes.map(n=>slot(n.id)),base=id==='P7'?null:id==='P3'?nums[2]:id.startsWith('P6')?nums[0]:nums[1],pct=id==='P3'?100*nums[0]/nums[1]:id.startsWith('P6')?nums[1]:nums[0];
 let rows=[];
 if(id==='P1-10')rows=[{s:s[0],label:'Một phần mười · 10%',count:10,take:1}];
 if(id==='P1-50')rows=[{s:s[0],label:'Một nửa · 50%',count:2,take:1}];
 if(['P2-25','P2-75'].includes(id)){rows=[{s:s[0],label:'Một nửa · 50%',count:2,take:1},{s:s[1],label:'Một phần tư · 25%',count:4,take:1}];if(id==='P2-75')rows.push({s:s[2],label:'Ba phần tư · 75%',count:4,take:3})}
 if(id==='P2-20')rows=[{s:s[0],label:'Hai lần số gốc',count:2,take:2},{s:s[1],label:'Hai phần mười · 20%',count:10,take:2}];
 if(['P4-5','P4-15','P5'].includes(id)){rows=[{s:s[0],label:'Một phần mười · 10%',count:10,take:1},{s:s[1],label:'Nửa của 10% · 5%',count:20,take:1}];if(id==='P4-15')rows.push({s:s[2],label:'Ghép 10% và 5% · 15%',count:20,take:3});if(id==='P5')rows.push({s:s[2],label:'Số phần 5% cần lấy'},{s:s[3],label:`${pct}% của số gốc`,count:20,take:pct/5})}
 if(id==='P3'){const [take,count]=nums;rows=[{s:s[0],label:`Giá trị một phần ${1}/${count}`,count,take:1},{s:s[1],label:`Lấy ${take} trong ${count} phần`,count,take}]}
 if(id.startsWith('P6'))rows=[{s:s[0],label:'Một phần 5% của số gốc',count:20,take:1},{s:s[1],label:`Phần ${id==='P6-up'?'tăng':'giảm'} ${pct}%`,count:20,take:pct/5},{s:s[2],label:'Giá trị sau thay đổi'}];
 if(id==='P7'){
  const parts=c.nodes.at(-1).args[1],unit=100/parts;
  rows=[{s:s[0],label:`Số phần ${unit}% trong ${pct}%`},{s:s[1],label:`Giá trị một phần ${unit}%`,count:parts,take:1},{s:s[2],label:'Khôi phục toàn bộ · 100%',count:parts,take:parts}];
 }
 if(c.compact)rows=rows.filter(r=>has(r.s));
 return <><Seed label={id==='P7'?`Đã biết ${pct}% có giá trị`:'Giữ số gốc · 100%'}>{id==='P7'?c.nodes[1].args[0]:base}</Seed>
  <div className="pr-rate-parts">{rows.map(r=>has(r.s)&&(c.preview?<RateExample key={r.s.id} c={c} row={r} Value={Value}/>:<Card key={r.s.id} c={c} slot={r.s} label={r.label} final={r.s.id===c.final.id}>{r.count&&<Parts count={r.count} take={r.take}/>}</Card>))}</div>
 </>;
}
function Division({c}){
 const {q,slot,values:v}=c,{a,b}=q.config,chunk=slot('chunk'),left=slot('left'),tail=slot('tail'),split=has(chunk),whole=split&&chunk.value===a;
 const trials=c.nodes.filter(n=>n.role==='trial'&&Object.hasOwn(v,n.id)).map(n=>n.id);
 return <><Seed label={`Tổng cần chia cho ${b}`}>{a}</Seed>
  {!split&&!c.task?.options&&trials.length>0&&<div className="pr-trials">{trials.map(id=><Card c={c} key={id} slot={slot(id)} label={`${b} × ${id.slice(5)}`}/>)}</div>}
  <div className={'pr-division-bar'+(split?' pr-split':'')} style={split?{gridTemplateColumns:whole?'1fr':`minmax(60px,${v.chunk}fr) minmax(60px,${a-v.chunk}fr)`}:undefined} aria-label={whole?'Đã lấy đủ tổng':split?'Các phần đã tách':'Tổng chưa tách'}>
   {split?<><div className="pr-div-chunk"><Value slot={chunk}/></div>{!whole&&<div className="pr-div-left">{has(left)&&<Value slot={left}/>}</div>}</>:<div/>}
  </div>
  {split&&<div className="pr-division-relations"><div><small>Phần đã lấy</small><strong>{v.factor} × {b}</strong></div>{has(tail)&&<div><small>Phần còn lại</small><strong>{tail.value} × {b}</strong></div>}</div>}
  {!c.preview&&has(tail)&&<Card c={c} slot={tail} label="Thương của phần còn lại"/>}
  {has(c.final)&&<div className="pr-combine"><span>{whole?`${a} ÷ ${b}`:`${v.factor} + ${tail.value}`} =</span><Value slot={c.final} final/></div>}
 </>;
}
function Inverse({c}){return <InversePicture c={c} Value={Value}/>;}
function Remainder({c}){
 const {a,b}=c.q.config,k=c.slot('n1'),used=c.slot('n2');
 return <><Seed label={`Tổng cần chia cho ${b}`}>{a}</Seed>
  {c.preview&&<p className="rv-copy">Tìm bội lớn nhất không vượt {a}, rồi trừ phần ấy để tìm số dư.</p>}
  <div className={'pr-division-bar'+(has(used)?' pr-split':'')} style={has(used)?{gridTemplateColumns:`minmax(60px,${used.value}fr) minmax(60px,${a-used.value||.01}fr)`}:undefined} aria-label={has(used)?'Phần chia hết và phần dư':'Tổng chưa tách'}>
   {has(used)?<><div className="pr-div-chunk"><Value slot={used}/></div><div className="pr-div-left">{has(c.final)?<strong>{c.final.value}</strong>:<small>Phần dư</small>}</div></>:<div/>}
  </div>
  {has(used)&&has(k)&&<><Relation>{b} × {k.value} = {used.value}</Relation>{c.preview&&<p className="rv-copy">{b} × {k.value+1} = {b*(k.value+1)} &gt; {a}. Thêm một lần nữa sẽ vượt tổng.</p>}</>}
  {has(c.final)&&has(used)&&<div className="pr-combine"><span>{a} − {used.value} =</span><Value slot={c.final} final/></div>}
 </>;
}
function Root({c}){return <RootPicture c={c} Value={Value}/>;}
function Square({c,embedded=false}){return <SquarePicture c={c} Value={Value} embedded={embedded}/>;}
function Symmetric({c}){return <SymmetricPicture c={c} Value={Value}/>;}
function Recall({c}){
 if(['C1','M1','M2','D1','D2','S1','S3','S5'].includes(c.id))return <RecallPicture c={c} Value={Value}/>;
 return <>{!has(c.final)&&<div className="pr-recall-anchor"><small>Gợi nhớ</small><p>{c.q.config.anchor}</p></div>}{has(c.final)&&<><Relation>{c.q.prompt} = {c.final.value}</Relation><Card c={c} slot={c.final} label="Kết quả vừa nhớ" final/></>}</>;
}
const signs={add:'+',sub:'−',mul:'×',div:'÷'};
function Tree({node,plain=false}){
 if(node.slot)return plain?<strong className="rv-known">{node.slot.value}</strong>:<Value slot={node.slot}/>;
 if(node.text)return <span className={node.active?'pr-active-cluster':''} data-expression-node={node.id}>{node.text}</span>;
 const children=node.args.map((n,i)=><Tree node={n} plain={plain} key={i}/>);
 return <span className={'pr-expression-cluster'+(node.active?' pr-active-cluster':'')} data-expression-node={node.id}>
  {node.op==='root'?<>√{children[0]}</>:node.op==='pow'?<>{children[0]}<sup>{node.args[1].text}</sup></>:<>{!node.outer&&'('}{children[0]} <span>{signs[node.op]}</span> {children[1]}{!node.outer&&')'}</>}
 </span>;
}
function Expression({c,m}){
 if(c.id==='C12-chain')return <ChainStages c={c} Value={Value}/>;
 if(REVIEWED_IDS.includes(c.id))return <ExpressionPicture c={c} Value={Value} Tree={Tree} expressionTree={expressionTree}/>;
 const squareNodes=c.id==='T1-square-product'?c.nodes.slice(0,c.nodes.findIndex(n=>n.original?.includes('²'))+1):[];
 if(c.preview)return <><Relation>{c.q.prompt}</Relation><div className="pr-expression-preview">{c.nodes.map(n=><Card c={c} key={n.id} slot={c.slot(n.id)} final={n.id===c.final.id}/>)}</div></>;
 return <><div className="pr-expression-live" aria-label="Biểu thức thay kết quả tại chỗ"><Tree node={expressionTree(c)}/></div>
  {c.id==='T1-times25-root'&&<Card c={c} slot={c.slot('n1')} label="Phần tư của số trước nhân 25"/>}
  {c.id==='T1-square-product'&&(squareNodes.some(n=>c.has(n.id))||squareNodes.some(n=>n.id===c.active))&&<div className="pr-expression-square"><Square c={c} embedded/></div>}
 </>;
}
const renderers={accumulate:Accumulate,products:Products,bridge:Bridge,compensate:Compensate,scale:Scale,portion:Rate,rate:Rate,division:Division,inverse:Inverse,remainder:Remainder,root:Root,square:Square,symmetric:Symmetric,recall:Recall,expression:Expression};
export function ProgressiveModel({data,state,preview=false,onExplore}){
 const c={...progressiveState(data,state,preview),onExplore:preview?undefined:onExplore};if(c.level===3)return null;
 const m=['units','accumulate','products','bridge','compensate','scale'].includes(c.kind)||usesAddSubSequence(c.id)?modelState(data,state):null,Renderer=renderers[c.kind];
 if(c.kind!=='units'&&!Renderer)throw Error('Thiếu mô hình cho '+c.id);
 return <section className={'vm-scene vm-kind-'+c.kind+' pr-scene'+(c.compact?' vm-compact':'')+(preview?' vm-preview':'')} data-visual-model={c.kind} data-support-level={c.level} data-progressive="true" aria-label="Các dữ kiện và kết quả đã tìm">{c.kind==='units'?<Units m={m} preview={preview}/>:<Renderer key={c.q.factKey} c={c} m={m}/>}</section>;
}
