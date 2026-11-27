const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx'),{CoursePlayer}=require('../src/library/App.jsx');
const start=(d=data,id='M3')=>E.reduce(d,E.initial(id),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value}),render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const text=h=>h.replace(/<!--[^]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();



const {COORDINATED_IDS,legacyCoordinated}=require('../src/library/coordinated-program.js'),{lessonProgram}=require('../src/library/lesson-program.js');
const ids=['C6',...COORDINATED_IDS];
function advance(s,d=data,last=false){const t=E.task(d,s);assert.ok(t);return t.role==='select'?E.reduce(d,s,{type:'CHOOSE',id:t.options.filter(o=>o.valid).at(last?-1:0).id}):next(s,d)}
for(const id of ids)test(id+': every fact has meaningful arithmetic, accepted-only rendering, safe wrong input and restore',()=>{
 const course=data.courses.find(c=>c.id===id);for(let index=0;index<course.questions.length;index++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:index}:c)};let s=start(d,id),steps=0;
  while(true){const h=render(s,d);assert.ok(!/NaN|undefined/.test(h),id);assert.equal(render({...s,input:'987654321'},d),h);assert.equal(render(E.restore(d,JSON.stringify(s),id),d),h);
   const outputs=Array.from(h.matchAll(/data-model-node="([^"]+)"/g),m=>m[1]);assert.equal(new Set(outputs).size,outputs.length);for(const key of outputs)assert.ok(Object.hasOwn(s.values,key)||key===E.program(d,s).at(-1).id&&Object.hasOwn(s.values,'final'));
   if(s.solved)break;const t=E.task(d,s),wrong=E.reduce(d,s,{type:'SUBMIT',answer:987654321});assert.deepEqual(wrong.values,s.values);assert.equal(render(wrong,d),h);assert.ok(!/__(\d+)$/.test(t.id),t.id);
   const args=t.args.map(a=>typeof a==='string'?s.values[a]:a),[a,b]=args;assert.ok(args.every(Number.isFinite));assert.equal(({mul:a*b,add:a+b,sub:a-b,div:a/b,pow:a**b,root:Math.sqrt(a)})[t.op],t.value);s=advance(s,d);assert.ok(++steps<20);
  }assert.equal(s.values[E.question(d,s).nodes.at(-1).id],E.question(d,s).answer);
 }
});
test('two independent T1 branch orders work through selection; reduced, expanded and direct keep the question contract',()=>{
 for(const id of ids)for(const index of [2,4,6,8])for(const reverse of [false,true]){let s=E.reduce(data,E.initial(id),{type:'JUMP',index}),steps=0;
  if(E.level(data,s)===2){s=advance(s,data,reverse);if(!s.solved)s=E.reduce(data,s,{type:'EXPAND'})}
  while(!s.solved){s=advance(s,data,reverse);assert.ok(++steps<40,id)}assert.equal(s.values.final??s.values[E.question(data,s).nodes.at(-1).id],E.question(data,s).answer);
 }
});
test('every legacy detailed/old T1 snapshot preserves accepted values and completes; notes remain intact',()=>{
 let legacy=0;for(const id of COORDINATED_IDS){const course=data.courses.find(c=>c.id===id);for(let index=0;index<course.questions.length;index++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:index}:c)},seed=start(d,id),q=E.question(d,seed),old=id.startsWith('X5a')?lessonProgram(id,q):q.nodes;
  for(let i=1;i<old.length;i++){const values=Object.fromEntries(old.slice(0,i).map(n=>[n.id,n.value]));let s=E.restore(d,JSON.stringify({...seed,values,completion:{[id]:{learn:true}}}),id);assert.deepEqual(s.values,values);if(legacyCoordinated(id,q,s)){assert.deepEqual(E.program(d,s),old);legacy++}let steps=0;while(!s.solved){s=advance(s,d);assert.ok(++steps<25)}for(const [k,v]of Object.entries(values))assert.equal(s.values[k],v);assert.equal(s.values[q.nodes.at(-1).id],q.answer);assert.deepEqual(s.completion,{[id]:{learn:true}})
  }
 }}assert.ok(legacy>300);console.log('Preserved legacy snapshots:',legacy);
});
test('C6 uses the approved add sequence and coordinated examples reuse arithmetic models without digit drills',()=>{
 assert.ok(render(start(data,'C6')).includes('data-add-sub-sequence="C6"'));for(const id of COORDINATED_IDS){const h=render(V.previewModelState(data,E.initial(id)),data,true);assert.ok(h.includes('data-coordinated-stages'));assert.ok(!h.includes('rv-expression-parts'));assert.ok(!text(h).includes('Nhân hai chữ số'));const note={status:'approved',text:'keep',reviewVersion:'visual-feedback-v2'};assert.equal(V.visualReviewStatus(id,note),'reviewing');assert.equal(note.text,'keep');const exam=E.reduce(data,E.initial(id),{type:'START',phase:'exam'});assert.equal(render(exam),'')}
 const sq=render(V.previewModelState(data,E.initial('T1-square-product')),data,true);assert.ok(sq.includes('data-square-parts="true"'));assert.ok(sq.includes('data-model-node="sq_right"'));assert.ok(sq.includes('data-model-node="sq_bottom"'));
 const t25=E.program(data,start(data,'T1-times25-root'));assert.equal(t25[0].expression,'36 ÷ 2');assert.equal(t25[1].expression,'{n1__half} ÷ 2');assert.equal(t25[2].expression,'{n1} × 100');
});
