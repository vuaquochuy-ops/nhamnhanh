const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
(async()=>{
 const root=path.resolve(__dirname,'..'),m=await import('./training.ts'),lib=await import('./trainingLibrary.ts'),E=await import('./practiceLibrary/engine.js');
 const {DatabaseSync}=require('node:sqlite');process.env.APP_ENV='production';process.env.TRAINING_LIBRARY_ENABLED='1';
 const ctx={};
 const built=await esbuild.build({stdin:{contents:"export {useServerPlayer} from './src/training/library/backend.jsx';export {LibraryConnection} from './src/training/library/connection.js';",resolveDir:root,loader:'js'},bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'host',setup(b){
  b.onResolve({filter:/^react$|^react\/jsx-runtime$|\/account\/api$|\/audio\/|domRuntime$/},a=>({path:a.path,namespace:'host'}));
  b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:a.path==='react/jsx-runtime'?`export const jsx=()=>{},jsxs=jsx;`:a.path==='react'?`export const useState=(...a)=>__ctx.hooks.useState(...a),useRef=(...a)=>__ctx.hooks.useRef(...a),useEffect=(...a)=>__ctx.hooks.useEffect(...a),useContext=()=>__ctx.backend,createContext=()=>({});export default {};`:a.path.includes('/account/api')?`export const api=()=>{throw Error('unexpected API')}`:`export const practiceHidden=()=>false,api=()=>{throw Error('unexpected bridge API')},play=(s)=>__ctx.sounds.push(s),playCorrect=()=>{},haptic=()=>{};`}));
 }}]});
 let checks=0;
 async function scenario(name,run){
  let clock=1e6,dirty=false,slots=[],cursor=0,effects=[],value,pending=[],trace=[],fault=0,diverge=false,closed=false,course='M3';
  const db=new DatabaseSync(':memory:');m.initTraining(db);ctx.sounds=[];
  ctx.backend={snapshot:{libraryV2:{sessions:{}}},error:'',recovering:false,recoveryVersion:0,takeEntry:()=>({source:'free'})};
  ctx.hooks={useRef(v){const i=cursor++;return slots[i]??=({current:v})},useState(v){const i=cursor++;if(!(i in slots))slots[i]=typeof v==='function'?v():v;return[slots[i],x=>{slots[i]=typeof x==='function'?x(slots[i]):x;dirty=true}]},useEffect(f,deps){const i=cursor++;if(!slots[i]||!deps.every((d,j)=>Object.is(d,slots[i].deps[j]))){slots[i]?.cleanup?.();slots[i]={deps};effects.push(()=>slots[i].cleanup=f())}}};
  const box={module:{exports:{}},__ctx:ctx,console,structuredClone,setTimeout,clearTimeout,Date,AbortController,performance:{now:()=>clock}};vm.runInNewContext(built.outputFiles[0].text,box);
  const owner='g:journal-hook';
  const stored=()=>JSON.parse(db.prepare('SELECT state FROM training_owners WHERE owner=?').get(owner).state);
  const transport=async(route,body)=>{
   if(!body)return m.trainingRequest(db,owner,null,clock,true,clock,{compact:true});
   if(diverge){const o=stored(),s=o.libraryV2.sessions[course]?.state;if(s?.active&&s.index>=17){s.interrupted=true;db.prepare('UPDATE training_owners SET state=? WHERE owner=?').run(JSON.stringify(o),owner)}}
   let response,error;
   try{response=m.trainingRequest(db,owner,body,clock)}catch(e){error=e}
   trace.push(structuredClone(body));
   return new Promise((resolve,reject)=>pending.push(()=>{if(error)reject(error);else if(fault>0){fault--;reject(Object.assign(Error('response lost'),{status:503}))}else resolve(response)}));
  };
  const c=new box.module.exports.LibraryConnection(v=>{Object.assign(ctx.backend,v);dirty=true},transport,async()=>{});c.snapshot=ctx.backend.snapshot;
  Object.assign(ctx.backend,{request:(...a)=>c.request(...a),release:id=>c.release(id),load:()=>c.load()});
  function render(){dirty=false;cursor=0;value=box.module.exports.useServerPlayer(lib.libraryData,course);while(effects.length)effects.shift()()}
  async function flush(){for(let i=0;i<150;i++){await Promise.resolve();if(dirty)render()}}
  async function reply(){assert(pending.length,'expected pending response');pending.shift()();await flush()}
  async function drain(){for(let i=0;pending.length&&i<150;i++)await reply();assert.equal(pending.length,0)}
  function send(type,more={}){value[1]({type,...more});render()}
  const t={send,reply,drain,flush,get state(){return value[0]},get busy(){return value[2]},get trace(){return trace},tick(n){clock+=n},wins:()=>ctx.sounds.filter(x=>x==='win').length,stored:()=>stored().libraryV2.sessions[course].state,priorMastery(){const o=stored();o.libraryV2.completion[course]={exam:true};db.prepare('UPDATE training_owners SET state=? WHERE owner=?').run(JSON.stringify(o),owner)},diverge(){diverge=true},lose(n){fault=n},retry:()=>c.retry(),reload:()=>c.reload(),setCourse(id){course=id;render()},close(){for(const s of slots)s?.cleanup?.();c.dispose();db.close();closed=true}};
  render();await reply();send('START',{phase:'exam'});await reply();
  try{await run(t);checks++;console.log('PASS',name)}finally{if(!closed)t.close()}
 }
 await scenario('20 answers stay instant behind >24 queued steps; pass/audio only after final receipt',async t=>{
  for(let i=0;i<20;i++){
   t.tick(i?250:3000);t.send('BEGIN');t.tick(2300);t.send('SUBMIT',{answer:String(E.question(lib.libraryData,t.state).answer),elapsed:2300});
   assert.equal(t.state.result.kind,'qualified');t.send('EXAM_NEXT');
  }
  assert.equal(t.state.view,'run');assert.equal(t.wins(),0);assert.ok(!t.state.completion.M3?.exam);
  await t.drain();assert.equal(t.state.view,'result');assert.equal(t.state.examRows.filter(x=>x.qualified).length,20);assert.equal(t.wins(),1);assert.equal(t.state.completion.M3.exam,true);assert.equal(t.state.freshPass,true);
 });
 await scenario('same-length corrected rows replace prediction; prior mastery cannot celebrate a failed attempt',async t=>{
  // Existing achievement stays earned, but cannot certify this assessment.
  t.priorMastery();
  t.diverge();
  for(let i=0;i<20;i++){
   t.tick(i?250:3000);t.send('BEGIN');await t.reply();t.tick(2300);t.send('SUBMIT',{answer:String(E.question(lib.libraryData,t.state).answer),elapsed:2300});t.send('EXAM_NEXT');await t.drain();
  }
  assert.equal(t.state.examRows.filter(x=>x.qualified).length,17);assert.equal(t.stored().examRows.filter(x=>x.qualified).length,17);assert.equal(t.wins(),0);assert.equal(t.state.freshPass,false);assert.equal(t.state.completion.M3.exam,true);
 });
 await scenario('BEGIN + TIMEOUT queued together saves a timeout and proceeds without 409 retries',async t=>{
  t.tick(3000);t.send('BEGIN');t.tick(500);t.send('SUBMIT',{answer:String(E.question(lib.libraryData,t.state).answer),elapsed:500});t.send('EXAM_NEXT');
  t.tick(250);t.send('BEGIN');t.tick(E.timing(lib.libraryData,t.state).budget);t.send('TIMEOUT');t.send('EXAM_NEXT');await t.drain();
  assert.equal(t.state.index,2);assert.equal(t.stored().examRows[1].kind,'timeout');assert.equal(t.busy,false);
 });
 await scenario('exhausted lost-response retries retain later answers and recover without duplication',async t=>{
  t.lose(3);t.tick(3000);t.send('BEGIN');t.tick(2300);t.send('SUBMIT',{answer:String(E.question(lib.libraryData,t.state).answer),elapsed:2300});t.send('EXAM_NEXT');
  await t.reply();await t.reply();await t.reply();assert.equal(t.busy,true);
  const retry=t.retry();await t.flush();await t.reply();await retry;await t.flush();await t.drain();
  assert.equal(t.state.index,1);assert.equal(t.stored().examRows.length,1);assert.equal(t.stored().examRows[0].kind,'qualified');assert.equal(t.busy,false);
  assert.equal(new Set(t.trace.slice(2,6).map(x=>x.requestId)).size,1);
 });
 await scenario('receipt reconciliation preserves digits typed after the last queued action',async t=>{
  t.tick(3000);t.send('BEGIN');const answer=String(E.question(lib.libraryData,t.state).answer);
  for(const key of answer)t.send('KEY',{key});await t.reply();assert.equal(t.state.input,answer);
  t.tick(500);t.send('SUBMIT',{elapsed:500});assert.equal(t.state.result.kind,'qualified');await t.reply();assert.equal(t.state.result.typed,answer);
 });
 await scenario('explicit reload negotiates a new journal and resumes with the original interruption rule',async t=>{
  t.tick(3000);t.send('BEGIN');await t.reply();
  const reload=t.reload();await t.flush();await t.reply();await reload;await t.flush();
  assert.equal(t.state.paused,true);assert.equal(t.state.interrupted,true);
  t.tick(3000);t.send('BEGIN');await t.reply();t.tick(500);t.send('SUBMIT',{answer:String(E.question(lib.libraryData,t.state).answer),elapsed:500});await t.reply();
  assert.equal(t.state.result.kind,'interrupted');assert.equal(t.busy,false);
 });
 console.log(JSON.stringify({status:'PASS',checks,scope:'real hook + LibraryConnection + production handler + temporary SQLite; virtual monotonic clock/controlled network'}));
})().catch(e=>{console.error(e);process.exitCode=1});
