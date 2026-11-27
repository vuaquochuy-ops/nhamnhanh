const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx');
const start=(d=data,id='M3')=>E.reduce(d,E.initial(id),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value}),render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const text=h=>h.replace(/<!--[^]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();

const {lessonProgram}=require('../src/library/lesson-program.js');
const ids=['M8','M9','M10','M11','M12'];
let facts=0,boundaries=0,legacy=0;
for(const id of ids)test(id+': all42 facts use meaningful operations, preserve wrong/reloaded work, and never show future results',()=>{
 const course=data.courses.find(c=>c.id===id);
 for(let index=0;index<course.questions.length;index++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:index}:c)};let s=start(d,id),steps=0;
  const q=E.question(d,s),expected=id==='M8'?3:q.nodes.filter(n=>n.op==='mul').length+(q.nodes.some(n=>n.op==='add')?1:0);
  assert.equal(E.program(d,s).filter(n=>!n.automatic).length,expected);assert.ok(!E.program(d,s).some(n=>n.id.includes('__')));
  while(!s.solved){
   const t=E.task(d,s),h=render(s,d);assert.ok(t);assert.ok(steps++<5);assert.equal(render({...s,input:'987654321'},d),h);assert.equal(render(E.reduce(d,s,{type:'SUBMIT',answer:987654321}),d),h);assert.equal(render(E.restore(d,JSON.stringify(s),id),d),h);
   for(const key of Array.from(h.matchAll(/data-model-node="([^"]+)"/g),m=>m[1]))assert.ok(Object.hasOwn(s.values,key),id+': unearned '+key);
   assert.ok(!h.includes('as-worked-step'));assert.ok(!h.includes('rv-part-labels'));assert.ok(!/NaN|undefined/.test(h));
   const args=t.args.map(a=>typeof a==='string'?s.values[a]:a);assert.ok(args.every(Number.isFinite));const value=t.op==='mul'?args[0]*args[1]:t.op==='add'?args.reduce((a,b)=>a+b):args[0]-args[1];assert.equal(value,t.value);
   s=next(s,d);boundaries++;
  }
  assert.equal(steps,expected);assert.equal(s.values[E.program(d,s).at(-1).id],q.answer);assert.ok(text(render(s,d)).includes(String(q.answer)));facts++;
 }
});
test('M8: given gap is not learner credit; both signs keep correct adjustment and compact mode asks the whole answer',()=>{
 const course=data.courses.find(c=>c.id==='M8');
 for(const op of ['add','sub']){const index=course.questions.findIndex(q=>q.nodes.at(-1).op===op),d={...data,courses:data.courses.map(c=>c.id==='M8'?{...c,learnIndex:index}:c)},s=start(d,'M8'),m=V.modelState(d,s),h=text(render(s,d));assert.equal(m.gap.status,'given');assert.deepEqual(s.values,{});assert.equal(E.task(d,s).id,'n2');assert.ok(h.includes(op==='sub'?'Bớt':'Thêm'));assert.ok(!render(s,d).includes('data-model-node'));}
 const compact=E.reduce(data,E.initial('M8'),{type:'JUMP',index:4});assert.equal(E.task(data,compact).id,'final');assert.ok(!render(next(compact)).includes('data-model-node="n2"'));
});
test('M9: three parts and one sum; an old partial sum/notes/completion is retained without asking it again',()=>{
 let s=start(data,'M9'),q=E.question(data,s);s={...s,values:Object.fromEntries(q.nodes.slice(0,-1).map(n=>[n.id,n.value])),completion:{M9:{learn:true}}};
 const restored=E.restore(data,JSON.stringify(s),'M9');assert.deepEqual(restored.values,s.values);assert.deepEqual(restored.completion,s.completion);assert.equal(E.task(data,restored).id,'n5');assert.equal(E.task(data,restored).args.length,3);assert.ok(next(restored).solved);
});
test('M10–M12: interrupted internal steps keep their exact next task for this question, then new questions use three steps',()=>{
 for(const id of ['M10','M11','M12']){
  const base=start(data,id),q=E.question(data,base),old=lessonProgram(id,q);
  for(let prefix=1;prefix<old.length;prefix++){
   const values=Object.fromEntries(old.slice(0,prefix).map(n=>[n.id,n.value]));if(!Object.keys(values).some(k=>k.includes('__')))continue;
   let s=E.restore(data,JSON.stringify({...base,values,completion:{[id]:{learn:true}}}),id);assert.deepEqual(s.values,values);assert.equal(E.task(data,s).id,old[prefix].id);assert.ok(!/NaN|undefined/.test(render(s)));
   while(!s.solved)s=next(s);assert.equal(s.values[old.at(-1).id],q.answer);assert.ok(s.completion[id].learn);s=E.reduce(data,s,{type:'START',phase:'practice'});assert.equal(E.program(data,s).length,3);legacy++;
  }
  const parent=E.restore(data,JSON.stringify({...base,values:{n1:q.nodes[0].value}}),id);assert.equal(E.task(data,parent).id,'n2');assert.equal(E.program(data,parent).length,3);
 }
});
test('help is optional and does not commit answers; compact/direct/exam preserve independent scoring and review versions',()=>{
 for(const id of ids){let s=start(data,id),before=JSON.stringify(s.values),help=E.reduce(data,s,{type:'MICRO'});assert.equal(JSON.stringify(help.values),before);assert.equal(help.helps,1);assert.ok(E.microGuide(data,help).length>0);assert.equal(E.task(data,help).id,E.task(data,s).id);
  const compact=E.reduce(data,E.initial(id),{type:'JUMP',index:4}),done=next(compact);assert.ok(done.solved);assert.ok(!render(done).includes('data-model-node="n1"'));const direct=E.reduce(data,E.initial(id),{type:'JUMP',index:8});assert.equal(render(direct),'');
  let exam=E.reduce(data,E.initial(id),{type:'START',phase:'exam'});exam=E.reduce(data,exam,{type:'BEGIN'});exam=E.reduce(data,exam,{type:'HINT'});exam=E.reduce(data,exam,{type:'BEGIN'});exam=E.reduce(data,exam,{type:'SUBMIT',answer:E.question(data,exam).answer,elapsed:1});assert.equal(exam.result.qualified,false);assert.equal(exam.result.kind,'assisted');
  const note={status:'approved',text:'keep note',reviewVersion:'visual-feedback-v2'};assert.equal(V.visualReviewStatus(id,note),'reviewing');assert.equal(note.text,'keep note');assert.equal(V.visualReviewVersion(id),'visual-meaningful-products-v3');
 }
});
test.after(()=>console.log({facts,boundaries,legacy}));
