import{lessonProgram}from'./lesson-program.js';
import{squareProgram}from'./square-program.js';
export const COORDINATED_IDS=['X5a-add','X5a-sub','T1-times25-root','T1-square-product'];
const legacyDigits=s=>Object.keys(s.values).concat(s.selected??[]).some(k=>/__(\d+)$/.test(k));
export function legacyCoordinated(id,q,s){
 if(id.startsWith('X5a'))return legacyDigits(s);
 if(id==='T1-times25-root')return Object.hasOwn(s.values,'n1')&&!Object.hasOwn(s.values,'n1__half');
 return q.nodes.length>3&&!Object.keys(s.values).some(k=>k.startsWith('sq_'))&&q.nodes.slice(0,-2).some(n=>Object.hasOwn(s.values,n.id));
}
export function coordinatedProgram(id,q,s){
 if(legacyCoordinated(id,q,s))return id.startsWith('X5a')?lessonProgram(id,q):q.nodes;
 const out=[],values={};
 const put=n=>{out.push(n);values[n.id]=n.value;return n.id;};
 const val=a=>typeof a==='string'?values[a]:a,fmt=a=>typeof a==='string'?`{${a}}`:String(a);
 const make=(key,op,args,label,source)=>{
  const [a,b]=args.map(val),value=op==='add'?a+b:op==='sub'?a-b:op==='mul'?a*b:a/b;
  return {id:key,op,args,value,expression:args.map(fmt).join({add:' + ',sub:' − ',mul:' × ',div:' ÷ '}[op]),dependsOn:args.filter(a=>typeof a==='string'),label,why:label+'. Giữ kết quả vừa tìm trong phần này.',role:'compute',trivial:false,...(source?{original:source.original}:{} )};
 };
 function expand(source){
  const [a,b]=source.args.map(val),gate=source.dependsOn;
  const emit=(key,op,args,label,last=false)=>{const n=make(key,op,args,label,last?source:null);n.why=label+'. Giữ kết quả vừa tìm để làm phần tiếp theo.';n.dependsOn=[...new Set([...n.dependsOn,...gate])];return put(n);};
  if(['add','sub'].includes(source.op)&&b>=10&&b%10){
   const tens=Math.floor(b/10)*10,first=emit(source.id+'__part_tens',source.op,[source.args[0],tens],`${source.op==='add'?'Cộng':'Bớt'} phần ${tens}`);
   emit(source.id,source.op,[first,b%10],`${source.op==='add'?'Cộng':'Bớt'} nốt phần ${b%10}`,true);return;
  }
  if(source.op==='mul'&&a>=10&&a%10&&b>1){
   const right=id==='T1-square-product',split=right?b:a,factor=right?a:b,tens=Math.floor(split/10)*10,unit=split%10;
   if(tens&&unit){const x=emit(source.id+'__part_tens','mul',right?[factor,tens]:[tens,factor],'Nhân phần chục'),y=emit(source.id+'__part_units','mul',right?[factor,unit]:[unit,factor],'Nhân phần đơn vị');emit(source.id,'add',[x,y],'Ghép hai phần tích',true);return;}
  }
  put(source);
 }
 if(id==='T1-times25-root'){
  const half=make('n1__half','div',[q.nodes[0].args[0],2],'Chia đôi lần thứ nhất');half.why='25 = 100 ÷ 4. Chia 4 bằng hai lần chia đôi, rồi nhân 100.';put(half);
  const quarter=make('n1','div',['n1__half',2],'Chia đôi thêm lần nữa');quarter.why='Hai lần chia đôi cho kết quả bằng chia 4.';put(quarter);q.nodes.slice(1).forEach(put);return out;
 }
 if(id==='T1-square-product'){
  const source=q.nodes.slice(0,-2),square={...q,prompt:source.at(-1).original,nodes:source,answer:source.at(-1).value};squareProgram(square,s.values).forEach(put);
  expand(q.nodes.at(-2));put(q.nodes.at(-1));return out;
 }
 q.nodes.forEach(expand);return out;
}
export function coordinatedStages(c){
 const source=c.q.nodes,first=c.id.startsWith('X5a');
 const groups=first?source.map(n=>({id:n.id,title:n.id==='n1'?'Tính trong ngoặc trước':n.id==='n2'?'Nhân kết quả của ngoặc':n.op==='sub'?'Trừ phần cuối':'Cộng phần cuối',source:n,owns:nodes=>nodes.filter(x=>x.id===n.id||x.id.startsWith(n.id+'__'))})):
 c.id==='T1-times25-root'?[
  {id:'n2',title:'Nhân 25 bằng chia 4 rồi nhân 100',source:source[1],owns:ns=>ns.filter(n=>['n1','n1__half','n2'].includes(n.id))},
  {id:'n3',title:'Tìm cạnh hình vuông',source:source[2],owns:ns=>ns.filter(n=>n.id==='n3')},
  {id:'n4',title:'Cộng hai cụm',source:source[3],owns:ns=>ns.filter(n=>n.id==='n4')}
 ]:[
  {id:source.at(-3).id,title:'Bình phương từ bốn mảnh diện tích',source:source.at(-3),owns:ns=>ns.filter(n=>n.id.startsWith('sq_')||source.slice(0,-2).some(x=>x.id===n.id))},
  {id:source.at(-2).id,title:'Nhân theo chục và đơn vị',source:source.at(-2),owns:ns=>ns.filter(n=>n.id===source.at(-2).id||n.id.startsWith(source.at(-2).id+'__'))},
  {id:source.at(-1).id,title:'Trừ hai cụm đã tìm',source:source.at(-1),owns:ns=>ns.filter(n=>n.id===source.at(-1).id)}
 ];
 return groups.map((g,i)=>({...g,index:i,nodes:g.owns(c.nodes),done:Object.hasOwn(c.values,g.id)}));
}
