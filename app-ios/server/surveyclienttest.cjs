const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
const flush=async()=>{for(let i=0;i<30;i++)await Promise.resolve();};
(async()=>{
 const root=path.join(__dirname,'..');
 const built=await esbuild.build({entryPoints:[path.join(root,'src/components/ResearchCard.tsx')],write:false,bundle:true,platform:'node',format:'cjs',tsconfigRaw:{compilerOptions:{jsx:'react'}},jsx:'transform',jsxFactory:'__ctx.element',jsxFragment:'__ctx.Fragment',plugins:[require('./analyticsConsentTestMock.cjs'),{name:'survey-host',setup(b){
  b.onResolve({filter:/^(react|react-native|react-native-safe-area-context)$|\/i18n\/ui$|\/account\/api$|\/account\/AccountProvider$|\/account\/track$|\/SurveyDolphin$|\.\/resultPromptBudget$/},a=>({path:a.path,namespace:'survey-host'}));
  b.onLoad({filter:/.*/,namespace:'survey-host'},a=>({loader:'js',contents:a.path.endsWith('resultPromptBudget')?`export const promptSuppressed=()=>{};`:a.path==='react'?`export const forwardRef=f=>f;export const useState=v=>__ctx.hooks.useState(v),useRef=v=>__ctx.hooks.useRef(v),useEffect=(f,d)=>__ctx.hooks.useEffect(f,d);`:a.path==='react-native'?`export const Pressable='Pressable',View='View',Modal='Modal',ScrollView='ScrollView',KeyboardAvoidingView='View',Platform={OS:'web'},AppState={currentState:'active'},Dimensions={get:()=>({width:390,height:844})},StyleSheet={create:s=>s};`:a.path==='react-native-safe-area-context'?`export const useSafeAreaInsets=()=>({top:0,bottom:0});`:a.path.endsWith('/ui')?`export const Pressable='Pressable',Text='Text',TextInput='TextInput',View='View';`:a.path.endsWith('/api')?`export const api=(p,b)=>__ctx.api(p,b);`:a.path.endsWith('/AccountProvider')?`export const useAccount=()=>__ctx.account;`:a.path.endsWith('/track')?`export const flushTracking=async()=>{},visitorId=async()=> 'a'.repeat(32),trackingSession=()=> 'b'.repeat(32);`:`export const SurveyDolphin='Dolphin';`}));
 }}]});
 function fixture(completed=false,options={}){
  let current,timerId=0;const timers=new Map(),calls=[];
  const ctx={account:{user:null},completed,handler:null,hooks:{
   useState(initial){const owner=current,i=owner.index++;owner.slots[i]??={value:typeof initial==='function'?initial():initial};return[owner.slots[i].value,v=>{owner.slots[i].value=typeof v==='function'?v(owner.slots[i].value):v}];},
   useRef(value){return current.slots[current.index++]??={current:value};},
   useEffect(fn,deps){const owner=current,i=owner.index++,old=owner.slots[i];if(!old||deps.some((d,j)=>d!==old.deps[j])){old?.cleanup?.();owner.slots[i]={deps,fn};owner.effects.push(()=>owner.slots[i].cleanup=fn());}}
  },element:(type,props,...children)=>({type,props:{...props,children}}),Fragment:'Fragment',
  api:(p,b)=>{calls.push({...b});if(ctx.handler)return ctx.handler(p,b);return Promise.resolve(b.action==='eligibility'?{available:!ctx.completed,eligible:!ctx.completed,completed:options.legacy?undefined:ctx.completed,profile:{age:null,motive:null}}:{ok:true,visible:b.action==='open'||b.action==='seen'});}};
  const box={module:{exports:{}},require,__ctx:ctx,console,Promise,Error,Symbol,Math,document:{hidden:false,addEventListener(){},removeEventListener(){}},IntersectionObserver:class{constructor(fn){ctx.intersect=fn}observe(){}disconnect(){}},setTimeout:(fn,delay)=>{const id=++timerId;timers.set(id,{fn,delay});return id;},clearTimeout:id=>timers.delete(id),setInterval:()=>++timerId,clearInterval:()=>{}};
  vm.runInNewContext(built.outputFiles[0].text,box);
  function mount(manual=true,footer=false){const owner={index:0,slots:[],effects:[],output:null};
   const render=()=>{current=owner;owner.index=0;owner.output=box.module.exports.SurveyA({manual,footer,mode:'sprint'});for(const node of nodes())if(node.props?.ref&&node.props.style?.borderStyle==='dashed')node.props.ref.current={};while(owner.effects.length)owner.effects.shift()();return owner.output;};
   const nodes=()=>{const all=[];function walk(x){if(Array.isArray(x))x.forEach(walk);else if(x&&typeof x==='object'){if(x.type==='Modal'&&!x.props.visible)return;all.push(x);walk(x.props?.children);}}walk(owner.output);return all;};
   function text(n){if(n===undefined)return nodes().filter(n=>n.type==='Text').map(n=>text(n.props.children)).join(' ');if(Array.isArray(n))return n.map(text).join('');if(n&&typeof n==='object')return text(n.props?.children);return typeof n==='string'||typeof n==='number'?String(n):'';}
   const button=label=>{const n=nodes().find(n=>n.type==='Pressable'&&(n.props.accessibilityLabel===label||text(n.props.children)===label));assert(n,'Missing '+label);return n;};
   return {render,nodes,text,button,field:()=>nodes().find(n=>n.type==='TextInput'),close:()=>{for(const s of owner.slots)s?.cleanup?.();},strict:()=>{for(const s of owner.slots)if(s?.fn){s.cleanup?.();s.cleanup=s.fn();}}};
  }
  return {ctx,calls,mount,runTimers:async()=>{const pending=[...timers.values()];timers.clear();pending.forEach(t=>t.fn());await flush();},wrapper:()=>box.module.exports.Feedback({mode:'zen'})};
 }
 // The footer owns a fixed slot while eligibility is still in flight; after ✕ it collapses (Huy 08/11: no empty band).
 const slotHeight=n=>{const st=[n.props?.style].flat(Infinity).filter(Boolean);return st.reduce((h,x)=>x.height??h,undefined);};
 const footer=fixture(false),row=footer.mount(false,true);
 row.render();assert(row.nodes().some(n=>slotHeight(n)===44));
 assert.doesNotMatch(row.text(),/Góp ý 4 câu/);
 await footer.runTimers();row.render();
 assert.match(row.text(),/Góp ý 4 câu cho cá heo/);
 assert.equal(footer.calls.filter(c=>c.action==='seen').length,0);
 footer.ctx.intersect([{isIntersecting:true,intersectionRatio:.3}]);await flush();
 assert.equal(footer.calls.filter(c=>c.action==='seen').length,0);
 footer.ctx.intersect([{isIntersecting:true,intersectionRatio:1}]);await flush();row.render();
 assert.equal(footer.calls.filter(c=>c.action==='seen'&&c.surveyPlacement==='footer_row').length,1);
 row.button('Ẩn lời mời góp ý').props.onPress();await flush();row.render();
 assert.equal(footer.calls.filter(c=>c.action==='skip').length,1);
 assert(!row.nodes().some(n=>slotHeight(n)===44),'sau ✕ không còn giữ chỗ 44');assert(row.nodes().some(n=>slotHeight(n)===0));
 row.close();
 // First-time players still see the full A; successful completion changes the Home card immediately.
 const fresh=fixture(false),a=fresh.mount();a.render();await fresh.runTimers();a.render();
 assert.match(a.text(),/4 câu bấm chọn/);assert(!a.nodes().some(n=>n.type==='Modal'));
 await a.button('Cho tôi sin góp ý!').props.onPress();await flush();a.render();
 assert.equal(a.nodes().filter(n=>n.props?.accessibilityRole==='radiogroup').length,6,'A has four ratings and two optional profile questions');
 a.field().props.onChangeText('Góp ý đầu tiên');a.render();await a.button('Gửi góp ý cho cá heo 🐬').props.onPress();await flush();a.render();
 assert.match(a.text(),/Góp ý thêm cho mình nhé/);assert.match(a.text(),/Nhận được rồi!/);
 a.button('Tiếp tục chơi').props.onPress();a.render();fresh.ctx.completed=true;
 await a.button('Góp ý thêm cho mình nhé').props.onPress();await flush();a.render();
 assert.equal(a.nodes().filter(n=>n.props?.accessibilityRole==='radiogroup').length,0);assert.equal(a.nodes().filter(n=>n.type==='TextInput').length,1);
 assert(a.button('Gửi góp ý 🐬').props.disabled);assert.match(a.text(),/Bạn có góp ý gì hay muốn cải tiến gì, cho mình xin nhé\./);
 a.close();
 // Returning users get one voluntary message field; whitespace never enables sending.
 const returning=fixture(true),b=returning.mount();b.render();await returning.runTimers();b.render();
 assert.match(b.text(),/Viết góp ý →/);assert(!b.nodes().some(n=>n.type==='Modal'),'Eligibility never opens a popup automatically');
 await b.button('Góp ý thêm cho mình nhé').props.onPress();await flush();b.render();
 b.field().props.onChangeText('   ');b.render();assert(b.button('Gửi góp ý 🐬').props.disabled);
 b.field().props.onChangeText('Giữ nguyên bản nháp');b.render();b.button('Để sau, chơi tiếp').props.onPress();b.render();
 await b.button('Góp ý thêm cho mình nhé').props.onPress();await flush();b.render();assert.equal(b.field().props.value,'Giữ nguyên bản nháp');
 const submitBefore=returning.calls.filter(c=>c.action==='submit').length;
 const send=b.button('Gửi góp ý 🐬').props.onPress;send();send();await flush();b.render();
 const submits=returning.calls.filter(c=>c.action==='submit');assert.equal(submits.length,submitBefore+1,'Double tap submits once');
 assert.equal(submits.at(-1).note,'Giữ nguyên bản nháp');assert.equal(Object.keys(submits.at(-1).answers).length,0);assert.equal(submits.at(-1).age,'');assert.equal(submits.at(-1).motive,'');
 assert.match(b.text(),/Mình nhận được rồi!/);b.button('Tiếp tục chơi').props.onPress();b.render();
 await b.button('Góp ý thêm cho mình nhé').props.onPress();await flush();b.render();assert.equal(b.field().props.value,'');
 b.field().props.onChangeText('Góp ý thứ hai');b.render();await b.button('Gửi góp ý 🐬').props.onPress();await flush();b.render();
 assert.notEqual(returning.calls.filter(c=>c.action==='submit').at(-1).responseId,submits.at(-1).responseId,'Each new message has an independent receipt');b.close();
 // A failed submit keeps both draft and response ID, so a retry cannot create a duplicate.
 const retry=fixture(true),c=retry.mount();c.render();await retry.runTimers();c.render();await c.button('Góp ý thêm cho mình nhé').props.onPress();await flush();c.render();c.field().props.onChangeText('Đừng làm mất lời nhắn');c.render();
 let failed=false;retry.ctx.handler=async(p,body)=>{if(body.action==='submit'&&!failed){failed=true;throw Error('network');}return {ok:true};};
 await c.button('Gửi góp ý 🐬').props.onPress();await flush();c.render();assert.match(c.text(),/Chưa gửi được/);assert.equal(c.field().props.value,'Đừng làm mất lời nhắn');
 await c.button('Gửi góp ý 🐬').props.onPress();await flush();c.render();const attempts=retry.calls.filter(c=>c.action==='submit');assert.equal(attempts.length,2);assert.equal(attempts[0].responseId,attempts[1].responseId);c.close();
 // Late eligibility responses cannot undo completion in another mounted instance.
 const concurrent=fixture(false),d=concurrent.mount(),automatic=concurrent.mount(false);let eligibilityCalls=0,lateEligibility;
 concurrent.ctx.handler=(p,body)=>{if(body.action==='eligibility'){if(++eligibilityCalls===2)return new Promise(resolve=>lateEligibility=resolve);return Promise.resolve({completed:false,available:true,eligible:true,profile:{age:null,motive:null}});}return Promise.resolve({ok:true,visible:true});};
 d.render();automatic.render();await concurrent.runTimers();d.render();automatic.render();
 await d.button('Cho tôi sin góp ý!').props.onPress();await flush();d.render();d.field().props.onChangeText('Hoàn thành A');d.render();await d.button('Gửi góp ý cho cá heo 🐬').props.onPress();await flush();
 lateEligibility({completed:false,available:true,eligible:true,profile:{age:null,motive:null}});await flush();d.render();automatic.render();assert.equal(automatic.text(),'','A stale invitation cannot return after a successful completion elsewhere');assert.match(d.text(),/Góp ý thêm cho mình nhé/);d.close();automatic.close();
 // StrictMode and old-server compatibility; account changes remount and discard the previous draft.
 const legacy=fixture(false,{legacy:true}),e=legacy.mount();e.render();e.strict();await legacy.runTimers();e.render();assert.match(e.text(),/4 câu bấm chọn/);assert.equal(legacy.wrapper().props.key,'guest');legacy.ctx.account.user={id:'another-account'};assert.equal(legacy.wrapper().props.key,'another-account');e.close();
 const stale=fixture(true),f=stale.mount();f.render();let resolve;stale.ctx.handler=()=>new Promise(r=>resolve=r);await stale.runTimers();f.close();resolve({completed:true,available:false,profile:{age:null,motive:null}});await flush();f.render();assert(!f.nodes().some(n=>n.type==='Modal'));f.close();
 console.log('PASS: real survey component first A, post-A short form, no automatic popup, empty validation, drafts, repeated messages, double-tap, retry identity, cross-instance completion, StrictMode, legacy server and account isolation.');
})().catch(error=>{console.error(error);process.exitCode=1;});
