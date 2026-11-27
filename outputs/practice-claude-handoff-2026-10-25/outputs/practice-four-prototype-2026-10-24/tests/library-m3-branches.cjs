const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx');
const start=(d=data,id='M3')=>E.reduce(d,E.initial(id),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value}),render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const text=h=>h.replace(/<!--[^]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const examples={M3:['23 × 3 = (20 + 3) × 3','20 × 3 = 60','3 × 3 = 9','60 + 9 = 69'],M4a:['27 × 3 = (20 + 7) × 3','20 × 3 = 60','7 × 3 = 21','60 + 21 = 81'],M6:['68 × 7 = (60 + 8) × 7','60 × 7 = 420','8 × 7 = 56','420 + 56 = 476'],M7:['12 × 19 = 12 × (10 + 9)','10 × 12 = 120','9 × 12 = 108','120 + 108 = 228']};
for(const id of Object.keys(examples)){
test(id+': worked example has one top formula, two branch cards for steps1/2 and one merge step with no duplicate calculation list',()=>{
 const h=render(V.previewModelState(data,E.initial(id)),data,true),cards=Array.from(h.matchAll(/<section class="pb-card [^]*?<\/section>/g),m=>m[0]);assert.equal(cards.length,2);assert.ok(text(h).includes(examples[id][0]));assert.ok(!h.includes('<br'));assert.ok(!h.includes('pb-connector'));assert.ok(text(cards[0]).includes('Bước 1 '+examples[id][1]));assert.ok(text(cards[1]).includes('Bước 2 '+examples[id][2]));assert.ok(text(h).includes(examples[id][3]));assert.ok(!h.includes('as-worked-step'));assert.ok(!h.includes('rv-part-labels'));assert.equal((h.match(/data-model-node=/g)||[]).length,3);
});
test(id+': all source facts keep source steps and only add the result inside the matching branch after correct input',()=>{
 const c=data.courses.find(c=>c.id===id);for(let index=0;index<c.questions.length;index++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:index}:c)};let s=start(d,id),h=render(s,d);assert.equal((h.match(/data-product-step=/g)||[]).length,2);assert.ok(h.includes('pb-card-active'));assert.ok(!h.includes('data-model-node'));assert.equal(render({...s,input:'999999'},d),h);assert.equal(render(E.reduce(d,s,{type:'SUBMIT',answer:999999}),d),h);
  s=next(s,d);h=render(s,d);assert.ok(h.includes('data-model-node="n1"'));assert.ok(!h.includes('data-model-node="n2"'));assert.ok(!h.includes('data-product-step="3"'));assert.equal(render(E.restore(d,JSON.stringify(s),id),d),h);
  s=next(s,d);h=render(s,d);assert.ok(h.includes('data-product-step="3"'));assert.ok(h.includes('data-model-node="n2"'));assert.ok(!h.includes('data-model-node="n3"'));
  s=next(s,d);h=render(s,d);assert.ok(s.solved);assert.ok(h.includes(`>${E.question(d,s).answer}</span>`));const ids=Array.from(h.matchAll(/data-model-node="([^"]+)"/g),m=>m[1]);assert.deepEqual(ids,['n1','n2','n3']);
 }
});
test(id+': compact whole answer does not fabricate branch results; direct hides model and other product courses retain layout',()=>{
 let s=E.reduce(data,E.initial(id),{type:'JUMP',index:4});s=next(s);const h=render(s);assert.ok(!h.includes('data-model-node="n1"'));assert.ok(!h.includes('data-model-node="n2"'));assert.ok(h.includes('data-model-node="n3"'));assert.ok(h.includes('Kết quả cả câu'));s=E.reduce(data,s,{type:'JUMP',index:8});assert.equal(render(s),'');
 assert.equal(V.visualReviewVersion('M3'),'visual-m3-branches-v3');assert.equal(V.visualReviewVersion('M4'),'visual-m4-ten-plus-one-v3');const m4=E.reduce(data,E.initial('M4'),{type:'START',phase:'learn'});assert.ok(!render(m4).includes('product-branches'));
});
}
