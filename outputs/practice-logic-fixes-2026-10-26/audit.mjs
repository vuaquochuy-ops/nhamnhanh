import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=path.resolve(process.argv[2]);
const base=path.join(root,'src/training/library');
const E=await import(pathToFileURL(path.join(base,'engine.js')));
const D=await import(pathToFileURL(path.join(base,'division-choices.js')));
const bank=JSON.parse(fs.readFileSync(path.join(base,'learning-library.json')));
const failures=[],courses=[],division=[],sampleTraces={},supportComparison=[];
const report=(kind,c,q,detail)=>failures.push({kind,id:c.id,prompt:q.prompt,detail});
const arithmetic=(op,args)=>({add:()=>args.reduce((a,b)=>a+b,0),sub:()=>args[0]-args[1],mul:()=>args.reduce((a,b)=>a*b,1),div:()=>args[0]/args[1],pow:()=>args[0]**args[1],root:()=>Math.sqrt(args[0])}[op]?.());
// Independently evaluate the displayed question, including inverses and rates.
function answerOf(p){
 let m;
 if(m=p.match(/^Dư của (\d+) ÷ (\d+)$/))return +m[1]%+m[2];
 if(m=p.match(/^(\d+)% của \? là (\d+)$/))return +m[2]*100/+m[1];
 if(m=p.match(/^(\d+) (tăng|giảm) (\d+)%$/))return +m[1]*(100+(m[2]==='tăng'?1:-1)*+m[3])/100;
 if(m=p.match(/^(\d+)% của (\d+)$/))return +m[1]*+m[2]/100;
 if(m=p.match(/^(\d+)\/(\d+) của (\d+)$/))return +m[1]/+m[2]*+m[3];
 if(m=p.match(/^(\d+) \+ \? = (\d+)$/))return +m[2]-+m[1];
 if(m=p.match(/^\? \+ (\d+) = (\d+)$/))return +m[2]-+m[1];
 if(m=p.match(/^\? × (\d+) = (\d+)$/))return +m[2]/+m[1];
 return evalMath(p);
}
function evalMath(p){
 const superMap={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9'};
 let x=p.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,s=>'**'+[...s].map(k=>superMap[k]).join('')).replace(/√(\d+)/g,'Math.sqrt($1)').replace(/(\d+)%/g,'($1/100)').replaceAll('×','*').replaceAll('÷','/').replaceAll('−','-');
 if(!/^[\d\s+*/().M athsqrt-]+$/.test(x))throw Error('unparsed: '+p);
 return Function('return ('+x+')')();
}
const almost=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<1e-7;
let routes=0,states=0,nodeChecks=0,exprChecks=0,rejections=0;
function run(c,q,level,variant){
 const data={courses:[{...c,learnIndex:0,questions:[q],practiceIndices:Array(10).fill(0),examIndices:[0]}]};
 let s={...E.initial(c.id),view:'run',phase:'practice',index:[0,2,4,8][level]};
 const trace=[];
 for(let i=0;i<80&&!s.solved;i++){
  states++;
  const t=E.task(data,s),nodes=E.program(data,s);
  if(!t){report('dead-end',c,q,{level,variant,values:s.values});return;}
  for(const n of nodes){
   if(n.args&&n.op){const vals=n.args.map(a=>typeof a==='string'?nodes.find(k=>k.id===a)?.value:a),expected=arithmetic(n.op,vals);nodeChecks++;if(!almost(expected,n.value))report('node-arithmetic',c,q,{level,node:n.id,args:vals,expected,value:n.value});}
  }
  if(!Number.isSafeInteger(t.value)&&!t.options)report('untypable-task',c,q,{level,task:t});
  if(t.value<0&&!t.options)report('negative-task',c,q,{level,task:t});
  let act;
  if(t.role==='select'){
   const opts=t.options.filter(o=>o.valid),choice=variant==='last'?opts.at(-1):opts[0];
   if(!choice){report('empty-selection',c,q,{level,t});return;}
   act={type:'CHOOSE',id:choice.id};
  }else if(t.role==='multiple'){
   const b=q.config.b,a=q.config.a;
   const v=variant==='small'?b:variant==='largest'?a-b:t.value;
   act=t.options&&variant!=='small'&&variant!=='largest'?{type:'CHOOSE_MULTIPLE',id:t.options.find(o=>o.valid)?.id}:{type:'SUBMIT',answer:v};
  }else act={type:'SUBMIT',answer:t.value};
  // Accepting a deliberately wrong number must not advance or discard prior accepted work.
  if(!t.options){const bad=E.reduce(data,s,{type:'SUBMIT',answer:999999999});if(bad.solved||JSON.stringify(bad.values)!==JSON.stringify(s.values)||bad.mistakes!==s.mistakes+1)report('wrong-handling',c,q,{level,t});rejections++;}
  trace.push({task:t.id,expression:t.expression?E.format(t.expression,s.values):t.label,answer:act.answer??act.id});
  const next=E.reduce(data,s,act);
  if(next.error||JSON.stringify(next)===JSON.stringify(s)){report('valid-rejected',c,q,{level,variant,t,act,error:next.error});return;}
  s=next;
 }
 routes++;
 if(!s.solved)report('loop',c,q,{level,variant,trace});
 if(['D6','D7','P7','X7','T1-square-product'].includes(c.id)&&q===c.questions[c.learnIndex]&&variant==='first')sampleTraces[c.id+':'+level]=trace;
 return trace;
}
for(const c of bank.courses){
 const before=failures.length;
 const overlap=c.examIndices.filter(i=>c.practiceIndices.includes(i)||i===c.learnIndex).length;
 for(const q of c.questions){
  let expected;try{expected=answerOf(q.prompt);exprChecks++;}catch(e){report('parse',c,q,e.message);}
  if(expected!==undefined&&!almost(expected,q.answer))report('question-answer',c,q,{expected,answer:q.answer});
  const data={courses:[{...c,learnIndex:0,questions:[q]}]},seed=E.initial(c.id),nodes=E.program(data,seed),v=Object.fromEntries(nodes.map(n=>[n.id,n.value]));
  if(q.kind==='division')v.factor=v.chunk/q.config.b;
  for(const n of nodes){
   if(n.role==='multiple')continue;
   if(c.id==='D3'&&['n1','n2'].includes(n.id)){
    const {a,b}=q.config,k=v.n1;
    if(!(k*b===v.n2&&k*b<=a&&(k+1)*b>a))report('remainder-contract',c,q,{k,used:v.n2});
    continue;
   }
   let expr=E.format(n.expression,v).replaceAll('□',String(n.value));
   if(n.role==='root-candidate')expr=expr.replaceAll('n',String(n.value));
   try{
    const eq=expr.split('=');
    const a=evalMath(eq[0]),b=eq.length>1?evalMath(eq[1]):n.value;
    if(!almost(a,b))report('display-expression',c,q,{node:n.id,expr,expected:b,actual:a});
   }catch(e){report('display-unparsed',c,q,{node:n.id,expr,message:e.message});}
  }
  const traces=[];
  for(let l=0;l<4;l++)traces.push(run(c,q,l,'first'));
  if(c.group!=='recall')supportComparison.push({id:c.id,prompt:q.prompt,same:JSON.stringify(traces[0])===JSON.stringify(traces[1]),full:traces[0]?.length,reduced:traces[1]?.length});
  if(c.group==='coordinate')for(const l of [1,2])run(c,q,l,'last');
  if(q.kind==='division'){
   run(c,q,1,'small');run(c,q,2,'largest');
   const factor=D.divisionAnchor(q),whole=q.config.a/q.config.b;
   division.push({id:c.id,prompt:q.prompt,a:q.config.a,b:q.config.b,answer:whole,factor,tail:whole-factor,exactOption:D.trialFactors(q).includes(whole),factors:D.trialFactors(q)});
  }
 }
 const reachable=new Set([c.learnIndex,...c.practiceIndices,...c.examIndices]);
 courses.push({id:c.id,title:c.title,facts:c.questions.length,legacyDefaultIndices:{reachable:reachable.size,unused:c.questions.length-reachable.size},examCount:c.examIndices.length,uniqueExam:new Set(c.examIndices.map(i=>c.questions[i].factKey)).size,overlap,pending:c.assessment.pending,failures:failures.length-before});
}
const out={summary:{courses:courses.length,facts:bank.courses.reduce((n,c)=>n+c.questions.length,0),routes,states,nodeChecks,exprChecks,rejections,failures:failures.length},failures,courses,division,sampleTraces,supportComparison};
fs.writeFileSync(new URL('results.json',import.meta.url),JSON.stringify(out,null,2));
console.log(JSON.stringify(out.summary,null,2));
console.log('Failure groups:',JSON.stringify(Object.fromEntries([...new Set(failures.map(f=>f.kind))].map(k=>[k,failures.filter(f=>f.kind===k).length]))));
console.log('First failures:',JSON.stringify(failures.slice(0,8)));
console.log('Division:',JSON.stringify({total:division.length,equalOption:division.filter(d=>d.exactOption).length,tailOne:division.filter(d=>d.tail===1).length}));
