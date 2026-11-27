const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild'),ts=require('typescript');
(async()=>{
 const root=path.join(__dirname,'..');
 // React Native có window=global nhưng không có DOM/history.
 for(const file of ['App.tsx','src/components/useScreenHistory.ts']){
  const src=ts.createSourceFile(file,fs.readFileSync(path.join(root,file),'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);let checked=0;
  function visit(node){if(ts.isCallExpression(node)&&node.expression.getText(src)==='useEffect'&&/window\.(history|addEventListener)/.test(node.arguments[0]?.getText(src)??'')){
   const js=ts.transpileModule(`(${node.arguments[0].getText(src)})();`,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
   const context={Platform:{OS:'ios'},account:{sessionState:'ready'},loadMastery:async()=>({}),setMastery(){},setMasteryOwner(){},setMasteryLoaded(){}};context.window=context;vm.runInNewContext(js,context);checked++;
  }ts.forEachChild(node,visit);}visit(src);assert(checked>0,file);
 }
 const build=await esbuild.build({stdin:{contents:"export * from './src/account/track';export {inputDiagnostic} from './src/engine/engagement';",resolveDir:root,loader:'ts'},write:false,bundle:true,platform:'node',format:'cjs',plugins:[require('./analyticsConsentTestMock.cjs'),require('./localizationLegacyMock.cjs'),{name:'native-test',setup(b){
  b.onResolve({filter:/^(react-native|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'test'}));
  b.onResolve({filter:/^(\.\/api|\.\.\/keyboardLayout)$/},a=>a.importer.endsWith('/account/track.ts')?{path:a.path,namespace:'test'}:null);
  b.onLoad({filter:/.*/,namespace:'test'},a=>({loader:'js',contents:a.path==='react-native'?"export const Platform={OS:'ios'},AppState=__ctx.app;":a.path==='./api'?"export class ApiError extends Error{constructor(m,s){super(m);this.status=s;}};export async function api(p,b){if(__ctx.offline)throw new ApiError('offline',500);__ctx.sent.push(...b.events);return {};}":a.path==='../keyboardLayout'?"export const getKeyboardLayout=()=>'phone';":"export default {getItem:async k=>__ctx.store.get(k)??null,setItem:async(k,v)=>{__ctx.store.set(k,v);},removeItem:async k=>{__ctx.store.delete(k);}};"}));
 }}]});
 let now=Date.parse('2026-10-16T10:00:00+07:00');class TestDate extends Date{static now(){return now;}}
 const callbacks=new Set(),ctx={store:new Map(),sent:[],offline:false,app:{currentState:'active',addEventListener:(type,fn)=>{callbacks.add(fn);return {remove:()=>callbacks.delete(fn)};}}};
 const sandbox={module:{exports:{}},exports:null,__ctx:ctx,Date:TestDate,console,AbortController,setInterval:()=>1,clearInterval(){},setTimeout,clearTimeout,URLSearchParams};sandbox.window=sandbox;sandbox.exports=sandbox.module.exports;
 vm.runInNewContext(build.outputFiles[0].text,sandbox);const api=sandbox.module.exports,dispose=api.initTracking('game');
 const play=api.beginPlay('sprint');now+=1000;api.inputDiagnostic('acceptedInputs');play.firstInput();now+=4000;
 ctx.app.currentState='background';for(const fn of callbacks)fn('background');now+=60000;
 ctx.app.currentState='active';for(const fn of callbacks)fn('active');now+=1000;play.finish();await api.flushTracking();
 const finish=ctx.sent.find(e=>e.type==='finish');assert(finish);assert.equal(finish.data.activeMs,6000);assert.equal(finish.data.inputActiveMs,4000);
 assert.equal(ctx.sent.filter(e=>e.type==='first_input').length,1);assert.equal(ctx.sent.filter(e=>e.type==='session_end').length,1);assert.equal(finish.data.browser,'native');
 ctx.offline=true;api.setTrackingAccount('deleted-user');api.trackScreen('account');await api.flushTracking();assert(ctx.store.get('tracking:queue:v2').includes('deleted-user'));
 await api.forgetTrackingAccount('deleted-user');assert(!ctx.store.get('tracking:queue:v2').includes('deleted-user'));assert(!ctx.store.has('visitor:v1'));ctx.offline=false;await api.flushTracking();
 dispose();assert.equal(callbacks.size,0);
 console.log('PASS: native khởi động không DOM; tracking nền/hiện giữ đúng thời gian, dọn listener và dữ liệu người tự xóa.');
})().catch(e=>{console.error(e);process.exitCode=1;});
