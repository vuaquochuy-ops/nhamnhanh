import {SKILLS} from '../src/engine/skills';
import {createRng} from '../src/engine/rng';
import {EXTENDED_STAGES,extendedItem} from '../src/training/extendedLibrary';
import {parseArithmetic,evaluate,nums,inRange as between,gcd,teachingBuilder,multiplicationTeaching,divisionTeaching,type Expr,type Teaching} from './trainingArithmetic';

export type ExtendedRaw=[number,string,number|string];
export interface Description {type:string;answer:number;key:string}
const fraction=(percent:number)=>{const divisor=gcd(percent,100);return {num:percent/divisor,den:100/divisor};};
const has=(values:number[],n:number)=>values.includes(n);
const nonRound=(n:number,lo:number,hi:number)=>between(n,lo,hi)&&n%10!==0;
const num=(e:Expr|undefined)=>e?.op==='number'?e.value:NaN;
const binary=(e:Expr|null,op:string)=>e&&e.op===op&&'left' in e?e:null;
function expressionKey(e:Expr):string {
 if(e.op==='number')return String(e.value);
 if('child' in e)return `${e.op}:${e.exponent??''}(${expressionKey(e.child)})`;
 const parts=[expressionKey(e.left),expressionKey(e.right)];
 if(e.op==='+'||e.op==='×')parts.sort();
 return `${e.op}(${parts.join(',')})`;
}
export function extendedKey(prompt:string){const tree=parseArithmetic(prompt);return tree?expressionKey(tree):prompt.replace(/\s/g,'');}

