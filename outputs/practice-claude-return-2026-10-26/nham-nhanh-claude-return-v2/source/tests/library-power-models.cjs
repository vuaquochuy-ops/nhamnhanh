const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx'),{CoursePlayer}=require('../src/library/App.jsx');
const start=(d=data,id='M3')=>E.reduce(d,E.initial(id),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value}),render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const text=h=>h.replace(/<!--[^]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();



const {MultiplicationArrayView,initialArray}=require('../src/library/MultiplicationArray.jsx'),{lessonProgram}=require('../src/library/lesson-program.js');
function buttons(node,out=[]){if(!node||typeof node!=='object')return out;if(node.type==='button')out.push(node);React.Children.forEach(node.props?.children,child=>buttons(child,out));return out;}
test('S1: every square uses the M1 grid with locked equal sides, trial total and one-cell runtime reset',()=>{
 const c=data.courses.find(c=>c.id==='S1');for(let index=0;index<c.questions.length;index++){
  const d={...data,courses:data.courses.map(c=>c.id==='S1'?{...c,learnIndex:index}:c)},s=start(d,'S1'),q=E.question(d,s),a=Number(q.prompt.match(/\d+/)[0]);
  assert.deepEqual(initialArray({id:'S1',q,preview:true}),{rows:a,cols:a,total:a*a});assert.deepEqual(initialArray({id:'S1',q,preview:false}),{rows:1,cols:1,total:1});
  assert.equal((render(s,d).match(/data-array-cell=/g)||[]).length,1);assert.ok(!render(s,d).includes('data-model-node'));assert.equal((render(V.previewModelState(d,E.initial('S1')),d,true).match(/data-array-cell=/g)||[]).length,q.answer);
 }
 const changes=[],tree=MultiplicationArrayView({rows:7,cols:7,originalRows:7,originalCols:7,square:true,practice:true,onChange:(...v)=>changes.push(v),onReset:()=>{}}),all=buttons(tree);
 all.find(b=>b.props['aria-label']==='Thêm một ô mỗi cạnh').props.onClick();all.find(b=>b.props['aria-label']==='Bớt một ô mỗi cạnh').props.onClick();assert.deepEqual(changes,[[8,8],[6,6]]);assert.ok(!all.some(b=>b.props['aria-label']==='Thêm một hàng'));
});
for(const id of ['S3','S5'])test(id+': every fact has compact accepted-only rendering, coherent steps and safe reload/wrong inputs',()=>{
 const c=data.courses.find(c=>c.id===id);for(let index=0;index<c.questions.length;index++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:index}:c)};let s=start(d,id),asks=0;
  while(true){const h=render(s,d);assert.ok(!h.includes('as-worked-step'));assert.ok(!h.includes('rv-cube-layers'));assert.ok(!/NaN|undefined/.test(h));assert.equal(render({...s,input:'987654321'},d),h);assert.equal(render(E.restore(d,JSON.stringify(s),id),d),h);
   for(const key of Array.from(h.matchAll(/data-model-node="([^"]+)"/g),m=>m[1]))assert.ok(Object.hasOwn(s.values,key));
   if(s.solved)break;const wrong=E.reduce(d,s,{type:'SUBMIT',answer:987654321});assert.equal(render(wrong,d),h);assert.ok(asks++<15);const t=E.task(d,s),args=t.args.map(a=>typeof a==='string'?s.values[a]:a);assert.ok(args.every(Number.isFinite));assert.equal(args[0]*args[1],t.value);s=next(s,d);
  }
  assert.equal(s.values.n1,E.question(d,s).answer);if(id==='S5'){assert.equal(asks,2);const a=Number(E.question(d,s).prompt.match(/\d+/)[0]);assert.equal((render(s,d).match(/data-cube-cell=/g)||[]).length,a*a)}
 }
});
test('S5: 4 cubed is16 per layer then16×4, while legacy internal work completes unchanged',()=>{
 let s=start(data,'S5');assert.equal(E.task(data,s).expression,'4 × 4');s=next(s);assert.equal(E.task(data,s).expression,'{cube_square} × 4');assert.equal(E.task(data,s).value,64);assert.equal(E.task(data,s).label,'Bước 2 · Ghép 4 tầng bằng nhau');s=next(s);assert.ok(s.solved);assert.equal(s.values.n1,64);
 const c=data.courses.find(c=>c.id==='S5');let count=0;for(let index=0;index<c.questions.length;index++){
  const d={...data,courses:data.courses.map(c=>c.id==='S5'?{...c,learnIndex:index}:c)},seed=start(d,'S5'),old=lessonProgram('S5',E.question(d,seed));
  for(let i=1;i<old.length;i++){const values=Object.fromEntries(old.slice(0,i).map(n=>[n.id,n.value]));if(!Object.keys(values).some(k=>k.includes('__')))continue;
   const snapshot={...seed,values,completion:{S5:{learn:true}}},restored=E.restore(d,JSON.stringify(snapshot),'S5');assert.deepEqual(restored.values,values);assert.equal(E.task(d,restored).id,old[i].id);assert.deepEqual(E.program(d,restored).map(n=>n.id),old.map(n=>n.id));let run=restored;while(!run.solved)run=next(run,d);assert.equal(run.values.n1,E.question(d,seed).answer);assert.ok(!render(run,d).includes('as-worked-step'));count++;
  }
 }assert.ok(count>0);
});
test('Three changed versions keep old note text but require review; direct and exam hide the model',()=>{
 for(const id of ['S1','S3','S5']){const note={status:'approved',text:'keep',reviewVersion:'visual-feedback-v2'};assert.equal(V.visualReviewStatus(id,note),'reviewing');assert.equal(note.text,'keep');const exam=E.reduce(data,E.initial(id),{type:'START',phase:'exam'});assert.equal(render(exam),'');const c=data.courses.find(c=>c.id===id),direct=E.reduce(data,E.initial(id),{type:'JUMP',index:c.practiceIndices.length-1});assert.equal(render(direct),'');assert.equal(E.task(data,direct).id,'final')}
});
