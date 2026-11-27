const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx');
const start=(d=data,id='M3')=>E.reduce(d,E.initial(id),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value}),render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const text=h=>h.replace(/<!--[^]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();

for(const id of ['D1','D2'])test(id+': every source example and guided question has exact total cells in divisor equal groups',()=>{
 const c=data.courses.find(c=>c.id===id);assert.equal(c.questions.length,28);
 for(let i=0;i<c.questions.length;i++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:i}:c)},s=start(d,id),q=E.question(d,s),[total,groups]=q.prompt.match(/\d+/g).map(Number);
  for(const preview of [false,true]){const state=preview?V.previewModelState(d,E.initial(id)):s,h=render(state,d,preview),parts=Array.from(h.matchAll(/<div class="dg-cluster"[^]*?<\/small><div class="dg-cells"[^]*?<\/div><\/div>/g),m=>m[0]);assert.equal(parts.length,groups);assert.equal((h.match(/data-division-cell="true"/g)||[]).length,total);for(const p of parts)assert.equal((p.match(/data-division-cell=/g)||[]).length,total/groups);assert.ok(h.includes('repeat('+Math.min(groups>5?3:4,total/groups)+',14px)'));assert.ok(!h.includes('Đánh dấu các nhóm'));if(!preview)assert.ok(!h.includes('data-model-node'));}
 }
});
test('D1: wrong/typed/reloaded values do not alter the groups or reveal a numeric answer',()=>{
 let s=start(data,'D1'),h=render(s);assert.equal((h.match(/data-division-cell=/g)||[]).length,28);assert.equal((h.match(/data-division-group=/g)||[]).length,4);assert.equal(render({...s,input:'9'}),h);assert.equal(render(E.reduce(data,s,{type:'SUBMIT',answer:9})),h);assert.equal(render(E.restore(data,JSON.stringify(s),'D1')),h);s=next(s);assert.ok(s.solved);assert.ok(text(render(s)).includes('28 ÷ 4 = 7'));assert.equal((render(s).match(/data-division-cell=/g)||[]).length,28);
});
test('D1: independent mode hides the picture, old notes retain version history, and D2 shares small equal groups',()=>{
 const direct=E.reduce(data,E.initial('D1'),{type:'JUMP',index:6});assert.equal(render(direct),'');const exam=E.reduce(data,E.initial('D1'),{type:'START',phase:'exam'});assert.equal(render(exam),'');assert.equal(V.visualReviewVersion('D1'),'visual-division-color-clusters-v4');assert.equal(V.visualReviewVersion('D2'),'visual-division-color-clusters-v4');const note={status:'approved',text:'keep',reviewVersion:'visual-feedback-v2'};assert.equal(V.visualReviewStatus('D1',note),'reviewing');assert.equal(note.text,'keep');assert.ok(render(start(data,'D2')).includes('division-groups'));assert.equal((render(start(data,'D2')).match(/data-division-cell=/g)||[]).length,56);assert.equal((render(start(data,'D2')).match(/data-division-group=/g)||[]).length,8);
});
