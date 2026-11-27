const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
const root=path.resolve(__dirname,'..'),settle=async()=>{for(let i=0;i<30;i++)await Promise.resolve();};
(async()=>{
 const build=await esbuild.build({entryPoints:[path.join(root,'src/training/NativePracticeScreen.tsx')],bundle:true,write:false,format:'cjs',platform:'node',jsx:'automatic',plugins:[{name:'native-screen-host',setup(b){
  b.onResolve({filter:/^(react|react\/jsx-runtime|react-native|react-native-safe-area-context)$/},a=>({path:a.path,namespace:'host'}));
  const mocks={
   '../native/useAndroidBack':"export const useAndroidBackAction=()=>{};",
   '../i18n/ui':"export const Text='Text';",'../components/Button':"export const Button='Button';",'../components/Countdown':"export const Countdown='Countdown';",'../components/RecordSlam':"export const RecordSlam='RecordSlam';",
   '../account/api':"export const api=(...args)=>__ctx.api(...args);",'../account/AccountProvider':"export const useAccount=()=>__ctx.account;",'../i18n/store':"export const useLanguage=()=>({language:'vi'});",'../audio/useAudioSettings':"export const useAudioSettings=()=>({sound:true});",
   '../audio/sounds':"export const play=(...args)=>__ctx.effects.push(['sound',...args]),playCorrect=n=>__ctx.effects.push(['correct',n]),setSoundOn=async n=>__ctx.effects.push(['mute',n]),prepareGameSounds=async()=>{};",
   '../audio/haptics':"export const haptic=n=>__ctx.effects.push(['haptic',n]);",'../theme':"export const colors={paper:'#eef2f7'};",'./PracticeDom':"export default 'PracticeDom';",
   '../keyboardLayout':"export const useKeyboardLayout=()=>__ctx.keyboardLayout;"
  };
  b.onResolve({filter:/^\.\.\/account\/track$/},a=>({path:'track',namespace:'host'}));
  b.onResolve({filter:/^\./},a=>a.importer.endsWith('/NativePracticeScreen.tsx')&&mocks[a.path]?{path:a.path,namespace:'host'}:null);
  b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:(a.path==='track'?"export const trackPractice=(...args)=>__ctx.effects.push(['track',...args]),trackLibrary=(...args)=>__ctx.effects.push(['library',...args]),optionalVisitorId=async()=>null;":undefined)??mocks[a.path]??(a.path==='react'?"export const {useState,useRef,useEffect,useCallback}=__ctx.hooks;":a.path==='react/jsx-runtime'?"export const jsx=(type,props,key)=>({type,props,key}),jsxs=jsx;":a.path==='react-native'?"export const View='View',StyleSheet={create:s=>s,absoluteFill:{position:'absolute'}},AppState=__ctx.app;":"export const SafeAreaView='SafeAreaView',useSafeAreaInsets=()=>({top:0,bottom:34,left:0,right:0});")}));
 }}]});
 function fixture(ready=true,withEntry=false){
  const slots=[],effects=[],listeners=new Set();let cursor=0,tree,back=0;
  const ctx={account:{user:{id:'a'},sessionState:ready?'ready':'checking',refresh:async()=>{}},keyboardLayout:'calculator',effects:[],calls:[],plays:[],app:{currentState:'active',addEventListener:(e,fn)=>{listeners.add(fn);return{remove:()=>listeners.delete(fn)}}}};
  ctx.api=(...args)=>{let resolve;const promise=new Promise(r=>resolve=r);ctx.calls.push({args,resolve});return promise;};
  ctx.hooks={useState:v=>{const i=cursor++;if(!(i in slots))slots[i]=typeof v==='function'?v():v;return[slots[i],v=>slots[i]=typeof v==='function'?v(slots[i]):v];},useRef:v=>{const i=cursor++;return slots[i]??={current:v};},useCallback:(f,d)=>{const i=cursor++;if(!slots[i]||d.some((x,n)=>x!==slots[i].d[n]))slots[i]={f,d};return slots[i].f;},useEffect:(f,d)=>{const i=cursor++;if(!slots[i]||d.some((x,n)=>x!==slots[i].d[n])){slots[i]?.cleanup?.();slots[i]={d};effects.push(()=>slots[i].cleanup=f());}}};
  const box={module:{exports:{}},__ctx:ctx,AbortController,Promise,Math,Number,Set,__DEV__:false};vm.runInNewContext(build.outputFiles[0].text,box);
  const nodes=()=>{const all=[];const visit=n=>{if(!n)return;if(Array.isArray(n))return n.forEach(visit);if(typeof n==='object'){all.push(n);visit(n.props?.children);}};visit(tree);return all;};
  const h={ctx,listeners,render(){cursor=0;tree=box.module.exports.NativePracticeScreen({onBack:()=>back++,...(withEntry?{entry:{visit:'a'.repeat(32),owner:'a',mode:'zen',source:'result'},onPlay:(...args)=>ctx.plays.push(args)}:{})});while(effects.length)effects.shift()();return tree;},find:t=>nodes().find(n=>n.type===t),get back(){return back;},state(value){ctx.app.currentState=value;for(const fn of listeners)fn(value);h.render();},close(){for(const s of slots)s?.cleanup?.();},strict(){for(const s of slots)if(s?.cleanup){s.cleanup();}for(const s of slots)if(s?.d)s.d=[];}};
  h.render();return h;
 }
 let h=fixture(false);assert(!h.find('PracticeDom'));assert.equal(h.ctx.calls.length,0);h.close();
 h=fixture();let dom=h.find('PracticeDom').props;assert.equal(dom.owner,'a');assert(dom.dom.scrollEnabled);assert(!dom.dom.unstable_useExpoModulesBridge);assert(dom.dom.onShouldStartLoadWithRequest({url:'file:///app/www.bundle/a.html#M4'}));assert(!dom.dom.onShouldStartLoadWithRequest({url:'https://unrelated.test'}));
 await dom.onEffect({kind:'sound',name:'win',options:{volume:20,rate:4}});assert.equal(h.ctx.effects[0][2].volume,1);assert.equal(h.ctx.effects[0][2].rate,2);
 await dom.onEffect({kind:'sound',name:'not-allowed'});assert.equal(h.ctx.effects.length,1);
 await dom.onEffect({kind:'countdown',value:3});h.render();assert.equal(h.find('Countdown').props.value,3);
 await dom.onEffect({kind:'stamp',trigger:1});h.render();assert.equal(h.find('RecordSlam').props.word,'ĐẠT!');
 h.state('background');assert(!h.find('Countdown'));assert(!h.find('RecordSlam'));assert.equal(h.find('PracticeDom').props.active,false);
 await dom.onEffect({kind:'sound',name:'win'});await dom.onEffect({kind:'stamp',trigger:2});h.state('active');assert(!h.find('RecordSlam'),'Foreground does not replay a stale stamp');assert.equal(h.ctx.effects.length,1);
 const pending=dom.onRequest('request-1','training?hub=1&view=library-v2',null,8000),rejected=assert.rejects(pending,e=>e.name==='AbortError');h.ctx.account.user={id:'b'};h.render();h.ctx.calls[0].resolve({private:'old'});await rejected;await assert.rejects(dom.onRequest('old-owner','training?hub=1&view=library-v2',null,8000),e=>e.name==='AbortError');
 const before=h.ctx.effects.length;await dom.onEffect({kind:'sound',name:'win'});assert.equal(h.ctx.effects.length,before);h.close();assert.equal(h.listeners.size,0);
 h=fixture();dom=h.find('PracticeDom').props;const inFlight=dom.onRequest('request-2','training?hub=1&view=library-v2',null,8000),closed=assert.rejects(inFlight,e=>e.name==='AbortError');h.close();assert(h.ctx.calls[0].args[2].signal.aborted);h.ctx.calls[0].resolve({});await closed;
 h=fixture(true,true);dom=h.find('PracticeDom').props;assert.equal(dom.returnMode,'zen');await dom.onPlay('invalid');assert.equal(h.ctx.plays.length,0);await dom.onPlay('zen');assert.equal(h.ctx.plays.length,1);assert.equal(h.ctx.plays[0][0],'zen');assert.equal(h.ctx.plays[0][1].completed,0);
 h.ctx.account.user={id:'b'};h.render();h.ctx.account.user={id:'a'};h.render();await assert.rejects(dom.onRequest('aba','training?hub=1&view=library-v2',null,8000),e=>e.name==='AbortError');await dom.onPlay('zen');await dom.onExit();assert.equal(h.ctx.plays.length,1);assert.equal(h.back,0,'old A callback stays invalid after A→B→A');
 dom=h.find('PracticeDom').props;h.ctx.account.sessionState='checking';h.render();await assert.rejects(dom.onRequest('unverified','training?hub=1&view=library-v2',null,8000),e=>e.name==='AbortError');await dom.onPlay('zen');assert.equal(h.ctx.plays.length,1);
 h.ctx.account.sessionState='ready';h.render();dom=h.find('PracticeDom').props;h.state('background');await dom.onPlay('zen');assert.equal(h.ctx.plays.length,1);h.close();await dom.onExit();assert.equal(h.back,0,'unmounted DOM cannot navigate');
 // WebView Luyện tập không đọc được setting app đã lưu, nên màn native phải truyền lựa chọn 123/789 vào.
 h=fixture();assert.equal(h.find('PracticeDom').props.keyboardLayout,'calculator');h.ctx.keyboardLayout='phone';h.render();assert.equal(h.find('PracticeDom').props.keyboardLayout,'phone');h.close();
 console.log('PASS actual native practice screen: account gate, keyboard setting passed to practice, local document navigation, bounded native effects, background/countdown/stamp cleanup, owner changes, transport abort and listener disposal.');
})().catch(e=>{console.error(e);process.exitCode=1;});
