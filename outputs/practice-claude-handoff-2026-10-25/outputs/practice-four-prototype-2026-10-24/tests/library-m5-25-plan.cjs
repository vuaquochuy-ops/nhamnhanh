const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx');
const start=(d=data,id='M5-25')=>E.reduce(d,E.initial(id),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value}),render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const text=h=>h.replace(/<!--[^]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const {CoursePlayer}=require('../src/library/App.jsx');
const page=s=>renderToStaticMarkup(React.createElement(CoursePlayer,{data,id:s.courseId,startingState:s,persist:false,notes:{},setNotes:()=>{},onBack:()=>{}}));
test('the outside example keeps the visible method explanation while live learning and practice show only steps',()=>{
 for(const id of ['M5-25','M5-5']){
  const formula=id==='M5-5'?'5 = 10 ÷ 2':'25 = 100 ÷ 4';
  const preview=render(V.previewModelState(data,E.initial(id)),data,true),prep=page(E.initial(id));
  assert.ok(text(preview).includes(formula));assert.ok(preview.includes('scale-method-note'));assert.ok(prep.includes('scale-method-note'));assert.ok(!prep.includes('Vì sao làm như vậy?'));
  for(const phase of ['learn','practice']){
   let s=E.reduce(data,E.initial(id),{type:'START',phase});
   let h=render(s),p=text(page(s));assert.ok(!text(h).includes(formula));assert.ok(!h.includes('scale-method-note'));assert.ok(!p.includes(formula));assert.ok(p.includes('Bước 1: chia đôi số ban đầu'));assert.ok(!h.includes('data-model-node'));
   s=next(s);p=text(page(s));assert.ok(p.includes(id==='M5-5'?'Bước 2: nhân kết quả vừa tìm với 10':'Bước 2: chia đôi thêm lần nữa'));assert.ok(!p.includes(formula));
   if(id==='M5-25'){s=next(s);p=text(page(s));assert.ok(p.includes('Bước 3: nhân kết quả vừa tìm với 100'));assert.ok(!p.includes(formula));}
  }
 }
});
test('all64 facts grow numbered worked operations only after acceptance and restore without a repeated method header',()=>{
 for(const id of ['M5-25','M5-5']){
  const course=data.courses.find(c=>c.id===id);assert.equal(course.questions.length,id==='M5-25'?22:42);const steps=course.questions[0].nodes.length;
  for(let index=0;index<course.questions.length;index++){
   const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:index}:c)};let s=start(d,id);
   for(let i=0;i<=steps;i++){
    const h=render(s,d),ids=Array.from(h.matchAll(/data-model-node="([^"]+)"/g),m=>m[1]);assert.deepEqual(ids,['n1','n2','n3'].slice(0,i));
    assert.equal((h.match(/scale-inline-label/g)||[]).length,i);assert.ok(!h.includes('<ol'));assert.ok(!h.includes('scale-method-note'));assert.ok(!h.includes('scale-intro'));
    assert.equal(render(E.restore(d,JSON.stringify(s),id),d),h);
    if(!s.solved){assert.equal(render(E.reduce(d,s,{type:'SUBMIT',answer:999999}),d),h);assert.equal(render({...s,input:'999999'},d),h);s=next(s,d);}
   }
  }
 }
});
test('compact/direct keep reduced support and preview still gives complete equations',()=>{
 let s=E.reduce(data,E.initial('M5-25'),{type:'JUMP',index:4});let h=render(s);assert.ok(!h.includes('scale-method-note'));assert.ok(!h.includes('data-model-node'));s=next(s);assert.deepEqual(Array.from(render(s).matchAll(/data-model-node="([^"]+)"/g),m=>m[1]),['n3']);
 s=E.reduce(data,s,{type:'JUMP',index:8});assert.equal(render(s),'');
 h=render(V.previewModelState(data,E.initial('M5-25')),data,true);assert.ok(h.includes('pr-rate-equation'));assert.ok(text(h).includes('36 ÷ 2 = 18'));assert.ok(text(h).includes('18 ÷ 2 = 9'));assert.ok(text(h).includes('9 × 100 = 900'));assert.ok(text(h).includes('25 = 100 ÷ 4'));
 s=E.reduce(data,E.initial('M5-5'),{type:'JUMP',index:4});assert.ok(!render(s).includes('scale-method-note'));s=next(s);assert.deepEqual(Array.from(render(s).matchAll(/data-model-node="([^"]+)"/g),m=>m[1]),['n2']);s=E.reduce(data,s,{type:'JUMP',index:8});assert.equal(render(s),'');
 h=render(V.previewModelState(data,E.initial('M5-5')),data,true);assert.ok(text(h).includes('246 ÷ 2 = 123'));assert.ok(text(h).includes('123 × 10 = 1230'));assert.ok(text(h).includes('1 Chia đôi'));assert.ok(text(h).includes('2 Nhân 10'));assert.ok(!h.includes('<ol'));assert.equal((h.match(/scale-inline-label/g)||[]).length,2);assert.ok(text(h).includes('5 = 10 ÷ 2'));
 assert.equal(V.visualReviewVersion('M5-25'),'visual-m5-25-divide-v4');assert.equal(V.visualReviewVersion('M5-5'),'visual-m5-5-divide-v5');
});
