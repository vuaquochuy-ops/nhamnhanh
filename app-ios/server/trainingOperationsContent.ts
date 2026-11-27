import {OPERATION_GROUPS,authoredStageIds,operationMembers} from './trainingOperationBlueprints';
import {SKILLS} from '../src/engine/skills';
import {createRng} from '../src/engine/rng';
import {budgetMsForD} from '../src/engine/speed';
import {evaluate,parseArithmetic,type Expr} from './trainingArithmetic';
import {extendedKey} from './trainingExtended';
import {OPERATION_POLICY,OPERATION_TOTAL,type OperationItem,type OperationStage,type OperationLesson} from '../src/training/operationTypes';

export interface Atom {id:string;title:string;prompt:string;answer:number;weight:number}
export interface Target {sourceSkill?:string;prompt:string;answer:number;d:number;key:string;variant:string;atoms:Atom[];method:string;methodTitle:string}
export interface MethodContent {id:string;title:string;targets:Target[];stages:OperationStage[];weights:Record<string,number>}
export interface ItemContent {view:OperationItem;methods:MethodContent[]}
export const surfaceKey=(prompt:string)=>extendedKey(prompt.replace(/−/g,'−').trim());
const isShift=(n:number)=>/^10+$/.test(String(n));
function carries(a:number,b:number,subtract=false){let count=0,c=0;while(a||b){c=subtract?Number(a%10-c<b%10):Number(a%10+b%10+c>=10);count+=c;a=Math.floor(a/10);b=Math.floor(b/10);}return count;}
function weight(prompt:string){
  const m=/^(\d+) ([+−×÷]) (\d+)$/.exec(prompt);
  if(!m)return 2;
  const a=+m[1],b=+m[3],op=m[2];
  if((op==='×'||op==='÷')&&isShift(b))return 1;
  if(op==='+'||op==='−')return carries(a,b,op==='−')?3:2;
  return a<10&&b<10?2:3;
}
function render(e:Expr):string {
  if(e.op==='number')return String(e.value);
  if('child' in e){const x=render(e.child);if(e.op==='root')return `√${x}`;const p=e.op==='square'?2:e.op==='cube'?3:e.exponent!;return `${x}${String(p).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])}`;}
  return `(${render(e.left)} ${e.op} ${render(e.right)})`;
}
function builder(){
  const atoms:Atom[]=[];
  const add=(id:string,title:string,prompt:string,answer:number,w=weight(prompt))=>{
    if(!Number.isSafeInteger(answer)||answer<0)throw Error(`Invalid operation intermediate ${prompt} = ${answer}`);
    const parsed=parseArithmetic(prompt);
    if(parsed&&evaluate(parsed)!==answer)throw Error(`Incorrect operation intermediate ${prompt} = ${answer}`);
    const trivial=/^(\d+) ([+−×÷]) (\d+)$/.exec(prompt);
    if(trivial&&((['+','−'].includes(trivial[2])&&+trivial[3]===0)||(['×','÷'].includes(trivial[2])&&+trivial[3]===1)))return answer;
    atoms.push({id,title,prompt,answer,weight:w});return answer;
  };
  return {atoms,add};
}

