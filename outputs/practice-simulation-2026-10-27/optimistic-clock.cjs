const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const mode=process.argv[2]??'answer';
const repo=path.resolve('work/versus-retire-b-20261027'),esbuild=require(path.join(repo,'server/node_modules/esbuild'));
(async()=>{
 const m=await import(path.join(repo,'server/training.ts')),lib=await import(path.join(repo,'server/trainingLibrary.ts')),E=await import(path.join(repo,'server/practiceLibrary/engine.js'));
 const {DatabaseSync}=require('node:sqlite');process.env.APP_ENV='production';process.env.TRAINING_LIBRARY_ENABLED='1';const db=new DatabaseSync(':memory:');m.initTraining(db);
 const data=lib.libraryData;let clock=1000000,seq=0,dirty=false,pending=[],trace=[];
 const ctx={backend:{snapshot:{libraryV2:{sessions:{}}},error:'',recovering:false,recoveryVersion:0,takeEntry:()=>({source:'free'}),release(){},load:async()=>{}},sounds:[]};
 ctx.backend.request=(body)=>{body={policyVersion:lib.LIBRARY_POLICY,requestId:'hook-sim-'+(++seq),...body};
  let response;try{response=m.trainingRequest(db,'g:hook-simulation',body,clock)}catch(error){trace.push({at:clock,action:body.action,steps:body.batch?.map(x=>x.action),status:error.status,error:error.message});throw error;}
  trace.push({at:clock,action:body.action,steps:body.batch?.map(x=>({action:x.action,elapsed:x.elapsed})),result:response.libraryV2.sessions.M3?.state.result?.kind});
  return new Promise(resolve=>pending.push(()=>{ctx.backend.snapshot=response;dirty=true;resolve(response)}));
 };
 const built=await esbuild.build({stdin:{contents:"export {useServerPlayer} from './src/training/library/backend.jsx'",resolveDir:repo,loader:'js'},bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'headless-host',setup(b){
  b.onResolve({filter:/^react$|^react\/jsx-runtime$|\/account\/api$|\/audio\//},a=>({path:a.path,namespace:'host'}));
  b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:a.path==='react/jsx-runtime'?`export const jsx=()=>{},jsxs=jsx;`:a.path==='react'?`export const useState=(...a)=>__ctx.hooks.useState(...a),useRef=(...a)=>__ctx.hooks.useRef(...a),useEffect=(...a)=>__ctx.hooks.useEffect(...a),useContext=()=>__ctx.backend,createContext=()=>({});export default {};`:a.path.includes('/account/api')?`export const api=()=>{throw Error('unexpected API')}`:`export const play=(s)=>__ctx.sounds.push(s),playCorrect=()=>{},haptic=()=>{};`}));
 }}]});
 const box={module:{exports:{}},__ctx:ctx,console,structuredClone,setTimeout,clearTimeout,Date,AbortController};vm.runInNewContext(built.outputFiles[0].text,box);
 const fn=box.module.exports.useServerPlayer;let slots=[],cursor=0,effects=[],value;
 ctx.hooks={useRef(v){const i=cursor++;return slots[i]??=({current:v})},useState(v){const i=cursor++;if(!(i in slots))slots[i]=typeof v==='function'?v():v;return[slots[i],x=>{slots[i]=typeof x==='function'?x(slots[i]):x;dirty=true}]},useEffect(f,deps){const i=cursor++;if(!slots[i]||!deps.every((d,j)=>Object.is(d,slots[i].deps[j]))){slots[i]?.cleanup?.();slots[i]={deps};effects.push(()=>slots[i].cleanup=f())}}};
 function render(){cursor=0;value=fn(data,'M3');while(effects.length)effects.shift()();dirty=false;return value;}
 async function flush(){for(let i=0;i<20;i++){await Promise.resolve();if(dirty)render();}}
 async function reply(){assert(pending.length,'no pending response');pending.shift()();await flush();}
 function send(type,more={}){value[1]({type,...more});render();}
 render();await reply();send('START',{phase:'exam'});await reply();send('BEGIN');await reply();
 clock+=500;send('SUBMIT',{answer:String(E.question(data,value[0]).answer),elapsed:500});await reply();
 clock+=250;send('EXAM_NEXT');
 let q,tm,elapsed=2300;
 if(mode==='full'){
  for(let i=0;i<3;i++){
   send('BEGIN');q=E.question(data,value[0]);tm=E.timing(data,value[0]);assert(elapsed<tm.target);
   clock+=elapsed;send('SUBMIT',{answer:String(q.answer),elapsed});clock+=250;send('EXAM_NEXT');await reply();
  }
  await reply();
  while(value[0].view==='run'){
   send('BEGIN');await reply();q=E.question(data,value[0]);clock+=500;
   send('SUBMIT',{answer:String(q.answer),elapsed:500});await reply();send('EXAM_NEXT');await reply();
  }
 }else{
  send('BEGIN');
  q=E.question(data,value[0]);tm=E.timing(data,value[0]);elapsed=Math.min(2300,tm.target-1,tm.budget-1);assert(elapsed>2000);
  clock+=mode==='timeout'?tm.budget:elapsed;if(mode==='timeout')send('TIMEOUT');else send('SUBMIT',{answer:String(q.answer),elapsed});
  assert.equal(value[0].result.kind,mode==='timeout'?'timeout':'qualified');
  clock+=1500;await reply();
  if(mode==='timeout'){await new Promise(r=>setTimeout(r,4700));await flush();render();}else await reply();
 }
 const optimistic=mode==='full'?'20/20 local rows':mode==='timeout'?'timeout':'qualified',confirmed=value[0].result?.kind??null;
 const result={at:new Date().toISOString(),source:'9755d0c',scenario:'real optimistic React player hook + real production command handler + temporary SQLite',course:'M3',prompt:q.prompt,targetMs:tm.target,budgetMs:tm.budget,answerElapsedMs:elapsed,optimistic,confirmed,trace,sounds:ctx.sounds,expected:'qualified'};
 if(mode==='full'){const server=JSON.parse(db.prepare('SELECT state FROM training_owners WHERE owner=?').get('g:hook-simulation').state).libraryV2.sessions.M3.state;result.clientQualified=value[0].examRows.filter(r=>r.qualified).length;result.serverQualified=server.examRows.filter(r=>r.qualified).length;result.clientCompletion=value[0].completion;result.serverCompletion=server.completion;result.freshPass=value[0].freshPass;result.winSounds=ctx.sounds.filter(x=>x==='win').length;result.clientRows=value[0].examRows.map(x=>x.kind);result.serverRows=server.examRows.map(x=>x.kind);}
 if(mode==='timeout'){result.failedRequests=trace.filter(x=>x.status===409).length;result.serverState=JSON.parse(db.prepare('SELECT state FROM training_owners WHERE owner=?').get('g:hook-simulation').state).libraryV2.sessions.M3.state;delete result.serverState.questionOrder;result.expected='One timeout row saved and ability to continue';}
 fs.writeFileSync(path.join(__dirname,mode==='timeout'?'optimistic-timeout.json':mode==='full'?'optimistic-result.json':'optimistic-clock.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));for(const s of slots)s?.cleanup?.();db.close();
})().catch(e=>{console.error(e);process.exitCode=1});
