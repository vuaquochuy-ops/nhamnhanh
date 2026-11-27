const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx'),{CoursePlayer}=require('../src/library/App.jsx'),B=require('../src/library/BridgeSequence.jsx'),{progressiveState}=require('../src/library/progressive-state.js');
const start=(id,d=data)=>E.reduce(d,E.initial(id),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value});
const render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const text=h=>h.replace(/<!--[^]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const equations=h=>Array.from(h.matchAll(/<div class="as-complete-equation">([^]*?)<\/div>/g),m=>text(m[1]));
let facts=0,states=0,zeroGaps=0;
test('C3/C4 extend the compact worksheet without changing versions of existing approved courses',()=>{
 for(const id of ['C3','C4']){assert.equal(V.visualReviewVersion(id),'visual-feedback-v2');const old={status:'approved',text:'Giữ góp ý',reviewVersion:'visual-library-progressive-v1'};assert.equal(V.visualReviewStatus(id,old),'reviewing');assert.equal(old.text,'Giữ góp ý');assert.equal(old.status,'approved');}
 assert.equal(V.visualReviewVersion('C2'),'visual-c2-progressive-v2');assert.equal(V.visualReviewVersion('C5'),'visual-add-sub-sequence-v1');assert.equal(V.visualReviewVersion('C13'),'visual-add-sub-sequence-v1');assert.equal(V.visualReviewVersion('P2-75'),'visual-rate-example-v2');
});
test('all C3/C4 facts keep original step order, complete equations and accepted slots only',()=>{
 for(const id of ['C3','C4']){const course=data.courses.find(c=>c.id===id);for(let i=0;i<course.questions.length;i++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:i}:c)};let s=start(id,d);const nodes=E.program(d,s).filter(n=>!n.automatic);const expected=[];
  assert.equal(nodes.length,3);assert.ok(Number.isFinite(B.bridgeAnchor(progressiveState(d,s))));assert.equal(equations(render(s,d)).length,0);
  for(let index=0;index<nodes.length;index++){
   const before=render(s,d);assert.equal(render({...s,input:'999999'},d),before);assert.equal(render(E.reduce(d,s,{type:'SUBMIT',answer:999999}),d),before);
   assert.equal((before.match(/data-model-node=/g)||[]).length,index);s=next(s,d);
   const node=nodes[index],expr=E.format(node.expression,s.values);expected.push(expr.includes('□')?expr.replace('□',' '+s.values[node.id]+' '):expr+' = '+s.values[node.id]);
   const h=render(s,d);assert.deepEqual(equations(h),expected.map(e=>e.replace(/\s+/g,' ').trim()));assert.equal((h.match(/data-model-node=/g)||[]).length,index+1);assert.ok(!/[□…?]/.test(text(h)));assert.equal(render(E.restore(d,JSON.stringify(s),id),d),h);
   if(index===0){assert.ok(!h.includes('bs-plan'));if(s.values.n1===0){assert.ok(h.includes('>0</span>'));zeroGaps++;}}
   const restId=id==='C3'?'n2':'n3';assert.equal(h.includes('bs-plan'),Object.hasOwn(s.values,restId));states++;
  }
  assert.ok(s.solved);assert.equal(s.values.n4,E.question(d,s).answer);assert.deepEqual(equations(render(V.previewModelState(d,E.initial(id)),d,true)),expected.map(e=>e.replace(/\s+/g,' ').trim()));facts++;
 }}assert.equal(facts,84);assert.equal(states,252);assert.ok(zeroGaps>0);
});
test('C3 and C4 worked examples show their actual equations and anchor',()=>{
 for(const [id,expected] of [['C3',['16 + 4 = 20','7 − 4 = 3','20 + 3 = 23']],['C4',['32 − 2 = 30','7 − 2 = 5','30 − 5 = 25']]]){
  const h=render(V.previewModelState(data,E.initial(id)),data,true);assert.deepEqual(equations(h),expected);assert.ok(text(h).includes(id==='C3'?'7 = 4 + 3':'7 = 2 + 5'));assert.ok(!h.includes('pr-bridge-path'));assert.ok(!h.includes('pr-link'));
 }
});
test('compact retains its identify answer without inventing intermediate work; expand/direct preserve semantics',()=>{
 for(const id of ['C3','C4']){
  let s=E.reduce(data,E.initial(id),{type:'JUMP',index:4});assert.equal(E.task(data,s).role,'identify');assert.equal(equations(render(s)).length,0);s=next(s);assert.equal(equations(render(s)).length,1);assert.equal(E.task(data,s).id,'final');const values={...s.values};s=E.reduce(data,s,{type:'EXPAND'});assert.deepEqual(s.values,values);assert.equal(equations(render(s)).length,1);assert.notEqual(E.task(data,s).id,'final');
  s=E.reduce(data,E.initial(id),{type:'JUMP',index:4});s=next(next(s));assert.ok(s.solved);const h=render(s);assert.ok(h.includes('as-direct-result'));assert.equal(equations(h).length,1);assert.ok(!h.includes('data-model-node="n2"'));assert.ok(!h.includes('data-model-node="n3"'));
  s=E.reduce(data,s,{type:'JUMP',index:8});assert.equal(render(s),'');s=E.reduce(data,s,{type:'EXPAND'});assert.ok(render(s).includes('data-bridge-sequence'));
 }
});
test('worksheet has one entry, meaningful current labels and shared long-solution layout; prep keeps notes',()=>{
 for(const id of ['C3','C4']){
  let s=start(id);while(!s.solved){const h=renderToStaticMarkup(React.createElement(CoursePlayer,{data,id,startingState:s,persist:false,notes:{},setNotes:()=>{},onBack:()=>{}}));assert.equal((h.match(/role="textbox"/g)||[]).length,1);assert.ok(h.includes('lib-add-sub-sequence'));assert.ok(h.includes('lib-near-target'));assert.ok(h.includes(B.bridgeTaskLabel(progressiveState(data,s))));s=next(s);}
  const prep=renderToStaticMarkup(React.createElement(CoursePlayer,{data,id,startingState:E.initial(id),persist:false,notes:{[id]:{text:'Giữ góp ý'}},setNotes:()=>{},onBack:()=>{}}));assert.ok(prep.includes('Giữ góp ý'));assert.ok(prep.includes('vm-preview'));assert.ok(prep.includes('rồi'));
 }
});
test.after(()=>{const out=path.resolve(__dirname,'../../practice-bridge-sequence-2026-10-25');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({scopes:['C3','C4'],sourceFacts:facts,acceptedStepStates:states,zeroGapCases:zeroGaps,limit:'Automated render/state checks; browser access disabled by Work settings.'},null,2)+'\n')});
