import{cubeProgram}from'./power-program.js';
import{COORDINATED_IDS,coordinatedProgram}from'./coordinated-program.js';
import{SQUARE_IDS,squareProgram}from'./square-program.js';
import{lessonProgram,DETAILED_IDS}from'./lesson-program.js';
import{usesMeaningfulProducts,hasLegacyProductWork,meaningfulProgram}from'./meaningful-products.js';
import{DIVISION_CHOICE_IDS,divisionAnchor,trialFactors,trialOptions,remainderProgram}from'./division-choices.js';
import{legacyAssessment}from'./assessment-policy.js';
export const VERSION='library-review-v1-20261025';
export const GROUPS={recall:'Nhớ',procedure:'Quy trình',construct:'Nhận diện',coordinate:'Phối hợp'};
const currentCourse=(data,s)=>data.courses.find(c=>c.id===s.courseId)??data.courses[0];
export const course=(data,s)=>{const c=currentCourse(data,s),pinned=s.phase==='exam'&&['run','result'].includes(s.view)?s.assessment??legacyAssessment(c):null;return pinned?{...c,assessment:pinned}:c;};
export const count=(data,s)=>s.phase==='learn'?1:course(data,s)[s.phase==='practice'?'practiceIndices':'examIndices'].length;
export function question(data,s){const c=course(data,s);return c.questions[s.phase==='learn'?c.learnIndex:(s.questionOrder??c[s.phase==='practice'?'practiceIndices':'examIndices'])[s.index]];}
export function answerDigits(q,t,exam=false){return String(exam?q.answer:t?.role==='multiple'?q.config.a:t?.value??q.answer).length;}
export function initial(id='C1'){return {version:VERSION,courseId:id,view:'prep',phase:'learn',index:0,values:{},selected:null,chosen:[],input:'',error:null,hint:0,helps:0,mistakes:0,expanded:false,direct:false,solved:false,rows:[],examRows:[],result:null,active:false,paused:false,assisted:false,interrupted:false,elapsed:0,repair:false,repairDone:false,completion:{},hasSession:false,runId:0};}
export function level(data,s){if(s.phase==='exam')return 3;if(s.expanded)return 0;if(s.phase==='learn')return 0;const c=course(data,s),n=count(data,s);if(c.group==='recall')return s.index<Math.ceil(n/2)?0:3;if(s.index>=n-2)return 3;if(s.index<2)return 0;if(s.index<4)return 1;if(s.index>=6&&s.direct)return 3;return 2;}
export function format(expr,values={},unknown='…'){return expr.replace(/\{(\w+)\}/g,(_,k)=>Object.hasOwn(values,k)?String(values[k]):unknown);}
const n=(id,expression,value,label,role='compute',dependsOn=[],why='')=>({id,expression,value,label,role,dependsOn,why});
export function program(data,s,forceLevel){const q=question(data,s),l=forceLevel??level(data,s),v=s.values;
 if(q.kind!=='division'){
  if(COORDINATED_IDS.includes(s.courseId))return coordinatedProgram(s.courseId,q,s);
  if(SQUARE_IDS.includes(s.courseId))return squareProgram(q,v);
  if(s.courseId==='S5')return cubeProgram(q,v);
  if(s.courseId==='D3')return remainderProgram(q);
  if(usesMeaningfulProducts(s.courseId)&&!hasLegacyProductWork(s.courseId,v))return meaningfulProgram(s.courseId,q);
  return ['C3','C4'].includes(s.courseId)?q.nodes.map(node=>node.id===(s.courseId==='C3'?'n3':'n2')?{...node,automatic:true}:node):lessonProgram(s.courseId,q);
 }
 const {a,b,scale}=q.config,factor=v.factor??divisionAnchor(q),chunk=v.chunk??factor*b,left=a-chunk,tail=left/b;
 const out=[];
 if(l===0&&!Object.hasOwn(v,'chunk'))for(const k of trialFactors(q))out.push(n('trial'+k,`${b} × ${k}`,b*k,`Thử nhân với ${k}`,'trial',out.length?[out.at(-1).id]:[],`Tính ${b} × ${k/scale} trước, rồi nhân ${scale}.`));
 out.push({...n('chunk',`Một bội của ${b} không vượt ${a}`,chunk,`Tìm một bội của ${b} không vượt ${a}`,'multiple',out.length?[out.at(-1).id]:[],`Tìm một bội thuận tiện không vượt ${a}. Nếu bằng tổng, bạn đã tìm được thương cả câu.`),divisor:b});
 if(v.chunk===a){out.push(n('final',`${a} ÷ ${b}`,q.answer,'Thương của cả câu','final',['chunk'],'Bội đã chọn bằng tổng, nên số lần nhân chính là thương.'));return out;}
 if(l<2)out.push(n('left',`${a} − {chunk}`,left,'Còn lại bao nhiêu?','compute',['chunk'],'Bớt phần bội đã chọn khỏi tổng.'));
 out.push(n('tail',l===2?`(${a} − {chunk}) ÷ ${b}`:`{left} ÷ ${b}`,tail,'Chia phần còn lại','compute',l<2?['left']:['chunk'],'Giữ nguyên số chia; phần còn lại vẫn được chia cho cùng số đó.'));
 out.push(n('final','{factor} + {tail}',q.answer,'Cộng hai phần thương','final',['chunk','tail'],'Cộng số lần của hai phần để có thương cả câu.'));return out;
}
const has=(s,id)=>Object.hasOwn(s.values,id);
const pending=(s,node)=>!node.automatic&&!has(s,node.id)&&!(node.id.includes('__')&&has(s,node.id.split('__')[0]));
export function task(data,s){if(s.solved)return null;const q=question(data,s),l=level(data,s),c=course(data,s),nodes=program(data,s),final=nodes.at(-1);
 if(l===3||q.kind==='recall'&&!DETAILED_IDS.includes(s.courseId))return {...final,id:'final',role:'final',expression:q.prompt,value:q.answer,label:q.kind==='recall'?'Nhớ và tự trả lời':'Tự tính cả câu',dependsOn:[]};
 if(l===2&&q.kind!=='division'){
  if(c.group==='coordinate'&&!s.chosen.length)return selection(data,s);
  if(c.group==='construct'){const ident=nodes.find(x=>!x.automatic&&['identify','root-candidate'].includes(x.role)&&!has(s,x.id)&&x.dependsOn.every(k=>has(s,k)));if(ident)return ident;}
  return {...final,id:'final',role:'final',expression:q.prompt,value:q.answer,label:'Nhẩm các phần rồi trả lời cả câu',dependsOn:[]};
 }
 if(c.group==='coordinate'&&l===1){
  if(s.selected&&!has(s,s.selected))return nodes.find(x=>x.id===s.selected);
  const ready=nodes.filter(x=>pending(s,x)&&x.dependsOn.every(k=>has(s,k)));
  if(ready.some(x=>x.id!==final.id))return selection(data,s);
 }
 const next=nodes.find(x=>pending(s,x)&&!(l===1&&x.trivial)&&x.dependsOn.every(k=>has(s,k)||nodes.find(y=>y.id===k)?.trivial));
 if(DIVISION_CHOICE_IDS.includes(s.courseId)&&next?.role==='multiple'&&l===0){const options=trialOptions(q,s.values);if(options.every(o=>Number.isFinite(o.value)))return {...next,label:'Chọn phần muốn lấy',options};}
 return next;
}
export function selection(data,s){const nodes=program(data,s),ready=nodes.filter(x=>pending(s,x)&&x.dependsOn.every(k=>has(s,k)));return {id:'select',role:'select',label:'Chạm vào cụm có thể tính ngay',options:ready.map(x=>({id:x.id,label:format(x.expression,s.values),valid:true})).concat(nodes.filter(x=>pending(s,x)&&!ready.some(r=>r.id===x.id)).slice(-1).map(x=>({id:x.id,label:format(x.expression,s.values,'□'),valid:false}))),value:ready[0]?.id,why:'Một cụm chỉ tính được khi các phần bên trong đã có kết quả. Ngoặc trước, rồi nhân/chia, rồi cộng/trừ theo đúng quan hệ.'};}
export function timing(data,s){const q=question(data,s);return {target:q.targetMs,budget:Math.max(3000,Math.round(2600*q.d))};}
export function offerDirect(data,s){return s.view==='run'&&s.phase==='practice'&&s.index>=6&&s.index<count(data,s)-2&&!s.solved&&!s.direct&&!Object.keys(s.values).length&&!s.input;}
export function solutionLine(t,values={}){if(t.role==='multiple'&&t.divisor)return `${t.divisor} × ${t.value/t.divisor} = ${t.value}`;let expr=format(t.expression,values);if(expr.includes('□'))return expr.replaceAll('□',String(t.value));if(t.role==='root-candidate')return expr.replaceAll('n',String(t.value));if(expr.includes('k + 1'))return expr.replaceAll('k',String(t.value));return `${expr} = ${t.value}`;}
export function hintText(data,s){const q=question(data,s),t=task(data,s);if(!t)return '';
 if(t.role==='multiple'&&t.options)return s.hint>1?`Có thể chọn: ${t.options.filter(o=>o.valid).map(o=>o.value).join(', ')}.`:`Chọn một tích đã tìm được, không vượt ${q.config.a}. Nếu bằng tổng, câu đã xong. Không cần nhập lại.`;
 if(s.hint>1){if(t.role==='select')return `Có thể chọn: ${t.options.filter(x=>x.valid).map(x=>x.label).join(' hoặc ')}.`;if(t.role==='multiple'){const factor=divisionAnchor(q);return `Ví dụ: ${q.config.b} × ${factor} = ${q.config.b*factor}, nhỏ hơn ${q.config.a}.`;}return `${solutionLine(t,s.values)}. Thử tự nhập lại để hiểu bước này.`;}
 if(q.kind==='recall'&&!DETAILED_IDS.includes(s.courseId))return q.config.anchor;
 if(t.id==='final'&&level(data,s)===3)return 'Bạn có thể hiện lại từng bước của chính câu này, rồi tự ghép kết quả.';
 return t.why||'Làm phần đang hỏi, giữ các kết quả đúng đã có. Có thể mở một bước mẫu nếu cần.';
}
export function microGuide(data,s){const q=question(data,s),t=task(data,s);if(!t||t.role==='select'||t.role==='multiple'&&t.options)return [];if(q.kind==='recall'&&!DETAILED_IDS.includes(s.courseId)){if(q.source.startsWith('D')){const nums=q.prompt.match(/\d+/g).map(Number);return [q.config.anchor,`${nums[1]} × ${q.answer} = ${nums[0]}`,`${q.prompt} = ${q.answer}`];}return [q.config.anchor,`${q.prompt} = ${q.answer}`];}if(['identify','root-candidate'].includes(t.role))return [t.why,solutionLine(t,s.values)];let node=program(data,s).find(x=>x.id===t.id);if(!node?.args){const rendered=format(t.expression,s.values);const m=rendered.match(/^(\d+) ([×÷−+]) (\d+)$/);if(m)node={...t,op:{'×':'mul','÷':'div','−':'sub','+':'add'}[m[2]],args:[Number(m[1]),Number(m[3])]};else{const compound=rendered.match(/^\((\d+) − (\d+)\) ÷ (\d+)$/);if(compound){const [a,b,c]=compound.slice(1).map(Number);return [`${a} − ${b} = ${a-b}`,`${a-b} ÷ ${c} = ${(a-b)/c}`];}return [];}}
 const vals=node.args.map(x=>typeof x==='string'?s.values[x]:x);if(vals.some(x=>!Number.isFinite(x)))return [];
 const [a,b]=vals;
 if(usesMeaningfulProducts(s.courseId)&&node.op==='mul'){
  if(b>=10&&b%10===0)return [`${a} × ${b/10} = ${a*b/10}`,`${a*b/10} × 10 = ${a*b}`];
  if(a>=10&&a%10===0)return [`${a/10} × ${b} = ${a*b/10}`,`${a*b/10} × 10 = ${a*b}`];
  if(a>=100&&b>1){const hundred=Math.floor(a/100)*100,rest=a-hundred;return rest?[`${a} = ${hundred} + ${rest}`,`${hundred} × ${b} = ${hundred*b}`,`${rest} × ${b} = ${rest*b}`,`${hundred*b} + ${rest*b} = ${a*b}`]:[`${a/100} × ${b} = ${a*b/100}`,`${a*b/100} × 100 = ${a*b}`];}
 }
 if(node.op==='mul'&&a>9&&b>1){const ten=Math.floor(a/10)*10,one=a%10;return one?[`${a} = ${ten} + ${one}`,`${ten} × ${b} = ${ten*b}`,`${one} × ${b} = ${one*b}`,`${ten*b} + ${one*b} = ${a*b}`]:[`${a/10} × ${b} = ${a*b/10}`,`${a*b/10} × 10 = ${a*b}`];}
 if(node.op==='div'&&a>9&&b>1){const quotient=a/b,base=Math.floor(quotient/10)*10,used=base*b;return base>0&&used<a?[`${b} × ${base} = ${used}`,`${a} − ${used} = ${a-used}`,`${a-used} ÷ ${b} = ${(a-used)/b}`,`${base} + ${(a-used)/b} = ${quotient}`]:[`${b} × ${quotient} = ${a}`,`${a} ÷ ${b} = ${quotient}`];}
 if(node.op==='root'){const r=Math.sqrt(a);return [`Tìm n sao cho n × n = ${a}.`,`${r} × ${r} = ${a}`,`√${a} = ${r}`];}
 if(node.op==='pow')return [`${a}^${b} là ${Array(b).fill(a).join(' × ')}.`,`${format(node.expression,s.values)} = ${node.value}`];
 if(node.op==='sub'&&b>9){const ten=Math.floor(b/10)*10,one=b%10;return [`${a} − ${ten} = ${a-ten}`,`${a-ten} − ${one} = ${a-b}`];}
 return [`${format(node.expression,s.values)} = ${node.value}.`,node.why];
}
export function explanation(data,s){const q=question(data,s);if(s.courseId==='D3'){const {a,b}=q.config,k=Math.floor(a/b);return [`${b} × ${k} = ${b*k}`,`${b} × ${k+1} = ${b*(k+1)} > ${a}`,`${a} − ${b*k} = ${q.answer}`];}if(q.kind==='recall'&&!DETAILED_IDS.includes(s.courseId))return [q.config.anchor,`${q.prompt} = ${q.answer}`];const v={};return program(data,{...s,expanded:true},0).map(t=>{const line=solutionLine(t,v);v[t.id]=t.value;if(t.id==='chunk')v.factor=t.value/q.config.b;return t.automatic?null:line}).filter(line=>line!==null);}
export function expressionModel(data,s){const q=question(data,s),nodes=program(data,s),map=new Map(nodes.map(x=>[x.id,x]));
 function visit(x,stack=new Set()) {if(typeof x==='number')return String(x);if(has(s,x))return String(s.values[x]);if(stack.has(x))return '…';const node=map.get(x);if(!node)return '…';if(['identify','root-candidate'].includes(node.role))return '□';if(node.original)return node.original;if(!node.args)return format(node.expression,s.values,'□');const seen=new Set([...stack,x]);const parts=node.args.map(a=>visit(a,seen));if(node.op==='root')return '√'+parts[0];if(node.op==='pow')return parts[0]+(node.args[1]===2?'²':node.args[1]===3?'³':'^'+parts[1]);return parts.length===1?parts[0]:'('+parts.join({add:' + ',sub:' − ',mul:' × ',div:' ÷ '}[node.op]??' ')+')';}
 return visit(nodes.at(-1).id).replace(/^\((.*)\)$/,'$1');
}
const fresh=(s,extra={})=>({...s,values:{},selected:null,chosen:[],input:'',error:null,hint:0,helps:0,mistakes:0,expanded:false,direct:false,solved:false,result:null,active:false,paused:false,assisted:false,interrupted:false,elapsed:0,repair:false,repairDone:false,micro:false,runId:s.runId+1,...extra});
export function reduce(data,s,a){const c=course(data,s),running=s.view==='run';if(a.token!==undefined&&a.token!==s.runId)return s;
 switch(a.type){
 case 'COURSE':return {...initial(a.id),completion:s.completion,runId:s.runId+1};
 case 'PREP':return {...s,view:'prep',active:false,paused:s.phase==='exam'&&!s.result,interrupted:s.interrupted||s.phase==='exam'&&s.hasSession};
 case 'RESUME_RUN':return s.hasSession?{...s,view:'run'}:s;
 case 'START':return ['learn','practice','exam'].includes(a.phase)?fresh(s,{view:'run',phase:a.phase,index:0,questionOrder:a.phase==='learn'?null:a.questionOrder??null,rows:[],examRows:[],assessment:a.phase==='exam'?{...currentCourse(data,s).assessment}:null,hasSession:true,simulated:false,endedEarly:false}):s;
 case 'JUMP':return fresh(s,{view:'run',phase:'practice',index:Math.max(0,Math.min(c.practiceIndices.length-1,a.index)),questionOrder:null,rows:[],simulated:true,hasSession:true});
 case 'KEY':{
  if(!running||s.solved||s.paused||s.result&&(!s.repair||s.repairDone)||s.phase==='exam'&&!s.active&&!s.repair||task(data,s)?.role==='select'||task(data,s)?.options&&task(data,s)?.role==='multiple')return s;
  const old=s.error?'':s.input,t=task(data,s),limit=t?.role==='multiple'?answerDigits(question(data,s),t):9;return {...s,input:a.key==='clear'?'':a.key==='del'?old.slice(0,-1):/^\d$/.test(a.key)?(old+a.key).slice(0,limit):old,error:null};
 }
 case 'CHOOSE':{
  if(!running||task(data,s)?.role!=='select')return s;const t=task(data,s),choice=t.options.find(x=>x.id===a.id);
  return choice?.valid?{...s,selected:a.id,chosen:[...s.chosen,a.id],error:null,hint:0,input:'',runId:s.runId+1}:{...s,error:'Cụm này còn chứa một phần chưa tính. Hãy hoàn thành cụm bên trong hoặc cụm nhân/chia trước.',mistakes:s.mistakes+1};
 }
 case 'CHOOSE_MULTIPLE':{
  if(!running||s.solved||s.paused||s.phase==='exam')return s;const t=task(data,s);if(t?.role!=='multiple'||!t.options)return s;
  const choice=t.options.find(o=>o.id===a.id);if(!choice)return s;
  if(!choice.valid)return {...s,error:`${choice.value} vượt ${question(data,s).config.a}. Hãy chọn một bội không vượt tổng.`,mistakes:s.mistakes+1};
  return reduce(data,s,{type:'SUBMIT',answer:choice.value});
 }
 case 'SUBMIT':{
  if(!running||s.solved||s.paused)return s;const text=a.answer===undefined?s.input:String(a.answer);if(!/^\d{1,9}$/.test(text))return s;const value=Number(text),q=question(data,s);
  if(s.result)return s.repair&&!s.repairDone?{...s,input:text,repairDone:value===q.answer,error:value===q.answer?null:'Chưa khớp. Xem lại các phần trong lời giải.'}:s;
  if(s.phase==='exam'){
   if(!s.active)return s;const tm=timing(data,s),elapsed=a.elapsed??s.elapsed,correct=value===q.answer,kind=!correct?'wrong':s.assisted?'assisted':s.interrupted?'interrupted':elapsed>=tm.budget?'timeout':elapsed>=tm.target?'slow':'qualified';
   return {...s,input:text,active:false,elapsed,result:{kind,correct,qualified:kind==='qualified',typed:text,elapsed,question:q}};
  }
  const t=task(data,s);if(!t||t.role==='select')return s;
  let correct=value===t.value;if(t.role==='multiple')correct=value>0&&value<=q.config.a&&value%q.config.b===0;
  if(!correct)return {...s,input:text,error:t.role==='multiple'?`Nhập một bội dương của ${q.config.b}, không vượt ${q.config.a}.`:`Chưa khớp. Đang tìm: ${t.label.toLowerCase()}. Các phần đúng trước đó vẫn được giữ.`,mistakes:s.mistakes+1};
  const values={...s.values,[t.id]:value};if(s.courseId==='D3'&&t.id==='n2')values.n1=value/q.config.b;if(['C3','C4'].includes(s.courseId)&&t.id==='n1'){const anchorNode=q.nodes.find(n=>n.id===(s.courseId==='C3'?'n3':'n2'));values[anchorNode.id]=anchorNode.value;}if(t.role==='multiple')values.factor=value/q.config.b;
  if(t.id==='tail'&&q.kind==='division')values.left=q.config.a-values.chunk;
  // A trivial given part at the reduced level is not learner credit.
  if(level(data,s)===1)for(const node of q.nodes)if(node.trivial&&!Object.hasOwn(values,node.id))values[node.id]=node.value;
  const whole=t.role==='multiple'&&value===q.config.a;
  if(whole)values.final=values.factor;
  const final=whole||t.id==='final'||t.id===program(data,s).at(-1).id;
  return {...s,values,input:'',error:null,hint:0,micro:false,selected:null,solved:final,runId:s.runId+1};
 }
 case 'EXPLORE_MODEL':return !running||s.solved||s.phase==='exam'?s:{...s,helps:s.helps+1};
 case 'HINT':return !running||s.solved||s.result?s:{...s,hint:Math.min(2,s.hint+1),helps:s.helps+1,assisted:s.assisted||s.phase==='exam',paused:s.phase==='exam'||s.paused,active:s.phase==='exam'?false:s.active};
 case 'MICRO':return !running||s.solved||s.result?s:{...s,micro:true,helps:s.helps+1,hint:Math.max(s.hint,1)};
 case 'EXPAND':return !running||s.solved||s.phase==='exam'?s:{...s,expanded:true,helps:s.helps+1,error:null,hint:0,input:'',selected:null,micro:false,runId:s.runId+1};
 case 'DIRECT':return offerDirect(data,s)?{...s,direct:true,chosen:[],selected:null,error:null,input:'',runId:s.runId+1}:s;
 case 'NEXT':{
  if(!running||!s.solved||s.phase==='exam')return s;const progress=s.completion[c.id]??{};
  if(s.phase==='learn')return {...s,view:'learnDone',hasSession:false,completion:{...s.completion,[c.id]:{...progress,learn:true}}};
  const rows=[...s.rows,{index:s.index,level:level(data,s),mistakes:s.mistakes,helps:s.helps,question:question(data,s)}];
  return s.index===count(data,s)-1?{...s,view:'practiceDone',hasSession:false,rows,completion:{...s.completion,[c.id]:{...progress,practice:true}}}:fresh(s,{index:s.index+1,rows,direct:s.direct});
 }
 case 'BEGIN':return running&&s.phase==='exam'&&!s.result?{...s,active:true,paused:false}:s;
 case 'PAUSE':return running&&s.phase==='exam'&&s.active&&!s.result?{...s,active:false,paused:true,interrupted:true,elapsed:a.elapsed??s.elapsed}:s;
 case 'TIMEOUT':return running&&s.phase==='exam'&&s.active&&!s.result?{...s,active:false,elapsed:timing(data,s).budget,result:{kind:'timeout',correct:false,qualified:false,typed:s.input||null,elapsed:timing(data,s).budget,question:question(data,s)}}:s;
 case 'REPAIR':return s.result&&!s.result.qualified?{...s,repair:true,input:'',error:null}:s;
 // Huy 27/10: the player may end a test early; answered questions are kept for review, an early end never passes.
 case 'FINISH':return running&&s.phase==='exam'?{...s,view:'result',active:false,paused:false,repair:false,hasSession:false,endedEarly:true,examRows:s.result?[...s.examRows,s.result]:s.examRows}:s;
 case 'EXAM_NEXT':{
  if(!running||!s.result)return s;const examRows=[...s.examRows,s.result],final=s.index===count(data,s)-1;
  if(!final)return fresh(s,{index:s.index+1,examRows});
  const pass=!s.simulated&&!c.assessment.pending&&examRows.filter(x=>x.qualified).length>=c.assessment.minQualified,old=s.completion[c.id]??{};
  return {...s,view:'result',hasSession:false,examRows,completion:{...s.completion,[c.id]:{...old,exam:old.exam||pass}}};
 }
 default:return s;
 }
}
export function restore(data,raw,id){try{const x=JSON.parse(raw);if(!x||x.version!==VERSION||x.courseId!==id||!data.courses.some(c=>c.id===id)||!['learn','practice','exam'].includes(x.phase)||!['prep','run','learnDone','practiceDone','result'].includes(x.view)||!Number.isInteger(x.index)||x.index<0||x.index>=count(data,x)||!x.values||typeof x.values!=='object')return initial(id);if(['C3','C4'].includes(id)&&Object.hasOwn(x.values,'n1')){const node=question(data,x).nodes.find(n=>n.id===(id==='C3'?'n3':'n2'));x.values={...x.values,[node.id]:node.value};}return {...initial(id),...x,...(x.phase==='exam'&&x.view==='run'&&!x.result?{active:false,paused:true,interrupted:true}: {})};}catch{return initial(id);}}
