const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const root=path.join(__dirname,'..');
const flush=async()=>{for(let i=0;i<8;i++)await Promise.resolve();};
async function fixture(platform,language,saved){
 const state={language,props:[],values:new Map(saved??[]),wait:new Map()};
 const result=await esbuild.build({stdin:{contents:`export * from './src/i18n/core';export * from './src/i18n/store';export * from './src/i18n/ui';export {renderToStaticMarkup} from 'react-dom/server';export {createElement} from 'react';`,resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',external:['react','react/jsx-runtime','react-dom/server'],plugins:[{name:'locale-platform',setup(b){
  b.onResolve({filter:/^(react-native|react-native-svg|expo-localization|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'locale'}));
  b.onLoad({filter:/.*/,namespace:'locale'},a=>({loader:'js',contents:a.path==='react-native'?`import {createElement,forwardRef} from 'react';function host(tag){return forwardRef((p,r)=>{__state.props.push(p);return createElement(tag,{},p.children)})}export const Text=host('span'),View=host('section'),TextInput=host('input'),Pressable=host('button'),Platform={OS:${JSON.stringify(platform)}},AppState={addEventListener:()=>({remove(){}})},Animated={createAnimatedComponent:c=>c};`:a.path==='react-native-svg'?`import {forwardRef,createElement} from 'react';export const Text=forwardRef((p,r)=>createElement('text',{},p.children));`:a.path==='expo-localization'?`export const getLocales=()=>[{languageTag:__state.language}];export const getCalendars=()=>[{timeZone:'UTC'}];`:`export default {getItem:key=>__state.wait.has(key)?new Promise(resolve=>__state.wait.set(key,resolve)):Promise.resolve(__state.values.get(key)??null),setItem:async(key,value)=>{__state.values.set(key,value);}};`}));
 }}]});
 const sandbox={module:{exports:{}},require,console,setTimeout,clearTimeout,Intl,__state:state,navigator:{get language(){return state.language},get languages(){return[state.language]}},document:{documentElement:{},title:''}};
 vm.runInNewContext(result.outputFiles[0].text,sandbox);await flush();return{...sandbox.module.exports,state,document:sandbox.document};
}
(async()=>{
 for(const os of ['web','ios'])for(const tag of ['vi-VN','vi','VI_vn','en-GB','fr-FR','ja-JP']){
  const f=await fixture(os,tag);const want=os==='web'||/^vi/i.test(tag)?'vi':'en';assert.equal(f.languageState().choice,want);assert.equal(f.languageState().language,want,'1.0.3 (Huy 26/11): app mới cài theo ngôn ngữ đầu của máy; web giữ tiếng Việt');
  assert.equal(f.t('Nước Rút'),want==='vi'?'Nước Rút':'Sprint');
  f.chooseLanguage('en');assert.equal(f.t('Ngôi đền não to'),'Brain Temple');f.state.language='vi-VN';assert.equal(f.getLanguage(),'en','Device changes cannot undo an explicit English choice');f.chooseLanguage('vi');assert.equal(f.getLanguage(),'vi');
 }
 const f=await fixture('ios','en-US');f.chooseLanguage('en');
 assert.equal(f.t('20 câu'),'20 questions');assert.equal(f.t('1 câu'),'1 question');assert.equal(f.t('1 ván'),'1 game');assert.equal(f.t('1.1 giây'),'1.1 seconds');assert.equal(f.t('THẦN ĐỒNG'),'PRODIGY');assert.equal(f.t('Số điện thoại chưa đúng định dạng.'),'Phone number is not in the right format.');assert.equal(f.t('Chưa được xếp hạng: Luật chơi không được hỗ trợ.. Nhật ký vẫn giữ trên máy.'),'Not ranked: Unsupported game rules.. The log is saved on this device.');
 assert.equal(f.t('9/12 người chơi Bậc 1 nhanh hơn bạn.'),'9/12 Tier 1 players are faster than you.');
 assert.equal(f.t('Bạn hơn 3/12 người chơi Bậc 1.'),'You beat 3/12 Tier 1 players.');
 assert.equal(f.t('50% của 80'),'50% of 80');assert.equal(f.t('100 giảm 15%'),'Decrease 100 by 15%');
 assert.equal(f.t('Chào {0}!',{0:'Nước Rút'}),'Hi Nước Rút!','Names in placeholders stay verbatim');
 assert.equal(f.t('Nước Rút giành ngôi đầu buổi với 42 điểm.'),'Nước Rút takes the session lead with 42 points.');
 assert.equal(f.t('{w} KHÔNG GỠ NHỤC. {w} CHUYỂN NHỤC.',{w:'HÙNG'}),"HÙNG DIDN'T ERASE THE EMBARRASSMENT. JUST PASSED IT ON.");
 assert.equal(f.t('  '),'  ');assert.equal(f.t('foo  bar\n\nbaz'),'foo  bar\n\nbaz');f.chooseLanguage('vi');assert.equal(f.t('Nhẩm\n\nNhanh'),'Nhẩm\n\nNhanh');f.chooseLanguage('en');assert.equal(f.t('4 × 18'),'4 × 18');assert.equal(f.t('Invalid user input <script>'),'Invalid user input <script>');
 const h=f.createElement,render=element=>f.renderToStaticMarkup(element);
 assert.match(render(h(f.Text,null,'ĐÃ NHẨM')),/SOLVED/);
 assert.match(render(h(f.Text,null,['Câu đúng ',20,' · bỏ qua'])),/Correct answers 20 · skipped/);
 assert.match(render(h(f.Text,{verbatim:true},'Nước Rút')),/Nước Rút/,'A name identical to a label stays unchanged');
 assert.match(render(h(f.SvgText,null,'TẤT CẢ QUỲ XUỐNG')),/ALL BOW DOWN/);
 const event=()=>{};render(h(f.Pressable,{accessibilityLabel:'Xoá một số',onTouchStart:event},h(f.Text,null,'Xoá')));
 assert(f.state.props.some(p=>p.onTouchStart===event&&p.accessibilityLabel==='Delete one digit'),'Localization forwards the original immediate-input handler');
 render(h(f.TextInput,{placeholder:'Mật khẩu',value:'Nước Rút'}));assert(f.state.props.some(p=>p.placeholder==='Password'&&p.value==='Nước Rút'),'Only input hints are translated, never typed content');
 f.bindAccountLanguage('a','vi');await flush();assert.equal(f.getLanguage(),'vi');const old=f.languageState().revision;
 f.chooseLanguage('en');f.bindAccountLanguage('a','vi',old);assert.equal(f.getLanguage(),'en');assert(f.languageState().pending);
 const duringWrite=f.languageState().revision;f.confirmAccountLanguage('a','en');assert(!f.languageState().pending);f.bindAccountLanguage('a','vi',duringWrite);assert.equal(f.getLanguage(),'en','A profile fetched during the write cannot undo a confirmed choice');f.bindAccountLanguage('a','vi',old);assert.equal(f.getLanguage(),'en','Late profile response cannot undo a newer choice');
 f.bindAccountLanguage('b','vi');await flush();assert.equal(f.getLanguage(),'vi');f.confirmAccountLanguage('a','en');assert.equal(f.getLanguage(),'vi','Previous account completion cannot update the current user');
 f.bindAccountLanguage(null);await flush();assert.equal(f.getLanguage(),'en','Signing out restores the guest device choice');
 f.state.values.set('language:choice:v1:a',JSON.stringify({choice:'en',pending:true}));f.bindAccountLanguage('a','vi');await flush();assert.equal(f.getLanguage(),'en');assert(f.languageState().pending,'An offline override survives restart until sync');
 f.chooseLanguage('vi');f.confirmAccountLanguage('a','vi');assert.equal(f.getLanguage(),'vi');
 for(const os of ['web','ios']){
  for(const value of ['auto',JSON.stringify({choice:'auto',pending:false})]){const legacy=await fixture(os,'en-US',[['language:choice:v1',value]]);assert.equal(legacy.getLanguage(),os==='web'?'vi':'en',os==='web'?'Old automatic cache migrates to Vietnamese':'1.0.3: giá trị vi không nhãn trên máy Mỹ là tự đoán cũ → tiếng Anh');}
  const remembered=await fixture(os,'vi-VN',[['language:choice:v1',JSON.stringify({choice:'en',pending:false})]]);assert.equal(remembered.getLanguage(),'en','Remember a manually selected English guest language');
  remembered.bindAccountLanguage('legacy','auto');await flush();assert.equal(remembered.getLanguage(),'vi','Old automatic profile migrates to Vietnamese');
  remembered.bindAccountLanguage('new');await flush();assert.equal(remembered.getLanguage(),os==='web'?'vi':'en',os==='web'?'Accounts without a preference default to Vietnamese':'1.0.3: tài khoản chưa chọn theo lựa chọn trên máy');
 }
 // Static support/privacy pages follow explicit links and otherwise default to Vietnamese.
 const legal=fs.readFileSync(path.join(root,'public/legal-language.js'),'utf8');
 for(const page of ['support','privacy'])for(const browser of ['vi-VN','en-US','fr-FR'])for(const [pathname,search,expected]of[[`/${page}.html`,'',null],[`/${page}.en.html`,'',null],[`/${page}.html`,'?lang=en',`/${page}.en.html?lang=en`],[`/${page}.en.html`,'?lang=vi',`/${page}.html?lang=vi`],[`/${page}.html`,'?lang=fr',null]]){let target=null;vm.runInNewContext(legal,{location:{pathname,search,replace:value=>target=value},URLSearchParams,navigator:{language:browser,languages:[browser]}});assert.equal(target,expected);}
 const catalog=require('../src/i18n/en.json');for(const[key,value]of Object.entries(catalog)){
  assert.equal(typeof value,'string');assert(value.trim());
  const args=s=>[...new Set([...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]))].sort();assert.deepEqual(args(value),args(key),'Preserve placeholders: '+key);
 }
 // Chỉ dịch câu ở biên hiển thị, không đi vào engine có seed hoặc replay.
 const src=fs.readFileSync(path.join(root,'src/components/QuestionBoard.tsx'),'utf8');assert(src.includes('const qText = t(question.text)'));
 console.log('PASS: web Vietnamese default; iOS 1.0.3 default by first device language, manual English/Vi restore, legacy auto migration, static page defaults, account isolation/offline/stale responses, text/SVG/accessibility/input preservation, all catalog placeholders.');
})().catch(e=>{console.error(e);process.exit(1)});
