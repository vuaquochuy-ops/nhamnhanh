// Smaller learning steps. Source facts, assessment and original node IDs stay intact.
export const DETAILED_IDS=['C1','C12-chain','M10','M11','M12','X5a-add','X5a-sub','S3','S5'];
const digits=n=>String(n).split('').map((x,i,a)=>({digit:Number(x),scale:10**(a.length-i-1)})).filter(x=>x.digit);
const calculate=(op,a,b)=>op==='add'?a+b:op==='sub'?a-b:op==='mul'?a*b:a/b;
export function lessonProgram(id,q){
 if(!DETAILED_IDS.includes(id))return q.nodes;
 const out=[],values={},append=node=>{out.push(node);values[node.id]=node.value;return node.id;};
 const make=(key,op,args,expression,label,value)=>({id:key,op,args,expression,label,value,role:'compute',dependsOn:args.filter(a=>typeof a==='string'),why:label+'. Giữ kết quả vừa tìm để làm phần tiếp theo.',trivial:false});
 const val=a=>typeof a==='string'?values[a]:a;
 function expand(node){
  const gate=node.args.filter(a=>typeof a==='string'),add=part=>append({...part,dependsOn:[...new Set([...(part.dependsOn??[]),...gate])]});
  const [a,b]=node.args.map(val),parts=[];let index=0;const key=()=>`${node.id}__${++index}`;
  if(node.op==='mul'&&a>1&&b>1&&(a>9||b>9)){
   for(const left of digits(a))for(const right of digits(b)){
    const atom=add(make(key(),'mul',[left.digit,right.digit],`${left.digit} × ${right.digit}`,'Nhân hai chữ số',left.digit*right.digit));
    const scale=left.scale*right.scale;
    parts.push(scale===1?atom:add(make(key(),'mul',[atom,scale],`{${atom}} × ${scale}`,`Đưa tích về hàng ${scale}`,values[atom]*scale)));
   }
   let from=parts[0];for(let i=1;i<parts.length;i++)from=add(make(key(),'add',[from,parts[i]],`{${from}} + {${parts[i]}}`,'Ghép hai phần tích',values[from]+values[parts[i]]));
   // Reuse the original ID for its final addition, avoiding an extra copy task.
   const last=out.pop();delete values[last.id];if(last.id===from){return add({...node,...last,id:node.id,value:node.value,sourceOperation:node.op,trivial:false,detail:true});}
  }
  if(['add','sub'].includes(node.op)&&b>=10&&digits(b).length>1){
   let from=node.args[0],running=a;const p=digits(b);
   for(let i=0;i<p.length;i++){const part=p[i].digit*p[i].scale,k=i===p.length-1?node.id:key(),expr=`${typeof from==='string'?'{'+from+'}':from} ${node.op==='add'?'+':'−'} ${part}`;running=calculate(node.op,running,part);from=add(make(k,node.op,[from,part],expr,`${node.op==='add'?'Cộng':'Bớt'} phần ${part}`,running));}
   return from;
  }
  return add({...node,trivial:false});
 }
 if(id==='C1'){
  const [x,y]=q.prompt.match(/\d+/g).map(Number),a=Math.max(x,y),b=Math.min(x,y),gap=10-a;
  if(a+b>10&&a<10){append(make('c1_gap','sub',[10,a],`${a} + □ = 10`,'Tìm phần để làm đầy 10',gap));append(make('c1_rest','sub',[b,'c1_gap'],`${b} − {c1_gap}`,'Tìm phần còn lại',b-gap));append(make('n1','add',[10,'c1_rest'],'10 + {c1_rest}','Cộng phần còn lại vào 10',q.answer));}
  else append({...q.nodes[0],trivial:false});return out;
 }
 if(id==='S3'){
  const exponent=Math.round(Math.log2(q.answer));let from=2;
  for(let i=2;i<=exponent;i++){const key=i===exponent?'n1':`double_${i}`;from=append(make(key,'mul',[from,2],`${typeof from==='string'?'{'+from+'}':from} × 2`,'Gấp đôi kết quả trước',2**i));}
  return out.length?out:q.nodes;
 }
 if(id==='S5'){
  const a=Number(q.prompt.match(/\d+/)[0]);append(make('cube_square','mul',[a,a],`${a} × ${a}`,'Tính một tầng hình vuông',a*a));expand(make('n1','mul',['cube_square',a],`{cube_square} × ${a}`,'Ghép các tầng',q.answer));return out;
 }
 for(const node of q.nodes)expand(node);
 return out;
}
