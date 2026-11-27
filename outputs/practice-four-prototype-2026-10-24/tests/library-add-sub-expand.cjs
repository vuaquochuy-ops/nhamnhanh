const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx'),{CoursePlayer}=require('../src/library/App.jsx'),A=require('../src/library/AddSubSequence.jsx');
const IDS=['C7','C8','C9','C9a','C10','C11','C12-add','C12-chain','C13','C14'];
const start=(id,d=data)=>E.reduce(d,E.initial(id),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value});
const render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const text=h=>h.replace(/<!--[^]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const equations=h=>Array.from(h.matchAll(/<div class="as-complete-equation">([^]*?)<\/output><\/div>/g),m=>text(m[1]));
let facts=0,states=0,rateFacts=0;
test('requested ten C scopes extend the approved sequence; C2 and C6 retain their versions',()=>{
 assert.deepEqual(A.ADD_SUB_SEQUENCE_IDS,['C5','C5a','C5b',...IDS]);for(const id of IDS){assert.equal(V.visualReviewVersion(id),id==='C12-chain'?'visual-c12-stages-v3':['C7','C9','C11','C14'].includes(id)?'visual-feedback-v2':'visual-add-sub-sequence-v1');assert.equal(V.visualReviewStatus(id,{status:'approved',reviewVersion:'visual-library-progressive-v1'}),'reviewing')}
 assert.equal(V.visualReviewVersion('C2'),'visual-c2-progressive-v2');assert.equal(V.visualReviewVersion('C6'),'visual-library-progressive-v1');assert.ok(!render(start('C6')).includes('as-sequence'));
});
test('every added C fact builds exact accepted equations with the actual operation, including three/four parts',()=>{
 for(const id of IDS){const course=data.courses.find(c=>c.id===id);for(let i=0;i<course.questions.length;i++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:i}:c)};let s=start(id,d);const nodes=E.program(d,s),q=E.question(d,s);let expected=[];
  for(let step=0;step<nodes.length;step++){
   const before=render(s,d);assert.equal(equations(before).length,step);if(id!=='C12-chain')assert.equal((before.match(/as-part-active/g)||[]).length,1);assert.equal(render({...s,input:'999999'},d),before);assert.equal(render(E.reduce(d,s,{type:'SUBMIT',answer:999999}),d),before);
   s=next(s,d);expected.push(E.format(nodes[step].expression,s.values)+' = '+s.values[nodes[step].id]);const h=render(s,d);assert.deepEqual(equations(h),expected);assert.equal(render(E.restore(d,JSON.stringify(s),id),d),h);if(id!=='C12-chain')assert.equal((h.match(/as-part-done/g)||[]).length,step+1);states++;
  }
  assert.equal(s.solved,true);assert.equal(s.values[nodes.at(-1).id],q.answer);facts++;
  const preview=V.previewModelState(d,E.initial(id));assert.deepEqual(equations(render(preview,d,true)),expected);
 }}
 assert.equal(facts,420);assert.ok(states>1000);
});
test('C12 chain keeps add then subtract instead of presenting a false sum decomposition',()=>{
 const s=V.previewModelState(data,E.initial('C12-chain')),h=render(s,data,true),t=text(h),m=V.modelState(data,s);
 assert.equal(m.mixed,true);assert.deepEqual(equations(h),['329 + 200 = 529','529 + 70 = 599','599 − 100 = 499','499 − 20 = 479','479 − 5 = 474']);assert.ok(!t.includes('395 ='));assert.ok(t.includes('Cộng 270'));assert.ok(t.includes('Trừ 125'));assert.ok(A.addSubIntro(m).includes('rồi bớt 125'));
});
test('expanded C paths retain single entry, direct/compact semantics, saved rows and notes',()=>{
 for(const id of IDS){const prep=renderToStaticMarkup(React.createElement(CoursePlayer,{data,id,startingState:E.initial(id),notes:{[id]:{text:'Giữ góp ý'}},setNotes:()=>{},onBack:()=>{}}));assert.ok(prep.includes('Giữ góp ý'));
  let s=start(id);for(const n of E.program(data,s)){const h=renderToStaticMarkup(React.createElement(CoursePlayer,{data,id,startingState:s,notes:{},setNotes:()=>{},onBack:()=>{}}));assert.equal((h.match(/role="textbox"/g)||[]).length,1);s=next(s)}
  s=E.reduce(data,E.initial(id),{type:'JUMP',index:4});if(id==='C12-chain'){assert.equal(E.task(data,s).role,'select');s=E.reduce(data,s,{type:'CHOOSE',id:E.task(data,s).options[0].id});assert.equal(E.task(data,s).id,'final');s=next(s);assert.equal(equations(render(s)).length,0);assert.ok(render(s).includes('as-direct-result'));}else{s=next(s);assert.ok(render(s).includes('as-direct-result'));assert.equal(equations(render(s)).length,0);}
  s=E.reduce(data,s,{type:'JUMP',index:8});assert.equal(render(s),'');s=E.reduce(data,s,{type:'EXPAND'});assert.ok(render(s).includes('as-sequence'));
 }
});
test('all P examples keep bars and one adjacent equation/result; live layout stays separate',()=>{
 for(const id of V.RATE_IDS){assert.equal(V.visualReviewVersion(id),'visual-rate-example-v2');const course=data.courses.find(c=>c.id===id);for(let i=0;i<course.questions.length;i++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:i}:c)},s=V.previewModelState(d,E.initial(id)),h=render(s,d,true),nodes=E.program(d,s);
  assert.equal((h.match(/class="pr-rate-equation"/g)||[]).length,nodes.length);assert.equal((h.match(/data-model-node=/g)||[]).length,nodes.length);assert.ok(!h.includes('pr-source'));assert.ok(!text(h).includes('□'));
  const rows=Array.from(h.matchAll(/class="pr-rate-equation">([^]*?)<\/output>([^]*?)<\/div>/g),m=>text(m[1]+m[2]).replace(/\s*\/\s*/g,'/'));
  assert.deepEqual(rows,nodes.map(n=>n.expression.includes('□')?E.format(n.expression,s.values).replace('□',String(n.value)):E.format(n.expression,s.values)+' = '+n.value));rateFacts++;
  let live=start(id,d);assert.ok(!render(live,d).includes('pr-rate-example'));live=next(live,d);assert.ok(!render(live,d).includes('pr-rate-example'));assert.ok(render(live,d).includes('pr-card'));
 }}
 assert.ok(rateFacts>400);
});
test.after(()=>{const out=path.resolve(__dirname,'../../practice-c-and-p-layout-2026-10-25');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({scopes:IDS,sourceFacts:facts,acceptedStepStates:states,rateScopes:V.RATE_IDS,rateExamples:rateFacts},null,2)+'\n')});
