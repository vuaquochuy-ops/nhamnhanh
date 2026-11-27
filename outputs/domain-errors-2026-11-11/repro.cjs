// Run production source with controlled response loss; no network or player data.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'../../work/production-batch-20261110');
const ts=require(path.join(root,'node_modules/typescript'));
class Mem {m=new Map();get length(){return this.m.size}key(i){return [...this.m.keys()][i]??null}getItem(k){return this.m.get(k)??null}setItem(k,v){this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}}
const wait=()=>new Promise(r=>setTimeout(r,0));
function load(p,req){const out={exports:{}};vm.runInNewContext(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports:out.exports,module:out,require:req,setTimeout,clearTimeout,Date,Response,Blob,DecompressionStream,atob,console});return out.exports}
(async()=>{
 const html=fs.readFileSync(path.join(root,'public/index.html'),'utf8'),gate=html.match(/<script>\s*(\/\/ "Người gác cổng"[\s\S]*?)<\/script>/)[1];
 const s=new Mem();s.setItem('visitor:v1','synthetic');s.setItem('history','x'.repeat(70000));let acceptUpload;const timers=[],replaced=[];
 const fetch=async u=>u.endsWith('/create')?{ok:true,json:async()=>({code:'C'.repeat(32),upload:true})}:new Promise(r=>acceptUpload=()=>r({ok:true,json:async()=>({ok:true})}));
 const w={Promise,URLSearchParams,fetch,localStorage:s,matchMedia:()=>({matches:false})};
 vm.runInNewContext(gate,{window:w,location:{hostname:'nham-nhanh.vercel.app',pathname:'/',search:'',hash:'',replace:u=>replaced.push(u)},navigator:{},history:{state:null},document:{createElement:()=>({}),head:{appendChild(){}}},fetch,Promise,URLSearchParams,JSON,Date,setTimeout:fn=>{timers.push(fn);return timers.length},clearTimeout(){}});
 await wait();assert(acceptUpload);timers[0]();await w.__nhamDomainMove;acceptUpload();await wait();await wait();assert.equal(replaced.length,0);assert.equal(JSON.parse(s.getItem('domain-move:report')).reason,'timeout');
 console.log('PASS: upload finishes after deadline; source stays behind and records timeout despite successful upload.');
 const escape=load(path.join(root,'src/engine/escapeFlow.ts'),require),arrival=load(path.join(root,'src/net/domainArrival.ts'),()=>escape);
 const store=new Mem(),session=new Mem();let consumed=false,skCalls=0;
 const fetcher=async(u,i)=>{if(u.endsWith('/redeem'))return {ok:true,status:200,json:async()=>({sk:'S'.repeat(32)})};skCalls++;if(!consumed){consumed=true;throw Error('response lost after server consumed sk')}return {ok:false,status:410,json:async()=>({})}};
 const result=await arrival.redeemMove('C'.repeat(32),store,session,fetcher,async()=>{},()=>Date.now(),{attemptMs:4000,budgetMs:4000});assert.equal(result,'failed');assert(skCalls>1);assert.equal(store.getItem('visitor:v1'),null);const pending=JSON.parse(store.getItem(arrival.MOVE_PENDING));assert.equal(pending.code,'C'.repeat(32));assert.equal(pending.sk,undefined);
 console.log('PASS: snapshot response lost after one-time read; retries cannot recover; pending stores consumed code without sk.');
 console.log('These controlled reproductions prove code behavior, not the transport cause of the three observed events.');
})().catch(e=>{console.error(e);process.exitCode=1});