/** Exact domain checks mirror the generator's ranges, not a finite lookup bank. */
export function describeExtended(id:string,prompt:string):Description|null {
 if(!EXTENDED_STAGES[id])return null;
 const text=prompt.trim(),numbers=nums(text),tree=parseArithmetic(text);
 let type='',answer=tree?evaluate(tree):NaN;
 const pair=(op:string)=>{const e=binary(tree,op);return e?[num(e.left),num(e.right)]:[NaN,NaN];};
 const valid=(condition:boolean,t:string)=>{if(condition)type=t;};
 if(['C9a','C10','C11','C13','C14'].includes(id)) {
  const add=id!=='C11'&&id!=='C14';const [a,b]=pair(add?'+':'−');
  const carry=a%10+b%10>=10,borrow=a%10<b%10;
  const tensA=Math.floor(a/10)%10,tensB=Math.floor(b/10)%10;
  if(id==='C9a')valid(between(a,100,899)&&between(b,10,99)&&a%10>=1&&b%10>=1&&carry&&tensA>=2&&tensA+tensB>=9,
   `${tensA+tensB===9?'A':'B'}${a%10+b%10===10?1:2}`);
  if(id==='C10')valid(between(a,101,899)&&between(b,101,899)&&a%10>=1&&b%10>=1&&carry,
   answer>=1000?'B1':tensA+tensB+1>=10?'A2':'A1');
  if(id==='C11')valid(between(Math.floor(b/10),10,86)&&between(Math.floor(a/10),Math.floor(b/10)+2,98)&&b%10>=1&&borrow,
   tensA>tensB?'A1':tensA===0?'B1':'B2');
  if(id==='C13')valid(between(a,1001,5999)&&between(b,1001,5999)&&a%10>=1&&b%10>=1&&carry,
   answer>=10000?'B1':tensA+tensB+1>=10?'A2':'A1');
  if(id==='C14')valid(between(Math.floor(b/10),100,700)&&between(Math.floor(a/10),Math.floor(b/10)+30,999)&&b%10>=1&&borrow,
   tensA>tensB?'A1':tensA===0?'B1':'B2');
 } else if(id==='C12') {
  const add=binary(tree,'+');
  if(add){const a=num(add.left),b=num(add.right);valid(between(a,1001,9999)&&between(b,101,999)&&a%10>=1&&b%10>=1&&a%10+b%10>=10,answer<10000?'A1':'A2');}
  const sub=binary(tree,'−'),sum=sub?binary(sub.left,'+'):null;
  if(sub&&sum){const a=num(sum.left),b=num(sum.right),c=num(sub.right);valid(between(a,200,699)&&between(b,101,399)&&between(c,101,a+b-100),answer<500?'B1':'B2');}
 } else if(['M7','M8','M9','M10','M11','M12','X7'].includes(id)) {
  const [a,b]=pair('×');
  if(id==='M7')valid(between(a,12,19)&&between(b,12,19),`${a%10+b%10<=10?'A':'B'}${a===b?1:2}`);
  if(id==='M8')valid(between(a,91,109)&&between(b,91,109)&&a!==100&&b!==100,a<100&&b<100?'A1':a>100&&b>100?'A2':'B1');
  if(id==='M9')valid(between(a,101,999)&&between(b,3,9),`${a%10*b<10?'A':'B'}${b<=5?1:2}`);
  if(id==='M10')valid(nonRound(a,23,89)&&nonRound(b,23,89),b%10<=4?'A1':'A2');
  if(id==='M11')valid(nonRound(a,56,99)&&nonRound(b,56,99),b%10<=4?'A1':'A2');
  if(id==='M12')valid(between(a,101,899)&&between(b,12,49),`${a<500?'A':'B'}${b<30?1:2}`);
  if(id==='X7'){const m=(a+b)/2,k=(a-b)/2;valid(between(m,20,90)&&m%10===0&&between(k,1,9),k<=4?'A1':'A2');}
 } else if(id==='D3') {
  const m=/^Dư của (\d+) ÷ (\d+)$/.exec(text);
  if(m){const a=+m[1],b=+m[2];answer=a%b;valid(between(a,20,99)&&between(b,3,9)&&answer!==0,`${b<=5?'A':'B'}${answer===1?1:2}`);}
 } else if(['D4','D4a','D5','D6','D7'].includes(id)) {
  const [a,b]=pair('÷'),q=a/b;
  if(id==='D4')valid(has([3,4,6,7,8,9],b)&&has([13,14,16,17,18,19,21,22,23,24,26,27,28,29],q),`${q<20?'A':'B'}${b<=4?1:2}`);
  if(id==='D4a')valid(has([4,6,7,8,9],b)&&between(q,31,79)&&q%5!==0,`${q<50?'A':'B'}${b<=6?1:2}`);
  if(id==='D5')valid(between(b,3,9)&&between(a,120,990)&&Number.isInteger(q),`${q<100?'A':'B'}${b<=5?1:2}`);
  if(id==='D6')valid(between(b,11,29)&&between(a,120,999)&&between(q,12,49),`${b<20?'A':'B'}${q<20?1:2}`);
  if(id==='D7')valid(between(b,17,49)&&between(a,1000,4999)&&between(q,1,75),`${q<50?'A':'B'}${b<30?1:2}`);
 } else if(['P4','P5'].includes(id)) {
  const m=/^(\d+)% của (\d+)$/.exec(text);
  if(m){const p=+m[1],n=+m[2];answer=n*p/100;
   if(id==='P4')valid(has([5,15],p)&&between(n,40,500)&&n%20===0,`${p===5?'A':'B'}${n<100?1:2}`);
   if(id==='P5')valid(between(p,15,95)&&p%5===0&&between(n,60,600)&&n%20===0,`${p<50?'A':'B'}${n<200?1:2}`);
  }
 } else if(id==='P6') {
  const m=/^(\d+) (tăng|giảm) (\d+)%$/.exec(text);
  if(m){const n=+m[1],p=+m[3];answer=n+(m[2]==='tăng'?1:-1)*n*p/100;
   valid(between(n,60,600)&&n%20===0&&has([10,15,20,25,30,40,50],p),`${m[2]==='tăng'?'A':'B'}${p%10===0?1:2}`);}
 } else if(id==='P7') {
  const m=/^(\d+)% của \? là (\d+)$/.exec(text);
  if(m){const p=+m[1],v=+m[2];answer=v*100/p;valid(has([10,20,25,40,50,60,75],p)&&between(answer,60,600)&&answer%20===0,`${has([10,20,25,50],p)?'A':'B'}${p}`);}
 } else if(id==='S3') {
  if(tree?.op==='power')valid(num(tree.child)===2&&between(tree.exponent!,7,11),tree.exponent!<=8?'A1':'B1');
 } else if(['S4','S5','S6','S7','S8','S9'].includes(id)) {
  if(tree&&'child' in tree){const n=tree.op==='root'?Math.sqrt(num(tree.child)):num(tree.child);
   if(id==='S4')valid(tree.op==='power'&&tree.exponent===2&&between(n,13,25),n<20?'A1':'B1');
   if(id==='S5')valid(tree.op==='power'&&tree.exponent===3&&between(n,3,10),n<=5?'A1':'B1');
   if(id==='S6')valid(tree.op==='root'&&between(n,13,25),n<20?'A1':'B1');
   if(id==='S7')valid(tree.op==='power'&&tree.exponent===2&&between(n,26,50),n<40?'A1':'B1');
   if(id==='S8')valid(tree.op==='root'&&between(n,26,50),n<40?'A1':'B1');
   if(id==='S9')valid(between(n,51,99)&&(tree.op==='root'||tree.op==='power'&&tree.exponent===2),`${tree.op==='root'?'B':'A'}${n<75?1:2}`);
  }
 } else if(id==='X4') {
  const m=/^\? × (\d+) = (\d+)$/.exec(text);
  if(m){const k=+m[1],v=+m[2];answer=v/k;valid(between(k,3,9)&&between(answer,12,29),`${answer<20?'A':'B'}${k<=5?1:2}`);}
 } else if(id==='X5a') {
  const m=/^\((\d+) \+ (\d+)\) × (\d+) ([+−]) (\d+)$/.exec(text);
  if(m){const [a,b,c,e]=[+m[1],+m[2],+m[3],+m[5]];valid(between(a,12,39)&&between(b,11,29)&&between(c,3,9)&&between(e,11,49),`${a%10+b%10<10?'A':'B'}${m[4]==='+'?1:2}`);}
 } else if(id==='X6') {
  const m=/^(\d+) × (\d+) ([+−]) (\d+) ÷ (\d+)$/.exec(text);
  if(m){const [a,b,c,d]=[+m[1],+m[2],+m[4],+m[5]],q=c/d;valid(between(a,3,9)&&between(b,3,9)&&between(d,2,6)&&between(q,3,8),`${m[3]==='+'?'A':'B'}${q<=5?1:2}`);}
 } else if(id==='X8') {
  let m=/^√(\d+) \+ (\d+)² − (\d+)$/.exec(text);
  if(m){const r=Math.sqrt(+m[1]),n=+m[2],c=+m[3];valid(between(r,5,15)&&between(n,3,12)&&between(c,1,Math.min(30,r+n*n)),n<=9?'B1':'B2');}
  m=/^(\d+)² − √(\d+)$/.exec(text);
  if(m){const n=+m[1],r=Math.sqrt(+m[2]);valid(between(n,6,12)&&between(r,5,15),n<=9?'A1':'A2');}
 } else if(id==='X9') {
  const m=/^\(√(\d+) \+ (\d+)\) × (\d+)$/.exec(text);
  if(m){const r=Math.sqrt(+m[1]),a=+m[2],b=+m[3];valid(between(r,6,20)&&between(a,2,15)&&between(b,6,19),`${b<10?'A':'B'}${r+a<20?1:2}`);}
 } else if(id==='T1') {
  let m=/^(\d+) × 25 \+ √(\d+)$/.exec(text);
  if(m){const a=+m[1],r=Math.sqrt(+m[2]);valid(between(a,24,96)&&a%4===0&&between(r,26,50),r<40?'A1':'A2');}
  m=/^(\d+)² − (\d+) × (\d+)$/.exec(text);
  if(m)valid(between(+m[1],31,50)&&between(+m[2],12,29)&&between(+m[3],11,29),+m[1]<40?'B1':'B2');
 }
 return type&&Number.isSafeInteger(answer)&&answer>=0?{type,answer,key:`engine:${extendedKey(prompt)}`}:null;
}

