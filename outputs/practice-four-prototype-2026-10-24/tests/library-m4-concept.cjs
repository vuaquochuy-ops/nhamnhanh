const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx');
const start=(d=data)=>E.reduce(d,E.initial('M4'),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value}),render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const text=h=>h.replace(/<!--[^]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
test('M4 preview keeps the approved ten-times plus one-more cards without a duplicated calculation list',()=>{
 const h=render(V.previewModelState(data,E.initial('M4')),data,true),t=text(h);
 assert.ok(t.includes('10 lần 34 × 10 340 + 1 lần nữa 34 × 1 34'));
 assert.ok(t.includes('340 + 34 = 374'));
 assert.ok(!h.includes('rv-formula'));assert.ok(!h.includes('as-worked-step'));assert.ok(!h.includes('pb-connector'));
 assert.deepEqual(Array.from(h.matchAll(/data-model-node="([^"]+)"/g),m=>m[1]),['n1','n2','n3']);
});
test('every M4 fact grows inside the matching card only after acceptance and restores the same display',()=>{
 const course=data.courses.find(c=>c.id==='M4');for(let index=0;index<course.questions.length;index++){
  const d={...data,courses:data.courses.map(c=>c.id==='M4'?{...c,learnIndex:index}:c)};let s=start(d);
  for(const expected of [[],['n1'],['n1','n2'],['n1','n2','n3']]){
   const h=render(s,d),ids=Array.from(h.matchAll(/data-model-node="([^"]+)"/g),m=>m[1]);assert.deepEqual(ids,expected);
   assert.equal(render(E.restore(d,JSON.stringify(s),'M4'),d),h);
   assert.equal(render({...s,input:'999999'},d),h);
   if(!s.solved){assert.equal(render(E.reduce(d,s,{type:'SUBMIT',answer:999999}),d),h);s=next(s,d);}
  }
  assert.ok(s.solved);
 }
});
test('reduced support distinguishes given ×1 from accepted work and never invents a skipped ×10 result',()=>{
 let s=E.reduce(data,E.initial('M4'),{type:'JUMP',index:2}),h=render(s);
 assert.ok(h.includes('Cho sẵn'));assert.ok(h.includes('data-model-status="given"'));assert.ok(!h.includes('data-model-node="n1"'));s=next(s);assert.equal(E.task(data,s).id,'n3');
 s=E.reduce(data,E.initial('M4'),{type:'JUMP',index:4});s=next(s);h=render(s);
 assert.ok(h.includes('Kết quả cả câu'));assert.ok(!h.includes('data-model-node="n1"'));assert.ok(!h.includes('data-model-node="n2"'));assert.ok(h.includes('data-model-node="n3"'));
 s=E.reduce(data,s,{type:'JUMP',index:8});assert.equal(render(s),'');s=E.reduce(data,s,{type:'EXPAND'});assert.ok(render(s).includes('eleven-parts'));
 assert.equal(V.visualReviewVersion('M4'),'visual-m4-ten-plus-one-v3');assert.equal(V.visualReviewVersion('M4a'),'visual-m4a-branches-v3');
 const note={status:'approved',reviewVersion:'visual-feedback-v2',text:'Góp ý giữ lại'};assert.equal(V.visualReviewStatus('M4',note),'reviewing');assert.equal(note.text,'Góp ý giữ lại');
});
