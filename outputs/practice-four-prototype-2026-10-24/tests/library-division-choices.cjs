const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),V=require('../src/library/visual-models.js'),{VisualModel}=require('../src/library/VisualModels.jsx'),{CoursePlayer}=require('../src/library/App.jsx');
const start=(d=data,id='M3')=>E.reduce(d,E.initial(id),{type:'START',phase:'learn'}),next=(s,d=data)=>E.reduce(d,s,{type:'SUBMIT',answer:E.task(d,s).value}),render=(s,d=data,preview=false)=>renderToStaticMarkup(React.createElement(VisualModel,{data:d,state:s,preview}));
const text=h=>h.replace(/<!--[^]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();


const page=(s,d=data)=>renderToStaticMarkup(React.createElement(CoursePlayer,{data:d,id:s.courseId,startingState:s,persist:false,onBack:()=>{},notes:{},setNotes:()=>{}}));
for(const id of ['D4','D4a','D5','D6','D7'])test(id+': all source facts accept each usable trial with one click, reject overflow and restore selection',()=>{
 const course=data.courses.find(c=>c.id===id);
 for(let i=0;i<course.questions.length;i++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:i}:c)};let s=start(d,id);
  for(let j=0;j<3;j++){assert.equal(E.task(d,s).role,'trial');s=next(s,d)}
  const t=E.task(d,s),q=E.question(d,s);assert.equal(t.role,'multiple');assert.equal(t.options.length,3);assert.ok(t.options.some(o=>o.valid));
  const h=page(s,d);assert.equal((h.match(/aria-label="\d+ × \d+ = \d+"/g)||[]).length,3);assert.ok(!h.includes('role="textbox"'));assert.ok(!h.includes('pr-trials'));assert.equal(E.reduce(d,s,{type:'KEY',key:'1'}),s);
  const saved=E.restore(d,JSON.stringify(s),id);assert.deepEqual(E.task(d,saved).options,t.options);
  for(const o of t.options){
   const result=E.reduce(d,saved,{type:'CHOOSE_MULTIPLE',id:o.id,token:saved.runId});
   if(!o.valid){assert.deepEqual(result.values,s.values);assert.equal(result.mistakes,s.mistakes+1);assert.ok(result.error);continue}
   assert.equal(result.error,null);assert.equal(result.values.chunk,o.value);assert.equal(result.values.factor,o.factor);assert.equal(E.task(d,result).id,'left');assert.ok(render(result,d).includes('pr-split'));
   assert.equal(E.reduce(d,result,{type:'CHOOSE_MULTIPLE',id:o.id,token:saved.runId}),result);
   let done=result;while(!done.solved)done=next(done,d);assert.equal(done.values.final,q.answer);
  }
 }
});
test('D3: every fact asks for a multiple then subtraction, with no cells or unearned values; old progress survives',()=>{
 const id='D3',course=data.courses.find(c=>c.id===id);
 for(let i=0;i<course.questions.length;i++){
  const d={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:i}:c)};let s=start(d,id);const q=E.question(d,s),used=Math.floor(q.config.a/q.config.b)*q.config.b;
  assert.equal(E.task(d,s).id,'n2');const h=render(s,d);assert.ok(h.includes('Tổng chưa tách'));assert.ok(!h.includes('rv-dot'));assert.ok(!h.includes('data-model-node'));
  const wrong=E.reduce(d,s,{type:'SUBMIT',answer:used+q.config.b});assert.ok(wrong.error);assert.deepEqual(wrong.values,{});assert.equal(render(wrong,d),h);
  s=E.reduce(d,wrong,{type:'SUBMIT',answer:used});assert.equal(s.values.n2,used);assert.equal(s.values.n1,used/q.config.b);assert.equal(E.task(d,s).id,'n3');assert.ok(!render(s,d).includes('data-model-node="n3"'));
  assert.equal(render(E.restore(d,JSON.stringify(s),id),d),render(s,d));s=next(s,d);assert.equal(s.values.n3,q.answer);assert.ok(s.solved);
  const old={...start(d,id),values:{n1:used/q.config.b}};assert.equal(E.task(d,E.restore(d,JSON.stringify(old),id)).id,'n2');
 }
});
test('Reduced support keeps free multiples and direct/exam answers; review versions preserve old notes',()=>{
 for(const id of ['D3','D4','D4a','D5','D6','D7']){
  for(const index of [2,4]){let s=E.reduce(data,E.initial(id),{type:'JUMP',index});assert.ok(!E.task(data,s).options);let guard=0;while(!s.solved){assert.ok(guard++<10);s=next(s)}assert.equal(s.error,null)}
  const exam=E.reduce(data,E.initial(id),{type:'START',phase:'exam'});assert.equal(E.task(data,exam).id,'final');assert.ok(!E.task(data,exam).options);assert.equal(render(exam),'');
  const note={status:'approved',text:'keep',reviewVersion:'visual-feedback-v2'};assert.equal(V.visualReviewStatus(id,note),'reviewing');assert.equal(note.text,'keep');
 }
});

