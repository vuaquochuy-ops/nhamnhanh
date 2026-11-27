const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const root=path.join(__dirname,'..');
async function runtime({native=true,failedPreparation=false}={}){
 const ctx={calls:[],files:[],players:[],release:null,prepared:false,mode:false};
 const adapter=path.join(root,'src/audio/bufferedFeedback.ios.ts');
 const build=await esbuild.build({stdin:{contents:"export * from './src/audio/sounds';export * from './src/audio/haptics';",resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',define:{__DEV__:'false'},plugins:[{name:'ios-buffered-feedback',setup(b){
 b.onResolve({filter:/\/bufferedFeedback$|^\.\/bufferedFeedback$/},()=>({path:adapter}));
 b.onResolve({filter:/^(expo|react-native|expo-audio|expo-asset|expo-haptics|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'mock'}));
 b.onLoad({filter:/.*/,namespace:'mock'},a=>({loader:'js',contents:{
 'react-native':"export const Platform={OS:'ios'};",
 'expo':'export const requireOptionalNativeModule=()=>__ctx.native;',
 'expo-audio':'export const setAudioModeAsync=async()=>{__ctx.mode=true;},createAudioPlayer=__ctx.createPlayer;',
 'expo-asset':`export const Asset={fromModule:source=>({uri:'file:///app/'+source,localUri:'file:///app/'+source,downloadAsync:async()=>{__ctx.files.push(source);}})};`,
 'expo-haptics':"export const selectionAsync=async()=>__ctx.calls.push(['fallback-haptic']),impactAsync=selectionAsync,notificationAsync=selectionAsync,ImpactFeedbackStyle={},NotificationFeedbackType={};",
 '@react-native-async-storage/async-storage':'export default {getItem:async()=>null,setItem:async()=>{}};',
 }[a.path]}));
 b.onLoad({filter:/\.(wav|mp3)$/},a=>({loader:'js',contents:`module.exports=${JSON.stringify(path.basename(a.path))};`}));
 }}]});
 ctx.native=native?{version:1,prepareAsync:async paths=>{
 assert.equal(ctx.mode,true,'Configure shared session before preparing native audio');
 assert.equal(Object.keys(paths).length,44,'All cues prepared, including first-use combo/duel/result cues');
 ctx.calls.push(['prepare',Object.keys(paths).sort()]);await new Promise(resolve=>ctx.release=resolve);
 if(failedPreparation)throw Error('unavailable');ctx.prepared=true;
 },setEnabled:on=>ctx.calls.push(['enabled',on]),prepareHaptics:()=>ctx.calls.push(['prepare-haptics']),haptic:kind=>ctx.calls.push(['haptic',kind]),play:(...args)=>{assert(ctx.prepared);ctx.calls.push(['sound',...args]);}}:null;
 ctx.createPlayer=source=>{ctx.players.push(source);return{isLoaded:true,currentTime:0,playing:false,volume:1,setPlaybackRate(){},play(){ctx.calls.push(['fallback-sound',source]);},seekTo:async()=>{},addListener:()=>({remove(){}})};};
 const box={module:{exports:{}},__ctx:ctx,console,setTimeout,clearTimeout};vm.runInNewContext(build.outputFiles[0].text,box);
 return{ctx,api:box.module.exports};
}
async function gateRuntime(initiallyReady=false){
 const ctx={state:undefined,effects:[],ready:initiallyReady,resolve:null,haptics:0};
 const build=await esbuild.build({entryPoints:[path.join(root,'src/audio/FeedbackReady.tsx')],bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',plugins:[require('./localizationLegacyMock.cjs'),{name:'cold-feedback-gate',setup(b){
 b.onResolve({filter:/^(react|react\/jsx-runtime|react-native)$|^\.\/(sounds|haptics)$|useAndroidBack$/},a=>({path:a.path,namespace:'mock'}));
 b.onLoad({filter:/.*/,namespace:'mock'},a=>({loader:'js',contents:{
 '../native/useAndroidBack':'export const useAndroidBackAction=()=>{};',
 'react':'export const useState=v=>{if(__ctx.state===undefined)__ctx.state=typeof v==="function"?v():v;return[__ctx.state,v=>{__ctx.state=v;}];},useEffect=f=>__ctx.effects.push(f);',
 'react/jsx-runtime':'export const Fragment="Fragment",jsx=(type,props)=>({type,props}),jsxs=jsx;',
 'react-native':'export const Platform={OS:"ios"},ActivityIndicator="Spinner",Pressable="Pressable",View="View",Text="Text";',
 './sounds':'export const areGameSoundsReady=()=>__ctx.ready,prepareGameSounds=()=>new Promise(resolve=>__ctx.resolve=resolve);',
 './haptics':'export const prepareHaptics=()=>{__ctx.haptics++;};',
 }[a.path]}));
 }}]});
 const box={module:{exports:{}},__ctx:ctx,console};vm.runInNewContext(build.outputFiles[0].text,box);
 const render=()=>box.module.exports.FeedbackReady({children:'game-child',onBack:()=>{}});
 return{ctx,render};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
 const {ctx,api}=await runtime();const warming=api.prepareGameSounds();
 for(let i=0;i<10&&!ctx.release;i++)await settle();
 assert(ctx.release);assert.equal(api.areGameSoundsReady(),false,'Cold run cannot start with unprepared first-use sounds');
 const duplicate=api.prepareGameSounds();assert.equal(warming,duplicate,'Cold deep link and Home share preparation');
 ctx.release();await warming;assert(api.areGameSoundsReady());assert.equal(ctx.players.length,0,'iOS does not build AVQueuePlayer objects per cue');
 assert.equal(ctx.files.length,44);
 const filesBefore=ctx.files.length,preparesBefore=ctx.calls.filter(c=>c[0]==='prepare').length;
 for(const name of ['key','correct0','combo','comboBreak','duelShot1','duelHit','smash','vai','win','lose'])api.play(name,{volume:.42,rate:1.08,priority:3});
 assert.equal(ctx.calls.filter(c=>c[0]==='sound').length,10,'First-use cues dispatch immediately without Promise/seek/player allocation');
 assert(ctx.calls.filter(c=>c[0]==='sound').every(c=>c[2]===.42&&c[3]===1.08&&c[4]===3));
 assert.equal(ctx.files.length,filesBefore);assert.equal(ctx.calls.filter(c=>c[0]==='prepare').length,preparesBefore);
 const nativePlay=ctx.native.play;ctx.native.play=()=>{throw Error('bridge unavailable');};
 api.play('vai',{priority:4});
 assert(ctx.calls.some(c=>c[0]==='fallback-sound'&&c[1]==='vai.wav'),'A rejected native cue must reach the Expo audio fallback');
 ctx.native.play=nativePlay;
 api.prepareHaptics();api.haptic('select');assert(ctx.calls.some(c=>c[0]==='haptic'&&c[1]==='select'));
 await api.setSoundOn(false);const n=ctx.calls.filter(c=>c[0]==='sound').length;api.play('key');assert.equal(ctx.calls.filter(c=>c[0]==='sound').length,n);assert.deepEqual(ctx.calls.at(-1),['enabled',false]);
 await api.setSoundOn(true);api.play('key');assert.equal(ctx.calls.filter(c=>c[0]==='sound').length,n+1);
 const old=await runtime({native:false});await old.api.prepareGameSounds();assert(old.api.areGameSoundsReady());assert.equal(old.ctx.players.length,46,'Older binary fallback stages all44 cues plus repeated key voices before ready');
 const fail=await runtime({failedPreparation:true});const recovery=fail.api.prepareGameSounds();for(let i=0;i<10&&!fail.ctx.release;i++)await settle();fail.ctx.release();await recovery;assert(fail.api.areGameSoundsReady());assert.equal(fail.ctx.players.length,46,'A preparation failure safely warms the fallback backend');
 const cold=await gateRuntime();assert.equal(cold.render().type,'View','Cold startup displays preparation, not countdown/game children');const dispose=cold.ctx.effects.shift()();cold.ctx.resolve();await settle();assert.equal(cold.render().props.children,'game-child');assert.equal(cold.ctx.haptics,1);dispose();
 const cancelled=await gateRuntime();cancelled.render();const cancel=cancelled.ctx.effects.shift()();cancel();cancelled.ctx.resolve();await settle();assert.equal(cancelled.ctx.state,false,'Leaving during preload cannot mount a late game');
 const warm=await gateRuntime(true);assert.equal(warm.render().props.children,'game-child','Warm restarts do not flash a preparation screen');
 console.log('PASS: actual iOS adapter preloads42 cues, gates cold starts, dispatches first-use sounds immediately, preserves mix/mute/haptic, and warms missing-module/error fallbacks.');
})().catch(e=>{console.error(e);process.exitCode=1;});
