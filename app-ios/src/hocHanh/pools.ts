import {array,binary,concat,domain,fact,flat,map,noBorrow,noCarry,pairs,range as r,type Domain} from './poolCore';
import type {Fact} from './types';
const two=r(10,99),three=r(100,999),four=r(1000,9999),digit=r(2,9);
function calc(op:string,as:number[],bs:number[],accept:(a:number,b:number)=>boolean=()=>true){const aset=new Set(as),bset=new Set(bs),commutative=['+','×'].includes(op);return map(pairs(as,bs,(a,b)=>accept(a,b)&&(!commutative||!(a>b&&aset.has(b)&&bset.has(a)))),([a,b])=>binary(op,a,b));}
const each=(xs:number[],fn:(n:number)=>Fact)=>map(array(xs),fn);
const percent=(ps:number[],ns:number[])=>map(pairs(ps,ns,(p,n)=>n*p%100===0),([p,n])=>fact(`${p}% của ${n}`,n*p/100));
const divide=(ks:number[],qs:number[],accept:(k:number,q:number)=>boolean=()=>true)=>map(pairs(ks,qs,accept),([k,q])=>binary('÷',k*q,k));
const square=(lo:number,hi:number)=>each(r(lo,hi),n=>fact(`${n}²`,n*n));
const root=(lo:number,hi:number)=>each(r(lo,hi),n=>fact(`√${n*n}`,n));
function triples(as:number[],bs:number[],cs:number[],accept:(a:number,b:number,c:number)=>boolean,render:(a:number,b:number,c:number)=>Fact){return flat(as,a=>map(pairs(bs,cs,(b,c)=>accept(a,b,c)),([b,c])=>render(a,b,c)));}
function brackets(sub:boolean){return triples(r(2,60),r(2,60),r(2,5),(a,b)=>{const s=sub?a-b:a+b;return s>=6&&s<=30&&(sub||a<=b);},(a,b,c)=>fact(`(${a} ${sub?'−':'+'} ${b}) × ${c}`,(sub?a-b:a+b)*c));}
const cache=new Map<string,Domain<Fact>>();
export function pool(id:string):Domain<Fact>{let p=cache.get(id);if(!p){p=build(id);if(!p.length)throw Error(`Empty pool ${id}`);cache.set(id,p);}return p;}
function build(id:string):Domain<Fact>{
 const add=(as:number[],bs:number[],f:(a:number,b:number)=>boolean)=>calc('+',as,bs,f),sub=(as:number[],bs:number[],f:(a:number,b:number)=>boolean)=>calc('−',as,bs,f);
 switch(id){
 case 'C1.1':return add(r(1,9),r(1,9),(a,b)=>a+b<=10);
 case 'C1.2':return add(digit,digit,(a,b)=>a+b>=11);
 case 'C2':return add(r(11,98),r(1,9),(a,b)=>a%10+b<10);
 case 'C3':return add(r(11,89),digit,(a,b)=>a%10+b>=10&&a+b<100);
 case 'C4.1':return calc('−',r(20,90,10),r(1,9));
 case 'C4.2':return sub(r(21,98),digit,(a,b)=>a%10!==0&&a%10<b);
 case 'C5':return add(r(11,88),r(11,88),(a,b)=>a+b<100&&noCarry(a,b));
 case 'C5a':return sub(two,two,(a,b)=>a-b>=10&&noBorrow(a,b));
 case 'C5b':return add(r(11,29),two,(a,b)=>a%10+b%10>=10&&a+b<100);
 case 'C6.1':return add(two,two,(a,b)=>a%10+b%10>=10&&a+b<100);
 case 'C6.2':return add(two,two,(a,b)=>a%10+b%10>=10&&a+b>=100);
 case 'C7.1':return sub(r(30,90,10),two,(a,b)=>a>b&&b%10!==0);
 case 'C7.2':return sub(two,two,(a,b)=>a-b>=10&&a%10<b%10);
 case 'C8.1':return calc('+',r(100,900,100),two);
 case 'C8.2':return add(three,two,noCarry);
 case 'C8.3':return add(three,two,(a,b)=>a%10+b%10>=10&&Math.floor(a/10)%10+Math.floor(b/10)+1<10);
 case 'C9.1':return sub(three,two,noBorrow);
 case 'C9.2':return sub(three,two,(a,b)=>a%10<b%10);
 case 'C9a':return add(three,two,(a,b)=>a%10+b%10>=10&&Math.floor(a/10)%10+Math.floor(b/10)+1>=10);
 case 'C10.1':case 'C10.2':return add(three,three,(a,b)=>a+b<=999&&(id==='C10.1'?noCarry(a,b):!noCarry(a,b)));
 case 'C11.1':case 'C11.2':return sub(three,three,(a,b)=>a-b>=100&&(id==='C11.1'?noBorrow(a,b):a%10<b%10));
 case 'C12.1':return calc('+',r(1000,8999),three);
 case 'C12.2':return flat(three,a=>flat(r(a,999),b=>{const lo=Math.max(100,a+b-999),hi=Math.min(999,a+b-100);return domain(Math.max(0,hi-lo+1),i=>fact(`${a} + ${b} − ${lo+i}`,a+b-lo-i));}));
 case 'C13':return add(four,four,(a,b)=>a+b<=9999&&a%10+b%10>=10);
 case 'C14':return sub(four,four,(a,b)=>a>b&&a%10<b%10);
 case 'M1.1':case 'M1.2':return calc('×',id==='M1.1'?[2,3]:[4,5],digit);
 case 'M2.1':case 'M2.2':return calc('×',id==='M2.1'?[6,7]:[8,9],r(3,9));
 case 'M3':return calc('×',r(11,44),r(2,4),(a,b)=>a%10*b<10&&Math.floor(a/10)*b<10);
 case 'M4.1':case 'M4.2':return calc('×',two,[11],a=>id==='M4.1'?Math.floor(a/10)+a%10<=9:Math.floor(a/10)+a%10>=10);
 case 'M4a':return calc('×',r(11,29),[3,4],(a,b)=>a%10*b>=10);
 case 'M5.1':return calc('×',r(100,998,2),[5]);
 case 'M5.2':return calc('×',r(12,96,4),[25]);
 case 'M6.1':case 'M6.2':return calc('×',two,id==='M6.1'?r(2,5):r(6,9),(a,b)=>a%10*b>=10);
 case 'M7.1':return calc('×',r(12,15),r(12,15));
 case 'M7.2':return calc('×',r(12,19),r(12,19),(a,b)=>Math.max(a,b)>=16);
 case 'M8':return calc('×',r(91,99),r(91,99));
 case 'M9.1':case 'M9.2':return calc('×',three,id==='M9.1'?r(2,5):r(6,9));
 case 'M10.1':return calc('×',r(23,49),r(23,49),(a,b)=>a%10!==0&&b%10!==0);
 case 'M10.2':return calc('×',r(12,99),r(12,99),(a,b)=>a<60||b<60);
 case 'M11':return calc('×',r(60,99),r(60,99),(a,b)=>a%10!==0&&b%10!==0);
 case 'M12.1':case 'M12.2':return calc('×',three,id==='M12.1'?r(12,25):r(26,49));
 case 'D1':return divide(r(2,5),digit);
 case 'D2.1':case 'D2.2':return divide(id==='D2.1'?[6,7]:[8,9],r(3,9));
 case 'D3':return map(pairs(r(10,89),digit,(a,b)=>a%b!==0),([a,b])=>fact(`Dư của ${a} ÷ ${b}`,a%b));
 case 'D4.1':return divide([3,4],r(11,33));
 case 'D4.2':return divide(r(6,9),r(11,30));
 case 'D4a':return divide(digit,r(31,79),(k,q)=>k*q>=100&&k*q<=999);
 case 'D5.1':case 'D5.2':return divide(id==='D5.1'?r(3,5):r(6,9),r(100,333),(k,q)=>k*q<=999);
 case 'D6.1':case 'D6.2':return divide(id==='D6.1'?r(11,19):r(20,29),r(11,90),(k,q)=>k*q>=100&&k*q<=999);
 case 'D7':return divide(r(12,99),r(11,833),(k,q)=>k*q>=1000&&k*q<=9999);
 case 'P1.1':return percent([10],r(20,990,10));
 case 'P1.2':return percent([50],r(12,198,2));
 case 'P2.1':case 'P2.3':return percent([id==='P2.1'?25:75],r(12,400,4));
 case 'P2.2':return percent([20],r(10,500,5));
 case 'P3.1':return map(pairs(r(1,4),r(10,200,5)),([k,n])=>fact(`${k}/5 của ${n}`,k*n/5));
 case 'P3.2':return concat([[2,3],[3,4]].map(([a,b])=>each(r(12,240).filter(n=>n%b===0),n=>fact(`${a}/${b} của ${n}`,n*a/b))));
 case 'P4.1':case 'P4.2':return percent([id==='P4.1'?5:15],r(20,800,20));
 case 'P5.1':return percent([30,40,60,70,80,90],r(20,500,10));
 case 'P5.2':return percent([35,45,55,65],r(20,500,20));
 case 'P6.1':case 'P6.2':return map(pairs(r(50,500,10),[10,20,25,50],(n,p)=>n*p%100===0),([n,p])=>fact(`${n} ${id==='P6.1'?'tăng':'giảm'} ${p}%`,n+(id==='P6.1'?1:-1)*n*p/100));
 case 'P7':return map(pairs([10,20,25,30,50,75],r(20,400),(p,n)=>p*n%100===0),([p,n])=>fact(`${p}% của ? là ${p*n/100}`,n));
 case 'S1.1':return square(3,8);case 'S1.2':return square(9,12);case 'S2':return root(6,12);
 case 'S3':return each(r(7,11),n=>fact(`2${String(n).replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c])}`,2**n));
 case 'S4.1':return square(13,19);case 'S4.2':return square(20,25);
 case 'S5.1':case 'S5.2':return each(id==='S5.1'?r(3,6):r(7,10),n=>fact(`${n}³`,n**3));
 case 'S6.1':return root(13,19);case 'S6.2':return root(20,25);
 case 'S7.1':return square(26,39);case 'S7.2':return square(40,50);
 case 'S8.1':return root(26,39);case 'S8.2':return root(40,50);
 case 'S9.1':return square(51,99);case 'S9.2':return root(32,99);
 case 'X1':return map(pairs(digit,digit,(a,x)=>a+x>=10),([a,x])=>fact(`${a} + ? = ${a+x}`,x));
 case 'X3':return map(pairs(two,two,(a,x)=>a+x<100),([a,x])=>fact(`? + ${a} = ${a+x}`,x));
 case 'X4':return map(pairs(r(3,9),r(12,40)),([k,x])=>fact(`? × ${k} = ${k*x}`,x));
 case 'X2.1':case 'X2.2':return triples(r(2,60),digit,digit,(a,b,c)=>b<=c&&(id==='X2.1'||a-b*c>=0),(a,b,c)=>fact(`${a} ${id==='X2.1'?'+':'−'} ${b} × ${c}`,a+(id==='X2.1'?1:-1)*b*c));
 case 'X5.1':return brackets(false);case 'X5.2':return brackets(true);
 case 'X5a':return concat([false,true].map(subtract=>{const base=brackets(subtract);return flat(r(0,base.length-1),i=>{const q=base.at(i);return concat([1,-1].map(sign=>each(r(10,99).filter(d=>q.answer+sign*d>=0),d=>fact(`${q.text} ${sign===1?'+':'−'} ${d}`,q.answer+sign*d))));});}));
 case 'X6':{
  const products=calc('×',digit,digit);
  const mult=flat(r(0,products.length-1),i=>{const a=products.at(i);return concat([1,-1].map(sign=>map(array([...products].filter((b,j)=>(sign<0||i<=j)&&a.answer+sign*b.answer>=0)),b=>fact(`${a.text} ${sign===1?'+':'−'} ${b.text}`,a.answer+sign*b.answer))));});
  const div=flat(r(0,products.length-1),i=>{const a=products.at(i);return map(pairs(digit,digit,(_k,q)=>a.answer-q>=0),([k,q])=>fact(`${a.text} − ${k*q} ÷ ${k}`,a.answer-q));});return concat([mult,div]);
 }
 case 'X7':return map(pairs(r(20,90,10),r(1,9)),([m,k])=>binary('×',m+k,m-k));
 case 'X8.1':return map(pairs(r(11,19),r(1,12)),([a,b])=>fact(`${a}² − √${b*b}`,a*a-b));
 case 'X8.2':return triples(r(1,12),r(3,12),r(1,156),(a,b,c)=>a+b*b-c>=0,(a,b,c)=>fact(`√${a*a} + ${b}² − ${c}`,a+b*b-c));
 case 'X9':return triples(r(10,20),r(1,9),r(5,25),()=>true,(a,b,c)=>fact(`(√${a*a} + ${b}) × ${c}`,(a+b)*c));
 case 'T1.1':return map(pairs(r(12,96,4),r(30,50)),([n,m])=>fact(`${n} × 25 + √${m*m}`,n*25+m));
 case 'T1.2':return triples(r(31,49),r(11,25),r(11,25),(_a,b,c)=>b<=c,(a,b,c)=>fact(`${a}² − ${b} × ${c}`,a*a-b*c));
 }
 return buildNew(id);
}
function buildNew(id:string):Domain<Fact>{switch(id){
 case 'A_TRON.1':return calc('+',r(10,90,10),r(10,90,10),(a,b)=>a+b<=100);
 case 'A_TRON.2':return calc('−',r(10,90,10),r(10,90,10),(a,b)=>a>b);
 case 'A_TRON.3':return concat([calc('+',r(100,900,100),r(100,900,100),(a,b)=>a+b<=1000),calc('−',r(100,900,100),r(100,900,100),(a,b)=>a-b>=100)]);
 case 'A_TRON.4':return concat(['+','−'].map(op=>calc(op,r(100,990,10),r(10,990,10),(a,b)=>(a%100!==0||b%100!==0)&&(op==='+'?a+b<=1000:a-b>=10))));
 case 'A_BU.1':return each(r(1,9),a=>fact(`10 − ${a}`,10-a,`bu10:${a}`));
 case 'A_BU.2':return calc('−',[100],r(10,90,10));
 case 'A_BU.3':return calc('−',[100],r(11,99).filter(a=>a%10!==0));
 case 'A_BU.4':return calc('−',[1000],r(105,995,5));
 case 'A_10.1':return calc('×',r(2,99),[10,100,1000]);
 case 'A_10.2':return divide([10,100,1000],r(2,999));
 case 'A_10.3':return calc('×',two,r(20,90,10));
 case 'A_DOI.1':return calc('×',[2],two,(_a,b)=>Math.floor(b/10)<=4&&b%10<=4);
 case 'A_DOI.2':return calc('×',[2],two,(_a,b)=>b%10*2>=10||Math.floor(b/10)*2>=10);
 case 'A_DOI.3':return calc('÷',r(10,98,2),[2]);
 case 'A_DOI.4':return concat([calc('×',[2],r(101,499)),calc('÷',r(100,998,2),[2])]);
 case 'A_9.1':return calc('×',two,[9]);case 'A_9.2':return calc('×',two,[99]);
 case 'A_SQ5.1':return each([15,25,35,45],n=>fact(`${n}²`,n*n));
 case 'A_SQ5.2':return each([55,65,75,85,95],n=>fact(`${n}²`,n*n));
 case 'A_SUM.1':return triples(digit,digit,digit,(a,b,c)=>a<=b&&b<=c,(a,b,c)=>fact(`${a} + ${b} + ${c}`,a+b+c));
 case 'A_SUM.2':{
  const xs:Fact[]=[];for(let a=1;a<=9;a++)for(let b=a;b<=9;b++)for(let c=b;c<=9;c++)for(let d=c;d<=9;d++)if(a+d===10&&b+c===10)xs.push(fact(`${a} + ${b} + ${c} + ${d}`,20));return array(xs);
 }
 case 'A_SUM.3':return triples(two,two,two,(a,b,c)=>a<=b&&b<=c&&((a+b)%10===0||(a+c)%10===0||(b+c)%10===0),(a,b,c)=>fact(`${a} + ${b} + ${c}`,a+b+c));
 case 'B_DV.1':return concat([['km','m',1000],['kg','g',1000],['m','cm',100]].map(([big,small,scale])=>map(pairs(r(1,9),r(1,Number(scale)-1)),([a,b])=>fact(`${a} ${big} ${b} ${small}`,a*Number(scale)+b,undefined,`Đổi ra ${small==='m'?'mét':small==='g'?'gam':'xăng-ti-mét'}`))));
 case 'B_DV.2':return map(pairs(r(1,5),r(0,55,5)),([h,m])=>fact(`${h} giờ ${m} phút`,h*60+m,undefined,'Đổi ra phút'));
 case 'B_DV.3':return each(r(60,600,60),n=>fact(`${n} phút`,n/60,undefined,'Đổi ra giờ'));
 case 'B_DV.4':return concat([['km',1000,'mét'],['kg',1000,'gam'],['m',100,'xăng-ti-mét']].map(([unit,scale,label])=>each(r(1,999).filter(n=>n%100!==0),n=>fact(`${String(n/100).replace('.',',')} ${unit}`,n*Number(scale)/100,undefined,`Đổi ra ${label}`))));
 case 'B_TG.1':case 'B_TG.2':case 'B_TG.3':{
  const step=id==='B_TG.1'?5:1,starts=r(0,1439,step);
  const clock=(n:number)=>`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;
  return map(pairs(starts,r(id==='B_TG.3'?61:step,id==='B_TG.3'?300:60,step),(s,d)=>s+d<1440&&(id==='B_TG.1'?Math.floor(s/60)===Math.floor((s+d)/60):id==='B_TG.2'?Math.floor((s+d)/60)===Math.floor(s/60)+1:true)),([s,d])=>fact(`${clock(s)} → ${clock(s+d)}`,d,undefined,`Từ ${clock(s)} đến ${clock(s+d)} là bao nhiêu phút?`));
 }
 case 'C_TIMX.1':return map(pairs(digit,r(11,30)),([k,q])=>fact(`? ÷ ${k} = ${q}`,k*q));
 case 'C_TIMX.2':case 'C_TIMX.3':return triples(digit,r(2,12),r(1,20),(a,x,b)=>id==='C_TIMX.2'||a*x-b>=0,(a,x,b)=>fact(`${a} × ? ${id==='C_TIMX.2'?'+':'−'} ${b} = ${a*x+(id==='C_TIMX.2'?b:-b)}`,x));
 case 'C_DU.1':case 'C_DU.2':case 'C_DU.3':return each(id==='C_DU.3'?four:three,n=>fact(`Dư của ${n} ÷ ${id==='C_DU.2'?3:9}`,n%(id==='C_DU.2'?3:9)));
 case 'C_TBC.1':return map(pairs(two,two,(a,b)=>a<=b&&(a+b)%2===0),([a,b])=>fact(`${a} và ${b}`,(a+b)/2,undefined,'Trung bình cộng'));
 case 'C_TBC.2':return map(pairs(r(10,98),r(1,44),(a,d)=>a+2*d<=99),([a,d])=>fact(`${a}, ${a+d}, ${a+2*d}`,a+d,undefined,'Trung bình cộng'));
 case 'C_TBC.3':return triples(r(10,50),r(10,50),r(10,50),(a,b,c)=>a<=b&&b<=c&&(a+b+c)%3===0,(a,b,c)=>fact(`${a}, ${b}, ${c}`,(a+b+c)/3,undefined,'Trung bình cộng'));
 case 'C_TBC.4':return flat(r(10,50),a=>triples(r(a,50),r(a,50),r(a,50),(b,c,d)=>b<=c&&c<=d&&(a+b+c+d)%4===0,(b,c,d)=>fact(`${a}, ${b}, ${c}, ${d}`,(a+b+c+d)/4,undefined,'Trung bình cộng')));
 default:throw Error(`Unknown Học Hành pool: ${id}`);
}}
