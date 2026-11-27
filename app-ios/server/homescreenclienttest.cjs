const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..');
 const built=await esbuild.build({entryPoints:[path.join(root,'src/account/homescreen.ts')],bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'homescreen-host',setup(b){
  b.onResolve({filter:/^react-native$|^@react-native-async-storage\/async-storage$|^\.\/(api|track|browserEscape)$/},a=>({path:a.path,namespace:'hs'}));
  b.onLoad({filter:/.*/,namespace:'hs'},a=>({loader:'js',contents:a.path==='react-native'?`export const Platform={OS:__ctx.os};`:a.path.endsWith('api')?`export class ApiError extends Error {constructor(message,status){super(message);this.status=status}};export const api=(...a)=>__ctx.api(...a);`:a.path.endsWith('track')?`export const trackEngagement=(...a)=>__ctx.events.push(a),trackingSession=()=> 'c'.repeat(32),visitorId=async()=>'b'.repeat(32),flushTrackingForNavigation=async()=>{};`:a.path.endsWith('browserEscape')?`export const snapshotGuest=async()=>{if(__ctx.overflow)throw Error('handoff_payload');return Object.fromEntries([...__ctx.rows].filter(([k])=>k.startsWith('pb:')));};`:`export default __ctx.storage;`}));
 }}]});
 function fixture(options={}){
  const ctx={os:'web',href:'https://stage.example/?link=campaign&arrival=abc',rows:new Map(),local:new Map(),session:new Map(),navigation:[],calls:[],events:[],failCount:0,...options};
  const localStorage={getItem:k=>ctx.local.get(k)??null,setItem:(k,v)=>ctx.local.set(k,v),removeItem:k=>ctx.local.delete(k)};
  ctx.storage={getItem:async k=>ctx.rows.get(k)??null,setItem:async(k,v)=>ctx.rows.set(k,v),removeItem:async k=>ctx.rows.delete(k),multiSet:async rows=>{for(const[k,v]of rows){ctx.rows.set(k,v);if(ctx.failMerge){ctx.failMerge=false;throw Error('storage');}}}};
  ctx.api=async(path,data)=>{ctx.calls.push({path,data});if(ctx.failCount-->0||ctx.network)throw Error('network');if(path==='homescreen/create')return {code:'a'.repeat(32),expires:Date.now()+30*86400000};if(path==='homescreen/redeem')return {snapshot:{'pb:s7:sprint':'42000'}};return {installed:!!ctx.installed};};
  const location={reload:()=>{ctx.navigation.push(ctx.href);},get href(){return ctx.href}},history={state:{kept:true},replaceState:(state,title,href)=>{assert(state.kept);ctx.href=href;}};
  const document={hidden:false,addEventListener:(type,fn)=>{ctx.documentListeners??={};ctx.documentListeners[type]=fn;},querySelector:()=>ctx.manifest??=( {href:'/manifest.webmanifest'})};
  const sandbox={module:{exports:{}},exports:{},__ctx:ctx,console,URL,URLSearchParams,TextEncoder,Date,Set,Map,Promise,localStorage,sessionStorage:{getItem:k=>ctx.session.get(k)??null,setItem:(k,v)=>ctx.session.set(k,v),removeItem:k=>ctx.session.delete(k)},location,history,document,setTimeout:fn=>{queueMicrotask(fn);return 0;},clearTimeout(){},navigator:{userAgent:ctx.ua??'Mozilla iPhone Version/26.0 Safari/605.1',platform:'iPhone',maxTouchPoints:5},window:{addEventListener:(type,fn)=>{ctx.windowListeners??={};ctx.windowListeners[type]=fn;},matchMedia:q=>({matches:!!ctx.standalone&&q.includes('display-mode')}),localStorage}};
  vm.runInNewContext(built.outputFiles[0].text,sandbox);return {ctx,f:sandbox.module.exports};
 }
 const key='homescreen:state:v1';
 const first=fixture();first.f.completeHomescreenRound('one');assert(!first.f.claimHomescreenPrompt('safari'));
 first.f.completeHomescreenRound('two');assert.equal(first.ctx.events.filter(e=>e[2].action==='card_eligible').length,1);
 assert(first.f.claimHomescreenPrompt('safari'));
 const reopened=fixture({local:first.ctx.local});reopened.f.completeHomescreenRound('three');
 assert(!reopened.f.claimHomescreenPrompt('safari'));assert.equal(reopened.ctx.events.filter(e=>e[2].action==='sheet_suppressed'&&e[2].skipReason==='prompted').length,1);reopened.f.completeHomescreenRound('four');assert.equal(reopened.ctx.events.filter(e=>e[2].action==='sheet_suppressed').length,1);
 const legacy=fixture({local:new Map([[key,JSON.stringify({completed:2,later:1})]])});
 assert(!legacy.f.claimHomescreenPrompt('safari'));assert(legacy.f.installState().prompted);
 let {ctx,f}=fixture();await f.startHomescreen();ctx.calls=[];
 ctx.installed=true;ctx.windowListeners.focus();for(let i=0;i<8;i++)await Promise.resolve();assert(f.installState().installed);ctx.installed=false;ctx.calls=[];

 f.completeHomescreenRound('one');f.completeHomescreenRound('one');f.completeHomescreenRound('two');assert.equal(f.installState().completed,2);f.laterHomescreen();f.laterHomescreen();assert.equal(f.installState().later,2);f.closeHomescreenCard();assert(f.installState().closed);
 ctx.failCount=2;await f.prepareHomescreen();assert.equal(ctx.calls.length,3);assert.equal(new URL(ctx.href).searchParams.get('arrival'),'abc');assert.equal(new URL(ctx.href).searchParams.get('hs'),'a'.repeat(32));assert.equal(ctx.manifest,undefined,'Safari leaves launch URL unspecified for current-page installation');
 ctx.href+='#campaign';const cap={code:'a'.repeat(32),expires:Date.now()+86400000};assert(f.reloadForHomescreen(cap,'sheet'));assert.equal(ctx.navigation.length,1);assert.equal(new URL(ctx.navigation[0]).searchParams.get('arrival'),'abc');assert.equal(new URL(ctx.navigation[0]).hash,'#campaign');
 const resume=f.consumeInstallResume();assert.equal(resume.code,cap.code);assert.equal(resume.source,'sheet');assert.equal(f.consumeInstallResume(),null);ctx.calls=[];await f.confirmInstallResume(resume);assert.equal(ctx.calls.length,1);assert.equal(ctx.calls[0].path,'homescreen/ready');assert.equal(ctx.navigation.length,1,'confirmation must not reload again');
 ctx.rows.set('pb:s7:sprint','39000');ctx.calls=[];ctx.network=true;await f.refreshHomescreenSnapshot();assert(ctx.events.some(e=>e[2].action==='snapshot_refresh_failed'));ctx.network=false;await f.refreshHomescreenSnapshot();assert.equal(ctx.calls.at(-1).data.snapshot['pb:s7:sprint'],'39000');
 ({ctx,f}=fixture({ua:'Mozilla Android Chrome/139 Safari/537'}));await f.prepareHomescreen();assert(ctx.manifest.href.includes('hs%3D'));assert.equal(f.reloadForHomescreen({code:'a'.repeat(32),expires:Date.now()+10000},'card'),false);assert.equal(ctx.navigation.length,0);
 ({ctx,f}=fixture({overflow:true}));await assert.rejects(f.prepareHomescreen(),/handoff_payload/);assert.equal(ctx.calls.length,0);
 ({ctx,f}=fixture({standalone:true,href:'https://stage.example/?hs='+ 'b'.repeat(32)+'&arrival=x',failMerge:true}));await f.startHomescreen();assert(!f.standaloneArrival.ok);assert(ctx.rows.has('homescreen:receipt:v1'));assert.equal(ctx.calls.length,1);
 // A fresh runtime retries its durable receipt locally, without spending the one-use code twice.
 const prior=ctx;({ctx,f}=fixture({standalone:true,href:prior.href,rows:prior.rows,local:prior.local}));await f.startHomescreen();assert(f.standaloneArrival.ok);assert.equal(ctx.calls.length,0);assert.equal(ctx.rows.get('pb:s7:sprint'),'42000');assert(!ctx.rows.has('homescreen:receipt:v1'));assert.equal(new URL(ctx.href).searchParams.get('hs'),null);
 ({ctx,f}=fixture({standalone:true}));await f.startHomescreen();assert.equal(f.standaloneArrival.reason,'missing');assert(ctx.events.some(e=>e[2].action==='standalone_restore_failed'));
 ({ctx,f}=fixture({standalone:true,ua:'Mozilla Android Chrome/139 Safari/537',rows:new Map([['pb:s7:sprint','38000']])}));await f.startHomescreen();assert(f.standaloneArrival.ok);assert.equal(ctx.rows.get('pb:s7:sprint'),'38000');
 ({ctx,f}=fixture({os:'ios'}));await f.startHomescreen();await f.refreshHomescreenSnapshot();assert.equal(ctx.calls.length,0);
 console.log('PASS homescreen client: browser-local count/dedupe, two laters, permanent hide, three retries/query/manifest, overflow, silent refresh retry, interrupted receipt/one redemption, missing code warning, Android shared storage model, native guard');
})().catch(e=>{console.error(e);process.exitCode=1;});
