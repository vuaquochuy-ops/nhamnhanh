const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
(async()=>{
 const built=await esbuild.build({stdin:{contents:"export * from './src/account/track'; export {inputDiagnostic} from './src/engine/engagement';",resolveDir:path.join(__dirname,'..'),loader:'ts'},write:false,bundle:true,platform:'node',format:'cjs',plugins:[require('./analyticsConsentTestMock.cjs'),require('./localizationLegacyMock.cjs'),{name:'mastery-client-test',setup(b){
 b.onResolve({filter:/^(react-native|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'test'}));
 b.onResolve({filter:/^(\.\/api|\.\.\/keyboardLayout)$/},a=>a.importer.endsWith('/account/track.ts')?{path:a.path,namespace:'test'}:null);
 b.onLoad({filter:/.*/,namespace:'test'},a=>({loader:'js',contents:a.path==='react-native'?"export const Platform={OS:'web'},AppState={currentState:'active',addEventListener:()=>({remove(){}})};":a.path==='./api'?"export class ApiError extends Error{constructor(m,s){super(m);this.status=s;}};export async function api(p,b){if(__ctx.offline)throw new ApiError('offline',500);__ctx.sent.push(...b.events);return {};}":a.path==='../keyboardLayout'?"export const getKeyboardLayout=()=>'phone';":"export default {getItem:async k=>__ctx.store.get(k)??null,setItem:async(k,v)=>{__ctx.store.set(k,v);}};"}));
 }}]});
 let time=Date.parse('2026-10-16T10:00:00+07:00');class TestDate extends Date{static now(){return time;}}
 const ctx={sent:[],store:new Map(),offline:false},listeners=new Map(),docListeners=new Map(),sandbox={module:{exports:{}},exports:null,__ctx:ctx,Date:TestDate,AbortController,URLSearchParams,console,setInterval:()=>1,clearInterval(){},setTimeout,clearTimeout,window:{location:{search:''},innerWidth:390,addEventListener:(k,f)=>listeners.set(k,f),removeEventListener:k=>listeners.delete(k)},document:{hidden:false,addEventListener:(k,f)=>docListeners.set(k,f),removeEventListener:k=>docListeners.delete(k)}};
 sandbox.exports=sandbox.module.exports;vm.runInNewContext(built.outputFiles[0].text,sandbox);const api=sandbox.module.exports,dispose=api.initTracking('game');
 const ticket='f'.repeat(32),before={masteryMeasure:'mastery-measure-v1',masteryVersion:'sprint-mastery-v3',masteryTicket:ticket,sprintTier:1,masteryPassesBefore:0,masteryCompletedBefore:0,masteryVerified:1};
 const run=api.beginPlay('sprint',()=>before);time+=1000;api.inputDiagnostic('acceptedInputs');run.firstInput();time+=5000;run.answer(true,1,0,true,{ms:5000});time+=1000;run.finish({resultValue:7000});run.finish();
 api.trackMasteryView({...before,origin:'result',masteryPasses:0,masteryVerified:0});
 api.trackMasteryView({...before,origin:'result',masteryPasses:1,masteryVerified:1,masteryPassesAfter:1,masteryTierAfter:1,masteryPassed:1,masteryFinishedAt:time});
 await api.flushTracking();const start=ctx.sent.find(e=>e.type==='start'),end=ctx.sent.find(e=>e.type==='finish'),views=ctx.sent.filter(e=>e.type==='mastery_view');
 assert.equal(end.data.activeMs,7000);assert.equal(end.data.inputActiveMs,6000);assert.equal(end.data.playTimeMeasure,'play-time-v1');assert.equal(start.data.masteryPassesBefore,0);assert.equal(ctx.sent.filter(e=>e.type==='finish').length,1);
 assert.equal(views.length,2);assert(views.every(e=>e.play===start.play));assert.deepEqual(views.map(e=>e.data.masteryVerified),[0,1]);
 api.trackMasteryView({...before,origin:'result',masteryTicket:'e'.repeat(32),masteryVerified:1});await api.flushTracking();assert.equal(ctx.sent.at(-1).play,null,'biên nhận ván cũ không gắn nhầm vào kết quả ván hiện tại');
 // Không có thao tác ở ván sau: thời gian hiện tăng, thời gian tương tác giữ 0.
 const idle=api.beginPlay('sprint',()=>before);time+=40000;sandbox.document.hidden=true;docListeners.get('visibilitychange')();time+=60000;sandbox.document.hidden=false;docListeners.get('visibilitychange')();time+=5000;idle.quit('restart');await api.flushTracking();
 const quit=ctx.sent.filter(e=>e.type==='quit').at(-1);assert.equal(quit.data.activeMs,45000);assert.equal(quit.data.inputActiveMs,0);
 ctx.offline=true;api.trackMasteryView({...before,origin:'menu',masteryPasses:1});await api.flushTracking();assert(ctx.store.get('tracking:queue:v2').includes('masteryPasses'));ctx.offline=false;await api.flushTracking();assert.equal(new Set(ctx.sent.map(e=>e.event)).size,ctx.sent.length);
 const tower=api.beginPlay('zen');time+=100;tower.firstInput();tower.finish({towerMeasure:'tower-measure-v2',towerEnd:'manual'});
 api.trackTowerSave({result:{mode:'zen',rules:'t4',telemetryPlay:tower.playId}},{state:'pending',stage:'chunk',code:503});
 api.trackTowerSave({result:{mode:'zen',rules:'t4',telemetryPlay:tower.playId}},{state:'confirmed',stage:'finish',ranked:true});await api.flushTracking();
 const saves=ctx.sent.filter(e=>e.type==='tower_save');assert.equal(saves.length,2);assert(saves.every(e=>e.play===tower.playId));assert.equal(saves[0].data.towerSaveCode,503);assert.equal(saves[1].data.towerSaveRanked,1);
 dispose();if(process.env.MASTERY_CLIENT_TEST_EVENTS)fs.writeFileSync(process.env.MASTERY_CLIENT_TEST_EVENTS,JSON.stringify(ctx.sent));
 console.log('✓ Client thật: snapshot trước ván, pending→xác nhận 1/2 nối đúng play, biên nhận cũ không nối nhầm, thời gian thao tác/hiện/nền, kết thúc một lần và queue offline không trùng.');
})().catch(e=>{console.error(e);process.exitCode=1;});
