const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
const root=path.join(__dirname,'..'),ctx={},settle=async()=>{for(let i=0;i<16;i++)await Promise.resolve();};
(async()=>{
 // Execute the real API wrapper too: abort is propagated to fetch, not merely ignored by the cache.
 const realApiBuild=await esbuild.build({stdin:{contents:`export * from './src/account/api';export * from './src/account/connectionDiagnostics';`,resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'api-platform',setup(b){b.onResolve({filter:/^react-native$|\/net\/serverUrl$/},a=>({path:a.path,namespace:'api-host'}));b.onLoad({filter:/.*/,namespace:'api-host'},a=>({loader:'js',contents:a.path==='react-native'?`export const Platform={OS:'ios'};`:`export const serverUrl=()=>"ws://127.0.0.1:1";`}));}}]});
 const apiBox={module:{exports:{}},console,AbortController,setTimeout,clearTimeout,window:{location:{protocol:'https:'}},fetch:(url,options)=>{ctx.realSignal=options.signal;return new Promise((resolve,reject)=>{ctx.realResolve=resolve;options.signal.addEventListener('abort',()=>reject(Object.assign(Error('aborted'),{name:'AbortError'})));});}};
 vm.runInNewContext(realApiBuild.outputFiles[0].text,apiBox);const controller=new AbortController(),request=apiBox.module.exports.api('me',undefined,{signal:controller.signal});controller.abort();await assert.rejects(request,e=>e.name==='AbortError');assert(ctx.realSignal.aborted);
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
 console.log('PASS native API deadlines, cancellation, HTTP/transport/body errors and bounded connection diagnostics.');
})().catch(e=>{console.error(e);process.exitCode=1});
