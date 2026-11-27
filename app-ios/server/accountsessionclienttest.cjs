// Exercise the actual provider with controlled network/storage timing; no production accounts.
const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
const root=path.join(__dirname,'..');
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return{promise,resolve,reject}};
const guest={user:null,records:[]},member={user:{id:'test-a',name:'Test',username:'test'},records:[]};
(async()=>{
 const build=await esbuild.build({entryPoints:[path.join(root,'src/account/AccountProvider.tsx')],write:false,bundle:true,platform:'node',format:'cjs',jsx:'automatic',plugins:[{name:'provider-boundaries',setup(b){
  b.onResolve({filter:/^(react|react\/jsx-runtime|react-native|@react-native-async-storage\/async-storage)$|^\.\/api$|^\.\/runQueue$|^\.\/track$|^\.\/sendRun$|\.\.\/(practice|i18n)\//},a=>({path:a.path,namespace:'host'}));
  b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:a.path==='react'?`export const {useState,useRef,useEffect}=__ctx.hooks;export const createContext=()=>({Provider:props=>{__ctx.value=props.value;return null}}),useContext=()=>__ctx.value;`:a.path==='react/jsx-runtime'?`export const jsx=(type,props)=>type(props),jsxs=jsx;`:a.path==='react-native'?`export const Platform={OS:__ctx.platform},AppState={addEventListener:(name,fn)=>{__ctx.listeners.active=fn;return {remove(){}}}};`:a.path==='./api'?`export class ApiError extends Error{constructor(message,status){super(message);this.status=status}};export const api=(...args)=>__ctx.request(...args);`:a.path==='./runQueue'?`export class RunQueue{migrate(){return __ctx.migration.promise}async list(){return __ctx.rows}async put(row){__ctx.rows.push(row)}async flush(...args){__ctx.flushes.push(args);return __ctx.flush(...args)}async bindGuestRowsToOwner(userId){for(const row of __ctx.rows)if(row.userId===null)row.userId=userId}async forgetOwner(){}}`:a.path.includes('i18n')?`export const useLanguage=()=>({pending:false}),languageState=()=>({revision:0}),bindAccountLanguage=()=>{},confirmAccountLanguage=()=>{},forgetAccountLanguage=async()=>{};`:a.path.includes('telemetry')?`export const forgetPracticeTransfer=async()=>{};`:a.path.includes('historyCache')?`export const clearHistorySession=()=>{},forgetHistory=async()=>{};`:a.path==='@react-native-async-storage/async-storage'?`export default {getItem:async k=>__ctx.storage.get(k)??null,setItem:async(k,v)=>__ctx.storage.set(k,v),removeItem:async k=>__ctx.storage.delete(k),getAllKeys:async()=>[...__ctx.storage.keys()],multiRemove:async keys=>keys.forEach(k=>__ctx.storage.delete(k)),multiSet:async pairs=>pairs.forEach(([k,v])=>__ctx.storage.set(k,v))};`:a.path.includes('storage')?`export const clearPractice=async()=>{};`:a.path==='./track'?`export const trackEngagement=(...args)=>__ctx.events.push(args),trackTowerSave=()=>{},forgetTrackingAccount=async()=>{};`:a.path==='./sendRun'?`export const sendQueuedRun=()=>Promise.resolve({status:'account'});`:`export default {};`}));
 }}]});
 function fixture(snapshot=null,platform='web'){
  const ctx={platform,storage:new Map(snapshot?[['account:display:v1',JSON.stringify(snapshot)]]:[]),calls:[],flushes:[],rows:[],events:[],listeners:{},timers:new Map(),migration:deferred(),flush:async()=>new Map()};let slots=[],cursor=0,effects=[],id=0,dead=false;
  ctx.request=(route,body,options)=>{const d=deferred();ctx.calls.push({route,body,options,...d});return d.promise};
  ctx.hooks={useRef:v=>{const i=cursor++;slots[i]??={current:v};return slots[i]},useState:v=>{const i=cursor++;if(!(i in slots))slots[i]=typeof v==='function'?v():v;return[slots[i],v=>slots[i]=typeof v==='function'?v(slots[i]):v]},useEffect:(fn,deps)=>{const i=cursor++;if(!slots[i]||!deps.every((d,j)=>slots[i].deps[j]===d)){slots[i]?.cleanup?.();slots[i]={deps};effects.push(()=>slots[i].cleanup=fn())}}};
  const box={module:{exports:{}},__ctx:ctx,console,Map,Promise,setTimeout:(fn,ms)=>{ctx.timers.set(++id,{fn,ms});return id},clearTimeout:id=>ctx.timers.delete(id),setInterval:()=>++id,clearInterval(){},window:{localStorage:{getItem:k=>ctx.storage.get(k)??null,setItem:(k,v)=>ctx.storage.set(k,v),removeItem:k=>ctx.storage.delete(k)},addEventListener:(n,fn)=>ctx.listeners[n]=fn,removeEventListener:n=>delete ctx.listeners[n]},document:{hidden:false,addEventListener:(n,fn)=>ctx.listeners[n]=fn,removeEventListener:n=>delete ctx.listeners[n]}};
  vm.runInNewContext(build.outputFiles[0].text,box);const render=()=>{if(dead)return;cursor=0;box.module.exports.AccountProvider({children:null});while(effects.length)effects.shift()()};
  const settle=async()=>{for(let i=0;i<35;i++)await Promise.resolve();render()};render();
  return{ctx,settle,get a(){return ctx.value},close(){dead=true;for(const s of slots)s?.cleanup?.()}};
 }
 // Cold launch starts /me immediately even if old local journals take a long time to migrate.
 let f=fixture();assert.equal(f.ctx.calls.length,1);assert.equal(f.ctx.calls[0].route,'me');assert.equal(f.ctx.calls[0].options.timeoutMs,8000);assert.equal(f.a.sessionState,'checking');f.ctx.calls[0].resolve(member);await f.settle();assert.equal(f.a.user.id,'test-a');assert.equal(f.a.sessionState,'ready');assert.equal(f.a.loading,false);assert.equal(f.ctx.flushes.length,0,'migration must finish before journal flush');f.ctx.migration.resolve();await f.settle();assert.equal(f.ctx.calls.length,1,'empty journal does not reload the profile');
 // Restoring an account replaces the previous device user's best with its server best.
 let own={...member,records:[{mode:'blitz',value:2500,plays:1,rules:'b8'}]};
 let fresh=fixture();fresh.ctx.storage.set('pb:b4:blitz','9999');fresh.ctx.migration.resolve();fresh.ctx.calls[0].resolve(own);await fresh.settle();
 assert(!fresh.ctx.storage.has('pb:b4:blitz'));assert.equal(fresh.ctx.storage.get('pb:b8:blitz'),'2500');fresh.close();
 // Upgrade after an old-build sign-out: a new server guest has no inherited PB.
 fresh=fixture();fresh.ctx.storage.set('pb:b8:blitz','9999');fresh.ctx.calls[0].resolve({...guest,guestRuns:0});await fresh.settle();
 assert.equal(fresh.a.sessionState,'ready');assert(!fresh.ctx.storage.has('pb:b8:blitz'));fresh.close();
 // Guest plays already held on the device must survive that first lookup.
 fresh=fixture();fresh.ctx.storage.set('pb:b8:blitz','2000');fresh.ctx.rows.push({id:'offline-guest',userId:null,status:'pending',result:{mode:'blitz'}});
 fresh.ctx.calls[0].resolve({...guest,guestRuns:0});await fresh.settle();
 assert.equal(fresh.ctx.storage.get('pb:b8:blitz'),'2000');fresh.close();
 // Focus + manual refresh share an identity request, without making later queued saves disappear.
 const r1=f.a.refresh(false),r2=f.a.refresh(false);assert.equal(f.ctx.calls.length,2);f.ctx.calls.at(-1).resolve(member);await Promise.all([r1,r2]);await f.settle();assert.equal(f.ctx.calls.length,2);assert.equal(f.ctx.flushes.length,3);f.close();
 // Initial network failure does not pretend to know the identity; retry recovers it.
 f=fixture();f.ctx.migration.resolve();f.ctx.calls[0].reject(Error('network'));await f.settle();assert.equal(f.a.sessionState,'unavailable');assert.equal(f.a.user,null);assert.equal(f.ctx.timers.size,1);const retry=f.a.refresh(false);f.ctx.calls.at(-1).resolve(member);await retry;await f.settle();assert.equal(f.a.sessionState,'ready');assert.equal(f.a.user.id,'test-a');f.close();
 // A queue/storage failure after a successful guest lookup is not an authentication failure.
 f=fixture();f.ctx.migration.resolve();f.ctx.flush=async()=>{throw Error('storage')};f.ctx.calls[0].resolve(guest);await f.settle();assert.equal(f.a.sessionState,'ready');assert.match(f.a.error,/cập nhật/);f.close();
 // Distinguish actual response failures without claiming the device has no Internet.
 for(const [failure,expected] of [[{code:'API_TIMEOUT'},'8 giây'],[{status:502},'HTTP 502'],[{status:429},'HTTP 429'],[{code:'API_TRANSPORT'},'máy chủ']]){
  f=fixture();f.ctx.migration.resolve();f.ctx.calls[0].reject(Object.assign(Error('test'),failure));await f.settle();assert.equal(f.a.sessionState,'unavailable');assert(f.a.sessionError.includes(expected));assert(!f.a.sessionError.includes('khi có mạng'));assert(!f.a.sessionError.includes('không có mạng'));
  const recovered=f.a.refresh(false);f.ctx.calls.at(-1).resolve(guest);await recovered;await f.settle();assert.equal(f.a.sessionError,'');assert.equal(f.a.sessionState,'ready');f.close();
 }
 f=fixture();f.ctx.migration.resolve();f.ctx.calls[0].resolve({error:'not a profile'});await f.settle();assert.equal(f.a.sessionState,'unavailable');assert.match(f.a.sessionError,/dữ liệu tài khoản chưa hợp lệ/);f.close();
 // A later network failure preserves an already verified member, instead of logging them out.
 f=fixture();f.ctx.migration.resolve();f.ctx.calls[0].resolve(member);await f.settle();f.ctx.listeners.online();f.ctx.calls.at(-1).reject(Error('offline'));await f.settle();assert.equal(f.a.sessionState,'ready');assert.equal(f.a.user.id,'test-a');f.close();
 // An old restore failure cannot overwrite a successful login in the meantime.
 for(const late of ['resolve','reject']){
  f=fixture();f.ctx.migration.resolve();const login=f.a.authenticate(false,'test','password','');f.ctx.calls.find(c=>c.route==='login').resolve(member);await login;await f.settle();assert.equal(f.ctx.calls.length,2,'login with no queued runs needs no extra profile request');if(late==='resolve')f.ctx.calls[0].resolve(guest);else f.ctx.calls[0].reject(Error('old request'));await f.settle();assert.equal(f.a.user.id,'test-a');assert.equal(f.a.sessionState,'ready');assert.equal(f.a.error,'');assert.equal(f.ctx.timers.size,0);f.close();
 }
 // Saving a new run while an identity refresh is in flight still returns its server receipt.
 f=fixture();f.ctx.migration.resolve();f.ctx.calls[0].resolve(member);await f.settle();
 f.ctx.flush=async()=>{const receipts=new Map(f.ctx.rows.map(row=>[row.id,{status:'account',ranked:true}]));f.ctx.rows=[];return receipts};
 const refreshing=f.a.refresh(false),saving=f.a.save({id:'new-run',userId:'test-a',ranked:true},{seed:42,mode:'blitz',log:[]});
 await f.settle();assert.equal(f.ctx.calls.length,2);f.ctx.calls[1].resolve(member);await f.settle();assert.equal(f.ctx.calls.length,3,'received run refreshes records exactly once');f.ctx.calls[2].resolve(member);
 const [,saved]=await Promise.all([refreshing,saving]);await f.settle();assert.equal(saved.status,'account');assert.equal(saved.id,'new-run');assert.equal(f.ctx.rows.length,0);f.close();
 // A real receipt still refreshes records; failure there keeps both identity and receipt.
 f=fixture();f.ctx.migration.resolve();f.ctx.flush=async()=>new Map([['run-1',{status:'account',ranked:true}]]);f.ctx.calls[0].resolve(member);await f.settle();assert.equal(f.ctx.calls.length,2);assert.equal(f.a.receiptFor('run-1').status,'account');f.ctx.calls[1].reject(Error('profile update failed'));await f.settle();assert.equal(f.a.sessionState,'ready');assert.equal(f.a.user.id,'test-a');assert.equal(f.a.receiptFor('run-1').status,'account');f.close();
 // A verified expired cookie may clear identity; a stale response after explicit sign-out may not restore it.
 f=fixture();f.ctx.migration.resolve();f.ctx.calls[0].resolve(member);await f.settle();
 f.ctx.storage.set('pb:b4:blitz','2000');f.ctx.rows.push({id:'expired-guest-run',userId:null,status:'pending',result:{mode:'blitz'}});
 let refresh=f.a.refresh(false);f.ctx.calls.at(-1).resolve(guest);await refresh;await f.settle();
 assert.equal(f.a.user,null);assert(!f.ctx.storage.has('pb:b4:blitz'));assert.equal(f.ctx.rows[0].userId,'test-a');
 refresh=f.a.refresh(false);f.a.clearSession();f.ctx.calls.at(-1).resolve(member);await refresh;await f.settle();assert.equal(f.a.user,null);f.close();
 // Returning-user display is available on the FIRST render, never an authenticated owner.
 const snapshot={version:1,savedAt:Date.now(),user:{id:'old-user',name:'Saved name'},records:[{mode:'blitz',value:321,plays:9}],nq:112};
 f=fixture(snapshot);assert.equal(f.a.displayProfile.user.name,'Saved name');assert.equal(f.a.displayProfile.records[0].value,321);assert.equal(f.a.user,null);assert.equal(f.ctx.calls.length,1);
 f.ctx.calls[0].reject(Object.assign(Error('late'),{code:'API_TIMEOUT'}));await f.settle();assert.equal(f.a.displayProfile.user.id,'old-user');assert.equal(f.a.user,null);assert.equal(f.a.sessionState,'unavailable');
 f.ctx.migration.resolve();let recovering=f.a.refresh(false);f.ctx.calls.at(-1).resolve(member);await recovering;await f.settle();assert.equal(f.a.displayProfile.user.id,'test-a');assert.equal(JSON.parse(f.ctx.storage.get('account:display:v1')).user.id,'test-a');
 // No contact information, login name or recovery fields are persisted in the snapshot.
 f.a.applyProfile({...member,recovery:{email:'private@example.test'},feedbackContact:{phone:'secret'},rating:{nq:100,secret:'no'}});await f.settle();const raw=f.ctx.storage.get('account:display:v1');assert(!/private|secret|username|recovery|feedbackContact/.test(raw));
 // Explicit expiry from server clears both the rendered snapshot and the persisted snapshot.
 recovering=f.a.refresh(false);f.ctx.calls.at(-1).resolve(guest);await recovering;await f.settle();assert.equal(f.a.displayProfile,null);assert(!f.ctx.storage.has('account:display:v1'));f.close();
 // Corrupt/expired snapshots cannot be presented.
 for(const bad of [{...snapshot,savedAt:Date.now()-31*86400000},{...snapshot,records:[{mode:'blitz',value:-1,plays:1}]},{...snapshot,user:{id:'x',name:3}}]){f=fixture(bad);assert.equal(f.a.displayProfile,null);f.close();}
 // Sign-out removes display immediately; an older profile response cannot resurrect it.
 f=fixture(snapshot);f.ctx.migration.resolve();const logout=f.a.logout();f.ctx.calls.at(-1).resolve({ok:true});await logout;await f.settle();assert.equal(f.a.displayProfile,null);assert(!f.ctx.storage.has('account:display:v1'));f.ctx.calls[0].resolve(member);await f.settle();assert.equal(f.a.displayProfile,null);f.close();
 // Cross-tab sign-out while a request is running revalidates after that stale request settles.
 f=fixture(snapshot);f.ctx.migration.resolve();f.ctx.storage.delete('account:display:v1');f.ctx.listeners.storage({key:'account:display:v1'});await f.settle();assert.equal(f.a.displayProfile,null);f.ctx.calls[0].resolve(member);await f.settle();assert.equal(f.a.user,null);assert.equal(f.ctx.calls.length,2);f.ctx.calls[1].resolve(guest);await f.settle();assert.equal(f.a.sessionState,'ready');assert.equal(f.a.displayProfile,null);f.close();
 // Native restores its small AsyncStorage snapshot without waiting for migration or granting account ownership.
 f=fixture(snapshot,'ios');assert.equal(f.ctx.calls.length,1);assert.equal(f.a.displayProfile,null);await f.settle();assert.equal(f.a.displayProfile.user.id,'old-user');assert.equal(f.a.user,null);
 f.ctx.calls[0].reject(Object.assign(Error('timeout'),{code:'API_TIMEOUT'}));await f.settle();assert.equal(f.a.displayProfile.user.id,'old-user');assert.equal(f.a.sessionState,'unavailable');
 f.ctx.migration.resolve();recovering=f.a.refresh(false);f.ctx.calls.at(-1).resolve(member);await recovering;await f.settle();assert.equal(f.a.user.id,'test-a');assert.equal(JSON.parse(f.ctx.storage.get('account:display:v1')).user.id,'test-a');
 f.ctx.storage.set('versus:waiting-session:v1',JSON.stringify({token:'a'.repeat(64),code:'123456',at:Date.now()}));
 const nativeLogout=f.a.logout();await f.settle();f.ctx.calls.find(c=>c.route==='logout').resolve({ok:true});await nativeLogout;await f.settle();assert.equal(f.a.displayProfile,null);assert(!f.ctx.storage.has('account:display:v1'));assert(!f.ctx.storage.has('versus:waiting-session:v1'),'Native logout also clears waiting-room persistence');f.close();
 // Device-wide bests and guest estimates must not appear for the next guest.
 f=fixture(null,'ios');f.ctx.migration.resolve();f.ctx.calls[0].resolve(member);await f.settle();
 for(const key of ['pb:s7:sprint','pb:blitz','ghost:b4:blitz','best-title:b4:blitz','nq-local:nq-v1','sprint-mastery:cache:v1:guest','mastery-best:v3:guest:2'])f.ctx.storage.set(key,'old score');
 f.ctx.storage.set('mastery-best:v3:test-a:2','account score');f.ctx.storage.set('unrelated:key','keep');
 f.ctx.rows.push({id:'old-guest-run',userId:null,status:'pending',result:{mode:'blitz'}});
 const isolatedLogout=f.a.logout();await f.settle();f.ctx.calls.find(c=>c.route==='logout').resolve({ok:true});await isolatedLogout;await f.settle();
 assert.equal(f.a.user,null);assert.equal(f.ctx.rows[0].userId,'test-a');assert.equal(f.a.queuedRuns.length,0);
 for(const key of ['pb:s7:sprint','pb:blitz','ghost:b4:blitz','best-title:b4:blitz','nq-local:nq-v1','sprint-mastery:cache:v1:guest','mastery-best:v3:guest:2'])assert(!f.ctx.storage.has(key),key);
 assert.equal(f.ctx.storage.get('mastery-best:v3:test-a:2'),'account score');assert.equal(f.ctx.storage.get('unrelated:key'),'keep');f.close();
 // Account deletion must also leave a fresh guest device state.
 f=fixture(null,'ios');f.ctx.migration.resolve();f.ctx.calls[0].resolve(member);await f.settle();
 f.ctx.storage.set('pb:b4:blitz','2980');f.ctx.storage.set('nq-local:nq-v1','{"n":20}');
 const deleted=f.a.deleteAccount('password');await f.settle();f.ctx.calls.find(c=>c.route==='delete-account').resolve({ok:true});await deleted;await f.settle();
 assert.equal(f.a.user,null);assert(!f.ctx.storage.has('pb:b4:blitz'));assert(!f.ctx.storage.has('nq-local:nq-v1'));f.close();
 console.log('PASS actual AccountProvider: web and iOS storage, immediate identity lookup, shared requests, retry/recovery, stale auth guards, account ownership and receipts. Controlled host timing, not device QA.');
})().catch(e=>{console.error(e);process.exitCode=1});
