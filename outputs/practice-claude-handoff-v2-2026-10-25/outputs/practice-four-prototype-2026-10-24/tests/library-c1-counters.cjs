const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx');
const start=(d=data)=>E.reduce(d,E.initial('C1'),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value});
const render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const counts=h=>({green:(h.match(/data-counter-color="green"/g)||[]).length,yellow:(h.match(/data-counter-color="yellow"/g)||[]).length});
const arranged=h=>h.split('data-counter-stage="arranged"')[1];
const outside=h=>arranged(h).split('class="c1-outside"')[1];
let facts=0,states=0;
test('8+7 preview shows original groups, then exactly eight green/two yellow in ten and five yellows outside',()=>{
 const h=render(V.previewModelState(data,E.initial('C1')),data,true),before=h.split('data-counter-stage="before"')[1].split('class="c1-arranged"')[0],after=arranged(h),frame=after.split('class="c1-outside"')[0];
 assert.deepEqual(counts(before),{green:8,yellow:7});assert.deepEqual(counts(frame),{green:8,yellow:2});assert.deepEqual(counts(outside(h)),{green:0,yellow:5});assert.ok(h.includes('Ban đầu'));assert.ok(h.includes('Còn 5 chấm vàng'));assert.ok(h.includes('Đủ 10 chấm'));
});
test('during learning yellows move only after the accepted gap, keep their total, and leave the remaining count for the next answer',()=>{
 let s=start(),h=render(s);assert.ok(!h.includes('data-counter-stage="before"'));assert.deepEqual(counts(arranged(h)),{green:8,yellow:7});assert.deepEqual(counts(outside(h)),{green:0,yellow:7});assert.ok(!h.includes('Đủ 10 chấm'));
 const original=h;assert.equal(render({...s,input:'2'}),original);assert.equal(render(E.reduce(data,s,{type:'SUBMIT',answer:9})),original);
 s=next(s);h=render(s);assert.deepEqual(counts(arranged(h)),{green:8,yellow:7});assert.deepEqual(counts(outside(h)),{green:0,yellow:5});assert.ok(h.includes('Đủ 10 chấm'));assert.ok(!h.includes('Còn 5 chấm vàng'));assert.equal(E.task(data,s).id,'c1_rest');
 s=next(s);h=render(s);assert.ok(h.includes('Còn 5 chấm vàng'));assert.equal(render(E.restore(data,JSON.stringify(s),'C1')),h);
});
test('all28 C1 facts conserve both colors at every accepted step, including sums below/equal to ten',()=>{
 const course=data.courses.find(c=>c.id==='C1');for(let i=0;i<course.questions.length;i++){
  const d={...data,courses:data.courses.map(c=>c.id==='C1'?{...c,learnIndex:i}:c)},nums=course.questions[i].prompt.match(/\d+/g).map(Number),expected={green:Math.max(...nums),yellow:Math.min(...nums)};let s=start(d);
  while(true){const h=render(s,d),a=arranged(h),frame=a.split('class="c1-outside"')[0];assert.deepEqual(counts(a),expected);const f=counts(frame),o=counts(outside(h));assert.ok(f.green+f.yellow<=10);assert.equal(o.green,0);assert.equal(f.yellow+o.yellow,expected.yellow);assert.equal(render(E.restore(d,JSON.stringify(s),'C1'),d),h);states++;if(s.solved)break;s=next(s,d);}
  assert.deepEqual(counts(arranged(render(V.previewModelState(d,E.initial('C1')),d,true))),expected);facts++;
 }assert.equal(facts,28);assert.ok(states>=56);assert.equal(V.visualReviewVersion('C1'),'visual-c1-counters-v3');assert.equal(V.visualReviewVersion('C2'),'visual-c2-progressive-v2');
});
test.after(()=>{const out=path.resolve(__dirname,'../../practice-c1-counters-2026-10-25');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({sourceFacts:facts,acceptedStates:states,limit:'DOM markup/state checks; browser capture recorded separately.'},null,2)+'\n')});
