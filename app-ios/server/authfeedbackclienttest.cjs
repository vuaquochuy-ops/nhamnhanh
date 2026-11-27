// Real AuthPanel / AccountScreen, controlled hooks and API. No real accounts.
const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
const tick=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
class ApiError extends Error{constructor(message,status,code){super(message);this.status=status;this.code=code;}}
const ctx={remembered:null,events:[],ApiError};
const modules={
 '../native/NativeChrome':`export const NativeTopBar='NativeTopBar',NativeField='NativeField',NativeSegment='NativeSegment',nativeCard={};export const NativeButton=p=>({type:'Button',props:p});`,
 '../native/useAndroidBack':`export const useAndroidBackAction=()=>{};`,
 '../audio/useAudioSettings':`export const useAudioSettings=()=>({sound:true,music:true});`,
 '../audio/sounds':`export const setSoundOn=()=>{};`,
 '../audio/music':`export const setMusicOn=()=>{};`,
 '../components/ResearchCard':`export const Feedback=()=>null;`,
 '../components/AnalyticsPrivacy':`export const AnalyticsPrivacySettings=()=>null;`,
 '../pencil/PencilSettings':`export const PencilSettings=()=>null;`,
 '../components/AuthField':`export const AuthFieldFocusContext={Provider:p=>p.children};export const AuthField='AuthField';`,
 react:`export const forwardRef=f=>f;export const useState=(...a)=>__ctx.hooks.useState(...a),useRef=(...a)=>__ctx.hooks.useRef(...a),useEffect=(...a)=>__ctx.hooks.useEffect(...a),useCallback=f=>f;`,
 'react/jsx-runtime':`export const Fragment='Fragment',jsx=(type,props)=>typeof type==='function'?type(props):({type,props}),jsxs=jsx;`,
 'react-native':`export const Platform={get OS(){return __ctx.platform??'web';}},Keyboard={dismiss(){},addListener:()=>({remove(){}}),isVisible:()=>false},TextInput={State:{currentlyFocusedInput:()=>null}},View='View',Pressable='Pressable',ScrollView='ScrollView',StyleSheet={create:s=>s};`,
 'react-native-safe-area-context':`export const SafeAreaView='SafeAreaView';`,
 '../i18n/ui':`export const Pressable='Pressable',Text='Text',TextInput='TextInput';`,
 '../i18n/core':`export const t=(s,v={})=>s.replace(/\\{(\\w+)\\}/g,(_,k)=>v[k]??'');`,
 '../i18n/format':`export const formatRecord=(m,v)=>String(v);`,
 '../account/AccountProvider':`export const useAccount=()=>__ctx.account;`,
 '../account/api':`export const ApiError=__ctx.ApiError;`,
 '../account/rememberedLogin':`export const rememberedLoginNow=()=>__ctx.remembered,readRememberedLogin=async()=>__ctx.remembered;`,
 '../account/connectionDiagnostics':`export const lastConnectionDiagnostic=()=>null;`,
 '../account/track':`export const trackEngagement=(...a)=>__ctx.events.push(a);`,
 './AuthField':`export const AuthField=p=>({type:'Input',props:p});`,
 './AuthButton':`export const Button=p=>({type:'Button',props:p});`,
 './Button':`export const Button=p=>({type:'Button',props:p});`,
 './ForgotPasswordForm':`export const ForgotPasswordForm=p=>({type:'Forgot',props:p});`,
 './ManualRecoveryForm':`export const ManualRecoveryForm=p=>({type:'Support',props:p});`,
};
modules['../components/HomescreenInstall']=`export const HomescreenAccountEntry=()=>null;`;
modules['../monetization/RemoveAds']=`export const AdsSettingsGroup=()=>null,NoAdsButton=()=>null;`;
modules['../components/AccountNameEditor']=`export const AccountNameForm=()=>null,AccountNameLink=()=>null;`;
const nulls=['../components/KeyboardSettings','../i18n/LanguageSettings','../safety/PlayerSafety','../components/RecoveryEmailForm','../components/LegalLinks'];
for(const m of nulls){const name=m.endsWith('PlayerSafety')?'SafetySettings':m.split('/').pop();modules[m]=`export const ${name}=()=>null;`;}
modules['../components/AuthPanel']=`export const AuthPanel=p=>({type:'Panel',props:p});`;
modules['../components/RegistrationComplete']=`export const RegistrationComplete=p=>({type:'Complete',props:p});`;
async function build(file){const out=await esbuild.build({entryPoints:[path.join(__dirname,'../src',file)],write:false,bundle:true,platform:'node',format:'cjs',jsx:'automatic',plugins:[{name:'boundaries',setup(b){b.onResolve({filter:/.*/},a=>modules[a.path]?{path:a.path,namespace:'test'}:null);b.onLoad({filter:/.*/,namespace:'test'},a=>({loader:'js',contents:modules[a.path]}));}}]});const timers=new Map();const box={module:{exports:{}},__ctx:ctx,process:{env:{}},Error,setTimeout:(fn,ms)=>{const id={};timers.set(id,{fn,ms});return id;},clearTimeout:id=>timers.delete(id)};vm.runInNewContext(out.outputFiles[0].text,box);return{exports:box.module.exports,timers};}
function fixture(Component,props={}){const slots=[],effects=[],calls=[];let cursor=0,tree;ctx.events=[];ctx.account={user:null,records:[],queuedRuns:[],sessionState:'ready',loading:false,recovery:{},authenticate:(...args)=>new Promise((resolve,reject)=>calls.push({args,resolve,reject}))};ctx.hooks={useState(v){const i=cursor++;if(!(i in slots))slots[i]=typeof v==='function'?v():v;return[slots[i],v=>{slots[i]=typeof v==='function'?v(slots[i]):v;}];},useRef(v){const i=cursor++;return slots[i]??={current:v};},useEffect(fn,deps){const i=cursor++;if(!slots[i]||!deps.every((v,j)=>Object.is(v,slots[i].deps[j]))){slots[i]?.cleanup?.();slots[i]={deps};effects.push(()=>slots[i].cleanup=fn());}}};
 const walk=(pred,n)=>!n||typeof n!=='object'?[]:[...(pred(n)?[n]:[]),...[n.props?.children].flat(Infinity).flatMap(x=>walk(pred,x))];
 const nodes=p=>walk(p,tree),text=n=>n==null||typeof n==='boolean'?'':typeof n!=='object'?String(n):[n.props?.children].flat(Infinity).map(text).join('');
 const render=()=>{cursor=0;tree=Component(props);while(effects.length)effects.shift()();return tree;};
 const input=label=>nodes(n=>n.type==='Input'&&(n.props.label===label||n.props.accessibilityLabel===label))[0];
 const button=label=>nodes(n=>n.type==='Button'&&n.props.label===label)[0];
 const fill=(label,value)=>{input(label).props.onChangeText(value);render();};
 render();return{render,nodes,text,input,button,fill,calls,close(){for(const s of slots)s?.cleanup?.();}};
}
(async()=>{
 const panel=await build('components/AuthPanel.tsx'),screen=await build('screens/AccountScreen.tsx');
 let started=[],ended=0;const props={onAuthStart:r=>started.push(r),onAuthEnd:()=>ended++,onContinue(){}};
 let f=fixture(panel.exports.AuthPanel,props);await tick();f.render();assert(f.input('Tên hiển thị'),'New device defaults register');assert.equal(f.button('Tạo tài khoản và lưu kỷ lục').props.disabled,true);
 // No input rewriting or email query while typing. Validation after blur only.
 f.fill('Tên hiển thị','Nguyễn An');assert.equal(f.input('Tên hiển thị').props.value,'Nguyễn An');
 f.fill('Email','not-an-email');assert.equal(f.input('Email').props.error,undefined);f.input('Email').props.onBlur();f.render();assert(f.input('Email').props.error);assert.equal(f.calls.length,0);
 f.fill('Email','qa@example.invalid');f.fill('Mật khẩu','password-123');f.input('Mật khẩu').props.onToggleReveal();f.render();assert.equal(f.input('Mật khẩu').props.secureTextEntry,false);
 f.button('Tạo tài khoản và lưu kỷ lục').props.onPress();f.input('Mật khẩu').props.onSubmitEditing();assert.equal(f.calls.length,1,'Duplicate guard');assert.equal(f.calls[0].args[4].email,'qa@example.invalid');assert.equal(f.calls[0].args[4].feedbackConsent,false);assert.deepEqual(started,[true]);
 f.calls[0].reject(new ApiError('Email exists',400,'email_taken'));await tick();f.render();assert.equal(f.input('Email').props.error,'Email này đã có tài khoản.');f.button('Đăng nhập bằng email này').props.onPress();f.render();assert.equal(f.input('Email hoặc tên đăng nhập').props.value,'qa@example.invalid');assert.equal(f.input('Mật khẩu').props.value,'');assert(ctx.events.some(e=>e[2].authReason==='email_taken'));
 for(let n=1;n<=2;n++){f.fill('Mật khẩu','password-123');f.button('Đăng nhập').props.onPress();f.calls[n].reject(new ApiError('generic',401));await tick();f.render();assert.equal(f.input('Mật khẩu').props.value,'');assert.equal(f.input('Email hoặc tên đăng nhập').props.value,'qa@example.invalid');assert(f.button('Quên mật khẩu'));assert(f.button('Tạo tài khoản mới'));}
 assert(f.text(f.render()).includes('Đã sai 2 lần'));f.button('Quên mật khẩu').props.onPress();f.render();assert.equal(f.nodes(n=>n.type==='Forgot')[0].props.initialUsername,'qa@example.invalid');assert.equal(ended,3);f.close();
 ctx.remembered={username:'old_user',at:Date.now()};f=fixture(panel.exports.AuthPanel,props);assert.equal(f.input('Email hoặc tên đăng nhập').props.value,'old_user');assert(f.text(f.render()).includes('Chào lại!'));f.close();ctx.remembered=null;
 // Identity confirmation renders success / completion before slow guest sync resolves.
 let back=0;f=fixture(screen.exports.AccountScreen,{onBack:()=>back++,onDeleted(){}});f.nodes(n=>n.type==='Panel')[0].props.onAuthStart(false);f.render();ctx.account.user={id:'new',name:'An',username:'qa'};f.render();f.render();assert(f.text(f.render()).includes('Đăng nhập thành công'));assert.equal(back,0);const timer=[...screen.timers.values()].find(t=>t.ms===4000);assert(timer);timer.fn();f.render();assert(!f.text(f.render()).includes('Đăng nhập thành công'));f.close();
 f=fixture(screen.exports.AccountScreen,{onBack(){},onDeleted(){}});f.nodes(n=>n.type==='Panel')[0].props.onAuthStart(true);f.render();ctx.account.user={id:'registered',name:'An',username:'auto_123'};f.render();f.render();assert.equal(f.nodes(n=>n.type==='Complete').length,1);assert.equal(f.nodes(n=>n.type==='Panel').length,0);f.close();
 f=fixture(screen.exports.AccountScreen,{onBack(){},onDeleted(){}});ctx.account.user={id:'restored',name:'An',username:'existing'};f.render();assert.equal(f.nodes(n=>n.type==='Complete').length,0);assert(!f.text(f.render()).includes('Đăng nhập thành công'));f.close();
 ctx.platform='ios';f=fixture(screen.exports.AccountScreen,{onBack(){},onDeleted(){}});const nativeSwitch=f.nodes(n=>n.type==='Panel')[0].props.renderFormSwitch;assert.equal(typeof nativeSwitch,'function');let chosen;const tabs=nativeSwitch('register',false,v=>chosen=v);assert.equal(tabs.type,'NativeSegment');assert.equal(tabs.props.value,'register');tabs.props.onChange('login');assert.equal(chosen,'login');f.close();
 f=fixture(panel.exports.AuthPanel,{...props,renderFormSwitch:(value,disabled,onChange)=>({type:'NativeSegment',props:{value,disabled,onChange}})});assert(f.input('Tên hiển thị'));assert(!f.button('Đăng nhập'),'Native switch replaces the duplicate web footer');f.nodes(n=>n.type==='NativeSegment')[0].props.onChange('login');f.render();assert(f.input('Email hoặc tên đăng nhập'));assert.equal(f.nodes(n=>n.type==='NativeSegment')[0].props.value,'login');f.close();ctx.platform='web';
 console.log('PASS real AuthPanel: defaults, untouched Vietnamese typing, blur validation, no typing lookup, reveal, duplicate guard, email_taken, generic401 exits/2failures, email carry; AccountScreen confirmed identity before sync and registration completion. Controlled hooks, not device IME/autofill QA.');
})().catch(e=>{console.error(e);process.exitCode=1;});