export function extendedTeaching(id:string,prompt:string,answer:number):Teaching {
 const t=teachingBuilder(),put=t.put,n=nums(prompt),tree=parseArithmetic(prompt);
 const include=(guide:Teaching)=>{t.steps.push(...guide.steps);t.values.push(...guide.values);return guide.values.at(-1)!;};
 if(['C9a','C10','C11','C13','C14'].includes(id)||id==='C12'&&tree?.op==='+') {
  const [a,b]=n,op=prompt.includes('−')?'−':'+';let value=a;
  const parts=String(b).split('').map((digit,i,ds)=>+digit*10**(ds.length-i-1)).filter(Boolean);
  for(const part of parts)value=put(`${value} ${op} ${part}`,op==='+'?value+part:value-part);
 } else if(id==='C12') {const [a,b,c]=n,v=put(`${a} + ${b}`,a+b);put(`${v} − ${c}`,answer);
 } else if(id==='M7') {
  const [a,b]=n,u=a-10,v=b-10,sum=put(`${u} + ${v}`,u+v),tens=put(`${sum} × 10`,sum*10),ones=put(`${u} × ${v}`,u*v);
  const main=put(`100 + ${tens}`,100+tens);put(`${main} + ${ones}`,answer);
 } else if(id==='M8') {
  const [a,b]=n,u=Math.abs(a-100),v=Math.abs(b-100);
  const middle=a<100&&b<100?100-u-v:a>100&&b>100?100+u+v:100+(a>100?u:v)-(a<100?u:v);
  put(a<100?`100 − ${a}`:`${a} − 100`,u);
  put(b<100?`100 − ${b}`:`${b} − 100`,v);
  const total=put(`${a} + ${b}`,a+b);put(`${total} − 100`,middle);
  const main=put(`${middle} × 100`,middle*100),small=put(`${u} × ${v}`,u*v);
  put(`${main} ${a<100&&b>100||a>100&&b<100?'−':'+'} ${small}`,answer);
 } else if(['M9','M10','M11','M12'].includes(id))return multiplicationTeaching(n[0],n[1]);
 else if(id==='D3'){const [a,b]=n,q=Math.floor(a/b),used=put(`${b} × ${q}`,b*q);put(`${a} − ${used}`,answer);}
 else if(['D4','D4a','D5','D6','D7'].includes(id))return divisionTeaching(n[0],n[1]);
 else if(['P4','P5'].includes(id)){const [p,a]=n,unit=put(`${a} ÷ 20`,a/20);put(`${unit} × ${p/5}`,answer);}
 else if(id==='P6'){const [a,p]=n,unit=put(`${a} ÷ 20`,a/20),change=put(`${unit} × ${p/5}`,a*p/100);put(`${a} ${prompt.includes('tăng')?'+':'−'} ${change}`,answer);}
 else if(id==='P7'){const [p,v]=n,f=fraction(p),unit=put(`${v} ÷ ${f.num}`,v/f.num);put(`${unit} × ${f.den}`,answer);}
 else if(id==='S3') {const e=tree as Expr & {exponent:number};let v=64;for(let k=7;k<=e.exponent!;k++)v=put(`${v} × 2`,v*2);}
 else if(['S4','S7'].includes(id)||id==='S9'&&prompt.includes('²'))return multiplicationTeaching(n[0],n[0]);
 else if(id==='S5'){const v=put(`${n[0]} × ${n[0]}`,n[0]*n[0]);put(`${v} × ${n[0]}`,answer);}
 else if(['S6','S8','S9'].includes(id)){put(`${answer} × ${answer}`,n[0]);put(`√${n[0]}`,answer);}
 else if(id==='X4')return divisionTeaching(n[1],n[0]);
 else if(id==='X5a'){const [a,b,c,e]=n,v=put(`${a} + ${b}`,a+b),product=include(multiplicationTeaching(v,c));put(`${product} ${prompt.includes(') × '+c+' −')?'−':'+'} ${e}`,answer);}
 else if(id==='X6'){const [a,b,c,d]=n,p=put(`${a} × ${b}`,a*b),q=put(`${c} ÷ ${d}`,c/d);put(`${p} ${prompt.includes(' − ')?'−':'+'} ${q}`,answer);}
 else if(id==='X7'){const [a,b]=n,sum=put(`${a} + ${b}`,a+b),m=put(`${sum} ÷ 2`,sum/2),k=put(`${a} − ${m}`,a-m),main=put(`${m} × ${m}`,m*m),small=put(`${k} × ${k}`,k*k);put(`${main} − ${small}`,answer);}
 else if(id==='X8'&&prompt.startsWith('√')){const [r,n2,c]=n,rval=put(`√${r}`,Math.sqrt(r)),sq=put(`${n2} × ${n2}`,n2*n2),sum=put(`${rval} + ${sq}`,rval+sq);put(`${sum} − ${c}`,answer);}
 else if(id==='X8'){const [a,r]=n,sq=put(`${a} × ${a}`,a*a),rv=put(`√${r}`,Math.sqrt(r));put(`${sq} − ${rv}`,answer);}
 else if(id==='X9'){const [r,a,b]=n,rv=put(`√${r}`,Math.sqrt(r)),sum=put(`${rv} + ${a}`,rv+a);include(multiplicationTeaching(sum,b));}
 else if(id==='T1'&&prompt.includes('√')){const [a,,r]=n,q=put(`${a} ÷ 4`,a/4),product=put(`${q} × 100`,q*100),rv=put(`√${r}`,Math.sqrt(r));put(`${product} + ${rv}`,answer);}
 else if(id==='T1'){const [a,b,c]=n,sq=include(multiplicationTeaching(a,a)),product=include(multiplicationTeaching(b,c));put(`${sq} − ${product}`,answer);}
 else throw Error(`Missing authored teaching for ${id}: ${prompt}`);
 if(t.values.at(-1)!==answer)throw Error(`Wrong teaching result for ${id}: ${prompt}`);
 return t;
}

