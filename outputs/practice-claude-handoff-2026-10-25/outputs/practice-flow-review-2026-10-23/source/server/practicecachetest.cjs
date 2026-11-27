const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..'),ctx={storage:new Map(),calls:[],writes:0,hooks:{},listeners:{},timers:new Map()},fixture=owner=>({version:1,account:owner,knownModes:['sprint'],suggestions:[{mode:'sprint',skill:'C7',n:10,correct:7,wrong:2,skipped:1,timedOut:0,unclassified:0,latest:1000000,source:'questions'}]});let time=1000000,id=0;
 ctx.request=(p,body,options)=>new Promise((resolve,reject)=>{const r={body,options,resolve,reject};ctx.calls.push(r);options.signal.addEventListener('abort',()=>reject(Object.assign(Error('cancelled'),{name:'AbortError'})));});
 const build=await esbuild.build({stdin:{contents:`export * from './src/practice/historyCache';export * from './src/practice/usePracticePreload';export * from './src/practice/storage';`,resolveDir:root,loader:'ts'},write:false,bundle:true,platform:'node',format:'cjs',plugins:[{name:'boundaries',setup(b){
  b.onResolve({filter:/\/account\/track$/},a=>({path:a.path,namespace:'no-track'}));b.onLoad({filter:/.*/,namespace:'no-track'},()=>({loader:'js',contents:`export const trackPractice=()=>{},flushTracking=async()=>{};`}));
  b.onResolve({filter:/\/account\/api$|^@react-native-async-storage\/async-storage$|^react$|^react-native$/},a=>({path:a.path,namespace:'host'}));
  b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:a.path.endsWith('/api')?`export const api=(...a)=>__ctx.request(...a);`:a.path==='react'?`export const useEffect=(...args)=>__ctx.hooks.useEffect(...args);`:a.path==='react-native'?`export const AppState={addEventListener:(name,fn)=>{__ctx.listeners.app=fn;return {remove:()=>delete __ctx.listeners.app}}};`:`export default {getItem:async k=>__ctx.storage.get(k)??null,setItem:async(k,v)=>{__ctx.writes++;__ctx.storage.set(k,v)},removeItem:async k=>__ctx.storage.delete(k)};`}));
 }}]});
 class TestDate extends Date{static now(){return time;}}const box={module:{exports:{}},__ctx:ctx,console,AbortController,Date:TestDate,Math,setTimeout:(fn,ms)=>{ctx.timers.set(++id,{fn,at:time+ms});return id},clearTimeout:id=>ctx.timers.delete(id),navigator:{connection:{}},document:{hidden:false,addEventListener:(n,fn)=>ctx.listeners[n]=fn,removeEventListener:n=>delete ctx.listeners[n]}};vm.runInNewContext(build.outputFiles[0].text,box);const api=box.module.exports;
 const settle=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
 let p=api.fetchHistory('a'),same=api.fetchHistory('a');assert.equal(p,same,'simultaneous opens share one network request');assert.equal(ctx.calls.length,1);ctx.calls[0].resolve(fixture('a'));await p;await settle();assert.equal(api.peekHistory('a').account,'a');await api.fetchHistory('a');assert.equal(ctx.calls.length,1,'five-minute fresh cache avoids network');
 api.clearHistorySession();assert(!api.peekHistory('a'));await api.restoreHistory('a');assert.equal(api.peekHistory('a').account,'a','cold reload restores small owner cache');assert(!await api.restoreHistory('b'));
 time+=300001;p=api.fetchHistory('a');assert.equal(ctx.calls.length,2);api.cancelHistoryRequests();await assert.rejects(p);assert.equal(ctx.calls[1].options.signal.aborted,true);assert.equal(api.peekHistory('a').account,'a','cancel leaves the last safe cached data');
 p=api.fetchHistory('old',true);api.clearHistorySession();ctx.calls.at(-1).resolve(fixture('old'));await assert.rejects(p);assert(!api.peekHistory('old'),'late response cannot restore data after logout');
 p=api.fetchHistory('a',true);ctx.calls.at(-1).resolve(fixture('b'));await assert.rejects(p);assert(!api.peekHistory('a'),'server owner mismatch is rejected');
 p=api.fetchHistory(null);ctx.calls.at(-1).resolve(fixture(null));await p;await settle();assert(![...ctx.storage.keys()].some(k=>k.endsWith(':null')),'guest history is never persisted');await api.forgetHistory('a');assert(!ctx.storage.has('practice:history:v1:a'));
 ctx.storage.set('practice:history:v1:oversize',' '.repeat(16001));assert(!await api.restoreHistory('oversize'));
 // Real preload hook: identity/menu gating, one delayed request, visibility and constrained-network skips.
 let slots=[],cursor=0;ctx.hooks.useEffect=(fn,deps)=>{const i=cursor++;if(!slots[i]||!deps.every((v,j)=>v===slots[i].deps[j])){slots[i]?.cleanup?.();slots[i]={deps,cleanup:fn()};}};
 const render=(enabled,busy)=>{cursor=0;api.usePracticePreload('preload',enabled,busy);};const advance=async ms=>{time+=ms;for(const[id,t]of [...ctx.timers])if(t.at<=time){ctx.timers.delete(id);t.fn();}await settle();};
 let n=ctx.calls.length;render(false,false);await advance(2000);assert.equal(ctx.calls.length,n);render(true,false);await advance(1199);assert.equal(ctx.calls.length,n);await advance(1);assert.equal(ctx.calls.length,n+1);render(false,true);assert(ctx.calls.at(-1).options.signal.aborted);await settle();
 box.navigator.connection.saveData=true;render(true,false);await advance(2000);assert.equal(ctx.calls.length,n+1);render(false,false);box.navigator.connection.saveData=false;box.document.hidden=true;render(true,false);await advance(2000);assert.equal(ctx.calls.length,n+1);box.document.hidden=false;ctx.listeners.visibilitychange();await advance(1200);assert.equal(ctx.calls.length,n+2);render(false,true);await settle();
 for(const s of slots)s?.cleanup?.();api.clearHistorySession();
 // Execute the real API wrapper too: abort is propagated to fetch, not merely ignored by the cache.
 const realApiBuild=await esbuild.build({stdin:{contents:`export * from './src/account/api';export * from './src/account/connectionDiagnostics';`,resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'api-platform',setup(b){b.onResolve({filter:/^react-native$|\/net\/serverUrl$/},a=>({path:a.path,namespace:'api-host'}));b.onLoad({filter:/.*/,namespace:'api-host'},a=>({loader:'js',contents:a.path==='react-native'?`export const Platform={OS:'web'};`:`export const serverUrl=()=>"ws://127.0.0.1:1";`}));}}]});
 const apiBox={module:{exports:{}},console,AbortController,setTimeout,clearTimeout,window:{location:{protocol:'https:'}},fetch:(url,options)=>{ctx.realSignal=options.signal;return new Promise((resolve,reject)=>{ctx.realResolve=resolve;options.signal.addEventListener('abort',()=>reject(Object.assign(Error('aborted'),{name:'AbortError'})));});}};
 vm.runInNewContext(realApiBuild.outputFiles[0].text,apiBox);const controller=new AbortController(),request=apiBox.module.exports.api('practice/history',{account:'a'},{signal:controller.signal});controller.abort();await assert.rejects(request,e=>e.name==='AbortError');assert(ctx.realSignal.aborted);
 // Non-JSON gateway failures retain their status instead of masquerading as a JSON parsing error.
 apiBox.fetch=async()=>({ok:false,status:502,json:async()=>{throw new SyntaxError('HTML gateway page')}});
 await assert.rejects(apiBox.module.exports.api('me'),e=>e.status===502&&e.message==='Không thể kết nối server.');
 apiBox.fetch=async()=>({ok:false,status:401,json:async()=>({error:'Bạn cần đăng nhập.'})});
 await assert.rejects(apiBox.module.exports.api('me'),e=>e.status===401&&e.message==='Bạn cần đăng nhập.');
 apiBox.fetch=async()=>({ok:true,status:200,json:async()=>({user:null,records:[]})});
 assert.equal((await apiBox.module.exports.api('me')).user,null);
 // The deadline is independent of fetch/JSON honoring AbortController (e.g. a stalled transport).
 const deadlineTimers=new Map();let deadlineId=0;
 apiBox.setTimeout=(fn,ms)=>{deadlineTimers.set(++deadlineId,{fn,ms});return deadlineId};apiBox.clearTimeout=id=>deadlineTimers.delete(id);
 for(const stalled of ['fetch','body']){
  apiBox.fetch=stalled==='fetch'?()=>new Promise(()=>{}):async()=>({ok:true,status:200,json:()=>new Promise(()=>{})});
  const pending=apiBox.module.exports.api('me',undefined,{timeoutMs:8000});await settle();
  assert.equal(deadlineTimers.size,1);assert.equal([...deadlineTimers.values()][0].ms,8000);
  [...deadlineTimers.values()][0].fn();await assert.rejects(pending,e=>e.code==='API_TIMEOUT');assert.equal(deadlineTimers.size,0);
 }
 apiBox.fetch=()=>new Promise(()=>{});const external=new AbortController();
 const cancelled=apiBox.module.exports.api('me',undefined,{signal:external.signal});external.abort();
 await assert.rejects(cancelled,e=>e.name==='AbortError');assert.equal(deadlineTimers.size,0);
 apiBox.fetch=async()=>({ok:true,status:200,json:async()=>{throw new SyntaxError('bad JSON')}});
 await assert.rejects(apiBox.module.exports.api('me'),e=>e.code==='API_RESPONSE');assert.equal(deadlineTimers.size,0);
 apiBox.fetch=async()=>{throw new TypeError('fetch failed')};
 await assert.rejects(apiBox.module.exports.api('me'),e=>e.code==='API_TRANSPORT');assert.equal(deadlineTimers.size,0);
 // Failure details survive for correlation; the next request carries only sanitized timing fields.
 const realApi=apiBox.module.exports,detail=realApi.lastConnectionDiagnostic();assert.equal(detail.outcome,'API_TRANSPORT');assert.equal(detail.phase,'headers');assert.match(detail.id,/^c[a-z0-9-]+$/);
 let requestHeaders;apiBox.fetch=async(url,options)=>{requestHeaders=options.headers;return{ok:true,status:200,headers:{get:()=> 'session;dur=0.2, records;dur=1.2, total;dur=2'},json:async()=>({user:null,records:[]})};};
 await realApi.api('me');const previous=JSON.parse(requestHeaders['X-Nham-Previous-Request']);assert.equal(previous.id,detail.id);assert.deepEqual(Object.keys(previous).sort(),['at','elapsedMs','id','outcome','phase']);assert.equal(realApi.lastConnectionDiagnostic().outcome,'ok');assert.match(realApi.lastConnectionDiagnostic().serverTiming,/records/);
 await realApi.api('me');assert.equal(requestHeaders['X-Nham-Previous-Request'],undefined,'successful recovery stops repeating the old failure');
 console.log('PASS history cache/preload: shared inflight requests, TTL, cold persisted account cache, owner isolation, logout/late response/abort, deletion, guest non-persistence, payload limit, identity/menu delay, hidden/save-data gates, busy-game cancellation.');
})().catch(e=>{console.error(e);process.exitCode=1});
