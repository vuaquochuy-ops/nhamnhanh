import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const root=path.resolve(process.argv[2]),base=path.join(root,'src/training/library');
const E=await import(pathToFileURL(path.join(base,'engine.js')));
const data=JSON.parse(fs.readFileSync(path.join(base,'learning-library.json')));
const examples=[];
function player(prompt,index){
 const original=data.courses.find(c=>c.id==='D6'),q=original.questions.find(q=>q.prompt===prompt);
 const d={courses:[{...original,learnIndex:0,questions:[q],practiceIndices:Array(10).fill(0)}]};
 let s={...E.initial('D6'),view:'run',phase:'practice',index};
 return {q,d,get s(){return s},act(a){s=E.reduce(d,s,a);return s},task(){return E.task(d,s)}};
}
let p=player('630 ÷ 21',0);
while(p.task().role==='trial')p.act({type:'SUBMIT',answer:p.task().value});
const before=p.s;
p.act({type:'CHOOSE_MULTIPLE',id:'trial30'});
assert.equal(p.s.mistakes,before.mistakes+1);assert.ok(p.s.error);assert.ok(!Object.hasOwn(p.s.values,'chunk'));
examples.push({case:'630÷21, choose21×30',options:p.task().options,error:p.s.error});
for(const selected of ['trial10','trial20']){
 p=player('630 ÷ 21',0);while(p.task().role==='trial')p.act({type:'SUBMIT',answer:p.task().value});
 p.act({type:'CHOOSE_MULTIPLE',id:selected});
 while(!p.s.solved)p.act({type:'SUBMIT',answer:p.task().value});
 assert.equal(p.s.values.final,30);examples.push({case:'630÷21, '+selected,values:p.s.values});
}
p=player('960 ÷ 20',6);p.act({type:'SUBMIT',answer:960});assert.ok(p.s.error);
examples.push({case:'960÷20, enter960',error:p.s.error});
p.act({type:'SUBMIT',answer:940});assert.equal(p.task().value,1);assert.equal(p.task().expression,'(960 − {chunk}) ÷ 20');
while(!p.s.solved)p.act({type:'SUBMIT',answer:p.task().value});
assert.equal(p.s.values.final,48);examples.push({case:'960÷20, enter940',values:p.s.values});
// A fixed seed/order is not required: START simply selects the same immutable index arrays.
const c=data.courses.find(c=>c.id==='C6');let s=E.reduce(data,E.initial('C6'),{type:'START',phase:'exam'});
const first=E.question(data,s).factKey;s=E.reduce(data,s,{type:'START',phase:'exam'});assert.equal(E.question(data,s).factKey,first);
examples.push({case:'exam restart C6',first,indices:c.examIndices});
const domainChecks=[];
for(const c of data.courses)for(const q of c.questions){
 const nums=q.prompt.match(/\d+/g).map(Number),[a,b]=nums;
 let valid=true;
 if(c.domain){const side=q.prompt.startsWith('√')?Math.sqrt(a):c.id==='S3'?Math.log2(q.answer):a;valid=side>=c.domain[0]&&side<=c.domain[1];}
 const checks={C1:()=>a<10&&b<10,C2:()=>a%10+b<10,C5:()=>[...String(a)].every((x,i)=>+x+ +String(b)[i]<10),C5a:()=>[...String(a)].every((x,i)=>+x>=+String(b)[i]),C9a:()=>a%10+b%10>=10&&(a/10|0)%10+(b/10|0)+1>=10,M3:()=>[...String(a)].every(x=>+x*b<10),M4a:()=>a%10*b>=10,M7:()=>a>=12&&a<=19&&b>=12&&b<=19,D4:()=>q.answer>=10&&q.answer<=99,D4a:()=>q.answer>=31&&q.answer<=79,D5:()=>a>=100&&a<=999&&b<10,D6:()=>a>=100&&a<=999&&b>=10&&b<=99,D7:()=>a>=1000&&a<=9999&&b>=10&&b<=99,'M5-25':()=>a%4===0,'M5-5':()=>a%2===0};
 if(checks[c.id])valid&&=checks[c.id]();
 assert.ok(valid,c.id+':'+q.prompt);domainChecks.push(q.factKey);
}
const out={status:'PASS',examples,domainChecks:domainChecks.length};
fs.writeFileSync(new URL('edge-cases.json',import.meta.url),JSON.stringify(out,null,2));
console.log(JSON.stringify(out,null,2));
