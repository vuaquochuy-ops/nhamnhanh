const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const root=path.resolve(__dirname,'..');
async function host(file,os){
 const result=await esbuild.build({entryPoints:[path.join(root,file)],bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',external:['react','react/jsx-runtime'],plugins:[{name:'keyboard-host',setup(b){
 b.onResolve({filter:/^(react-native|react-native-keyboard-controller)$/},a=>({path:a.path,namespace:'host'}));
 b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:a.path==='react-native'?`export const Platform={OS:${JSON.stringify(os)}},ScrollView='ScrollView',View='View',KeyboardAvoidingView='RNKeyboardAvoidingView';`:`export const KeyboardAwareScrollView='Aware',KeyboardAvoidingView='ControllerAvoiding',KeyboardProvider='Provider';`}));
 }}]});
 const box={module:{exports:{}},require,console};vm.runInNewContext(result.outputFiles[0].text,box);return box.module.exports;
}
(async()=>{
 const web=await host('src/native/KeyboardScroll.tsx','web'),render=c=>c.render??c,ref={current:null},onScroll=()=>{};
 const w=render(web.KeyboardScroll)({children:'form',keyboardDismissMode:'on-drag',contentContainerStyle:{gap:12},onScroll,bottomOffset:88},ref);
 assert.equal(w.type,'ScrollView');assert.equal(w.props.onScroll,onScroll);assert.equal(w.props.keyboardDismissMode,'on-drag');assert(!('bottomOffset' in w.props));assert.equal(w.props.ref,ref);
 for(const os of ['ios','android']){
  const n=await host('src/native/KeyboardScroll.native.tsx',os),element=render(n.KeyboardScroll)({children:'form'},ref);
  assert.equal(element.type,'Aware');assert.equal(render(n.KeyboardScroll)({keyboardAware:false},ref).type,'ScrollView');assert.equal(element.props.extraKeyboardSpace,44);assert.equal(element.props.bottomOffset,44);assert.equal(element.props.keyboardShouldPersistTaps,'handled');assert.equal(element.props.keyboardDismissMode,os==='ios'?'interactive':'on-drag');assert.equal(element.props.automaticallyAdjustKeyboardInsets,false);
  assert.equal(render(n.KeyboardScroll)({bottomOffset:100},ref).props.bottomOffset,120);
  const r=await host('src/native/formReturn.ts',os);let count=0;const next=r.nativeReturn('next',()=>count++);assert.equal(next.submitBehavior,'submit');next.onSubmitEditing();assert.equal(count,1);assert.equal(r.nativeReturn('go',()=>{}).submitBehavior,'blurAndSubmit');
 }
 const r=await host('src/native/formReturn.ts','web');assert.equal(Object.keys(r.nativeReturn('go',()=>assert.fail())).length,0,'web Return stays unchanged');
 const sheet=await host('src/native/KeyboardSheet.tsx','web');assert.equal(sheet.KeyboardSheet({children:'form'}).type,'View');assert.equal(sheet.KeyboardSheet({webAvoiding:true,behavior:'padding'}).type,'RNKeyboardAvoidingView');
 const screens=['screens/AccountScreen','screens/PasswordResetScreen','screens/GroupScreen','screens/ResultScreen','screens/versus/LobbyView','screens/versus/VersusInviteParts','native/NativeFriendsScreen','components/RecoveryEmailPrompt','components/ResearchCard','components/ReturnSurvey','safety/PlayerSafety'];
 for(const file of screens)assert(fs.readFileSync(path.join(root,'src',file+'.tsx'),'utf8').includes('<KeyboardScroll'),file+' routes form body through keyboard scroller');
 const account=fs.readFileSync(path.join(root,'src/screens/AccountScreen.tsx'),'utf8');assert(!/revealFocusedField|keyboardDidShow|scrollResponderScrollNativeHandleToKeyboard/.test(account),'no competing manual scroll');
 for(const file of ['components/RecoveryEmailPrompt','components/ResearchCard','components/ReturnSurvey','safety/PlayerSafety'])assert(fs.readFileSync(path.join(root,'src',file+'.tsx'),'utf8').includes('<KeyboardSheet'),file+' resizes modal');
 assert(!/TextInput|NativeField|AuthField/.test(fs.readFileSync(path.join(root,'src/practice/PracticePlay.tsx'),'utf8')),'practice sheet uses game keypad, not system input');
 console.log('PASS native keyboard adapter/Return actions, web ScrollView + handlers preserved, every input screen and modal covered, no competing account scroll');
})().catch(e=>{console.error(e);process.exitCode=1});
