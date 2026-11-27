const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const esbuild=require('esbuild');
(async()=>{
const result=await esbuild.build({entryPoints:[require('node:path').join(__dirname,'../src/account/track.ts')],write:false,bundle:true,platform:'node',format:'cjs',plugins:[require('./analyticsConsentTestMock.cjs'),require('./localizationLegacyMock.cjs'),{name:'activation-test',setup(b){
b.onResolve({filter:/^(react-native|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'test'}));
b.onResolve({filter:/^(\.\/api|\.\.\/keyboardLayout)$/},a=>a.importer.endsWith('/account/track.ts')?{path:a.path,namespace:'test'}:null);
b.onLoad({filter:/.*/,namespace:'test'},a=>({loader:'js',contents:a.path==='react-native'?"export const Platform={OS:'web'},AppState={currentState:'active',addEventListener:()=>({remove(){}})};":a.path==='./api'?"export class ApiError extends Error{constructor(m,s){super(m);this.status=s;}};export async function api(p,b){if(__ctx.offline)throw new ApiError('offline',500);__ctx.sent.push(...b.events);return {};}":a.path==='../keyboardLayout'?"export const getKeyboardLayout=()=>'phone';":"export default {getItem:async k=>__ctx.store.get(k)??null,setItem:async(k,v)=>{__ctx.store.set(k,v);}};"}));}}]});
const code=result.outputFiles[0].text,store=new Map(),sent=[];let time=Date.parse('2026-10-15T10:00:00+07:00');
function page(shared=store){
 const ctx={store:shared,sent,offline:false},listeners=new Map(),docListeners=new Map();
 class TestDate extends Date{static now(){return time;}}
 const sandbox={module:{exports:{}},exports:null,__ctx:ctx,Date:TestDate,AbortController,URLSearchParams,console,setInterval:()=>1,clearInterval(){},setTimeout,clearTimeout,window:{location:{search:''},innerWidth:390,addEventListener:(k,f)=>listeners.set(k,f),removeEventListener:k=>listeners.delete(k)},document:{hidden:false,addEventListener:(k,f)=>docListeners.set(k,f),removeEventListener:k=>docListeners.delete(k)}};
 sandbox.exports=sandbox.module.exports;vm.runInNewContext(code,sandbox);return {api:sandbox.module.exports,ctx,listeners,docListeners,sandbox};
}
let p=page();let dispose=p.api.initTracking('password-reset');await p.api.flushTracking();assert.equal(sent.filter(e=>e.type==='game_visit').length,0);
p.api.trackScreen('menu');await p.api.flushTracking();assert.equal(sent.filter(e=>e.type==='game_visit').length,1);
p.api.setPlayIntent('sprint','entry','automatic');const run=p.api.beginPlay('sprint');await p.api.flushTracking();assert.equal(sent.filter(e=>e.type==='first_input').length,0);
p.listeners.get('pointerdown')({isTrusted:false});await p.api.flushTracking();assert.equal(sent.filter(e=>e.type==='game_interaction').length,0);
p.listeners.get('pointerdown')({isTrusted:true});run.firstInput();run.firstInput();run.answer(true,5,4,true,{ms:1000});run.finish();p.api.trackResultView('sprint',{recordStatus:'first'});await p.api.flushTracking();
assert.equal(sent.filter(e=>e.type==='game_interaction').length,1);assert.equal(sent.filter(e=>e.type==='first_input').length,1);assert.equal(sent.filter(e=>e.type==='finish').length,1);assert.equal(sent.filter(e=>e.type==='result_view').length,1);
const first=sent.find(e=>e.type==='game_visit'),interaction=sent.find(e=>e.type==='game_interaction'),input=sent.find(e=>e.type==='first_input');assert(interaction.data.activationSeq<input.data.activationSeq);assert(first.data.activationFirstAt<=first.occurred);dispose();
time+=1000;p=page();dispose=p.api.initTracking('menu');await p.api.flushTracking();const visits=sent.filter(e=>e.type==='game_visit');assert.equal(visits.length,2);assert.equal(visits[0].data.activationSession,visits[1].data.activationSession);assert.notEqual(visits[0].session,visits[1].session);assert.notEqual(visits[0].data.pageId,visits[1].data.pageId);
time+=30*60*1000+1;p.listeners.get('pointerdown')({isTrusted:true});await p.api.flushTracking();const newer=sent.filter(e=>e.type==='game_visit').at(-1);assert.notEqual(newer.data.activationSession,first.data.activationSession);assert.equal(newer.data.activationFirstSession,first.data.activationFirstSession);dispose();
const before=sent.length;p=page(new Map());p.sandbox.document.hidden=true;dispose=p.api.initTracking('menu');await p.api.flushTracking();assert(!sent.slice(before).some(e=>e.type==='game_visit'));p.sandbox.document.hidden=false;p.docListeners.get('visibilitychange')();await p.api.flushTracking();assert(sent.slice(before).some(e=>e.type==='game_visit'));dispose();
p=page(new Map());p.ctx.offline=true;dispose=p.api.initTracking('menu');p.api.trackInteraction('trusted');await p.api.flushTracking();assert(p.ctx.store.get('tracking:queue:v2').includes('game_visit'));p.ctx.offline=false;await p.api.flushTracking();const ids=sent.map(e=>e.event);assert.equal(new Set(ids).size,ids.length);dispose();
// Chạy callback chuyển màn thực tế của App để bắt lỗi microtask hủy lời mời sau kết quả.
const ts=require('typescript'),appText=fs.readFileSync(require('node:path').join(__dirname,'../App.tsx'),'utf8');
const appTree=ts.createSourceFile('App.tsx',appText,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);let resultEffect;
function findEffect(node){if(ts.isCallExpression(node)&&node.expression.getText(appTree)==='useEffect'&&node.arguments[0]?.getText(appTree).includes('trackResultView'))resultEffect=node.arguments[0].getText(appTree);ts.forEachChild(node,findEffect);}findEffect(appTree);assert(resultEffect);
p=page(new Map());dispose=p.api.initTracking('game');const played=p.api.beginPlay('sprint');played.firstInput();played.finish();
let visibleResult=null;const unsubscribe=p.api.subscribeResults(r=>{visibleResult=r;});
const callback=await esbuild.transform('('+resultEffect+')()',{loader:'tsx'});
vm.runInNewContext(callback.code,{queueMicrotask,trackScreen:p.api.trackScreen,trackResultView:p.api.trackResultView,screen:{name:'result',result:{mode:'sprint',rules:'sprint-v1',durationMs:12345},record:{previous:15000,isNew:true}}});
await new Promise(resolve=>queueMicrotask(resolve));assert(visibleResult?.play,'Màn kết quả phải giữ lịch mời sau microtask chuyển màn.');
p.api.trackScreen('menu');assert.equal(visibleResult,null);unsubscribe();dispose();
if(process.env.ACTIVATION_TEST_EVENTS)fs.writeFileSync(process.env.ACTIVATION_TEST_EVENTS,JSON.stringify(sent));

// The real persistent queue keeps practice separate from ranked play and preserves the emission owner offline.
const practiceId='d'.repeat(32),practiceVisit='e'.repeat(32),beforePracticeStarts=sent.filter(e=>e.type==='start').length;
p=page();dispose=p.api.initTracking('practice');await p.api.flushTracking();p.api.setTrackingAccount('owner-a');p.ctx.offline=true;
p.api.trackPractice({version:'practice-measure-v1',action:'start',id:practiceId,visit:practiceVisit,kind:'focus',seq:1,q:'private equation',typed:'private digits'},'blitz','owner-a');await p.api.flushTracking();
assert([...store.values()].some(raw=>raw.includes('practice-measure-v1')),'practice is persisted while offline');
p.api.setTrackingAccount('owner-b');p.ctx.offline=false;await p.api.flushTracking();
const practiceEvent=sent.find(e=>e.type==='practice_flow'&&e.data.practice.id===practiceId);assert(practiceEvent);assert.equal(practiceEvent.account,'owner-a');assert.equal(practiceEvent.data.activationEligible,0);assert(!JSON.stringify(practiceEvent).includes('private'));assert.equal(sent.filter(e=>e.type==='start').length,beforePracticeStarts);
p.api.setPlayIntent('blitz','practice');p.api.linkPracticePlay('blitz',{version:'practice-measure-v1',action:'return_start',id:practiceId,visit:practiceVisit,completed:1});const linked=p.api.beginPlay('blitz');linked.finish();await p.api.flushTracking();assert(sent.some(e=>e.type==='start'&&e.play===linked.playId&&e.data.practice?.id===practiceId));dispose();
console.log('✓ Client thật: recovery/nền không tạo lượt vào, tự mở chưa tính chơi, tương tác giả bị bỏ, nhập một lần, thứ tự, reload giữ phiên, hết 30 phút và queue thử lại không trùng.');
})().catch(e=>{console.error(e);process.exitCode=1});
