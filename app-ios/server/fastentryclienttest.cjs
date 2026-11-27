// Vào nhanh trên app (1.0.2): Học Hành nhớ cấu hình theo phiên bản + tiến độ xuống máy; sảnh Đấu hạng nhớ cả khách trên app.
const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
const root=path.resolve(__dirname,'..');
const settle=async()=>{for(let i=0;i<40;i++)await new Promise(r=>setImmediate(r));};
(async()=>{
 const built=await esbuild.build({stdin:{contents:"export * from './src/hocHanh/client';export * from './src/account/rankedHub';",resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'host',setup(b){
  b.onResolve({filter:/^(react-native|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'host'}));
  b.onResolve({filter:/^\.\/lazyScreen$/},()=>({path:'lazy',namespace:'host'}));
  b.onResolve({filter:/^(\.\.\/account\/api|\.\/api|\.\.\/account\/track)$/},a=>({path:a.path,namespace:'host'}));
  b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:a.path==='react-native'?'export const Platform={OS:__ctx.os};'
   :a.path==='@react-native-async-storage/async-storage'?'export default {getItem:async k=>__ctx.store.has(k)?__ctx.store.get(k):null,setItem:async(k,v)=>{__ctx.store.set(k,v)},removeItem:async k=>{__ctx.store.delete(k)},getAllKeys:async()=>[...__ctx.store.keys()],multiRemove:async ks=>{for(const k of ks)__ctx.store.delete(k)}};'
   :a.path==='lazy'?'export const loadHocHanhScreen=async()=>({});':a.path.endsWith('track')?'export const trackEngagement=()=>{};'
   :'export const api=(p,b)=>__ctx.api(p,b);'}));
 }}]});
 const store=new Map();
 const boot=(os,api)=>{const ctx={os,store,api,calls:[]};const box={module:{exports:{}},__ctx:ctx,console,setTimeout,clearTimeout,Promise};vm.runInNewContext(built.outputFiles[0].text,box);return {m:box.module.exports,ctx};};
 const config={version:'cfg-1',levels:Array.from({length:346},(_,i)=>({no:i+1,grade:1}))},poolSizes={configVersion:'cfg-1',sizes:[{nacId:'a',N:20,poolSize:40}]};
 const progress=n=>({unlocked:n,levels:[{level_no:1,passes:1,best_score:9}]});
 const hocServer=calls=>async p=>{calls.push(p);if(!p.startsWith('hoc-hanh'))throw Object.assign(Error('x'),{status:404});return p.includes('have=cfg-1')?{progress:progress(5),configVersion:'cfg-1'}:{progress:progress(4),config,poolSizes};};

 // 1) Lần đầu tải đủ; lần sau chỉ hỏi tiến độ (have=), cấu hình lấy từ máy.
 let calls=[];let a=boot('ios',hocServer(calls)).m;
 const first=await a.loadHocHanh('u1');assert.equal(first.config.levels.length,346);assert.equal(calls[0],'hoc-hanh?config=1');
 await settle();
 calls=[];a=boot('ios',hocServer(calls)).m;// mở lại app: module mới, bộ nhớ máy giữ
 const second=await a.loadHocHanh('u1');assert.equal(calls[0],'hoc-hanh?config=1&have=cfg-1');assert.equal(second.config.version,'cfg-1');assert.equal(second.progress.unlocked,5);
 await settle();

 // 2) Mở lại app: Home nạp bản đồ + tiến độ từ máy, chưa gọi mạng.
 calls=[];a=boot('ios',hocServer(calls)).m;
 assert.equal(a.warmHocHanh('u1'),null);
 await a.hydrateHocHanh('u1');
 const warm=a.warmHocHanh('u1');assert.ok(warm,'bản đồ từ máy');assert.equal(warm.progress.unlocked,5);assert.equal(warm.config.levels.length,346);assert.equal(calls.length,0,'không gọi mạng');
 assert.equal(a.warmHocHanh('u2'),null,'không lộ tiến độ người khác');
 // Tải sẵn vẫn hỏi server dù đã có bản từ máy.
 a.prefetchHocHanh('u1');await settle();assert.ok(calls.some(p=>p.startsWith('hoc-hanh?config=1')),'bản từ máy không chặn tải sẵn');

 // 3) Tiến độ khách cũng nhớ; đăng xuất chỉ xoá tiến độ của tài khoản.
 await a.loadHocHanh(null);await settle();
 assert.ok(store.has('hoc-hanh:progress:v1:guest')&&store.has('hoc-hanh:progress:v1:u1'));
 a.forgetHocHanhAccounts();await settle();
 assert.ok(!store.has('hoc-hanh:progress:v1:u1'),'xoá tiến độ tài khoản');assert.ok(store.has('hoc-hanh:progress:v1:guest'));assert.ok(store.has('hoc-hanh:config:v1'),'giữ cấu hình chung');
 a=boot('ios',hocServer([])).m;await a.hydrateHocHanh('u1');assert.equal(a.warmHocHanh('u1'),null);

 // 4) Web không ghi tiến độ xuống máy (giữ như web main).
 store.delete('hoc-hanh:progress:v1:guest');a=boot('web',hocServer([])).m;await a.loadHocHanh(null);await settle();assert.ok(!store.has('hoc-hanh:progress:v1:guest'));

 // 5) Sảnh Đấu hạng: app nhớ khách xuống máy; web không.
 const hub=tag=>({profile:{tier:3,tag},history:{rows:[],next:null},board:{rows:[]}});
 const rankedServer=(status,tag)=>async p=>{if(status)throw Object.assign(Error('no'),{status});return p==='ranked/profile'?hub(tag).profile:p==='ranked/history'?hub(tag).history:hub(tag).board;};
 let r=boot('ios',rankedServer(0,'g1')).m;r.prefetchRankedHub(null);await settle();
 assert.ok(store.has('ranked:hub:v1:u:guest'),'app nhớ sảnh khách');
 r=boot('ios',rankedServer(0,'g2')).m;assert.equal(r.peekRankedHub(null),null);
 const disk=await r.readRankedHub(null);assert.equal(disk.profile.tag,'g1');assert.equal(r.peekRankedHub(null).profile.tag,'g1','khung đầu có sảnh');
 // Khách không còn (401): bỏ sảnh khách cũ.
 r=boot('ios',rankedServer(401)).m;await r.readRankedHub(null);r.prefetchRankedHub(null);await settle();
 assert.ok(!store.has('ranked:hub:v1:u:guest'));assert.equal(r.peekRankedHub(null),null);
 // Tài khoản lưu; đăng xuất xoá hết.
 r=boot('ios',rankedServer(0,'acc')).m;r.prefetchRankedHub('u9');await settle();assert.ok(store.has('ranked:hub:v1:u:u9'));
 r.clearRankedHubs();await settle();assert.ok(![...store.keys()].some(k=>k.startsWith('ranked:hub:v1:')));
 const w=boot('web',rankedServer(0,'web')).m;w.prefetchRankedHub(null);await settle();assert.ok(!store.has('ranked:hub:v1:u:guest'),'web: khách chỉ trong phiên');
 console.log('fast-entry-client PASS: cấu hình theo phiên bản, tiến độ + sảnh nhớ trên máy, dọn khi đăng xuất/401');
})().catch(e=>{console.error(e);process.exit(1);});
