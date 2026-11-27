const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
const root=path.join(__dirname,'..'),deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return{promise,resolve,reject}};
const flush=async()=>{for(let i=0;i<50;i++)await Promise.resolve()};
const error=(status=502)=>Object.assign(Error('Không thể kết nối server.'),{status});
(async()=>{
 const ctx={};
 const built=await esbuild.build({stdin:{contents:`export * from './src/training/library/connection.js';export * from './src/training/library/backend.jsx';`,resolveDir:root,loader:'js'},bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'connection-boundaries',setup(b){
  b.onResolve({filter:/^react(?:\/jsx-runtime)?$|\/account\/api$|domRuntime$|\/audio\//},a=>({path:a.path,namespace:'host'}));
  b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:a.path==='react/jsx-runtime'?`export const jsx=(type,props)=>({type,props}),jsxs=jsx;`:a.path==='react'?`export const useState=(...a)=>__ctx.active.hooks.useState(...a),useRef=(...a)=>__ctx.active.hooks.useRef(...a),useEffect=(...a)=>__ctx.active.hooks.useEffect(...a),useContext=context=>context.initial==='vi'?'vi':__ctx.backend,createContext=initial=>({initial,Provider:'__provider'});export default {createElement:(type,props,...children)=>({type,props:{...props,children:children.length===1?children[0]:children}}),cloneElement:(child,props)=>({...child,props:{...child.props,...props}})};`:(a.path.includes('/account/api')||a.path.includes('domRuntime'))?`export const api=(...args)=>__ctx.request(...args),practiceHidden=()=>false,play=()=>{},playCorrect=()=>{},haptic=()=>{};`:`export const play=()=>{},playCorrect=()=>{},haptic=()=>{};`}));
 }}]});
 const timers=new Map(),listeners={window:{},document:{}},box={module:{exports:{}},__ctx:ctx,console,Map,Set,Promise,Date,AbortController,structuredClone,setTimeout:(fn,ms)=>{const id={};timers.set(id,{fn,ms});return id},clearTimeout:id=>timers.delete(id),window:{addEventListener:(n,fn)=>listeners.window[n]=fn,removeEventListener:n=>delete listeners.window[n]},document:{hidden:false,addEventListener:(n,fn)=>listeners.document[n]=fn,removeEventListener:n=>delete listeners.document[n]}};
 vm.runInNewContext(built.outputFiles[0].text,box);const {LibraryConnection,trainingRetry,ServerLibrary,useServerPlayer}=box.module.exports;
 let checks=0;const test=async(name,fn)=>{await fn();checks++;console.log('PASS',name)};
 const initial={libraryV2:{sessions:{},completion:{}},libraryHome:{directions:[]}};
 const state={courseId:'M4',view:'prep',phase:'learn',index:0,runId:0,input:'',values:{},completion:{}};
 const record={revision:0,epoch:'fixed-epoch',state};const saved={libraryV2:{sessions:{M4:record}}};
 const make=()=>{const calls=[],changes=[];const c=new LibraryConnection(v=>changes.push(v),(path,body,options)=>{const d=deferred();calls.push({path,body,options,...d});return d.promise},async()=>{});return{c,calls,changes}};
 await test('GET retries transient failures with a bounded backoff and stable request arguments',async()=>{
  const body={requestId:'stable'},calls=[],waits=[];let n=0;
  const out=await trainingRetry(async(...args)=>{calls.push(args);if(n++<2)throw error();return initial},'training',body,{signal:new AbortController().signal,wait:async ms=>waits.push(ms)});
  assert.equal(out,initial);assert.equal(calls.length,3);assert.deepEqual(waits,[400,1200]);assert.ok(calls.every(c=>c[1]===body&&c[2].timeoutMs===8000));
 });
 await test('transport, timeout, invalid response and temporary HTTP codes retry; validation/conflicts do not',async()=>{
  for(const e of [Object.assign(Error(),{code:'API_TIMEOUT'}),Object.assign(Error(),{code:'API_TRANSPORT'}),Object.assign(Error(),{code:'API_RESPONSE'}),error(500),error(503),error(504)]){let n=0;await trainingRetry(async()=>{if(!n++)throw e;return 1},'training',{}, {signal:new AbortController().signal,wait:async()=>{}});assert.equal(n,2);}
  for(const code of [400,401,403,404,409,429]){let n=0;await assert.rejects(trainingRetry(async()=>{n++;throw error(code)},'training',{}, {signal:new AbortController().signal,wait:async()=>{}}));assert.equal(n,1);}
 });
 await test('three failures exhaust the retry budget rather than looping forever',async()=>{
  let n=0;await assert.rejects(trainingRetry(async()=>{n++;throw error()},'training',{}, {signal:new AbortController().signal,wait:async()=>{}}));assert.equal(n,3);
 });
 await test('unmount cancels an in-progress backoff and never sends the next attempt',async()=>{
  const controller=new AbortController();let n=0;const p=trainingRetry(async()=>{n++;throw error()},'training',{}, {signal:controller.signal}),rejected=assert.rejects(p,e=>e.name==='AbortError');await flush();assert.equal(timers.size,1);controller.abort();await rejected;assert.equal(n,1);assert.equal(timers.size,0);
 });
 await test('hub loads dedupe and use the compact endpoint; transient failure stays out of the hard-error banner',async()=>{
  const {c,calls}=make(),a=c.load(),b=c.load();assert.equal(a,b);assert.equal(calls.length,1);assert.equal(calls[0].path,'training?hub=1&view=library-v2');calls[0].reject(error());await flush();assert.equal(calls.length,2);assert.equal(c.error,'');calls[1].resolve(initial);await a;assert.equal(c.snapshot.libraryHome.directions.length,0);c.dispose();
 });
 await test('command retries reuse id, body, revision and batch when the response was lost after commit',async()=>{
  const {c,calls}=make(),p=c.request({action:'OPEN',courseId:'M4',source:'free'});calls[0].reject(error());await flush();assert.equal(calls.length,2);assert.equal(calls[0].body,calls[1].body);assert.equal(calls[0].body.requestId,calls[1].body.requestId);calls[1].resolve(saved);await p;assert.equal(c.error,'');assert.equal(c.pending,null);c.dispose();
 });
 await test('quiet clock-conflict requests do not hide exhausted transport errors',async()=>{
  const {c,calls}=make();c.activeCourse='M4';const p=c.request({courseId:'M4',action:'TIMEOUT'},true);const rejected=assert.rejects(p);for(let i=0;i<3;i++){calls[i].reject(error());await flush();}await rejected;assert.equal(c.error,'Không thể kết nối server.');assert.equal(c.pending.action,'TIMEOUT');c.dispose();
 });
 await test('cancelled owner lifetime cannot accept or retry late responses into another account',async()=>{
  const {c,calls,changes}=make(),p=c.load();c.dispose();assert.equal(calls[0].options.signal.aborted,true);calls[0].resolve(initial);await p;assert.equal(c.snapshot,null);assert.equal(changes.length,0);
 });
 await test('changing course cancels old commands and prevents old errors from blocking the new course',async()=>{
  const {c,calls}=make(),old=c.request({action:'OPEN',courseId:'M4'}),caught=assert.rejects(old);const next=c.request({action:'OPEN',courseId:'C1'});assert.equal(calls[0].options.signal.aborted,true);calls[0].reject(error());calls[1].resolve({libraryV2:{sessions:{C1:{...record,state:{...state,courseId:'C1'}}}}});await caught;await next;assert.equal(c.error,'');assert.equal(c.activeCourse,'C1');c.dispose();
 });
 await test('a failed command remains pending when a background hub GET succeeds',async()=>{
  const {c,calls}=make(),p=c.request({action:'OPEN',courseId:'M4'}),caught=assert.rejects(p);for(let i=0;i<3;i++){calls[i].reject(error());await flush();}await caught;const load=c.load();calls[3].resolve(initial);await load;assert.equal(c.error,'Không thể kết nối server.');assert.ok(c.pending);c.dispose();
 });
 await test('online/visible wake dedupes retries; explicit reload returns a recovery version even without a revision change',async()=>{
  const {c,calls}=make();c.activeCourse='M4';c.pending={policyVersion:'practice-library-v2',courseId:'M4',requestId:'failed-start',action:'START'};c.error='offline';c.failure=error();c.wake();c.wake();await flush();assert.equal(calls.length,1);assert.equal(calls[0].body.requestId,'failed-start');calls[0].resolve(saved);await flush();assert.equal(c.recoveryVersion,1);assert.equal(c.error,'');
  const reload=c.reload();await flush();calls[1].resolve(initial);await flush();assert.equal(calls[2].body.action,'OPEN');calls[2].resolve(saved);await reload;assert.equal(c.recoveryVersion,2);c.dispose();
 });
 await test('progress reload preserves the selected guided origin when the initial OPEN failed before commit',async()=>{
  const {c,calls}=make();c.activeCourse='M4';c.pending={courseId:'M4',action:'OPEN',source:'guided',targetGame:'blitz'};const p=c.reload();await flush();calls[0].resolve(initial);await flush();assert.equal(calls[1].body.source,'guided');assert.equal(calls[1].body.targetGame,'blitz');calls[1].resolve(saved);await p;c.dispose();
 });
 await test('a late hub response cannot erase a newer confirmed completion and is revalidated',async()=>{
  const {c,calls}=make(),load=c.load(),command=c.request({action:'OPEN',courseId:'M4'});calls[1].resolve({...saved,libraryV2:{...saved.libraryV2,completion:{M4:{exam:true}}}});await command;calls[0].resolve(initial);await load;assert.equal(c.snapshot.libraryV2.completion.M4.exam,true);assert.equal(calls.length,3);calls[2].resolve({libraryV2:{sessions:{},completion:{M4:{exam:true}}},libraryHome:{directions:[]}});await flush();c.dispose();
 });
 function runner(fn){let slots=[],cursor=0,effects=[],value;const r={hooks:{useRef:v=>{const i=cursor++;return slots[i]??=({current:v})},useState:v=>{const i=cursor++;if(!(i in slots))slots[i]=typeof v==='function'?v():v;return[slots[i],v=>slots[i]=typeof v==='function'?v(slots[i]):v]},useEffect:(f,deps)=>{const i=cursor++;if(!slots[i]||!deps.every((d,j)=>Object.is(d,slots[i].deps[j]))){slots[i]?.cleanup?.();slots[i]={deps};effects.push(()=>slots[i].cleanup=f())}}},render(){ctx.active=r;cursor=0;value=fn();while(effects.length)effects.shift()();return value},get value(){return value},close(){for(const s of slots)s?.cleanup?.()}};return r;}
 const findButton=(tree,text)=>{if(!tree||typeof tree!=='object')return null;if(typeof tree.type==='function')return findButton(tree.type(tree.props),text);if(tree.type==='button'&&tree.props.children===text)return tree;for(const c of [tree.props?.children].flat(Infinity)){const f=findButton(c,text);if(f)return f}return null};
 const setup=async()=>{
  const calls=[];ctx.request=(path,body,options)=>{const d=deferred();calls.push({path,body,options,...d});return d.promise};
  const props={children:{props:{data:{courses:[]}}},owner:'synthetic',onExit(){}};
  const parent=runner(()=>{const x=ServerLibrary(props);if(x.type==='__provider')ctx.backend=x.props.value;return x});parent.render();calls[0].resolve(initial);await flush();parent.render();
  let course='M4';const player=runner(()=>useServerPlayer({courses:[]},course));player.render();calls[1].resolve(saved);await flush();parent.render();player.render();
  return{calls,parent,player,setCourse(id){course=id;player.render()},close(){player.close();parent.close()}};
 };
 const failStep=async(f)=>{
  f.player.value[1]({type:'START',phase:'learn'});const start=f.calls.length-1;
  for(let i=0;i<3;i++){f.calls[start+i].reject(error());await flush();if(i<2){const [id,t]=[...timers][0];timers.delete(id);t.fn();await flush();}}
  f.parent.render();f.player.render();assert.equal(f.player.value[2],true);return start;
 };
 await test('actual hooks: START failure → same-revision reload → START sends again, with queue/lock recovered',async()=>{
  const f=await setup();await failStep(f);const n=f.calls.length;findButton(f.parent.value,'Tải lại tiến độ').props.onClick();await flush();f.calls[n].resolve(initial);await flush();assert.equal(f.calls[n+1].body.action,'OPEN');f.calls[n+1].resolve(saved);await flush();f.parent.render();f.player.render();f.player.render();assert.equal(f.player.value[2],false);f.player.value[1]({type:'START',phase:'learn'});assert.equal(f.calls.length,n+3);assert.equal(f.calls.at(-1).body.action,'START');f.calls.at(-1).resolve({libraryV2:{sessions:{M4:{...record,revision:1}}}});await flush();f.close();
 });
 await test('actual hooks: manual retry resends the failed request id and unblocks the player',async()=>{
  const f=await setup(),first=await failStep(f),n=f.calls.length,id=f.calls[first].body.requestId;findButton(f.parent.value,'Thử lại').props.onClick();await flush();assert.equal(f.calls[n].body.requestId,id);f.calls[n].resolve({libraryV2:{sessions:{M4:{...record,revision:1}}}});await flush();f.parent.render();f.player.render();f.player.render();assert.equal(f.player.value[2],false);f.close();
 });
 await test('actual hooks: an old in-flight START failure cannot break the queue after switching course',async()=>{
  const f=await setup();f.player.value[1]({type:'START',phase:'learn'});const old=f.calls.at(-1);f.setCourse('C1');assert.equal(old.options.signal.aborted,true);f.calls.at(-1).resolve({libraryV2:{sessions:{C1:{...record,state:{...state,courseId:'C1'}}}}});await flush();old.reject(error());await flush();f.parent.render();f.player.render();f.player.render();assert.equal(f.player.value[2],false);const n=f.calls.length;f.player.value[1]({type:'START',phase:'learn'});assert.equal(f.calls.length,n+1);assert.equal(f.calls.at(-1).body.courseId,'C1');f.calls.at(-1).resolve({libraryV2:{sessions:{C1:{...record,revision:1,state:{...state,courseId:'C1'}}}}});await flush();f.close();
 });
 console.log(JSON.stringify({status:'PASS',checks,scope:'real retry/connection module and React player hooks; controlled transport; no production accounts'}));
})().catch(e=>{console.error(e);process.exitCode=1});
