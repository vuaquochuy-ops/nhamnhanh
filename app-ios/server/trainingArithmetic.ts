/** Closed arithmetic grammar; no eval, Function, executable input or floating answers. */
export type Expr={op:'number';value:number}|{op:'+'|'−'|'×'|'÷';left:Expr;right:Expr}|{op:'square'|'cube'|'power'|'root';child:Expr;exponent?:number};
const superscript='⁰¹²³⁴⁵⁶⁷⁸⁹';
export function evaluate(e:Expr):number {
 if(e.op==='number')return e.value;
 if('child' in e){const n=evaluate(e.child);return e.op==='root'?Math.sqrt(n):n**(e.op==='square'?2:e.op==='cube'?3:e.exponent!);}
 const a=evaluate(e.left),b=evaluate(e.right);
 return e.op==='+'?a+b:e.op==='−'?a-b:e.op==='×'?a*b:a/b;
}
export function parseArithmetic(prompt:string):Expr|null {
 const text=prompt.replace(/\s/g,'');let i=0;
 function atom():Expr {
  let node:Expr;
  if(text[i]==='√'){i++;node={op:'root',child:atom()};}
  else if(text[i]==='('){i++;node=sum();if(text[i++]!==')')throw Error('parenthesis');}
  else{const match=/^\d+/.exec(text.slice(i));if(!match)throw Error('number');i+=match[0].length;node={op:'number',value:+match[0]};}
  let digits='';while(superscript.includes(text[i]??'')&&i<text.length)digits+=superscript.indexOf(text[i++]);
  if(digits)node={op:'power',child:node,exponent:+digits};
  return node;
 }
 function product():Expr {let n=atom();while(text[i]==='×'||text[i]==='÷'){const op=text[i++] as '×'|'÷';n={op,left:n,right:atom()};}return n;}
 function sum():Expr {let n=product();while(text[i]==='+'||text[i]==='−'){const op=text[i++] as '+'|'−';n={op,left:n,right:product()};}return n;}
 try{const tree=sum();const value=evaluate(tree);return i===text.length&&Number.isSafeInteger(value)&&value>=0?tree:null;}catch{return null;}
}
export const nums=(text:string)=>[...text.matchAll(/\d+/g)].map(m=>+m[0]);
export const inRange=(n:number,lo:number,hi:number)=>Number.isInteger(n)&&n>=lo&&n<=hi;
export function gcd(a:number,b:number):number{return b?gcd(b,a%b):a;}

export interface Teaching {steps:string[];values:number[]}
export function teachingBuilder(){
 const steps:string[]=[],values:number[]=[];
 const put=(expression:string,value:number)=>{
  if(!Number.isSafeInteger(value)||value<0)throw Error(`Invalid teaching intermediate: ${expression}`);
  steps.push(`${expression} = ${value}`);values.push(value);return value;
 };
 return {steps,values,put};
}
export function divisionTeaching(a:number,b:number):Teaching {
 const t=teachingBuilder(),q=a/b,base=Math.floor(q/10)*10;
 if(!base){t.put(`${a} ÷ ${b}`,q);return t;}
 const used=t.put(`${b} × ${base}`,b*base),left=t.put(`${a} − ${used}`,a-used);
 const rest=t.put(`${left} ÷ ${b}`,left/b);t.put(`${base} + ${rest}`,q);return t;
}
export function multiplicationTeaching(a:number,b:number):Teaching {
 const t=teachingBuilder();
 const split=b>=10?b:a,other=b>=10?a:b;
 const parts=String(split).split('').map((d,i,ds)=>+d*10**(ds.length-i-1)).filter(Boolean);
 const products=parts.map(part=>t.put(`${other} × ${part}`,other*part));
 let result=products[0];
 for(const part of products.slice(1))result=t.put(`${result} + ${part}`,result+part);
 return t;
}
