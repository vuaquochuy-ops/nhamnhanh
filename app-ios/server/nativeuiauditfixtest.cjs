const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm'),esbuild=require('esbuild');
const root=path.resolve(__dirname,'..'),settle=async()=>{for(let i=0;i<20;i++)await Promise.resolve()};
function hooks(){
 let slots=[],cursor=0,pending=[];
 const api={useRef:v=>slots[cursor++]??={current:v},useState(v){const i=cursor++;if(!(i in slots))slots[i]=typeof v==='function'?v():v;return[slots[i],v=>slots[i]=typeof v==='function'?v(slots[i]):v]},useEffect(fn,deps){const i=cursor++;if(!slots[i]||!deps||!slots[i].deps||deps.some((v,j)=>v!==slots[i].deps[j])){slots[i]?.cleanup?.();slots[i]={deps};pending.push(()=>slots[i].cleanup=fn())}}};
 return {api,render(fn,flush=true){cursor=0;const value=fn();if(flush)this.flush();return value},flush(){while(pending.length)pending.shift()()},close(){slots.forEach(s=>s?.cleanup?.());slots=[]}};
}
const texts=node=>node==null||typeof node==='boolean'?'':typeof node!=='object'?String(node):Array.isArray(node)?node.map(texts).join(' '):texts(node.props?.children);
(async()=>{
 const build=await esbuild.build({stdin:{contents:"export {NativeHomeScreen} from './src/native/NativeHomeScreen';export {setTranslationLanguage} from './src/i18n/core';",resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',plugins:[{name:'home-host',setup(b){
  b.onResolve({filter:/^(react|react\/jsx-runtime|react-native|react-native-safe-area-context)$|\/monetization\/RemoveAds$|\/components\/AccountNameEditor$|\/account\/AccountProvider$|\/account\/api$|\/i18n\/ui$|\/i18n\/store$|\/audio\/|\/components\/GridPaper$|\/components\/KeyboardSettings$|\/pencil\/PencilSettings$|\/pencil\/preference$|\/components\/LegalLinks$|\/components\/ResearchCard$|\/account\/track$|\/account\/rankedHub$|\/engine\/records$|\.\/NativeChrome$/},a=>({path:a.path,namespace:'host'}));
  b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:
   a.path==='react'?"export const {useState,useEffect,useRef}=__ctx.hooks;":
   a.path==='react/jsx-runtime'?"export const Fragment='Fragment',jsx=(type,props)=>({type,props}),jsxs=jsx;":
   a.path==='react-native'?"export const Pressable='Pressable',View='View',ActivityIndicator='ActivityIndicator',Modal='Modal',ScrollView='ScrollView',Platform={OS:'ios'},StyleSheet={create:x=>x,absoluteFill:{}},useWindowDimensions=()=>({width:390,height:844});":
   a.path==='react-native-safe-area-context'?"export const SafeAreaView='SafeAreaView';":
   a.path.endsWith('/AccountProvider')?"export const useAccount=()=>__ctx.account;":
   a.path.endsWith('/api')?"export const api=()=>new Promise(resolve=>__ctx.requests.push(resolve));":
   a.path.endsWith('/i18n/store')?"export const useLanguage=()=>({language:__ctx.language});":
   a.path.endsWith('/i18n/ui')?"export const Text='Text',Pressable='CopyPressable';":
   a.path.endsWith('/records')?"export const getBest=async()=>null;":
   a.path.endsWith('/useAudioSettings')?"export const useAudioSettings=()=>({sound:true,music:true});":
   a.path.endsWith('/sounds')?"export const setSoundOn=async()=>{};":
   a.path.endsWith('/music')?"export const setMusicOn=async()=>{};":
   a.path.endsWith('/preference')?"export const usePencilPreference=()=>({available:false,preparing:false});":
   a.path.endsWith('/track')?"export const trackEngagement=()=>{};":
   a.path.endsWith('/RemoveAds')?"export const NoAdsButton='NoAdsButton',AdsSettingsGroup='AdsSettingsGroup';":
   a.path.endsWith('/AccountNameEditor')?"export const AccountNameForm='AccountNameForm',AccountNameLink='AccountNameLink';":
   a.path.endsWith('/rankedHub')?"export const prefetchRankedHub=()=>{};":
   a.path.endsWith('NativeChrome')?"export const NativeButton='NativeButton',NativeIcon='NativeIcon',NativeJourneySheet='NativeJourneySheet',nativeColors={};":
   `export const ${a.path.endsWith('/ResearchCard')?'Feedback':a.path.split('/').at(-1)}='Host';`
  }));
 }}]});
 function host(){const state=hooks(),ctx={hooks:state.api,requests:[],language:'vi',account:{user:{id:'A',name:'Nước Rút'},records:[],sessionState:'ready'}};
  const box={module:{exports:{}},__ctx:ctx,Date,console,setTimeout:()=>0,clearTimeout:()=>{}};vm.runInNewContext(build.outputFiles[0].text,box);const f=box.module.exports;
  const props={mode:'blitz',starting:false,onSelect(){},onPlay(){},onAccount(){},onFriends(){},onPractice(){}};
  return {ctx,close:()=>state.close(),render(ready=true,flush=true){ctx.account.sessionState=ready?'ready':'unavailable';f.setTranslationLanguage(ctx.language);return state.render(()=>f.NativeHomeScreen(props),flush)},flush:()=>state.flush()};
 }
 let h=host();h.render();h.ctx.requests[0]({libraryHome:{directions:[{id:'M4',skill:'Nhân với 11'}]}});await settle();
 assert(texts(h.render()).includes('Gợi ý cho bạn: Nhân với 11'));
 h.ctx.language='en';assert(texts(h.render()).includes('Suggested for you: Multiply by 11'));assert(texts(h.render()).includes('Nước Rút,'),'player names stay verbatim');
 h.ctx.language='vi';assert(texts(h.render()).includes('Gợi ý cho bạn: Nhân với 11'));assert.equal(h.ctx.requests.length,1,'language changes do not refetch or change routing');
 h.ctx.account.user={id:'B',name:'B'};
 assert(!texts(h.render(false,false)).includes('Gợi ý cho bạn:'),'hide old owner immediately before effect cleanup');h.flush();assert(!texts(h.render(false)).includes('Nhân với 11'));
 h.render();assert.equal(h.ctx.requests.length,2);h.ctx.requests[1]({libraryHome:{directions:[]}});await settle();assert(texts(h.render()).includes('Chưa có gợi ý.'));h.close();
 // A late old-owner response must not poison its cache, including A→B→A.
 h=host();h.render();const late=h.ctx.requests[0];h.ctx.account.user={id:'B',name:'B'};h.render();late({libraryHome:{directions:[{skill:'OLD A'}]}});await settle();
 h.ctx.requests[1]({libraryHome:{directions:[{skill:'B only'}]}});await settle();assert(texts(h.render()).includes('B only'));
 h.ctx.account.user={id:'A',name:'A'};assert(!texts(h.render()).includes('B only'));assert.equal(h.ctx.requests.length,3,'obsolete A response was not cached');h.close();
 // Same owner becomes unavailable while fetching: response cannot be reused later.
 h=host();h.render();const old=h.ctx.requests[0];h.render(false);old({libraryHome:{directions:[{skill:'STALE'}]}});await settle();h.render();assert.equal(h.ctx.requests.length,2);assert(!texts(h.render()).includes('STALE'));h.close();
 // Render the real preparation screen and invoke its actual roadmap link/CTA handlers.
 const prep=await esbuild.build({stdin:{contents:"export {CoursePlayer} from './src/training/library/App.jsx';export * as E from './src/training/library/engine.js';import raw from './src/training/library/learning-library.json';import {applyAssessmentPolicy} from './src/training/library/assessment-policy.js';export const data=applyAssessmentPolicy(raw);",resolveDir:root,loader:'jsx'},bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',plugins:[{name:'prep-host',setup(b){
  b.onResolve({filter:/^react$|^react\/jsx-runtime$|backend\.jsx$|celebrate\.jsx$|domMotion$/},a=>({path:a.path,namespace:'prep'}));
  b.onLoad({filter:/.*/,namespace:'prep'},a=>({loader:'js',contents:a.path==='react'?"export const {useState,useEffect,useRef}=__ctx.hooks;export const useLayoutEffect=useEffect,useSyncExternalStore=(subscribe,get)=>get(),useMemo=fn=>fn(),useContext=c=>c.value,createContext=v=>({value:v}),useReducer=(f,v,init)=>useState(()=>init?init(v):v);export default {};":a.path==='react/jsx-runtime'?"export const Fragment='Fragment',jsx=(type,props)=>({type,props}),jsxs=jsx;":a.path.endsWith('backend.jsx')?"export const useServerPlayer=()=>[__ctx.snapshot,a=>__ctx.actions.push(a),false,()=>{}];":a.path.endsWith('celebrate.jsx')?"export const PassCelebration='PassCelebration',EntryCountdown='EntryCountdown',playGo=()=>{};":"export const TIER_OUT=650;export const animateWebNode=()=>null;"}));
 }}]});
 function descendants(n){if(n?.props?.original)n={type:n.props.tag,props:n.props.original};return n==null||typeof n!=='object'?[]:Array.isArray(n)?n.flatMap(descendants):[n,...descendants(n.props?.children)];}
 let prepCases=0;
 for(const phase of ['learn','practice','exam']){
  const state=hooks(),ctx={hooks:state.api,actions:[]};const box={module:{exports:{}},__ctx:ctx,console,Date,Math,performance,URL,setTimeout,clearTimeout};vm.runInNewContext(prep.outputFiles[0].text,box);const f=box.module.exports;
  ctx.snapshot={...f.E.initial('M4'),view:'prep',phase,hasSession:true,index:2,completion:{M4:{learn:true}},examRows:[]};
  const render=()=>state.render(()=>f.CoursePlayer({data:f.data,id:'M4',notes:{},setNotes(){},onBack(){}}),false);
  let nodes=descendants(render()),steps=nodes.filter(n=>n.type==='li'&&String(n.props?.className).startsWith('lp-step'));assert.equal(steps.length,3);
  assert.equal(steps.findIndex(n=>n.props['aria-current']==='step'),['learn','practice','exam'].indexOf(phase));
  let footer=nodes.find(n=>n.props?.className==='lp-prep-cta');footer.props.children.props.onClick();assert.equal(ctx.actions.at(-1).type,'RESUME_RUN');
  const other=phase==='practice'?'exam':'practice',links=nodes.filter(n=>n.type==='button'&&n.props?.['data-phase']);assert.equal(links.length,2,'every step except the one in progress offers its own link');
  assert(!links.some(n=>n.props['data-phase']===phase));links.find(n=>n.props['data-phase']===other).props.onClick();assert.equal(ctx.actions.at(-1).type,'START');assert.equal(ctx.actions.at(-1).phase,other);prepCases++;
 }
 // Compile the actual entry with release defines, and verify requires disappear.
 const entry=fs.readFileSync(path.join(root,'index.ts'),'utf8');
 for(const dev of [false,true]){
  const compiled=await esbuild.build({stdin:{contents:entry,loader:'ts',resolveDir:root},bundle:true,write:false,platform:'node',format:'cjs',minify:true,define:{__DEV__:String(dev)},plugins:[{name:'entry-host',setup(b){b.onResolve({filter:/^expo$|^\.\/App$|^\.\/dev\//},a=>({path:a.path,namespace:'entry'}));b.onLoad({filter:/.*/,namespace:'entry'},a=>({loader:'js',contents:a.path==='expo'?"export const registerRootComponent=x=>globalThis.chosen=x;":a.path==='./App'?"export default 'APP';":a.path.includes('HomeFixtures')?"export const HomeFixtures='DEVELOPMENT_HOME_SENTINEL';":"export const ResultFixtures='DEVELOPMENT_RESULT_SENTINEL';"}));}}]});
  const code=compiled.outputFiles[0].text;
  if(!dev){assert(!code.includes('DEVELOPMENT_HOME_SENTINEL'));assert(!code.includes('DEVELOPMENT_RESULT_SENTINEL'));}
  for(const [query,expected] of [['','APP'],['?homeFixture=1','DEVELOPMENT_HOME_SENTINEL'],['?resultFixture=1','DEVELOPMENT_RESULT_SENTINEL']]){const box={window:{location:{search:query}},URLSearchParams};vm.runInNewContext(code,box);assert.equal(box.chosen,dev?expected:'APP');}
 }
 console.log(JSON.stringify({status:'PASS',checks:['owner change hides hint before effect cleanup','ready/unavailable generation isolation','late callbacks never populate stale cache','A/B/A and empty hints','actual Home course translation Vi/En/Vi without extra request','player names preserved','real prep roadmap and handlers agree for three saved phases','explicit choice starts requested phase','release compile excludes fixture modules','development fixtures still work'],prepCases,scope:'actual source with hook/host adapters and entry compilation; no device/production claim'}));
})().catch(e=>{console.error(e);process.exitCode=1});