/** Bounded representative pools; live evidence is classified over the full domain. */
function compileExtended() {
 const content:Record<string,Record<string,ExtendedRaw[]>>={},paths:Record<string,{id:string;stages:string[];probes:{raw:ExtendedRaw;type:string}[];guide:string}[]>={},items=[];
 for(const [id,stages] of Object.entries(EXTENDED_STAGES)) {
  const skill=SKILLS.find(s=>s.id===id)!,rng=createRng(20261023+SKILLS.indexOf(skill));
  const groups:Record<string,Map<string,ExtendedRaw>>=Object.fromEntries(stages.flatMap(st=>st.types).map(type=>[type,new Map()]));
  // Small finite domains remain finite. No loop tries to turn 5 powers into 8.
  const limit=['S3','S5'].includes(id)?1000:8000;
  for(let i=0;i<limit;i++) {
   const q=skill.gen(rng),description=describeExtended(id,q.text);
   if(!description||description.answer!==q.answer||!groups[description.type])throw Error(`Generator mismatch: ${id} ${q.text}`);
   const rows=groups[description.type];if(rows.size<128)rows.set(description.key,[q.answer,'engine',q.text]);
  }
  content[id]=Object.fromEntries(Object.entries(groups).map(([type,rows])=>{
   if(rows.size<2)throw Error(`Insufficient examples for ${id}/${type}: ${rows.size}`);
   return [type,[...rows.values()]];
  }));
  const examples=Object.fromEntries(Object.entries(content[id]).map(([type,rows])=>[type,{q:String(rows[0][2]),a:rows[0][0]}]));
  items.push(extendedItem(id,examples));
  const branches=id==='S9'?[['square-A','square-B'],['root-A','root-B']]:[stages.map(st=>st.id)];
  paths[id]=branches.map((ids,i)=>{
   const first=stages.find(st=>st.id===ids[0])!,pool=first.types.flatMap(type=>content[id][type]);
   const second=(first.types[1]?content[id][first.types[1]].find(row=>row[0]!==pool[0][0]):undefined)??pool.find(row=>row[0]!==pool[0][0])??pool[1];
   return {id:id==='S9'?(i===0?'square':'root'):'main',stages:ids,
    probes:[pool[0],second].map(raw=>({raw,type:describeExtended(id,String(raw[2]))!.type})),guide:first.method};
  });
 }
 // Three explicitly labelled foundations complete the five-question S3 domain.
 content.S3.support=[[9,'engine','3²'],[16,'engine','4²'],[25,'engine','5²']];
 const cubes=items.find(item=>item.id==='S5')!;
 cubes.speedBlueprint=[...Array.from({length:3},()=>['A1']),...Array.from({length:5},()=>['B1'])];
 const powers=items.find(item=>item.id==='S3')!;
 powers.speedBlueprint=[['A1'],['A1'],['B1'],['B1'],['B1'],['support'],['support'],['support']];
 return {content,paths,items};
}
export const extendedLibrary=compileExtended();

export function drawExtendedCandidates(id:string,type:string,seed:number):ExtendedRaw[] {
 if(!EXTENDED_STAGES[id]||type==='support')return [];
 const skill=SKILLS.find(s=>s.id===id)!,rng=createRng(seed),rows=new Map<string,ExtendedRaw>();
 for(let i=0;i<2000&&rows.size<64;i++){
  const q=skill.gen(rng),d=describeExtended(id,q.text);
  if(d?.type===type)rows.set(d.key,[q.answer,'engine',q.text]);
 }
 return [...rows.values()];
}
