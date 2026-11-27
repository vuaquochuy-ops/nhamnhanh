const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx'),{CoursePlayer}=require('../src/library/App.jsx');
const start=(d=data,id='M3')=>E.reduce(d,E.initial(id),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value}),render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const text=h=>h.replace(/<!--[^]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();



const {SQUARE_IDS}=require('../src/library/square-program.js');
for(const id of SQUARE_IDS)test(id+': every fact solves, fills only accepted areas and restores each step',()=>{
 const course=data.courses.find(c=>c.id===id);
 for(let index=0;index<course.questions.length;index++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:index}:c)};let s=start(d,id),steps=0;const q=E.question(d,s),whole=Number(q.prompt.match(/\d+/)[0]),gap=whole%10;
  while(!s.solved){const h=render(s,d),t=E.task(d,s);assert.ok(t,`${id} ${q.prompt}`);assert.ok(!/undefined|NaN/.test(h));assert.equal(render({...s,input:'987654321'},d),h);assert.equal(render(E.restore(d,JSON.stringify(s),id),d),h);
   const wrong=E.reduce(d,s,{type:'SUBMIT',answer:987654321});assert.deepEqual(wrong.values,s.values);assert.equal(render(wrong,d),h);
   for(const key of Array.from(h.matchAll(/data-model-node="([^"]+)"/g),m=>m[1]))assert.ok(Object.hasOwn(s.values,key));
   if(gap&&t.id==='sq_bottom'){assert.ok(h.includes('data-model-node="sq_right"'));assert.ok(!h.includes('data-model-node="sq_bottom"'));assert.equal(t.value,Math.floor(whole/10)*10*gap);assert.equal(t.expression,`${Math.floor(whole/10)*10} × {sq_gap}`)}
   const args=t.args.map(a=>typeof a==='string'?s.values[a]:a);assert.ok(args.every(Number.isFinite));const [a,b]=args;assert.equal(({mul:a*b,add:a+b,sub:a-b,pow:a**b})[t.op],t.value);
   s=next(s,d);assert.ok(++steps<=8);
  }
  assert.equal(steps,gap?8:1);assert.equal(s.values[q.nodes.at(-1).id],q.answer);if(gap){const h=render(s,d);for(const key of ['sq_base','sq_right','sq_bottom','sq_corner'])assert.ok(h.includes(`data-model-node="${key}"`))}
 }
});
test('17² asks 10×7 twice and preserves each area while the second remains unanswered',()=>{
 let s=start(data,'SQ13-19');assert.equal(E.question(data,s).prompt,'17²');for(let i=0;i<2;i++)s=next(s);assert.equal(E.format(E.task(data,s).expression,s.values),'10 × 7');s=next(s);assert.equal(s.values.sq_right,70);assert.equal(s.values.sq_bottom,undefined);assert.equal(E.format(E.task(data,s).expression,s.values),'10 × 7');s=next(s);assert.equal(s.values.sq_bottom,70);
});
test('legacy snapshots retain all accepted values and complete their original recipe',()=>{
 let checked=0;for(const id of SQUARE_IDS){const course=data.courses.find(c=>c.id===id);for(let index=0;index<course.questions.length;index++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:index}:c)},seed=start(d,id),q=E.question(d,seed);
  for(let i=1;i<q.nodes.length;i++){const values=Object.fromEntries(q.nodes.slice(0,i).map(n=>[n.id,n.value]));let s=E.restore(d,JSON.stringify({...seed,values,completion:{[id]:{learn:true}}}),id);assert.deepEqual(s.values,values);assert.deepEqual(E.program(d,s),q.nodes);assert.equal(E.task(d,s).id,q.nodes[i].id);let steps=0;while(!s.solved){s=next(s,d);assert.ok(++steps<10)}assert.equal(s.values[q.nodes.at(-1).id],q.answer);checked++}
 }}assert.ok(checked>100);console.log('Legacy square snapshots:',checked);
});
test('support reduction, direct, exam and review notes retain their existing contracts',()=>{
 for(const id of SQUARE_IDS){const c=data.courses.find(c=>c.id===id);for(const index of [2,4,c.practiceIndices.length-1]){let s=E.reduce(data,E.initial(id),{type:'JUMP',index}),steps=0;while(!s.solved){s=next(s);assert.ok(++steps<10)}assert.ok(s.solved)}
 const exam=E.reduce(data,E.initial(id),{type:'START',phase:'exam'});assert.equal(render(exam),'');assert.equal(E.task(data,exam).value,E.question(data,exam).answer);assert.equal(V.visualReviewVersion(id),'visual-square-four-parts-v3');const note={status:'approved',text:'keep',reviewVersion:'visual-feedback-v2'};assert.equal(V.visualReviewStatus(id,note),'reviewing');assert.equal(note.text,'keep');
 }
});
