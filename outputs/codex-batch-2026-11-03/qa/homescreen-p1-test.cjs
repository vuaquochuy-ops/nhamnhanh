const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/sprint-result-20261031/server/node_modules/esbuild');
(async()=>{
 const ctx={arrival:{ok:false,first:true,reason:'missing'},standalone:false,remembered:{username:'qa'},resume:null,confirmations:0,reloads:0,account:{user:null,sessionState:'ready'},prepares:[],overflow:true,events:[]};
 const target=new EventTarget(),window={addEventListener:target.addEventListener.bind(target),removeEventListener:target.removeEventListener.bind(target),dispatchEvent:target.dispatchEvent.bind(target)};
 const modules={
  react:`export const useState=(...a)=>__ctx.hooks.useState(...a),useRef=(...a)=>__ctx.hooks.useRef(...a),useEffect=(...a)=>__ctx.hooks.useEffect(...a);`,
  'react/jsx-runtime':`export const Fragment='Fragment',jsx=(type,props)=>typeof type==='function'?type(props):({type,props}),jsxs=jsx;`,
  'react-native':`export const Image='Image',Modal='Modal',Pressable='Pressable',ScrollView='ScrollView',View='View',Platform={OS:'web'},StyleSheet={create:s=>s,absoluteFill:{}};`,
  '@react-native-async-storage/async-storage':`export default {removeItem:async()=>{}};`,
  '../i18n/ui':`export const Text='Text';`,
  '../i18n/core':`export const t=s=>s;`,
  '../i18n/store':`export const useLanguage=()=>{};`,
  '../account/AccountProvider':`export const useAccount=()=>__ctx.account;`,
  '../account/rememberedLogin':`export const rememberedLoginNow=()=>__ctx.remembered,readRememberedLogin=async()=>__ctx.remembered;`,
  '../account/homescreen':`export const confirmInstallResume=async()=>{__ctx.confirmations++;},pendingInstallResume=()=>__ctx.resume,consumeInstallResume=()=>{const r=__ctx.resume;__ctx.resume=null;return r;},reloadForHomescreen=()=>{__ctx.reloads++;return false;};export const homescreenEnvironment=()=>({eligible:true,context:'safari',guide:'generic'}),installState=()=>({}),warmHomescreen=()=>{},subscribeHomescreen=()=>()=>{},closeHomescreenCard=()=>{},laterHomescreen=()=>{},markHomescreenInstalled=()=>{},homescreenEvent=(...a)=>__ctx.events.push(a),claimHomescreenPrompt=()=>true,recordHomescreenCardEligibility=()=>{},startHomescreen=async()=>{},standaloneArrival=__ctx.arrival,isStandalone=()=>__ctx.standalone;export const prepareHomescreen=async username=>{__ctx.prepares.push(username);if(__ctx.overflow&&!username)throw Error('handoff_payload');return {code:'test'};};`,
  './surveyOverlay':`export const acquireSurveyOverlay=()=>true,releaseSurveyOverlay=()=>{},subscribeSurveyOverlay=()=>()=>{};`,
  './AuthPanel':`export const AuthPanel=()=>null;`,
  './useWebMotion':`export const WebMotionView=p=>p.children;`,
  './Button':`export const Button=p=>({type:'Button',props:p});`,
 };
 const out=await esbuild.build({entryPoints:['/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/sprint-result-20261031/src/components/HomescreenInstall.tsx'],bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',plugins:[{name:'guide-host',setup(b){b.onResolve({filter:/.*/},a=>modules[a.path]?{path:a.path,namespace:'test'}:null);b.onLoad({filter:/.*/,namespace:'test'},a=>({contents:modules[a.path],loader:'js'}));}}]});
 const box={module:{exports:{}},__ctx:ctx,window,document:{addEventListener(){},removeEventListener(){}},setTimeout,clearTimeout,console,CustomEvent};vm.runInNewContext(out.outputFiles[0].text,box);
 const slots=[],effects=[];let cursor=0;
 ctx.hooks={useState(initial){const i=cursor++;if(!(i in slots))slots[i]=typeof initial==='function'?initial():initial;return [slots[i],value=>{slots[i]=typeof value==='function'?value(slots[i]):value;}];},useRef(initial){const i=cursor++;return slots[i]??={current:initial};},useEffect(fn,deps){const i=cursor++;if(!slots[i]||!deps.every((v,j)=>Object.is(v,slots[i].deps[j]))){slots[i]?.cleanup?.();slots[i]={deps};effects.push(()=>slots[i].cleanup=fn());}}};
 const render=()=>{cursor=0;const tree=box.module.exports.HomescreenGuide({active:true,onAccount(){}});while(effects.length)effects.shift()();return tree;};
 const tick=async()=>{for(let n=0;n<8;n++)await Promise.resolve();};
 const text=n=>n==null?'':typeof n!=='object'?String(n):[n.props?.children].flat(Infinity).map(text).join('');
 let tree=render();window.dispatchEvent(new CustomEvent('nham:homescreen-guide',{detail:'account'}));await tick();tree=render();assert(text(tree).includes('Kỷ lục của bạn quá nhiều để chuyển tự động.'));
 assert.equal(ctx.events.filter(e=>e[0]==='guide_prepare_failed'&&e[1].restoreReason==='payload').length,1);assert.equal(ctx.prepares.at(-1),undefined);assert(text(tree).includes('Bấm nút Chia sẻ ⬆︎. Không thấy nút này? Bấm ⋯ rồi chọn Chia sẻ'));
 // Sign-in can finish on Account without changing the active screen or browser context.
 // The next guide must use the new account, bypassing the oversized guest snapshot.
 ctx.account={user:{username:'returning_player'},sessionState:'ready'};render();
 window.dispatchEvent(new CustomEvent('nham:homescreen-guide',{detail:'account'}));await tick();tree=render();assert.equal(ctx.prepares.at(-1),'returning_player');assert(!text(tree).includes('Kỷ lục của bạn quá nhiều để chuyển tự động.'));
 slots.length=0;ctx.resume={code:'a'.repeat(32),expires:Date.now()+10000,source:'sheet'};const before=ctx.prepares.length,reloads=ctx.reloads;
 render();await tick();tree=render();assert.equal(ctx.confirmations,1);assert.equal(ctx.prepares.length,before,'resumed guide must not mint a second code');assert.equal(ctx.reloads,reloads,'resumed guide must not reload again');assert.equal(ctx.resume,null);assert.equal(ctx.events.filter(e=>e[0]==='guide_resumed').length,1);assert.equal(ctx.events.filter(e=>e[0]==='guide_ready').length,2);assert(!text(tree).includes('Đang chuẩn bị kỷ lục…'));
 // P1: account entry and welcome variants exercise the real component handlers.
 const reset=()=>{slots.forEach(s=>s?.cleanup?.());slots.length=0;effects.length=0;};
 const renderPart=(part,props={})=>{cursor=0;const n=box.module.exports[part](props);while(effects.length)effects.shift()();return n;};
 const button=(node,label)=>{if(node?.type==='Button'&&node.props.label===label)return node;return [node?.props?.children??[]].flat(Infinity).map(n=>n&&typeof n==='object'?button(n,label):null).find(Boolean);};
 const count=a=>ctx.events.filter(e=>e[0]===a).length;
 reset();renderPart('HomescreenAccountEntry');renderPart('HomescreenAccountEntry');assert.equal(count('account_entry_shown'),1);
 reset();ctx.standalone=true;ctx.account={user:null,sessionState:'ready'};let accounts=0;
 let welcome=renderPart('HomescreenWelcome',{onAccount(){accounts++;}});await tick();welcome=renderPart('HomescreenWelcome',{onAccount(){accounts++;}});assert.equal(count('welcome_shown'),1);assert(ctx.events.some(e=>e[0]==='welcome_shown'&&e[1].restoreReason==='missing'));
 button(welcome,'Đăng nhập').props.onPress();assert.equal(accounts,1);assert.equal(count('welcome_error_login'),1);button(welcome,'Chơi tiếp').props.onPress();renderPart('HomescreenWelcome',{});assert.equal(count('welcome_error_continue'),1);assert.equal(count('welcome_shown'),1);
 reset();Object.assign(ctx.arrival,{ok:true,first:true,loginRequired:true});welcome=renderPart('HomescreenWelcome',{onAccount(){}});renderPart('HomescreenWelcome',{});assert.equal(count('welcome_login_shown'),1);button(welcome,'Để sau, chơi khách').props.onPress();renderPart('HomescreenWelcome',{});assert.equal(count('welcome_login_later'),1);reset();
 console.log('PASS account_entry_shown once/page, welcome_shown reason/once, welcome_error_continue/login, welcome_login_shown/later; real HomescreenGuide: overflow state, then Account sign-in without navigation refreshes the guide listener and prepares the account hint. Controlled hooks, not browser layout QA.');
})().catch(e=>{console.error(e);process.exitCode=1;});
