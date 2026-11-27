import * as E from './engine.js';
import{modelKind}from'./visual-models.js';
export function progressiveState(data,s,preview=false){
 const q=E.question(data,s),nodes=E.program(data,s),level=E.level(data,s),values=s.values,last=nodes.at(-1),task=E.task(data,s);
 const slot=id=>{
  const node=nodes.find(n=>n.id===id),given=level===1&&node?.trivial;
  const final=id===last.id&&Object.hasOwn(values,'final');
  const value=final?values.final:Object.hasOwn(values,id)?values[id]:given?node.value:null;
  return {id,value,status:given?'given':value!==null?'done':'waiting',label:node?.label??id,expression:node?.expression};
 };
 return {id:s.courseId,kind:modelKind(s.courseId),q,nodes,values,level,compact:level===2,preview,solved:s.solved,active:task?.id,task,slot,final:slot(last.id),has:id=>slot(id).value!==null};
}
// Preserve the actual expression, replacing completed subtrees where they live.
export function expressionTree(c){
 const map=new Map(c.nodes.map(n=>[n.id,n]));
 function visit(arg,outer=false){
  if(typeof arg==='number')return {text:String(arg)};
  const node=map.get(arg),slot=c.slot(arg);
  if(slot.value!==null)return {id:arg,slot};
  if(node.original)return {id:arg,text:node.original,active:c.active===arg||c.active?.startsWith(arg+'__')};
  const args=node.args.map(a=>visit(a));
  return {id:arg,op:node.op,args,outer,active:c.active===arg||c.active?.startsWith(arg+'__')};
 }
 return visit(c.nodes.at(-1).id,true);
}
