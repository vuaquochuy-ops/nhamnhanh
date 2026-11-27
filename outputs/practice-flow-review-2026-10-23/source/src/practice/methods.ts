import type {PracticeQuestion} from './generator';
// Explanations only. Answers are taken from the engine, never computed by eval.
export function method(q:PracticeQuestion):{tip:string;steps:string[]} {
 const text=q.q,answer=q.answer,numbers=(text.match(/\d+/g)??[]).map(Number),[a,b]=numbers;
 if(text.includes('Dư của')){const k=Math.floor(a/b);return {tip:'Tìm bội lớn nhất không vượt số bị chia, rồi trừ.',steps:[`${b} × ${k} = ${b*k}`,`${a} − ${b*k} = ${answer}`]};}
 const percent=/^(\d+)% của (\d+)$/.exec(text),fraction=/^(\d+)\/(\d+) của (\d+)$/.exec(text),change=/^(\d+) (tăng|giảm) (\d+)%$/.exec(text),reverse=/^(\d+)% của \? là (\d+)$/.exec(text);
 if(percent||fraction||change||reverse){let steps:string[]=[];
  if(percent){const p=+percent[1],n=+percent[2],unit=p===75||p===25?4:p===50?2:p===20?5:p===10?10:0;if(unit){steps=[`${n} ÷ ${unit} = ${n/unit}`];if(p===75)steps.push(`${n/unit} × 3 = ${answer}`);}else steps=[`${n} × ${p} = ${n*p}`,`${n*p} ÷ 100 = ${answer}`];}
  if(fraction){const n=+fraction[3],den=+fraction[2],num=+fraction[1];steps=[`${n} ÷ ${den} = ${n/den}`,`${n/den} × ${num} = ${answer}`];}
  if(change){const n=+change[1],p=+change[3],part=n*p/100;steps=[`${n} × ${p} ÷ 100 = ${part}`,`${n} ${change[2]==='tăng'?'+':'−'} ${part} = ${answer}`];}
  if(reverse){const p=+reverse[1],part=+reverse[2];steps=[`${part} × 100 = ${part*100}`,`${part*100} ÷ ${p} = ${answer}`];}
  return {tip:'Tìm một phần trước, rồi nhân lên. Tìm số gốc thì làm ngược lại.',steps};
 }
 if(text.includes('?'))return {tip:text.includes('×')?'Tìm thừa số chưa biết bằng tích chia thừa số đã biết.':'Tìm số hạng chưa biết bằng tổng trừ số hạng đã biết.',steps:[text.replace('?',String(answer))]};
 if(text.includes('√')||/[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(text))return {tip:'Căn bậc hai là phép ngược của bình phương. Làm lũy thừa và căn trước.',steps:worked(text,answer)};
 const simple=/^(\d+) ([+−×÷]) (\d+)$/.exec(text);
 if(simple){const op=simple[2];
  if(op==='+'||op==='−'){const tens=Math.floor(b/10)*10,units=b%10,mid=op==='+'?a+tens:a-tens;return {tip:'Tách số thứ hai thành chục và đơn vị, rồi tính từng bước.',steps:tens?[`${a} ${op} ${tens} = ${mid}`,`${mid} ${op} ${units} = ${answer}`]:[`${text} = ${answer}`]};}
  if(op==='×'){const tens=Math.floor(a/10)*10,units=a%10;return {tip:'Tách một thừa số thành tổng dễ tính, nhân từng phần rồi cộng.',steps:tens&&units?[`${tens} × ${b} = ${tens*b}`,`${units} × ${b} = ${units*b}`,`${tens*b} + ${units*b} = ${answer}`]:[`${text} = ${answer}`]};}
  return {tip:'Đổi phép chia thành tìm thừa số; kiểm tra bằng phép nhân.',steps:[`${answer} × ${b} = ${a}`]};
 }
 return {tip:'Tính trong ngoặc trước; nhân chia trước cộng trừ. Kiểm tra từng bước.',steps:worked(text,answer)};
}

// A restricted arithmetic reducer produces worked steps, not questions or scores.
// It accepts only engine-owned numeric expressions and checks its final value.
function worked(text:string,answer:number):string[]{
 const steps:string[]=[];let expression=text;
 expression=expression.replace(/√(\d+)/g,(_,n)=>String(Math.sqrt(+n))).replace(/(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(_,n,p)=>String((+n)**Number([...p as string].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''))));
 if(expression!==text)steps.push(`${text} = ${expression}`);
 function reduce(input:string):string {
  let value=input;
  for(const operator of [/(-?\d+(?:\.\d+)?)\s*([×÷])\s*(-?\d+(?:\.\d+)?)/,/(-?\d+(?:\.\d+)?)\s*([+−])\s*(-?\d+(?:\.\d+)?)/]){
   for(let i=0;i<10;i++){const m=operator.exec(value);if(!m)break;const a=+m[1],b=+m[3],result=m[2]==='×'?a*b:m[2]==='÷'?a/b:m[2]==='+'?a+b:a-b;value=value.replace(m[0],String(result));}
  }return value.trim();
 }
 for(let i=0;i<5;i++){const match=/\(([^()]+)\)/.exec(expression);if(!match)break;const next=expression.replace(match[0],reduce(match[1]));if(next===expression)break;expression=next;steps.push(`${text} = ${expression}`);}
 const result=reduce(expression);if(Number(result)!==answer)return [`${text} = ${answer}`];if(expression!==String(answer)||!steps.length)steps.push(`${expression} = ${answer}`);return steps;
}
