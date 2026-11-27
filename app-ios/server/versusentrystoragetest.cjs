const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const KEY='versus:waiting-session:v1',token='a'.repeat(64),other='b'.repeat(64);
const settle=async()=>{for(let i=0;i<40;i++)await Promise.resolve();};
(async()=>{
 const build=await esbuild.build({entryPoints:[path.join(__dirname,'../src/net/versusEntrySession.ts')],bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'storage-host',setup(b){
  b.onResolve({filter:/^(react-native|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'host'}));
  b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:a.path==='react-native'?`export const Platform={OS:__ctx.platform};`:`export default {getItem:k=>__ctx.read(k),setItem:(k,v)=>__ctx.write(k,v),removeItem:k=>__ctx.remove(k)};`}));
 }}]});
 function fixture(raw=null,platform='ios'){
  const store=new Map(raw?[[KEY,raw]]:[]),calls=[];
  const ctx={platform,read:async k=>{calls.push('read');return store.get(k)??null;},write:async(k,v)=>{calls.push('write');store.set(k,v);},remove:async k=>{calls.push('remove');store.delete(k);}};
  const box={__ctx:ctx,module:{exports:{}},Promise,Date,Set};box.window=box;
  if(platform==='web')box.sessionStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
  vm.runInNewContext(build.outputFiles[0].text,box);
  return{ctx,store,calls,api:box.module.exports};
 }
 const raw=JSON.stringify({token,code:'123456',at:Date.now()});
 let f=fixture(raw);assert.equal(f.api.readEntrySession().token,'');await f.api.loadEntrySession();assert.equal(f.api.readEntrySession().token,token);
 f.api.saveEntrySession({token:other,code:'654321'});await f.api.loadEntrySession();assert.equal(f.api.readEntrySession().token,other,'A pending disk write cannot regress the in-memory session');assert.equal(f.calls.filter(x=>x==='read').length,1);await settle();assert.equal(JSON.parse(f.store.get(KEY)).token,other);
 // A cold read resolving after explicit cancel must never restore the previous session.
 f=fixture(raw);let resolveRead;f.ctx.read=()=>new Promise(r=>resolveRead=r);const reading=f.api.loadEntrySession();f.api.invalidateEntrySession();resolveRead(raw);assert.equal((await reading).token,'');await settle();assert(!f.store.has(KEY));
 // Clear is serialized after a delayed write, so logout cannot be undone by that old save.
 f=fixture();let release;const blocked=new Promise(r=>release=r);f.ctx.write=async(k,v)=>{await blocked;f.store.set(k,v);};
 f.api.saveEntrySession({token,code:'123456'});await settle();let resets=0;const unsubscribe=f.api.onEntrySessionInvalidated(()=>resets++);
 f.api.invalidateEntrySession();assert.equal(resets,1);assert.equal(f.api.readEntrySession().token,'');release();await settle();assert(!f.store.has(KEY));unsubscribe();f.api.invalidateEntrySession();assert.equal(resets,1);
 // A failed disk operation still preserves the current process's cancellation boundary.
 f=fixture();f.ctx.write=async()=>{throw Error('disk');};f.ctx.remove=async()=>{throw Error('disk');};f.api.saveEntrySession({token,code:'123456'});await settle();assert.equal(f.api.readEntrySession().token,token);f.api.invalidateEntrySession();await settle();assert.equal((await f.api.loadEntrySession()).token,'');
 for(const bad of ['null','{','x'.repeat(513),JSON.stringify({token,code:'123456'}),JSON.stringify({token,at:Date.now()-86400001}),JSON.stringify({token,at:Date.now()+120000}),JSON.stringify({token:123,at:Date.now()})]){
  f=fixture(bad);assert.equal((await f.api.loadEntrySession()).token,'');
 }
 f=fixture(raw,'web');assert.equal(f.api.readEntrySession().token,token);f.api.invalidateEntrySession();assert(!f.store.has(KEY));
 console.log('PASS real entry storage: native restore, current-session precedence, late reads, serialized logout, disk failures, invalid/expired input and tab-scoped web storage.');
})().catch(e=>{console.error(e);process.exitCode=1;});