/** Authored method families; numbers always come from a valid target generator. */
export function decompose(id:string,prompt:string,answer:number):{method:string;methodTitle:string;atoms:Atom[]} {
  const b=builder(),pair=/^(\d+) ([+−×÷]) (\d+)$/.exec(prompt);
  let method='main',methodTitle='Tách thao tác rồi làm thẳng';
  if(id==='M4'&&pair){
    const n=+pair[1],v=b.add('times10','Nhân với 10',`${n} × 10`,n*10,1);
    b.add('add-original','Cộng thêm số ban đầu',`${v} + ${n}`,answer,3);
  } else if(['M1','M2','D1','D2','S1','S2','S3','S5','S6','S8','C1'].includes(id)) {
    methodTitle='Nhận ra và tự làm';
    // Atomic recall domains do not manufacture a prerequisite from an answer.
  } else if(/^C/.test(id)&&pair){
    const a=+pair[1],op=pair[2],n=+pair[3];let v=a;
    if(n<10&&a>=10){
      const units=a%10;
      if(op==='+'&&units+n>=10){const gap=10-units;v=b.add('bridge','Cộng đến chục gần nhất',`${a} + ${gap}`,a+gap);b.add('remainder','Cộng phần còn lại',`${v} + ${n-gap}`,answer);}
      else if(op==='−'&&units<n){v=b.add('bridge','Trừ phần đơn vị trước',`${a} − ${units}`,a-units);b.add('remainder','Trừ phần còn lại',`${v} − ${n-units}`,answer);}
      else{const s=b.add('units','Tính ở hàng đơn vị',`${units} ${op} ${n}`,op==='+'?units+n:units-n);b.add('combine','Ghép lại với phần chục',`${a-units} + ${s}`,answer);}
    } else {
      const digits=String(n).length;
      for(let pos=digits-1;pos>=0;pos--){const part=Math.floor(n/10**pos)%10*10**pos;if(!part)continue;
        const next=op==='+'?v+part:v-part;
        b.add(`place-${pos}`,`Tính phần ${pos===0?'đơn vị':pos===1?'chục':pos===2?'trăm':'nghìn'}`,`${v} ${op} ${part}`,next);v=next;
      }
    }
  } else if(id==='M5'&&pair){
    const n=+pair[1],factor=+pair[3];method=`times${factor}`;methodTitle=factor===25?'Nhân 25 bằng chia 4 rồi nhân 100':'Nhân 5 bằng chia 2 rồi nhân 10';
    let v=factor===25?b.add('quarter','Chia cho 4',`${n} ÷ 4`,n/4,6):b.add('halve','Chia đôi',`${n} ÷ 2`,n/2);
    b.add('shift','Nhân với số tròn',`${v} × ${factor===25?100:10}`,answer,1);
  } else if(/^M/.test(id)&&pair){
    const a=+pair[1],n=+pair[3];
    if(id==='M8'){
      const gap=Math.abs(n-100),base=b.add('hundred','Nhân với 100',`${a} × 100`,a*100,1),extra=b.add('gap','Tính phần chênh so với 100',`${a} × ${gap}`,a*gap);
      b.add('combine','Ghép phần chênh',`${base} ${n<100?'−':'+'} ${extra}`,answer);
    }else{
      const split=n>=10?n:a,other=n>=10?a:n,parts=String(split).split('').map((v,i,ds)=>({value:+v*10**(ds.length-i-1),pos:ds.length-i-1})).filter(v=>v.value);
      const products=parts.map(part=>b.add(`product-${part.pos}`,`Nhân phần ${part.pos===0?'đơn vị':part.pos===1?'chục':'trăm'}`,`${other} × ${part.value}`,other*part.value));
      let v=products[0];for(let i=1;i<products.length;i++)v=b.add(`sum-${i}`,'Cộng các tích thành phần',`${v} + ${products[i]}`,v+products[i]);
    }
  } else if(id==='D3'){
    const m=/^Dư của (\d+) ÷ (\d+)$/.exec(prompt)!;const a=+m[1],n=+m[2],q=Math.floor(a/n);
    b.add('quotient','Tìm thương nguyên',`Thương nguyên của ${a} ÷ ${n}`,q,3);
    const used=b.add('multiple','Tính phần đã chia hết',`${q} × ${n}`,q*n);
    b.add('remainder','Tính số dư',`${a} − ${used}`,answer);
  } else if(/^D/.test(id)&&pair){
    const a=+pair[1],n=+pair[3],q=a/n,base=Math.floor(q/10)*10;
    if(q===base)return {method,methodTitle:'Chia số tròn',atoms:[]};
    b.add('estimate','Tìm phần chục của thương',`Phần chục của thương ${a} ÷ ${n}`,base,3);
    const used=b.add('multiple','Nhân lại phần thương đã tìm',`${n} × ${base}`,n*base);
    const rest=b.add('left','Tính phần còn lại',`${a} − ${used}`,a-used);
    const units=b.add('units','Chia phần còn lại',`${rest} ÷ ${n}`,rest/n);
    b.add('combine','Ghép thương',`${base} + ${units}`,answer);
  } else if(/^P/.test(id)){
    const percent=/^(\d+)% của (\d+)$/.exec(prompt),frac=/^(\d+)\/(\d+) của (\d+)$/.exec(prompt),change=/^(\d+) (tăng|giảm) (\d+)%$/.exec(prompt),inverse=/^(\d+)% của \? là (\d+)$/.exec(prompt);
    if(percent){
      const p=+percent[1],n=+percent[2];method=id==='P5'?'percent-general':`percent-${p}`;methodTitle=id==='P5'?'Tính từ một phần 5%':`Nhẩm ${p}%`;
      if(id==='P5'){const five=b.add('five','Tìm 5%',`${n} ÷ 20`,n/20);b.add('scale','Lấy đủ số phần 5%',`${five} × ${p/5}`,answer);}
      else if(p===10||p===50){/* One conversion, trained directly. */}
      else if(p===25||p===75){let v=b.add('half','Chia đôi',`${n} ÷ 2`,n/2);v=b.add('quarter','Chia đôi để được một phần tư',`${v} ÷ 2`,v/2);if(p===75)b.add('three','Lấy ba phần tư',`${v} × 3`,answer);}
      else if(p===20){const v=b.add('double','Nhân đôi',`${n} × 2`,n*2);b.add('shift','Chia cho 10',`${v} ÷ 10`,answer,1);}
      else if(p===5||p===15){const ten=b.add('ten','Tìm 10%',`${n} ÷ 10`,n/10,1),five=b.add('five','Chia đôi để tìm 5%',`${ten} ÷ 2`,ten/2);if(p===15)b.add('combine','Cộng 10% và 5%',`${ten} + ${five}`,answer);}
      else{const five=b.add('five','Tìm 5%',`${n} ÷ 20`,n/20);b.add('scale','Lấy đủ số phần 5%',`${five} × ${p/5}`,answer);}
    }else if(frac){const numerator=+frac[1],den=+frac[2],n=+frac[3],unit=b.add('unit','Tìm một phần',`${n} ÷ ${den}`,n/den);b.add('scale','Lấy đủ số phần',`${unit} × ${numerator}`,answer);}
    else if(change){const n=+change[1],p=+change[3];method=`change-${change[2]}`;methodTitle=`Tính phần trăm rồi ${change[2]}`;const five=b.add('five','Tìm 5%',`${n} ÷ 20`,n/20),inc=b.add('scale','Tìm phần tăng hoặc giảm',`${five} × ${p/5}`,n*p/100);b.add('combine','Tính giá trị mới',`${n} ${change[2]==='tăng'?'+':'−'} ${inc}`,answer);}
    else if(inverse){const p=+inverse[1],n=+inverse[2],v=b.add('hundred','Đổi về một trăm phần',`${n} × 100`,n*100,1);b.add('divide','Tìm số gốc',`${v} ÷ ${p}`,answer);}
    else throw Error(`Unknown percentage method: ${prompt}`);
  } else if(['S4','S7','S9'].includes(id)&&!prompt.startsWith('√')){
    const n=Number(prompt.replace('²','')),base=id==='S4'?10:id==='S7'?25:50,k=n-base;
    if(k===0){/* Known square, no dummy add-zero lesson. */}
    else{const delta=b.add('delta','Tìm phần hơn mốc quen thuộc',`${n} − ${base}`,k),cross=b.add('cross','Tính hai lần tích với mốc',`${2*base} × ${delta}`,2*base*k),square=b.add('square','Bình phương phần chênh',`${k}²`,k*k);const partial=b.add('partial','Cộng với bình phương mốc',`${base*base} + ${cross}`,base*base+cross);b.add('combine','Cộng phần bình phương còn lại',`${partial} + ${square}`,answer);}
    method='square';methodTitle='Bình phương từ một mốc quen thuộc';
  } else if(id==='S9'&&prompt.startsWith('√')){method='root';methodTitle='Nhận ra số chính phương';}
  else if(id==='X7'&&pair){
    const a=+pair[1],n=+pair[3],mid=(a+n)/2,gap=(a-n)/2;
    const square=b.add('mid-square','Bình phương mốc giữa',`${mid}²`,mid*mid),small=b.add('gap-square','Bình phương phần chênh',`${gap}²`,gap*gap);
    b.add('difference','Lấy hiệu hai bình phương',`${square} − ${small}`,answer);
  } else if(/^X|^T/.test(id)||id==='C12'){
    if(prompt.includes('?')){methodTitle='Dùng phép tính ngược';}
    else {
      const tree=parseArithmetic(prompt);if(!tree)throw Error(`Unknown expression ${prompt}`);
      const shape=(e:Expr):string=>e.op==='number'?'n':'child' in e?`${e.op}(${shape(e.child)})`:`${e.op}(${shape(e.left)},${shape(e.right)})`;
      method=shape(tree);methodTitle='Tính từng phần theo thứ tự phép tính';
      const walk=(e:Expr,path:string):number=>{
        if(e.op==='number')return e.value;
        if('child'in e){const v=walk(e.child,path+'u'),value=evaluate(e);return b.add(path,e.op==='root'?'Tính phần căn':'Tính phần lũy thừa',render({...e,child:{op:'number',value:v}} as Expr),value);}
        const a=walk(e.left,path+'l'),n=walk(e.right,path+'r');return b.add(path,e.op==='×'?'Tính tích thành phần':e.op==='÷'?'Tính thương thành phần':'Ghép các kết quả trung gian',`${a} ${e.op} ${n}`,evaluate(e));
      };walk(tree,'root');
    }
  }else throw Error(`Missing operation method for ${id}: ${prompt}`);
  // A one-operation domain has one direct stage, with its teaching retained.
  if(b.atoms.length<2)return {method,methodTitle,atoms:[]};
  if(b.atoms.at(-1)!.answer!==answer)throw Error(`Method does not finish at target: ${id} ${prompt}`);
  return {method,methodTitle,atoms:b.atoms};
}

