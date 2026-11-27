import {readFileSync,writeFileSync} from 'node:fs';import assert from 'node:assert/strict';import test from 'node:test';import * as E from '../src/library/engine.js';
const data=JSON.parse(readFileSync(new URL('../public/learning-library.json',import.meta.url))),source=JSON.parse(readFileSync(new URL('../../practice-curriculum-review-2026-10-24/source-bank.json',import.meta.url)));
const begin=(id,phase='practice')=>E.reduce(data,E.initial(id),{type:'START',phase});
function solve(s,alt=false){let guard=0;while(!s.solved&&guard++<60){const t=E.task(data,s);assert.ok(t,JSON.stringify(s));const choice=t.role==='select'?(alt?t.options.filter(x=>x.valid).at(-1):t.options.find(x=>x.valid)):null;const value=t.role==='multiple'?(alt?E.question(data,s).config.b:E.question(data,s).config.exampleChunk):t.value;s=choice?E.reduce(data,s,{type:'CHOOSE',id:choice.id}):E.reduce(data,s,{type:'SUBMIT',answer:value});assert.equal(s.error,null,s.courseId+' '+JSON.stringify(t));}assert.ok(s.solved,s.courseId);return s;}
test('83 independent scopes, source facts/d/timing and12pending contracts; no silently merged skills',()=>{
 assert.equal(data.courses.length,83);assert.equal(new Set(data.courses.map(c=>c.id)).size,83);assert.equal(data.courses.filter(c=>c.assessment.pending).length,12);
 const facts=new Map(source.targets.map(q=>[q.source+'|'+q.prompt,q]));let checked=0;
 for(const c of data.courses){assert.ok(c.questions.length);assert.ok(c.questions[0].intro);assert.equal(new Set(c.questions.map(q=>q.factKey)).size,c.questions.length);if(c.assessment.pending)assert.equal(c.assessment.minQualified,null);else{assert.equal(c.assessment.count,20);assert.equal(c.assessment.minQualified,18);}
  for(const q of c.questions){const src=facts.get(q.source+'|'+q.prompt);assert.ok(src,c.id+' '+q.prompt);assert.equal(q.answer,src.answer);assert.equal(q.d,src.d);assert.equal(q.targetMs,src.targetMs);assert.equal(q.nodes.at(-1).value,q.answer);for(const node of q.nodes){assert.ok(node.why);assert.ok(node.label);assert.ok(node.dependsOn.every(id=>q.nodes.some(n=>n.id===id)));}checked++;}
 }
 writeFileSync(new URL('../../practice-library-prototype-2026-10-25/question-checks.json',import.meta.url),JSON.stringify({status:'PASS',sourceQuestionsVerified:checked,courses:83,pendingAssessments:12},null,2));
});
test('Every compiled question actually solves through its dependency graph, including alternative division paths',()=>{
 let count=0;for(const c of data.courses){for(let i=0;i<c.questions.length;i++){const tmp={...data,courses:data.courses.map(x=>x.id===c.id?{...x,learnIndex:i}:x)};let s=E.reduce(tmp,E.initial(c.id),{type:'START',phase:'learn'}),guard=0;while(!s.solved&&guard++<60){const t=E.task(tmp,s);assert.ok(t,c.id+' missing '+i);s=E.reduce(tmp,s,{type:'SUBMIT',answer:t.role==='multiple'?E.question(tmp,s).config.b:t.value});assert.equal(s.error,null,c.id+' '+i+' '+JSON.stringify(t));}assert.ok(s.solved,c.id+' notsolved '+i);assert.equal(s.values.final??s.values[c.questions[i].nodes.at(-1).id],c.questions[i].answer);count++;}}assert.equal(count,2932);
});
for(const id of data.courses.map(c=>c.id))test(id+' — learn, reduced practice, wrong/hint/reopen, exam and repair',()=>{
 let s=solve(begin(id,'learn'));s=E.reduce(data,s,{type:'NEXT'});assert.equal(s.view,'learnDone');assert.equal(s.completion[id].exam,undefined);
 s=E.reduce(data,s,{type:'START',phase:'practice'});const total=E.count(data,s);while(s.view==='run'){
  const t=E.task(data,s);const wrong=t.role==='select'?E.reduce(data,s,{type:'CHOOSE',id:'invalid'}):E.reduce(data,s,{type:'SUBMIT',answer:999999999});assert.ok(wrong.error);assert.deepEqual(wrong.values,s.values);
  const hint=E.reduce(data,wrong,{type:'HINT'});assert.ok(E.hintText(data,hint));if(E.level(data,s)>0){const expanded=E.reduce(data,s,{type:'EXPAND'});assert.deepEqual(expanded.values,s.values);assert.ok(solve(expanded,true).solved);}
  s=solve(s,true);s=E.reduce(data,s,{type:'NEXT'});
 }
 assert.equal(s.rows.length,total);assert.equal(s.view,'practiceDone');assert.equal(s.completion[id].exam,undefined);
 s=E.reduce(data,s,{type:'START',phase:'exam'});for(let i=0;i<E.course(data,s).assessment.count;i++){
  s=E.reduce(data,s,{type:'BEGIN'});if(i===0){s=E.reduce(data,s,{type:'SUBMIT',answer:99999999,elapsed:300});const first=s.result;s=E.reduce(data,s,{type:'REPAIR'});s=E.reduce(data,s,{type:'SUBMIT',answer:E.question(data,s).answer});assert.equal(s.repairDone,true);assert.deepEqual(s.result,first);}else s=E.reduce(data,s,{type:'SUBMIT',answer:E.question(data,s).answer,elapsed:400});
  const lines=E.explanation(data,s);assert.ok(lines.length);assert.ok(lines.every(x=>!x.includes('…')&&!x.includes('undefined')));s=E.reduce(data,s,{type:'EXAM_NEXT'});
 }
 assert.equal(s.view,'result');if(E.course(data,s).assessment.pending)assert.equal(s.completion[id].exam,false);else assert.equal(s.completion[id].exam,true);
});
test('Pattern answers never appear in symbolic model before finding them',()=>{
 const s=begin('C3','learn');assert.equal(E.question(data,s).prompt,'16 + 7');const model=E.expressionModel(data,s);assert.ok(model.includes('□'));assert.ok(!model.includes('4'));assert.ok(!E.microGuide(data,s).some(x=>x.includes('4 − 0')));
 const d=begin('D3','learn');assert.ok(E.expressionModel(data,d).includes('□'));
});
test('Two independent expression branches are both valid selections and replacement stays in expression',()=>{
 let s=E.reduce(data,begin('X6-add'),{type:'JUMP',index:2});const t=E.task(data,s);assert.equal(t.role,'select');assert.equal(t.options.filter(x=>x.valid).length,2);for(const choice of t.options.filter(x=>x.valid)){const pick=E.reduce(data,s,{type:'CHOOSE',id:choice.id});assert.ok(solve(pick).solved);}
 s=E.reduce(data,s,{type:'CHOOSE',id:t.options.find(x=>x.valid).id});const v=E.task(data,s).value;s=E.reduce(data,s,{type:'SUBMIT',answer:v});assert.ok(E.expressionModel(data,s).includes(String(v)));
});
test('Free multiple implies its factor without a redundant division, compound hides remainder until answered',()=>{
 let s=E.reduce(data,begin('D6'),{type:'JUMP',index:4});const q=E.question(data,s),multiple=q.config.b*10;s=E.reduce(data,s,{type:'SUBMIT',answer:multiple});assert.equal(s.values.factor,10);assert.equal(s.values.left,undefined);assert.equal(E.task(data,s).id,'tail');assert.ok(E.task(data,s).expression.includes('−'));s=E.reduce(data,s,{type:'SUBMIT',answer:(q.config.a-multiple)/q.config.b});assert.equal(s.values.left,q.config.a-multiple);assert.equal(E.task(data,s).id,'final');
});
test('Last2start direct, reopen is local to question, fixed length ends and no duplicate next',()=>{
 let s=E.reduce(data,begin('M4'),{type:'JUMP',index:8});assert.equal(E.level(data,s),3);s=E.reduce(data,s,{type:'EXPAND'});assert.equal(E.level(data,s),0);s=solve(s);s=E.reduce(data,s,{type:'NEXT'});assert.equal(E.level(data,s),3);s=solve(s);s=E.reduce(data,s,{type:'NEXT'});const same=E.reduce(data,s,{type:'NEXT'});assert.deepEqual(same,s);assert.equal(s.completion.M4.exam,undefined);
});
test('Help/pause/timeout/equality are separate, first score immutable, restore interrupts timing, stale event ignored',()=>{
 for(const mode of ['assisted','interrupted','slow','timeout']){let s=E.reduce(data,begin('X2-add','exam'),{type:'BEGIN'});if(mode==='assisted')s=E.reduce(data,s,{type:'HINT'});if(mode==='interrupted')s=E.reduce(data,s,{type:'PAUSE',elapsed:300});if(s.paused)s=E.reduce(data,s,{type:'BEGIN'});s=mode==='timeout'?E.reduce(data,s,{type:'TIMEOUT'}):E.reduce(data,s,{type:'SUBMIT',answer:E.question(data,s).answer,elapsed:mode==='slow'?E.timing(data,s).target:400});assert.equal(s.result.kind,mode);assert.equal(s.result.qualified,false);}
 let s=E.reduce(data,begin('D6','exam'),{type:'BEGIN'});s=E.restore(data,JSON.stringify(s),'D6');assert.equal(s.active,false);assert.equal(s.paused,true);assert.equal(s.interrupted,true);
 s=begin('M4','learn');const token=s.runId;s=E.reduce(data,s,{type:'SUBMIT',answer:E.task(data,s).value,token});const stale=E.reduce(data,s,{type:'SUBMIT',answer:999,token});assert.deepEqual(stale,s);
 const resumed=E.restore(data,JSON.stringify({...s,input:'12'}),'M4');assert.equal(resumed.input,'12');assert.deepEqual(resumed.values,s.values);
});