test('1054 ÷17 teaches factors50/60/70 and finishes via1020 +34; old accepted work is retained',()=>{
 const id='D7';let s=E.reduce(data,E.initial(id),{type:'START',phase:'practice'});const q=E.question(data,s);assert.equal(q.prompt,'1054 ÷ 17');
 const factors=[];for(let i=0;i<3;i++){const t=E.task(data,s);factors.push(Number(t.id.slice(5)));s=next(s)}assert.deepEqual(factors,[50,60,70]);
 assert.deepEqual(E.task(data,s).options.map(o=>[o.factor,o.value,o.valid]),[[50,850,true],[60,1020,true],[70,1190,false]]);
 s=E.reduce(data,s,{type:'CHOOSE_MULTIPLE',id:'trial60'});assert.equal(s.values.factor,60);assert.equal(E.task(data,s).expression,'1054 − {chunk}');assert.equal(E.task(data,s).value,34);s=next(s);assert.equal(E.task(data,s).value,2);s=next(s);assert.equal(E.format(E.task(data,s).expression,s.values),'60 + 2');s=next(s);assert.equal(s.values.final,62);
 const old={...E.reduce(data,E.initial(id),{type:'START',phase:'practice'}),values:{trial10:170,trial20:340,trial30:510},completion:{D7:{learn:true}}};const restored=E.restore(data,JSON.stringify(old),id);assert.deepEqual(restored.values,old.values);assert.deepEqual(restored.completion,old.completion);assert.equal(E.task(data,restored).id,'trial50');assert.ok(!render(restored).includes('Thử nhân với 10:'));
 const chosen=E.reduce(data,{...old,values:{...old.values,chunk:510,factor:30}},{type:'SUBMIT',answer:544});assert.equal(chosen.values.chunk,510);assert.equal(E.task(data,chosen).value,32);
 const course=data.courses.find(c=>c.id===id),fake={...data,courses:data.courses.map(c=>c.id===id?{...c,learnIndex:course.practiceIndices[0]}:c)};const preview=V.previewModelState(fake,E.initial(id));assert.equal(preview.values.factor,60);assert.equal(preview.values.chunk,1020);assert.equal(preview.values.left,34);assert.equal(preview.values.tail,2);
 const reduced=E.reduce(data,{...old,values:{}},{type:'JUMP',index:2}),rq=E.question(data,reduced);const helped=E.reduce(data,E.reduce(data,reduced,{type:'HINT'}),{type:'HINT'});assert.ok(E.hintText(data,helped).includes(' × '));
});
test('Every division anchor leaves at most one round step, and trials include the nearest anchor',()=>{
 const {divisionAnchor,trialFactors}=require('../src/library/division-choices.js');
 for(const c of data.courses.filter(c=>['D4','D4a','D5','D6','D7'].includes(c.id)))for(const q of c.questions){const {a,b,scale}=q.config,k=divisionAnchor(q);assert.ok(k*b<a);assert.ok((k+scale)*b>=a);assert.equal(k%scale,0);assert.ok(trialFactors(q).includes(k));assert.equal(trialFactors(q).length,3);assert.ok((a-k*b)/b<=scale);}
});