export function allocation(target:Target,weights:Record<string,number>,stageId:string){
  const fullBudget=budgetMsForD(target.d),fullTarget=.6*fullBudget,h=Math.min(1500,fullTarget/2),remainder=fullTarget-h;
  const sum=target.atoms.reduce((n,a)=>n+weights[a.id],0);
  const raw=stageId==='direct'?fullTarget:h+remainder*weights[stageId]/sum;
  const budgetMs=Math.max(3000,Math.round(raw/.6));
  return {rawTargetMs:raw,budgetMs,targetMs:.6*budgetMs};
}
const names:Record<string,string>={C:'Cộng · trừ',M:'Nhân',D:'Chia',P:'Phần trăm · phân số',S:'Lũy thừa · căn',X:'Biểu thức · tìm số',T:'Câu ghép'};
export function operationVariant(id:string,prompt:string,answer:number){
  const ns=[...prompt.matchAll(/\d+/g)].map(m=>+m[0]);
  if(id==='M4'){const n=ns[0],t=Math.floor(n/10),u=n%10;return answer>=1000?'four-digits':t+u>=10?'carry':u===0?'round':'no-carry';}
  const m=/^(\d+) ([+−]) (\d+)$/.exec(prompt);
  if(m)return String(carries(+m[1],+m[3],m[2]==='−'))+'-regroups';
  return prompt.includes('%')?String(ns[0]):String(answer).length+'-digits';
}
function validateGroup(group:typeof OPERATION_GROUPS[number],targets:Target[]){
 const seen=new Set<string>();
 for(const target of targets){
   const source=SKILLS.find(s=>s.id===target.sourceSkill);
   if(!source||!(group.members as readonly string[]).includes(source.id)||target.d!==source.d)throw Error(`Invalid source profile in ${group.id}`);
   const power=/^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.test(target.prompt),root=/^√\d+$/.test(target.prompt),square=/^\d+²$/.test(target.prompt);
   if(group.kind==='power-recall'&&(!power||target.atoms.length))throw Error('Recall group cannot import a multi-operation method');
   if(group.kind==='root-recall'&&(!root||target.atoms.length))throw Error('Root group must keep the inverse-square task');
   if(group.kind==='square-from-base'&&(!square||target.method!=='square'))throw Error('Square group must use the same base method');
   seen.add(source.id);
 }
 if(seen.size!==group.members.length)throw Error(`Missing source domain in ${group.id}`);
 if(group.kind!=='power-recall'){
   const values=new Set(targets.map(t=>group.kind==='root-recall'?t.answer:Number(t.prompt.slice(0,-1))));
   if(values.size!==Math.max(...values)-Math.min(...values)+1)throw Error(`Grouped intervals must be contiguous: ${group.id}`);
 }
}
function compile(){
  const sources=SKILLS.map(skill=>{
    const rng=createRng(20261023+SKILLS.indexOf(skill)),seen=new Map<string,Target>();let stale=0;
    for(let i=0;i<12000&&seen.size<768&&stale<1500;i++){
      const q=skill.id==='S2'&&i%8===7?{text:'√169',answer:13}:skill.gen(rng),key=surfaceKey(q.text);
      if(seen.has(key)){stale++;continue;}stale=0;
      const recipe=decompose(skill.id,q.text,q.answer);
      seen.set(key,{sourceSkill:skill.id==='S2'&&q.answer===13?'S6':skill.id,prompt:q.text,answer:q.answer,d:skill.id==='S2'&&q.answer===13?SKILLS.find(s=>s.id==='S6')!.d:skill.d,key,variant:operationVariant(skill.id,q.text,q.answer),...recipe});
    }
    return {id:skill.id,title:skill.id==='M4'?'Nhân 11':skill.name,track:skill.track,targets:[...seen.values()]};
  });
  const groupedMembers=new Set<string>(OPERATION_GROUPS.flatMap(g=>[...g.members]));
  const items=[...sources.filter(s=>!groupedMembers.has(s.id)),...OPERATION_GROUPS.map(group=>({
    id:group.id,title:group.title,track:'S' as const,
    targets:[...new Map(sources.filter(s=>(group.members as readonly string[]).includes(s.id)).flatMap(s=>s.targets).map(t=>[t.key,t])).values()]
      .map(t=>({...t,variant:t.sourceSkill!})),
  }))];
  for(const group of OPERATION_GROUPS)validateGroup(group,items.find(i=>i.id===group.id)!.targets);
  items.sort((a,b)=>Math.min(...operationMembers(a.id).map(id=>SKILLS.findIndex(s=>s.id===id)))-Math.min(...operationMembers(b.id).map(id=>SKILLS.findIndex(s=>s.id===id))));
  return items.map(skill=>compileItem(skill.id,skill.title,skill.track,skill.targets));
}
function symbolicExample(skill:string,stage:string,prompt:string){
 if(skill==='G_POWER_RECALL')return 'n², 2ᵏ hoặc n³';
 if(skill==='M5'){const factor=/× (25|5)$/.exec(prompt)?.[1];if(stage==='direct')return `n × ${factor}`;if(stage==='quarter')return 'n ÷ 4';if(stage==='halve')return 'n ÷ 2';if(stage==='shift')return `n × ${prompt.endsWith('100')?'100':'10'}`;}
 if(skill==='M4')return stage==='times10'?'n × 10':stage==='add-original'?'10n + n':'n × 11';
 let i=0;return prompt.replace(/\d+/g,()=>['a','b','c','e'][i++]??'n');
}
function lessonExample(skill:string,method:MethodContent,stageId='direct'):OperationLesson {
 const preferred:Record<string,string>={C1:'3 + 3',C2:'11 + 2',C3:'12 + 8',C4:'21 − 2',C5:'11 + 11',C5a:'32 − 11',M4:'34 × 11',M5:method.id==='times25'?'36 × 25':'246 × 5',G_POWER_RECALL:'3²',G_ROOT_RECALL:'√36',G_SQUARE_METHOD:'34²'};
 const candidates=method.targets.filter(q=>stageId==='direct'||q.atoms.some(a=>a.id===stageId));
 const sample=candidates.find(q=>q.prompt===preferred[skill])??[...candidates].sort((a,b)=>a.prompt.length-b.prompt.length||a.answer-b.answer)[0];
 const atom=sample.atoms.find(a=>a.id===stageId),prompt=atom?.prompt??sample.prompt,answer=atom?.answer??sample.answer;
 const source=sample.sourceSkill??skill,pair=/^(\d+) ([+−×÷]) (\d+)$/.exec(prompt),a=pair?+pair[1]:0,b=pair?+pair[3]:0;
 let intro='',steps:OperationLesson['steps']=[];
 const say=(text:string,calculation:string)=>({text,calculation});
 if(stageId!=='direct'){
  if(stageId==='times10')intro=`Nhân ${a} với 10: viết thêm một chữ số 0 vào bên phải.`;
  else if(stageId==='add-original')intro=`Đã có ${sample.atoms[0].prompt} = ${sample.atoms[0].answer}. Bây giờ cộng thêm số ban đầu.`;
  else if(stageId==='quarter')intro='Chia cho 4 bằng hai lần chia đôi.';
  else if(pair)intro=pair[2]==='+'?`Cộng ${b} vào ${a}.`:pair[2]==='−'?`Lấy ${a} trừ ${b}.`:pair[2]==='×'?`Nhân ${a} với ${b}.`:`Chia ${a} cho ${b}.`;
  else intro=prompt.startsWith('√')?'Tìm số nhân với chính nó để được số dưới dấu căn.':prompt.includes('²')?'Nhân số này với chính nó.':`Tập phần này trước khi làm cả phép tính.`;
  steps=atomicGuide(source,prompt,answer).map(line=>say('',line));
  const part=/^Phần chục của thương (\d+) ÷ (\d+)$/.exec(prompt),whole=/^Thương nguyên của (\d+) ÷ (\d+)$/.exec(prompt);
  if(part||whole){const m=(part??whole)!,total=+m[1],size=+m[2],used=size*answer;intro=part?`Chia ${total} cho ${size}: tìm phần tròn chục trước, phần còn lại sẽ tính sau.`:`Trong ${total} có bao nhiêu nhóm đủ ${size}? Phần lẻ để lại.`;steps=[say(`Lấy ${answer} nhóm, mỗi nhóm ${size}`,`${answer} × ${size} = ${used}`),say('Phần còn lại',`${total} − ${used} = ${total-used}`)];}

 }else if(source==='C1'&&pair){
  intro=a===b?'Hai số giống nhau: nhớ cặp cộng đôi.':'Đưa số lớn lên 10 trước nếu cần, rồi cộng phần còn lại.';
  steps=atomicGuide(source,prompt,answer).map(line=>say('',line));
 }else if(/^C/.test(source)&&pair&&a>=10&&b<10&&pair[2]==='+'&&a%10+b<10){
  const tens=a-a%10,units=a%10;intro=`Giữ ${tens}, cộng ${b} vào phần đơn vị ${units}.`;
  steps=[say(`Cộng ${b} vào ${units}`,`${units} + ${b} = ${units+b}`),say(`Ghép lại với ${tens}`,`${tens} + ${units+b} = ${answer}`)];
 }else if(source==='C3'&&pair){
  const gap=10-a%10,round=a+gap,rest=b-gap;intro=`Cộng ${gap} để đưa ${a} lên số tròn chục ${round}.`;
  steps=[say('Cộng đến chục gần nhất',`${a} + ${gap} = ${round}`)];if(rest)steps.push(say(`Cộng nốt ${rest}`,`${round} + ${rest} = ${answer}`));
 }else if(sample.atoms.length){
  if(source==='M4')intro=`Nhân với 10 trước, rồi cộng thêm ${pair?.[1]??'số ban đầu'} một lần nữa.`;
  else if(/^C/.test(source)&&pair)intro=`Tách ${b} thành các phần dễ ${pair[2]==='+'?'cộng':'trừ'}. Tính lần lượt từ trái sang phải.`;
  else if(source==='M5')intro=method.id==='times25'?'Nhân 25 bằng cách chia cho 4, rồi nhân với 100.':'Nhân 5 bằng cách chia đôi, rồi nhân với 10.';
  else if(/^M/.test(source)&&pair)intro=source==='M8'?'Tính với 100 trước, rồi bù lại phần chênh.':'Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.';
  else if(/^D/.test(source))intro=source==='D3'?'Tìm phần chia hết trước. Phần còn lại chính là số dư.':'Chia phần lớn trước, rồi chia phần còn lại. Cộng hai phần thương.';
  else if(/^P/.test(source))intro=prompt.includes('75%')?'Tìm một phần tư bằng hai lần chia đôi, rồi lấy ba phần như vậy.':prompt.includes('25%')?'Chia đôi hai lần để lấy một phần tư.':prompt.includes('15%')?'Tìm 10% và 5%, rồi cộng hai phần lại.':prompt.includes('5%')?'Tìm 10% trước, rồi lấy một nửa.':'Tìm một phần dễ tính trước, rồi lấy đủ số phần cần tìm.';
  else if(/^S/.test(source))intro='Tách số cần bình phương thành một mốc quen thuộc và phần hơn. Tính từng phần rồi cộng lại.';
  else intro='Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.';
  steps=sample.atoms.map((op,i)=>{
   let text=op.title.replace('Ghép các kết quả trung gian','Cộng hoặc trừ các phần vừa tính').replace('Tính tích thành phần','Tính phép nhân').replace('Tính thương thành phần','Tính phép chia').replace('Ghép thương','Cộng hai phần thương').replace('Cộng các tích thành phần','Cộng các kết quả vừa nhân');
   if(source==='M4')text=i===0?'Nhân với 10':'Cộng thêm số ban đầu';
   return say(text,`${op.prompt} = ${op.answer}`);
  });
 }else {
  if(pair&&pair[2]==='×'){
   intro=`${a} nhóm, mỗi nhóm có ${b}. Cộng các nhóm hoặc nhớ bảng nhân.`;
   if(a<=9)steps.push(say('Cộng các nhóm',`${Array.from({length:a},()=>b).join(' + ')} = ${answer}`));
  }else if(prompt.startsWith('√'))intro=`${answer} nhân với chính nó bằng số dưới dấu căn.`;
  else if(prompt.includes('%'))intro=prompt.startsWith('10%')?'Lấy một phần mười: chia số đó cho 10.':prompt.startsWith('50%')?'Lấy một nửa: chia số đó cho 2.':'Đổi phần trăm thành phần tương ứng của số.';
  else if(prompt.includes('?'))intro=prompt.includes('×')?'Dùng phép chia để tìm thừa số còn thiếu.':'Lấy tổng trừ số đã biết để tìm số còn thiếu.';
  else if(/[²³⁰¹⁴⁵⁶⁷⁸⁹]/.test(prompt))intro='Lũy thừa là nhân lặp lại cùng một số.';
  else if(pair?.[2]==='÷')intro=`Tìm số nhân với ${b} để được ${a}.`;
  else intro='Tính phép tính sau bằng cách bạn thấy thuận tiện.';
  steps.push(...atomicGuide(source,prompt,answer).map(line=>say('',line)));
 }
 return {prompt,answer,intro,steps,context:atom?`Ví dụ từ phép tính ${sample.prompt}`:undefined};
}
function compileItem(skillId:string,title:string,track:string,targets:Target[]):ItemContent {
    const groups=new Map<string,Target[]>();for(const q of targets)groups.set(q.method,[...(groups.get(q.method)??[]),q]);
    const methods=[...groups].map(([id,targets]):MethodContent=>{
      const roles=new Map<string,Atom>();for(const q of targets)for(const a of q.atoms){const old=roles.get(a.id);if(!old)roles.set(a.id,{...a});else old.weight=Math.max(old.weight,a.weight);}
      const weights=Object.fromEntries([...roles].map(([key,a])=>[key,a.weight]));
      const before=new Map<string,Set<string>>([...roles.keys()].map(k=>[k,new Set<string>()]));
      for(const q of targets)for(let i=1;i<q.atoms.length;i++)before.get(q.atoms[i].id)!.add(q.atoms[i-1].id);
      const ordered:string[]=[];while(ordered.length<roles.size){const next=[...roles.keys()].find(k=>!ordered.includes(k)&&[...before.get(k)!].every(p=>ordered.includes(p)));if(!next)throw Error(`Cyclic operation order ${skillId}/${id}`);ordered.push(next);}
      const allowed=authoredStageIds(skillId,id);
      const stages=ordered.filter(key=>allowed===null||allowed.includes(key)).map(key=>({key,atom:roles.get(key)!}));
      const result:OperationStage[]=stages.map(({key,atom})=>{
        const applicable=targets.filter(q=>q.atoms.some(a=>a.id===key)),pool=new Set(applicable.map(q=>surfaceKey(q.atoms.find(a=>a.id===key)!.prompt))).size;
        const times=applicable.map(q=>allocation(q,weights,key));
        return {id:key,title:atom.title,example:symbolicExample(skillId,key,atom.prompt),method:'Cho sẵn các kết quả trước; tự tính phần đang hỏi.',weight:weights[key],targetMs:Math.min(...times.map(t=>t.targetMs)),maxTargetMs:Math.max(...times.map(t=>t.targetMs)),budgetMs:Math.min(...times.map(t=>t.budgetMs)),pool,blocked:pool<OPERATION_TOTAL,integrated:false};
      });
      const times=targets.map(q=>allocation(q,weights,'direct'));
      result.push({id:'direct',title:'Làm thẳng',example:symbolicExample(skillId,'direct',targets[0].prompt),method:targets[0].methodTitle,weight:0,targetMs:Math.min(...times.map(t=>t.targetMs)),maxTargetMs:Math.max(...times.map(t=>t.targetMs)),budgetMs:Math.min(...times.map(t=>t.budgetMs)),pool:targets.length,blocked:targets.length<OPERATION_TOTAL,integrated:true});
      const method={id,title:targets[0].methodTitle,targets,stages:result,weights};
      for(const stage of result)(stage as OperationStage).lesson=lessonExample(skillId,method,stage.id);
      return method;
    });
    const group=OPERATION_GROUPS.find(g=>g.id===skillId);
    return {view:{id:skillId,title,group:names[track],d:Math.min(...targets.map(t=>t.d)),members:operationMembers(skillId),groupRule:group?.rule,methods:methods.map(method=>({id:method.id,title:method.title,stages:method.stages,pool:method.targets.length,lesson:lessonExample(skillId,method),teaching:method.targets[0].atoms.map(a=>({title:a.title,expression:`${a.prompt} = ${a.answer}`}))}))},methods};
}

