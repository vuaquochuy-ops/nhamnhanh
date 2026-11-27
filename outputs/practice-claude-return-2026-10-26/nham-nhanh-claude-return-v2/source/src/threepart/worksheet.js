import{tasks,current,band}from'./engine.js';
/** Display rows depend only on given data and learner-entered values, never future answers. */
export function worksheetRows(s){const q=current(s);if(!q||s.phase==='exam')return [];const v=s.values,level=s.phase==='learn'?0:band(s.index),blank='□',unknown='…';return tasks(s).map((task,index)=>{
 let expression=task.expression,label=task.label;
 if(s.id==='C3'){
  const r=level===0?Math.floor(q.a/10)*10+10:v.round??(v.gap!==undefined?q.a+v.gap:unknown);
  if(task.id==='round'){expression=`Chục tiếp theo: ${blank}`;label=`Tìm chục tiếp theo của ${q.a}`;}
  if(task.id==='gap')expression=level===2?`${q.b} = ${blank} + ${unknown}`:`${q.a} + ${blank} = ${r}`;
  if(task.id==='rest')expression=`${q.b} = ${v.gap??unknown} + ${blank}`;
  if(task.id==='final'){const remainder=v.rest??(v.gap===q.b?0:unknown);expression=`${r} + ${remainder} = ${blank}`;label='Cộng phần còn lại';}
 }else{
  if(task.id.startsWith('table'))expression=`${q.b} × ${Number(task.id.slice(5))} = ${blank}`;
  if(task.id==='base')expression=`Lấy trước ${blank} nhóm ${q.b}`;
  if(task.id==='used')expression=`${q.b} × ${v.base??unknown} = ${blank}`;
  if(task.id==='left')expression=`${q.a} − ${v.used??(v.base!==undefined?q.b*v.base:unknown)} = ${blank}`;
  if(task.id==='tail')expression=`${q.b} × ${blank} = ${v.left??unknown}`;
  if(task.id==='final'){expression=`${v.base??unknown} + ${v.tail??(v.left===0?0:unknown)} = ${blank}`;label='Cộng hai phần thương';}
 }
 const done=Object.hasOwn(v,task.id),active=!s.solved&&index===s.step;return{...task,label,expression,index,done,active,value:done?v[task.id]:active?s.input:''};
 });}
