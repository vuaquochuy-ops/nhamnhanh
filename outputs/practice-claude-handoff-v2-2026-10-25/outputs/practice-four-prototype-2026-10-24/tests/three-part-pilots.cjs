const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{test}=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const original=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/threepart/'))return original(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};require.extensions['.css']=()=>{};
const e=require('../src/threepart/pilots/engine.js'),{SharedPilotsApp}=require('../src/threepart/pilots/SharedPilotsApp.jsx'),bank=require('../src/threepart/pilots/bank.json');let renders=0;
function render(s){const html=renderToStaticMarkup(React.createElement(SharedPilotsApp,{course:s.id,startingState:s}));assert.ok(!/NaN|undefined/.test(html));if(s.view==='run'){assert.ok(html.includes('gm-dock'));if(s.phase!=='exam'&&!s.solved&&e.task(s)?.id!=='select')assert.equal((html.match(/role="textbox"/g)||[]).length,1);if(s.phase!=='exam'&&e.level(s)===3&&!s.solved)assert.ok(!html.includes('sp-math-scene'));}renders++;return html;}
function start(id,phase='practice'){return e.reducer(e.initial(id),{type:'START',phase});}
function solve(s){let guard=0;while(!s.solved&&guard++<10){render(s);const t=e.task(s);s=t.id==='select'?e.reducer(s,{type:'CHOOSE',value:'multiply'}):e.reducer(s,{type:'SUBMIT',answer:t.answer});}assert.ok(s.solved);return s;}
for(const id of Object.keys(e.PILOTS)){
 test(id+' — complete example, gradual10, direct9–10, reopens help',()=>{
  let s=start(id,'learn');render({...s,view:'prep'});s=solve(s);s=e.reducer(s,{type:'NEXT'});assert.equal(s.view,'learnDone');render(s);
  s=e.reducer(s,{type:'START',phase:'practice'});let seen=[];
  while(s.view==='run'){seen.push(e.level(s));const t=e.task(s);let wrong=t.id==='select'?e.reducer(s,{type:'CHOOSE',value:'left'}):e.reducer(s,{type:'SUBMIT',answer:99999});assert.ok(wrong.error);assert.deepEqual(wrong.values,s.values);render(wrong);render(e.reducer(wrong,{type:'HINT'}));render(e.reducer(e.reducer(wrong,{type:'HINT'}),{type:'HINT'}));if(s.index>=2){const expanded=e.reducer(s,{type:'EXPAND'});assert.deepEqual(expanded.values,s.values);render(expanded);assert.ok(solve(expanded).solved);}s=solve(s);render(s);s=e.reducer(s,{type:'NEXT'});}
  assert.deepEqual(seen,[0,0,1,1,2,2,2,2,3,3]);assert.equal(s.rows.length,10);assert.equal(s.done.exam,undefined);render(s);
 });
 test(id+' — opt-in direct7, reset and isolated persistence',()=>{
  let s=e.reducer(start(id),{type:'JUMP',index:6});assert.ok(e.canDirect(s));s=e.reducer(s,{type:'DIRECT'});assert.equal(e.level(s),3);s=e.reducer(s,{type:'START',phase:'practice'});assert.equal(e.level(s),0);assert.equal(s.simulated,false);
  s=e.reducer(s,{type:'KEY',key:'1'});const recovered=e.restore(JSON.stringify(s),id);assert.equal(recovered.input,'1');assert.equal(recovered.view,'run');assert.notEqual(e.storageKey(id),'nham-c3-d6-three-part-v1-bar-ladder-v1-try');
  const other=Object.keys(e.PILOTS).find(k=>k!==id);assert.equal(e.restore(JSON.stringify(s),other).id,other);
 });
 test(id+' — exam18pass, assisted/slow/timeout/pause, repair immutable',()=>{
  let s=start(id,'exam');let html=render(s);assert.ok(!html.includes(e.question(s).prompt));
  for(let i=0;i<20;i++){
   s=e.reducer(s,{type:'BEGIN'});render(s);s=e.reducer(s,{type:'SUBMIT',answer:i<18?e.question(s).answer:99999,elapsed:500});render(s);
   if(i>=18){const first=s.examResult;s=e.reducer(s,{type:'REPAIR'});render(s);s=e.reducer(s,{type:'SUBMIT',answer:e.question(s).answer});assert.ok(s.repairDone);assert.deepEqual(s.examResult,first);render(s);}
   s=e.reducer(s,{type:'EXAM_NEXT'});
  }
  assert.equal(s.view,'result');assert.equal(s.examRows.filter(r=>r.qualified).length,18);assert.equal(s.done.exam,true);render(s);
  for(const kind of ['assisted','interrupted','slow','timeout']){
   let x=e.reducer(start(id,'exam'),{type:'BEGIN'});if(kind==='assisted')x=e.reducer(x,{type:'HINT'});if(kind==='interrupted')x=e.reducer(x,{type:'PAUSE',elapsed:800});if(x.paused){render(x);x=e.reducer(x,{type:'BEGIN'});}x=kind==='timeout'?e.reducer(x,{type:'TIMEOUT'}):e.reducer(x,{type:'SUBMIT',answer:e.question(x).answer,elapsed:kind==='slow'?e.timing(x).target:1000});assert.equal(x.examResult.kind,kind);assert.equal(x.examResult.qualified,false);render(x);
  }
  s=e.restore(JSON.stringify(e.reducer(start(id,'exam'),{type:'BEGIN'})),id);assert.equal(s.paused,true);assert.equal(s.interrupted,true);assert.equal(s.active,false);
 });
 test(id+' — all31 questions preserve source and arithmetic, no training/exam repeats',()=>{
  const rows=bank.courses[id];assert.equal(rows.length,31);assert.equal(new Set(rows.map(q=>q.prompt)).size,31);
  for(const q of rows){const [a,b,c]=q.numbers;assert.equal(q.answer,id==='M4'?a*11:id==='X2-add'?a+b*c:a-b*c);assert.equal(q.targetMs,id==='M4'?3900:4680);assert.equal(q.d,id==='M4'?2.5:3);}
 });
}
test('X2 must select actual multiplication; keeps known values on repair',()=>{
 let s=e.reducer(start('X2-sub'),{type:'JUMP',index:2});assert.equal(e.task(s).id,'select');s=e.reducer(s,{type:'SUBMIT',answer:123});assert.deepEqual(s.values,{});s=e.reducer(s,{type:'CHOOSE',value:'multiply'});const t=e.task(s);s=e.reducer(s,{type:'SUBMIT',answer:t.answer});assert.equal(e.task(s).id,'final');const before=s.values;s=e.reducer(s,{type:'SUBMIT',answer:9999});assert.deepEqual(s.values,before);const html=render(s);assert.ok(html.includes('được thay bằng'));assert.ok(html.includes(String(t.answer)));
});
test('No hint text from previous task leaks final or obscures wrong input',()=>{
 let s=e.reducer(start('M4'),{type:'HINT'});assert.equal(s.helpCount,1);s=e.reducer(s,{type:'SUBMIT',answer:e.task(s).answer});assert.equal(s.hints,0);assert.equal(s.helpCount,1);s=e.reducer(s,{type:'SUBMIT',answer:999});assert.equal(s.input,'999');s=e.reducer(s,{type:'KEY',key:'1'});assert.equal(s.input,'1');assert.equal(s.error,null);
});
process.on('exit',()=>{const out=path.resolve(__dirname,'../../practice-shared-pilots-2026-10-25/checks.json');fs.writeFileSync(out,JSON.stringify({renderedStates:renders,kind:'Reducer journeys and React SSR semantics; not visual/browser QA'},null,2)+'\n');console.log('SSR states:',renders)});