export const operationContent:ItemContent[]=compile();
export const operationCatalog=operationContent.map(x=>x.view);
export const operationContentVersion=`${OPERATION_POLICY}/content-2026-10-23-v2`;

/** Refresh candidate coverage from the original generator; a representative bank is not the mathematical domain. */
export function refreshMethod(skillId:string,method:MethodContent,seed:number):MethodContent {
 const targets=new Map(method.targets.map(t=>[t.key,t]));
 for(const sourceId of operationMembers(skillId)){
   const source=SKILLS.find(s=>s.id===sourceId)!,rng=createRng(seed+SKILLS.indexOf(source));
   for(let i=0;i<1800;i++){
     const q=source.gen(rng),key=surfaceKey(q.text);if(targets.has(key))continue;
     const recipe=decompose(sourceId,q.text,q.answer);
     if(recipe.method!==method.id||recipe.atoms.some(a=>method.weights[a.id]===undefined))continue;
     targets.set(key,{sourceSkill:sourceId,prompt:q.text,answer:q.answer,d:source.d,key,variant:skillId.startsWith('G_')?sourceId:operationVariant(sourceId,q.text,q.answer),...recipe});
   }
 }
 return {...method,targets:[...targets.values()]};
}

export function atomicGuide(skill:string,prompt:string,answer:number):string[] {
 const binary=/^(\d+) ([+−×]) (\d+)$/.exec(prompt);
 if(binary){
   const a=+binary[1],op=binary[2],b=+binary[3];
   if(op==='×'&&isShift(b))return [`Nhân với ${b}: thêm ${String(b).length-1} chữ số 0 vào bên phải số ${a}.`,`${prompt} = ${answer}`];
   if(op==='+'&&a<10&&b<10){
     const large=Math.max(a,b),small=Math.min(a,b),gap=10-large;
     if(a===b)return [`Cặp cộng đôi: ${a} + ${a} = ${answer}`];
     if(large+small>10)return [`Tách ${small} = ${gap} + ${small-gap}.`,`${large} + ${gap} = 10`, `10 + ${small-gap} = ${answer}`];
     return [`Bắt đầu từ ${large}, thêm ${small} đơn vị.`,`${large} + ${small} = ${answer}`];
   }
   if(op==='×'&&b<10&&a>=10){const tens=a-a%10,unit=a%10;return [`Tách ${a} = ${tens} + ${unit}.`,`${tens} × ${b} = ${tens*b}`,`${unit} × ${b} = ${unit*b}`,`${tens*b} + ${unit*b} = ${answer}`];}
   if(op==='+'||op==='−'){
     const parts=String(b).split('').map((v,i,ds)=>+v*10**(ds.length-i-1)).filter(Boolean);
     if(parts.length>1){let value=a;return [`Tách ${b} = ${parts.join(' + ')}.`,...parts.map(part=>{const before=value;value=op==='+'?value+part:value-part;return `${before} ${op} ${part} = ${value}`;})];}
   }
 }
 const root=/^√(\d+)$/.exec(prompt);if(root)return [`${answer} × ${answer} = ${root[1]}`,`${prompt} = ${answer}`];
 const percent=/^(10|50)% của (\d+)$/.exec(prompt);if(percent)return [`${percent[2]} ÷ ${percent[1]==='10'?10:2} = ${answer}`];
 const missing=/^(?:\? \+ (\d+) = (\d+)|(\d+) \+ \? = (\d+))$/.exec(prompt);if(missing)return [`${missing[2]??missing[4]} − ${missing[1]??missing[3]} = ${answer}`];
 const factor=/^\? × (\d+) = (\d+)$/.exec(prompt);if(factor)return [`${factor[2]} ÷ ${factor[1]} = ${answer}`];
 const div=/^(\d+) ÷ (\d+)$/.exec(prompt);if(div&&+div[2]===4&&+div[1]%4===0)return [`Chia cho 4 bằng hai lần chia đôi.`,`${div[1]} ÷ 2 = ${+div[1]/2}`,`${+div[1]/2} ÷ 2 = ${answer}`];if(div){
   const a=+div[1],b=+div[2];
   if(b===2&&a%2===0&&a>=20){const large=Math.floor(a/20)*20,rest=a-large;return rest?[`Tách ${a} = ${large} + ${rest}.`,`${large} ÷ 2 = ${large/2}`,`${rest} ÷ 2 = ${rest/2}`,`${large/2} + ${rest/2} = ${answer}`]:[`${large} ÷ 2 = ${answer}`,`Hai nửa bằng nhau: ${answer} + ${answer} = ${a}`];}
   const chunk=Math.floor(answer/10)*10,large=chunk*b,rest=a-large;
   if(chunk&&rest)return [`Tách ${a} = ${large} + ${rest}.`,`${large} ÷ ${b} = ${chunk}`,`${rest} ÷ ${b} = ${answer-chunk}`,`${chunk} + ${answer-chunk} = ${answer}`];
   return [`Dùng bảng nhân ${b}: ${b} × ${answer} = ${a}`,`${prompt} = ${answer}`];
 }
 const power=/^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(prompt);if(power){
   const exponent=Number([...power[2]].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''));
   // Only disclose this fact: a cube guide must not reveal a different scored square in the recall group.
   return [`${prompt} có ${exponent} thừa số ${power[1]}.`,`${Array.from({length:exponent},()=>power[1]).join(' × ')} = ${answer}`];
 }

 return [`${prompt} = ${answer}`];
}
