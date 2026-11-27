const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const root=path.join(__dirname,'..');
const flush=async()=>{for(let i=0;i<40;i++)await Promise.resolve()};
(async()=>{
 const build=await esbuild.build({entryPoints:[path.join(root,'src/training/library/useLibraryTelemetry.ts')],bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'lifecycle',setup(b){
  b.onResolve({filter:/^react$|\/account\/track$/},a=>({path:a.path,namespace:'host'}));
  b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:a.path==='react'?`export const useMemo=f=>f(),useRef=()=>({current:host.root}),useEffect=f=>host.effects.push(f);`:`export const trackLibrary=(p,owner)=>host.events.push({p,owner}),telemetryContext=()=>host.identity.promise,flushTracking=async()=>{host.flushes++};`}));
 }}]});
 let time=0,timers=new Map(),n=0,intervals=new Set(),events=[],effects=[],cleanup;
 let identify;const identity={promise:new Promise(r=>identify=r)};
 const listeners=new Map(),nodeListeners=new Map(),cards=[];
 const rootNode={querySelectorAll:()=>cards,addEventListener:(k,f)=>nodeListeners.set(k,f),removeEventListener:k=>nodeListeners.delete(k)};
 const host={events,effects,root:rootNode,identity,flushes:0,observers:[],mutations:[]};
 class Observer{constructor(fn){this.fn=fn;this.targets=new Set();host.observers.push(this)}observe(el){this.targets.add(el)}disconnect(){this.targets.clear()}}
 class Mutation{constructor(fn){host.mutations.push(fn)}observe(){}disconnect(){}}
 const doc={hidden:false,addEventListener:(k,f)=>listeners.set(k,f),removeEventListener:k=>listeners.delete(k)};
 const sandbox={module:{exports:{}},host,console,performance:{now:()=>time},document:doc,window:{addEventListener:(k,f)=>listeners.set(k,f),removeEventListener:k=>listeners.delete(k)},IntersectionObserver:Observer,MutationObserver:Mutation,
  setTimeout:(f,ms)=>{const id=++n;timers.set(id,{f,at:time+ms});return id;},clearTimeout:id=>timers.delete(id),setInterval:f=>{intervals.add(f);return f},clearInterval:f=>intervals.delete(f)};
 vm.runInNewContext(build.outputFiles[0].text,sandbox);const hook=sandbox.module.exports.useLibraryTelemetry;
 const m=hook('owner-a','menu');for(const f of effects.splice(0))cleanup=f();await flush();
 assert.equal(events[0].p.action,'open');assert.equal(events[0].owner,'owner-a');
 identify({visitor:'a'.repeat(32)});await flush();assert.equal(m.meter.identity().visitor,'a'.repeat(32));
 const card={isConnected:true,dataset:{measureCourse:'S3',measureOrigin:'free',measurePosition:'2'}};cards.push(card);host.mutations[0]();assert(host.observers[0].targets.has(card));
 const io=(ratio)=>host.observers[0].fn([{target:card,isIntersecting:ratio>0,intersectionRatio:ratio}]);
 const advance=ms=>{time+=ms;for(const [id,t] of [...timers])if(t.at<=time){timers.delete(id);t.f()}};
 io(.4);advance(1500);assert.equal(events.filter(e=>e.p.action==='cards').length,0);
 io(.8);advance(500);io(0);advance(1000);assert.equal(events.filter(e=>e.p.action==='cards').length,0,'brief appearance is not exposure');
 io(.8);advance(300);io(.8);advance(200);doc.hidden=true;listeners.get('visibilitychange')();advance(2000);doc.hidden=false;listeners.get('visibilitychange')();io(.8);advance(500);io(.8);advance(500);
 assert.equal(events.filter(e=>e.p.action==='cards').length,1);io(.8);advance(1000);assert.equal(events.filter(e=>e.p.action==='cards').length,1,'one exposure per visit/course/origin');
 m.meter.update({page:'run',phase:'exam',course:'S3',running:true});nodeListeners.get('keydown')({isTrusted:true,type:'keydown',key:'1'});assert.equal(events.filter(e=>e.p.action==='first_input').length,0,'raw keyboard event is not accepted input');
 m.meter.interact(true);m.meter.interact(true);assert.equal(events.filter(e=>e.p.action==='first_input').length,1);
 for(const f of intervals)f();assert(events.some(e=>e.p.action==='checkpoint'));
 listeners.get('pagehide')({persisted:true});assert.equal(events.filter(e=>e.p.action==='exit').length,0);listeners.get('pageshow')({persisted:true});
 const count=events.length;cleanup();assert.equal(events.length,count+1);assert.equal(events.at(-1).p.action,'exit');assert.equal(listeners.size,0);assert.equal(nodeListeners.size,0);assert.equal(intervals.size,0);assert.equal(timers.size,0);
 m.meter.event('error');m.meter.interact(true);assert.equal(events.length,count+1,'late owner callbacks cannot emit after disposal');
 console.log('PASS actual hook lifecycle: exposure duration/visibility/dedupe, accepted input, checkpoints, bfcache, cleanup and owner isolation');

 const store=new Map(),sent=[],ctx={store,sent,offline:true};
 const queue=await esbuild.build({entryPoints:[path.join(root,'src/account/track.ts')],bundle:true,write:false,platform:'node',format:'cjs',plugins:[require('./analyticsConsentTestMock.cjs'),require('./localizationLegacyMock.cjs'),{name:'queue',setup(b){
  b.onResolve({filter:/^(react-native|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'queue'}));
  b.onResolve({filter:/^(\.\/api|\.\.\/keyboardLayout)$/},a=>a.importer.endsWith('/account/track.ts')?{path:a.path,namespace:'queue'}:null);
  b.onLoad({filter:/.*/,namespace:'queue'},a=>({loader:'js',contents:a.path==='react-native'?`export const Platform={OS:'web'},AppState={addEventListener:()=>({remove(){}})};`:a.path==='./api'?`export class ApiError extends Error{constructor(m,s){super(m);this.status=s}};export async function api(p,b){if(__ctx.offline)throw new ApiError('offline',503);__ctx.sent.push(...b.events);return {}};`:a.path==='../keyboardLayout'?`export const getKeyboardLayout=()=>'phone';`:`export default {getItem:async k=>__ctx.store.get(k)??null,setItem:async(k,v)=>{__ctx.store.set(k,v)},removeItem:async k=>{__ctx.store.delete(k)}};`}));
 }}]});
 const box={module:{exports:{}},__ctx:ctx,console,Date,AbortController,setTimeout,clearTimeout,URLSearchParams,document:{hidden:false},window:{innerWidth:1200,location:{search:''}},navigator:{userAgent:'Safari'}};
 vm.runInNewContext(queue.outputFiles[0].text,box);const a=box.module.exports;
 a.setTrackingAccount(null);const payload={version:'practice-library-measure-v1',visit:'a'.repeat(32),seq:1,action:'checkpoint',activeMs:1000,typed:'secret'};
 a.trackLibrary(payload,null);await a.flushTracking();assert(sent.length===0);const saved=JSON.parse(store.get('tracking:queue:v2'));assert(saved.some(x=>x.type==='library_flow'));assert(!JSON.stringify(saved).includes('secret'));
 a.setTrackingAccount('new-user');ctx.offline=false;await a.flushTracking();const e=sent.find(x=>x.type==='library_flow');assert.equal(e.account,null);assert.equal(e.play,null);assert(!sent.some(x=>x.type==='start'||x.type==='finish'));assert.equal(JSON.parse(store.get('tracking:queue:v2')).length,0);
 console.log('PASS actual persistent queue: offline storage, retry drain, sanitized fields, captured guest owner and no ranked events');
})().catch(e=>{console.error(e);process.exitCode=1});
