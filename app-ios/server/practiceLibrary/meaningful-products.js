export const MEANINGFUL_IDS=['M8','M9','M10','M11','M12'];
export const usesMeaningfulProducts=id=>MEANINGFUL_IDS.includes(id);
// Keep the old current question when a saved learner has already answered
// internal steps. A fresh question has no internal values and uses the new path.
export const hasLegacyProductWork=(id,values)=>['M10','M11','M12'].includes(id)&&Object.keys(values).some(key=>key.includes('__'));
export function meaningfulProgram(id,q){
 if(id==='M8'){
  const gap=q.nodes[0].value;
  return q.nodes.map((n,i)=>i===0?{...n,automatic:true}:i===2?{...n,args:[n.args[0],gap],dependsOn:[],expression:`${n.args[0]} × ${gap}`} :n);
 }
 if(id==='M9'&&q.nodes.length>1){
  const parts=q.nodes.filter(n=>n.op==='mul'),final=q.nodes.at(-1);
  return [...parts,{...final,args:parts.map(n=>n.id),dependsOn:parts.map(n=>n.id),expression:parts.map(n=>`{${n.id}}`).join(' + ')}];
 }
 if(['M10','M11','M12'].includes(id))return q.nodes.map(n=>n.op==='mul'?{...n,args:[...n.args].reverse(),expression:`${n.args[1]} × ${n.args[0]}`} :n);
 return q.nodes;
}
