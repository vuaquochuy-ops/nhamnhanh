const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),M=require('../src/library/motion.js'),{CoursePlayer}=require('../src/library/App.jsx');
const source=fs.readFileSync(path.resolve(__dirname,'../src/library/motion.js'),'utf8');
const player=s=>renderToStaticMarkup(React.createElement(CoursePlayer,{data,id:s.courseId,startingState:s,persist:false,onBack(){},notes:{},setNotes(){}}));

test('motion layer is visual only: no dispatch, no expected answer, no timer or completion writes',()=>{
 for(const banned of [/\bsend\(/,/dispatch\(/,/task\??\.value/,/\.answer\b/,/question\(/,/completion/,/setTimeout/,/localStorage/])assert.ok(!banned.test(source),'motion.js must not use '+banned);
 assert.match(source,/s\.values\[key\]/,'flying numbers come from accepted values');
});
test('a replaced CTA ignores taps until armed, then runs the original action once',()=>{
 const realNow=performance.now.bind(performance);let now=1000,guard=null,calls=0;performance.now=()=>now;
 try{
  function Probe({k}){guard=M.useArmedAction(k);return null}
  renderToStaticMarkup(React.createElement(Probe,{k:'learn:0:solved'}));
  const click=guard(()=>calls++);click({preventDefault(){}});assert.equal(calls,0);
  now+=M.MOTION.arm+1;click({preventDefault(){}});assert.equal(calls,1);
 }finally{performance.now=realNow}
});
test('exam feedback pop sits in the timer track with game colours and labels; practice has none',()=>{
 for(const [answer,kind,cls] of [[null,'qualified','is-good'],[1,'wrong','is-bad']]){
  let s=E.reduce(data,E.initial('M3'),{type:'START',phase:'exam'});s=E.reduce(data,s,{type:'BEGIN'});
  s=E.reduce(data,s,{type:'SUBMIT',answer:answer??E.question(data,s).answer,elapsed:100});
  assert.equal(s.result.kind,kind);
  const h=player(s),pop=h.match(/<div class="timer-track"><span class="lib-exam-pop ([^"]+)"[^>]*>([^<]+)<\/span>/);
  assert.ok(pop,'pop is the first child of the timer track');assert.equal(pop[1],cls);
 }
 const learn=E.reduce(data,E.initial('M3'),{type:'START',phase:'learn'});assert.ok(!player(learn).includes('lib-exam-pop'));
});
test('every course still renders its learn and exam entry with the motion layer mounted',()=>{
 for(const c of data.courses){
  for(const phase of ['learn','exam']){const s=E.reduce(data,E.initial(c.id),{type:'START',phase});assert.ok(player(s).includes('gm-dock'),c.id+' '+phase)}
 }
});
