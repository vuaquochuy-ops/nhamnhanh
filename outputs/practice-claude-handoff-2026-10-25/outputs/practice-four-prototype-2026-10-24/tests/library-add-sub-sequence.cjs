const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx'),{CoursePlayer}=require('../src/library/App.jsx'),A=require('../src/library/AddSubSequence.jsx');
const start=(id,d=data)=>E.reduce(d,E.initial(id),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value});
const render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const text=h=>h.replace(/<!--[\s\S]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
const PILOT_IDS=['C5','C5a','C5b'];let facts=0,states=0;
test('approved pilot examples retain their version and C2 stays approved for its model',()=>{
 for(const id of PILOT_IDS){assert.equal(V.visualReviewVersion(id),id==='C5a'?'visual-feedback-v2':'visual-add-sub-sequence-v1');assert.equal(V.visualReviewStatus(id,{status:'approved',text:'giữ',reviewVersion:'visual-library-progressive-v1'}),'reviewing')}
 assert.equal(V.visualReviewVersion('C6'),'visual-library-progressive-v1');assert.equal(V.visualReviewStatus('C2',{status:'approved',reviewVersion:'visual-c2-progressive-v2'}),'approved');assert.ok(!render(start('C6')).includes('data-add-sub-sequence'));
});
test('worked preview explains subtracting11 via10and1 and keeps each complete equation together',()=>{
 for(const [id,expressions] of [['C5a',[/−11\s*=\s*−\s*10\s*−\s*1/,/34\s*−\s*10\s*=\s*24/,/24\s*−\s*1\s*=\s*23/]],['C5',[/24\s*=\s*20\s*\+\s*4/,/51\s*\+\s*20\s*=\s*71/,/71\s*\+\s*4\s*=\s*75/]],['C5b',[/18\s*=\s*10\s*\+\s*8/,/27\s*\+\s*10\s*=\s*37/,/37\s*\+\s*8\s*=\s*45/]]]){
  const h=render(V.previewModelState(data,E.initial(id)),data,true),t=text(h);for(const expr of expressions)assert.match(t,expr);assert.ok(!h.includes('pr-accumulate-step'));assert.ok(!h.includes('pr-source'));assert.ok(!/[?…]/.test(t));assert.equal((h.match(/as-worked-step"/g)||[]).length,2);
 }
});
test('all126 source facts: current part is explicit; only correct work appears; wrong input and reload retain it',()=>{
 for(const id of PILOT_IDS){const c=data.courses.find(c=>c.id===id);for(let i=0;i<c.questions.length;i++){
  const d={...data,courses:data.courses.map(x=>x.id===id?{...x,learnIndex:i}:x)};let s=start(id,d);const q=E.question(d,s);let h=render(s,d);assert.ok(h.includes('as-part-active'));assert.ok(!h.includes('data-model-node'));assert.ok(!h.includes('as-complete-equation'));states++;
  const before=h;assert.equal(render({...s,input:'999999'},d),before);assert.equal(render(E.reduce(d,s,{type:'SUBMIT',answer:999999}),d),before);
  s=next(s,d);h=render(s,d);assert.ok(h.includes('data-model-node="n1"'));assert.ok(!h.includes('data-model-node="n2"'));assert.ok(h.includes('as-part-done'));assert.ok(h.includes('as-part-active'));assert.equal(render(E.restore(d,JSON.stringify(s),id),d),h);states++;
  s=next(s,d);h=render(s,d);assert.ok(s.solved);assert.ok(h.includes(`>${q.answer}</span>`));assert.equal((h.match(/as-worked-step"/g)||[]).length,2);states++;facts++;
 }}assert.equal(facts,126);
});
test('compact final answer is not shown as credited component steps; direct hides model and expand keeps work',()=>{
 for(const id of PILOT_IDS){let s=E.reduce(data,E.initial(id),{type:'JUMP',index:4});s=next(s);const h=render(s);assert.ok(h.includes('as-direct-result'));assert.ok(!h.includes('data-model-node="n1"'));assert.ok(!h.includes('as-part-done'));s=E.reduce(data,s,{type:'JUMP',index:8});assert.equal(render(s),'');s=E.reduce(data,s,{type:'EXPAND'});assert.ok(render(s).includes('as-part-active'));
  s=next(start(id));const values={...s.values};s=E.reduce(data,{...s,expanded:false},{type:'EXPAND'});assert.deepEqual(s.values,values);assert.ok(render(s).includes('data-model-node="n1"'));
 }
});
test('worksheet has one pending entry and a connected task label; preview intro describes the operation',()=>{
 for(const id of PILOT_IDS){for(const s of [start(id),next(start(id))]){const h=renderToStaticMarkup(React.createElement(CoursePlayer,{data,id,startingState:s,notes:{},setNotes:()=>{},onBack:()=>{}}));assert.equal((h.match(/role="textbox"/g)||[]).length,1);assert.ok(h.includes('lib-add-sub-sequence'));assert.ok(h.includes(s.values.n1!==undefined?'nốt phần':'phần'));assert.ok(!h.includes('Sau phần'))}
 const s=V.previewModelState(data,E.initial(id)),intro=A.addSubIntro(V.modelState(data,s));assert.ok(intro.includes('trước, rồi'));assert.ok(intro.includes('Kết quả bước trước'));
 }
});
test.after(()=>fs.writeFileSync(path.resolve(__dirname,'../../practice-add-sub-sequence-2026-10-25/checks.json'),JSON.stringify({sourceFacts:facts,modelStates:states,scopes:PILOT_IDS,limit:'SSR/state checks; browser evidence is recorded separately.'},null,2)+'\n'));
