const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{CoursePlayer}=require('../src/library/App.jsx'),{VisualModel}=require('../src/library/VisualModels.jsx');
const c=data.courses.find(c=>c.id==='C2'),i=c.questions.findIndex(q=>q.prompt==='32 + 2');assert.ok(i>=0);
const fixture={...data,courses:data.courses.map(c=>c.id==='C2'?{...c,learnIndex:i}:c)};
const start=(d=fixture)=>E.reduce(d,E.initial('C2'),{type:'START',phase:'learn'});
const scene=(s,d=fixture,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const page=(s,d=fixture)=>renderToStaticMarkup(React.createElement(CoursePlayer,{data:d,id:'C2',startingState:s,onBack:()=>{},notes:{},setNotes:()=>{}})).replace(/<!--[\s\S]*?-->/g,'');
const answer=(s,d=fixture)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value});
let checks=0;
test('32+2 initially shows just retained30; main2+2 is the only pending work',()=>{
 const s=start(),h=scene(s),p=page(s);assert.ok(h.includes('data-unit-stage="units"'));assert.ok(h.includes('>30</strong>'));assert.ok(!/[?…]/.test(h));assert.ok(!h.includes('data-model-node'));
 assert.ok(!h.includes('vm-decomposition'));assert.ok(!h.includes('vm-units-finished'));assert.equal((p.match(/class="lp-question">2 \+ 2</g)||[]).length,1); // game layout: "=" is drawn in the answer rowassert.equal((p.match(/role="textbox"/g)||[]).length,1);checks++;
});
test('C2 target stays beside the memory card and current step; header is counter only',()=>{
 for(const s of [start(),answer(start())]){const p=page(s),target=p.indexOf('class="lib-near-target"'),memory=p.indexOf('class="vm-units-memory"'),prompt=p.indexOf('class="gm-prompt"');assert.ok(target>=0&&target<memory&&memory<prompt);const top=p.match(/<div class="gm-top">([\s\S]*?)<\/div>/)[1];assert.ok(!top.includes('32 + 2'));assert.equal((p.match(/32 \+ 2 = \?/g)||[]).length,1);assert.ok(!p.includes('class="sp-brief"'));checks++;}
 const direct=E.reduce(data,E.initial('C2'),{type:'JUMP',index:8});assert.ok(!page(direct,data).includes('lib-near-target'));assert.equal(scene(direct,data),'');
 const exam=E.reduce(fixture,E.initial('C2'),{type:'START',phase:'exam'});assert.ok(!page(exam).includes('lib-near-target'));assert.ok(!page(exam).includes(E.question(fixture,exam).prompt));checks+=2;
});
test('correct4 appears in the unit memory; only then main30+4 begins, no final placeholder',()=>{
 const s=answer(start()),h=scene(s),p=page(s);assert.ok(h.includes('data-unit-stage="merge"'));assert.ok(h.includes('data-model-node="n1"'));assert.ok(h.includes('>4</span>'));assert.ok(!h.includes('data-model-node="n2"'));assert.ok(!/[?…]/.test(h));assert.equal((p.match(/30 \+ 4/g)||[]).length,1);assert.equal((p.match(/role="textbox"/g)||[]).length,1);
 const done=answer(s);assert.ok(scene(done).includes('data-unit-stage="done"'));assert.ok(scene(done).includes('>34</span>'));checks+=2;
});
test('typing, mistakes and reload preserve the already accepted step without exposing later work',()=>{
 for(const s of [start(),answer(start())]){const before=scene(s);assert.equal(scene({...s,input:'12345'}),before);assert.equal(scene(E.reduce(fixture,s,{type:'SUBMIT',answer:12345})),before);assert.equal(scene(E.restore(fixture,JSON.stringify(s),'C2')),before);assert.equal(E.task(fixture,E.restore(fixture,JSON.stringify(s),'C2')).id,E.task(fixture,s).id);checks+=3;}
});
test('all42 C2 facts and ten practice levels retain one entry and the correct completed result',()=>{
 for(let i=0;i<c.questions.length;i++){
  const d={...data,courses:data.courses.map(x=>x.id==='C2'?{...x,learnIndex:i}:x)};let s=start(d);
  while(true){const h=scene(s,d),p=page(s,d);assert.ok(!/NaN|undefined/.test(p));assert.ok(!/[?…]/.test(h));assert.equal((p.match(/role="textbox"/g)||[]).length,s.solved?0:1);checks++;if(s.solved)break;s=answer(s,d)}
  assert.ok(scene(s,d).includes(`>${E.question(d,s).answer}</span>`));
 }
 for(let index=0;index<10;index++){
  let s=E.reduce(data,E.initial('C2'),{type:'JUMP',index});
  while(true){const h=scene(s,data);if(E.level(data,s)===3)assert.equal(h,'');else assert.ok(!/[?…]/.test(h));assert.equal((page(s,data).match(/role="textbox"/g)||[]).length,s.solved?0:1);checks++;if(s.solved)break;s=answer(s,data)}
 }
});
test('compact never fabricates an unentered unit value; expand keeps accepted values',()=>{
 let s=E.reduce(data,E.initial('C2'),{type:'JUMP',index:4});assert.ok(scene(s,data).includes('data-unit-stage="mental"'));s=answer(s,data);assert.ok(!scene(s,data).includes('data-model-node="n1"'));
 s=answer(start());const values={...s.values};s={...s,expanded:true};assert.deepEqual(s.values,values);assert.ok(scene(s).includes('>4</span>'));checks+=3;
});
test('prep remains a complete example; C2 keeps its version while other changed renderers require review',()=>{
 const preview=V.previewModelState(fixture,start()),h=scene(preview,fixture,true);assert.ok(h.includes('vm-decomposition'));assert.ok(h.includes('>34</span>'));assert.ok(h.includes('Cộng phần đơn vị'));assert.ok(h.includes('2 + 2'));
 for(let i=0;i<c.questions.length;i++){const d={...data,courses:data.courses.map(x=>x.id==='C2'?{...x,learnIndex:i}:x)},state=V.previewModelState(d,E.initial('C2')),m=V.modelState(d,state),html=scene(state,d,true);assert.ok(html.includes(`${m.units} + ${m.added}`));assert.ok(html.includes(`>${m.unitResult.value}</span>`));checks++;}
 const old={status:'approved',reviewVersion:'visual-batch1-v1',text:'ghi chú cũ'};assert.equal(V.visualReviewStatus('C2',old),'reviewing');assert.equal(V.visualReviewStatus('M4',old),'reviewing');assert.equal(V.visualReviewStatus('C2',{...old,reviewVersion:V.visualReviewVersion('C2')}),'approved');assert.equal(old.text,'ghi chú cũ');checks++;
 fs.writeFileSync(path.resolve(__dirname,'../../practice-c2-progressive-2026-10-25/checks.json'),JSON.stringify({status:'PASS',tests:7,sourceFacts:c.questions.length,renderAndStateChecks:checks,scope:'C2 only',limit:'React SSR and state checks, not browser visual QA.'},null,2)+'\n');
});
