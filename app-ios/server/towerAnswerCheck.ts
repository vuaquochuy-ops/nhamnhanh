const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
function arithmetic(text:string):number {
 const clean=text.replace(/\s+/g,'').replace(/−/g,'-');
 const tokens=clean.match(/\d+|[⁰¹²³⁴⁵⁶⁷⁸⁹]+|[+\-×÷()/√]/gu)??[];
 if(tokens.join('')!==clean)throw new Error('Unknown notation '+text);
 let at=0;
 const primary=():number=>{
  let value:number;
  if(tokens[at]==='√'){at++;value=Math.sqrt(primary());}
  else if(tokens[at]==='('){at++;value=expression();if(tokens[at++]!==')')throw new Error('Missing )');}
  else if(tokens[at]==='-'){at++;value=-primary();}
  else{const raw=tokens[at++];if(!raw||!/^\d+$/.test(raw))throw new Error('Missing number');value=Number(raw);}
  if(tokens[at]&&/^[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(tokens[at]))value=value**Number([...tokens[at++]].map(c=>SUP.indexOf(c)).join(''));
  return value;
 };
 const product=():number=>{let value=primary();while(['×','÷','/'].includes(tokens[at])){const op=tokens[at++],next=primary();value=op==='×'?value*next:value/next;}return value;};
 const expression=():number=>{let value=product();while(['+','-'].includes(tokens[at])){const op=tokens[at++],next=product();value=op==='+'?value+next:value-next;}return value;};
 const out=expression();if(at!==tokens.length)throw new Error('Unconsumed tokens');return out;
}
export function check(text:string,answer:number):boolean {
 let m:RegExpMatchArray|null;
 if((m=text.match(/^Dư của (\d+) ÷ (\d+)$/)))return Number(m[1])%Number(m[2])===answer;
 if((m=text.match(/^(\d+)% của \? là (\d+)$/)))return Math.abs(answer*Number(m[1])/100-Number(m[2]))<1e-8;
 if((m=text.match(/^(\d+)% của (\d+)$/)))return Number(m[1])*Number(m[2])/100===answer;
 if((m=text.match(/^(\d+)\/(\d+) của (\d+)$/)))return Number(m[3])/Number(m[2])*Number(m[1])===answer;
 if((m=text.match(/^(\d+) (tăng|giảm) (\d+)%$/))){const n=Number(m[1]),delta=n*Number(m[3])/100;return (m[2]==='tăng'?n+delta:n-delta)===answer;}
 if(text.includes('=')){const [left,right]=text.replace('?',String(answer)).split('=');return arithmetic(left)===arithmetic(right);}
 return Math.abs(arithmetic(text)-answer)<1e-8;
}
