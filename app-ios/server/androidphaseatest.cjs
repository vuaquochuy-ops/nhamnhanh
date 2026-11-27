const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const root=path.join(__dirname,'..');
async function build(entry,stubs={}){
 const out=await esbuild.build({entryPoints:[path.join(root,entry)],bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'android-host',setup(b){
  b.onResolve({filter:/^(react|react-native|expo-haptics)$/},a=>({path:a.path,namespace:'host'}));
  b.onLoad({filter:/.*/,namespace:'host'},a=>({contents:stubs[a.path],loader:'js'}));
 }}]});return out.outputFiles[0].text;
}
function hooks(){
 const slots=[];let cursor=0;
 const ref=v=>{const i=cursor++;return slots[i]??={current:v};};
 const effect=(fn,deps)=>{const i=cursor++,prev=slots[i];if(!prev||deps.some((v,j)=>v!==prev.deps[j])){prev?.close?.();slots[i]={deps,close:fn()};}};
 return {useRef:ref,useEffect:effect,useLayoutEffect:effect,render(fn){cursor=0;return fn();},close(){slots.forEach(s=>s?.close?.());}};
}
(async()=>{
 const code=await build('src/native/useAndroidBack.ts',{
  react:'export const createContext=v=>({current:v}),useContext=c=>c.current;export const useRef=(...a)=>__ctx.h.useRef(...a),useEffect=(...a)=>__ctx.h.useEffect(...a),useLayoutEffect=(...a)=>__ctx.h.useLayoutEffect(...a);',
  'react-native':"export const Platform=__ctx.platform,BackHandler={addEventListener:(event,fn)=>{__ctx.listeners.add(fn);return{remove:()=>__ctx.listeners.delete(fn)}}};"
 });
 for(const os of ['android','ios','web']){
  const ctx={platform:{OS:os},listeners:new Set()},box={module:{exports:{}},__ctx:ctx};vm.runInNewContext(code,box);const api=box.module.exports;
  const app=hooks(),child=hooks(),nested=hooks(),calls=[];
  const render=(screen)=>{ctx.h=app;const reg=app.render(()=>api.useAndroidBack(screen,()=>calls.push(screen)));api.AndroidBackContext.current=reg;};
  render('menu');assert.equal(ctx.listeners.size,os==='android'?1:0);if(os!=='android'){app.close();continue;}
  const back=()=>[...ctx.listeners][0]();assert.equal(back(),false,'Home keeps default app exit');
  for(const screen of ['account','password-reset','friends','leaderboard','sprint-ready','entry','challenge','result']){render(screen);assert.equal(back(),true);assert.equal(calls.at(-1),screen);assert.equal(ctx.listeners.size,1);}
  render('game');ctx.h=child;child.render(()=>api.useAndroidBackAction(()=>calls.push('rules')));
  ctx.h=nested;nested.render(()=>api.useAndroidBackAction(()=>calls.push('quit'),true,10));back();assert.equal(calls.at(-1),'quit');
  ctx.h=nested;nested.render(()=>api.useAndroidBackAction(()=>calls.push('latest-quit'),true,10));back();assert.equal(calls.at(-1),'latest-quit');
  nested.close();back();assert.equal(calls.at(-1),'rules');render('menu');assert.equal(back(),false);
  child.close();app.close();assert.equal(ctx.listeners.size,0);
 }
 const fallback=await build('src/audio/bufferedFeedback.ts');const box={module:{exports:{}}};vm.runInNewContext(fallback,box);assert.equal(box.module.exports.bufferedFeedbackAvailable,false);assert.equal(await box.module.exports.prepareBufferedSounds({}),false);
 const pencil=await build('src/pencil/native.tsx');const pbox={module:{exports:{}}};vm.runInNewContext(pencil,pbox);assert.equal(pbox.module.exports.pencilAvailable,false);
 for(const mod of ['nham-feedback','nham-pencil'])assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root,'modules',mod,'expo-module.config.json'))).platforms,['apple']);
 const ts=require('../node_modules/typescript'),game=fs.readFileSync(path.join(root,'src/screens/GameScreen.tsx'),'utf8');
 const src=ts.createSourceFile('screen.tsx',game,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);let quit;
 function visit(n){if(ts.isVariableDeclaration(n)&&n.name.getText(src)==='onQuit'&&n.initializer?.getText(src).includes('g.abandon'))quit=n.initializer.getText(src);ts.forEachChild(n,visit);}visit(src);
 const calls=[];vm.runInNewContext(`(${quit})()`,{g:{abandon:()=>calls.push('abandon')},leave:()=>calls.push('leave')});assert.deepEqual(calls,['abandon','leave']);
 // Chạy callback điều hướng App thật; không viết lại quy tắc điều hướng trong test.
 const appText=fs.readFileSync(path.join(root,'App.tsx'),'utf8'),appTree=ts.createSourceFile('App.tsx',appText,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);let dispatch;
 function findDispatch(n){if(ts.isVariableDeclaration(n)&&n.name.getText(appTree)==='androidBack')dispatch=n.initializer.arguments[1].getText(appTree);ts.forEachChild(n,findDispatch);}findDispatch(appTree);
 for(const screen of ['account','practice','result','friends','leaderboard','password-reset','entry','challenge','sprint-ready']){
  let called;vm.runInNewContext(`(${dispatch})()`,{screen:{name:screen},closeAccount:()=>called='account',closePractice:()=>called='practice',resultMenu:()=>called='result',goHome:()=>called='home'});
  assert.equal(called,['account','practice','result'].includes(screen)?screen:'home');
 }
 const library=fs.readFileSync(path.join(root,'src/training/library/App.jsx'),'utf8'),libTree=ts.createSourceFile('App.jsx',library,ts.ScriptTarget.Latest,true,ts.ScriptKind.JSX);let courseBack;
 function findCourseBack(n){if(ts.isCallExpression(n)&&n.expression.getText(libTree)==='usePracticeAndroidBack'&&n.arguments[0].getText(libTree).includes('helpOpen'))courseBack=n.arguments[0].getText(libTree);ts.forEachChild(n,findCourseBack);}findCourseBack(libTree);
 for(const [helpOpen,reviewOpen,finishArmed,view,expected] of [[true,true,true,'run','help'],[false,true,true,'run','review'],[false,false,true,'run','finish'],[false,false,false,'prep','catalog'],[false,false,false,'run','prep']]){
  let called;vm.runInNewContext(`(${courseBack})()`,{helpOpen,reviewOpen,finishArmed,s:{view},setHelpOpen:()=>called='help',setReviewOpen:()=>called='review',setFinishArmed:()=>called='finish',onBack:()=>called='catalog',back:()=>called='prep'});assert.equal(called,expected);
 }
 const latency=await build('src/audio/androidLatency.ts',{'react-native':"export const Platform={OS:'android'};"});
 for(const flag of ['0','1']){
  let time=10;const logs=[],box={module:{exports:{}},process:{env:{EXPO_PUBLIC_AUDIO_LATENCY_LOG:flag}},performance:{now:()=>time},console:{info:(...args)=>logs.push(args)}};vm.runInNewContext(latency,box);
  const api=box.module.exports,probe=api.beginAudioLatencyProbe();time=92;api.logAudioLatency(probe,'play-command',true);
  assert.equal(logs.length,flag==='1'?1:0);
  if(flag==='1'){const row=JSON.parse(logs[0][1]);assert.equal(row.touchToPlayCommandMs,82);assert.deepEqual(Object.keys(row).sort(),['id','seek','status','touchToPlayCommandMs']);}
 }
 const haptics=await build('src/audio/haptics.ts',{'react-native':"export const Platform={OS:'android'};",'expo-haptics':"export const selectionAsync=()=>{throw Error('disabled')},impactAsync=async()=>{throw Error('disabled')},notificationAsync=selectionAsync,ImpactFeedbackStyle={},NotificationFeedbackType={};"});
 const hbox={module:{exports:{}},setTimeout,console};vm.runInNewContext(haptics,hbox);for(const kind of ['select','light','heavy','success','error','smash'])assert.doesNotThrow(()=>hbox.module.exports.haptic(kind));
 console.log('PASS Android: screen navigation, nested quit, priority, latest callback, cleanup, Home default, iOS/web isolation, Apple-only modules and JS fallbacks. Host simulation only.');
})().catch(error=>{console.error(error);process.exitCode=1;});
