import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import * as E from '../src/library/engine.js';
import * as V from '../src/library/visual-models.js';
const data=JSON.parse(readFileSync(new URL('../public/learning-library.json',import.meta.url)));
const start=(id,phase='learn')=>E.reduce(data,E.initial(id),{type:'START',phase});
const answer=s=>E.reduce(data,s,{type:'SUBMIT',answer:E.task(data,s).value});
const slots=m=>{const all=[];function visit(o){if(!o||typeof o!=='object')return;if(o.id&&o.status&&Object.hasOwn(o,'value'))all.push(o);else for(const v of Object.values(o))visit(v)}visit(m);return all};

test('exactly 10 new scopes; older 23 and 5 division scopes keep their identity',()=>{
 assert.deepEqual(V.BATCH_TWO_IDS,['C3','C4','M8','M5-25','M5-5','P1-10','P1-50','P2-25','P2-75','P2-20']);
 assert.equal(new Set(V.batchIds('ready')).size,33);assert.equal(V.batchIds('1').length,23);assert.equal(V.batchIds('2').length,10);
 assert.equal(data.courses.filter(c=>V.modelStatus(c)==='pending').length,0);
 assert.equal(data.courses.filter(c=>c.questions[0].kind==='division').length,5);
 for(const id of V.BATCH_ONE_IDS)assert.equal(V.visualReviewVersion(id),id==='C6'?'visual-c6-sequence-v2':['M9','M10','M11','M12'].includes(id)?'visual-meaningful-products-v3':id==='M6'?'visual-m6-branches-v3':id==='M7'?'visual-m7-branches-v3':id==='M4a'?'visual-m4a-branches-v3':id==='M4'?'visual-m4-ten-plus-one-v3':id==='M3'?'visual-m3-branches-v3':['C5a','C7','C9','C11','C14','M3','M4','M4a','M6','M7','M9','M10','M11','M12'].includes(id)?'visual-feedback-v2':id==='C2'?'visual-c2-progressive-v2':['C5','C5a','C5b','C7','C8','C9','C9a','C10','C11','C12-add','C13','C14'].includes(id)?'visual-add-sub-sequence-v1':'visual-library-progressive-v1');
});
test('C3 gap, remainder and reached ten remain in separate stable slots',()=>{
 let s=start('C3'),m=V.modelState(data,s);assert.equal(m.start,16);assert.equal(m.operand,7);assert.equal(m.direction,'forward');
 assert.deepEqual([m.gap,m.rest,m.milestone,m.final].map(x=>x.value),[null,null,null,null]);
 s=answer(s);m=V.modelState(data,s);assert.equal(m.gap.value,4);assert.equal(m.rest.status,'active');
 s=answer(s);m=V.modelState(data,s);assert.equal(m.rest.value,3);assert.equal(m.milestone.status,'done');assert.equal(m.milestone.value,20);assert.equal(m.final.status,'active');
 s=answer(s);assert.equal(V.modelState(data,s).final.value,23);
});
test('C4 goes backwards; zero gap is a real committed answer and does not disappear',()=>{
 let s=start('C4'),m=V.modelState(data,s);assert.equal(m.sign,'−');assert.equal(m.start,32);
 s=answer(s);m=V.modelState(data,s);assert.equal(m.milestone.value,30);assert.equal(m.rest.status,'active');
 const c=data.courses.find(c=>c.id==='C4'),i=c.questions.findIndex(q=>q.nodes[0].value===0);assert.ok(i>=0);
 const sub={...data,courses:data.courses.map(c=>c.id==='C4'?{...c,learnIndex:i}:c)};
 s=E.reduce(sub,E.initial('C4'),{type:'START',phase:'learn'});s=E.reduce(sub,s,{type:'SUBMIT',answer:0});m=V.modelState(sub,s);assert.equal(m.gap.value,0);assert.equal(m.gap.status,'done');
});
test('near100 gives the decomposition and keeps both computed products hidden until answered',()=>{
 const c=data.courses.find(c=>c.id==='M8');
 for(const op of ['add','sub']){
  const i=c.questions.findIndex(q=>q.nodes.at(-1).op===op),sub={...data,courses:data.courses.map(c=>c.id==='M8'?{...c,learnIndex:i}:c)};
  let s=E.reduce(sub,E.initial('M8'),{type:'START',phase:'learn'}),m=V.modelState(sub,s);assert.equal(m.sign,op==='add'?'+':'−');assert.equal(m.gap.value,E.question(sub,s).nodes[0].value);assert.equal(m.gap.status,'given');assert.equal(E.task(sub,s).id,'n2');
  while(!s.solved){const t=E.task(sub,s);s=E.reduce(sub,s,{type:'SUBMIT',answer:t.value})}
  m=V.modelState(sub,s);assert.equal(m.base.value+(op==='add'?m.adjustment.value:-m.adjustment.value),m.final.value);
 }
});
test('scaling preserves halves and quarters before multiplying by100 or10',()=>{
 for(const [id,expected,scale] of [['M5-25',[18,9],100],['M5-5',[123],10]]){
  let s=start(id),m=V.modelState(data,s);assert.equal(m.scale,scale);assert.ok(m.divisions.every(x=>x.result.value===null));
  for(const value of expected){s=answer(s);m=V.modelState(data,s);assert.ok(m.divisions.some(x=>x.result.value===value))}
  s=answer(s);assert.equal(V.modelState(data,s).final.value,expected.at(-1)*scale);
 }
});
test('75% derives a quarter before selecting three quarters of the same original whole',()=>{
 let s=start('P2-75'),m=V.modelState(data,s);assert.equal(m.whole,120);assert.deepEqual(m.rows.map(r=>[r.percent,r.parts,r.take]),[[50,2,1],[25,4,1],[75,4,3]]);
 s=answer(s);m=V.modelState(data,s);assert.deepEqual(m.rows.map(r=>r.slot.value),[60,null,null]);s=answer(s);m=V.modelState(data,s);assert.deepEqual(m.rows.map(r=>r.slot.value),[60,30,null]);s=answer(s);assert.equal(V.modelState(data,s).final.value,90);
});
test('20% keeps doubling first then dividing; original whole never becomes the doubled value',()=>{
 let s=start('P2-20'),m=V.modelState(data,s);assert.equal(m.whole,150);assert.equal(m.doubled.value,null);assert.equal(m.rows[0].take,2);assert.equal(m.rows[0].parts,10);
 s=answer(s);m=V.modelState(data,s);assert.equal(m.doubled.value,300);assert.equal(m.whole,150);assert.equal(m.final.value,null);s=answer(s);assert.equal(V.modelState(data,s).final.value,30);
});
test('400 source facts: model only reads accepted values, wrong input and reload preserve them',()=>{
 let facts=0;
 for(const id of V.BATCH_TWO_IDS){const c=data.courses.find(c=>c.id===id);for(let i=0;i<c.questions.length;i++){
  const sub={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:i}:c)};
  let s=E.reduce(sub,E.initial(id),{type:'START',phase:'learn'}),guard=0;
  while(!s.solved&&guard++<10){const m=V.modelState(sub,s),before=JSON.stringify(s);assert.deepEqual(V.modelState(sub,{...s,input:'987654321'}),m);
   assert.deepEqual(V.modelState(sub,E.reduce(sub,s,{type:'SUBMIT',answer:987654321})),m);assert.deepEqual(V.modelState(sub,E.restore(sub,JSON.stringify(s),id)),m);
   for(const slot of slots(m))if(slot.status!=='given')assert.equal(slot.value,Object.hasOwn(s.values,slot.id)?s.values[slot.id]:null,`${id}:${slot.id}`);
   assert.equal(JSON.stringify(s),before);s=E.reduce(sub,s,{type:'SUBMIT',answer:E.task(sub,s).value});
  }
  assert.ok(s.solved,id);assert.equal(V.modelState(sub,s).final.value,E.question(sub,s).answer);facts++;
 }}assert.equal(facts,400);
});
test('reduced support keeps identify tasks, compacts intermediates, direct hides and expand restores',()=>{
 for(const id of V.BATCH_TWO_IDS){let s=E.reduce(data,start(id,'practice'),{type:'JUMP',index:4});let m=V.modelState(data,s);assert.ok(m.compact,id);
  if(['C3','C4'].includes(id)){assert.equal(E.task(data,s).role,'identify');s=answer(s);assert.equal(V.modelState(data,s).gap.status,'done')}
  assert.equal(E.task(data,s).id,'final');s=answer(s);m=V.modelState(data,s);assert.equal(m.final.value,E.question(data,s).answer);
  s=E.reduce(data,s,{type:'JUMP',index:8});assert.equal(V.modelState(data,s),null);s=E.reduce(data,s,{type:'EXPAND'});assert.equal(V.modelState(data,s).compact,false);
 }
});
test('old approvals and text remain stored; changed families require current model review',()=>{
 const old={status:'approved',text:'Giữ góp ý cũ',reviewVersion:'library-v1'};
 for(const id of V.BATCH_TWO_IDS){assert.equal(V.visualReviewStatus(id,old),'reviewing');assert.equal(V.visualReviewStatus(id,{...old,reviewVersion:V.visualReviewVersion(id)}),'approved')}
 assert.equal(V.visualReviewStatus('M4',{...old,reviewVersion:'visual-batch1-v1'}),'reviewing');assert.equal(V.visualReviewStatus('X7',old),'reviewing');assert.equal(old.status,'approved');
});
