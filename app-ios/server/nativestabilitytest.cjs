const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const root=path.join(__dirname,'..');
async function audioRuntime({failCreate=false,failPlay=false,failMode=false,musicOff=false}={}){
 const build=await esbuild.build({stdin:{contents:"export * from './src/audio/sounds';export * from './src/audio/music';",resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',define:{__DEV__:'false'},plugins:[{name:'native-audio-failures',setup(b){
 b.onResolve({filter:/^(react-native|expo-audio|expo-asset|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'test'}));
 b.onLoad({filter:/.*/,namespace:'test'},a=>({loader:'js',contents:{'react-native':"export const Platform={OS:'ios'};",'expo-audio':'export const createAudioPlayer=__ctx.createPlayer,setAudioModeAsync=__ctx.mode;','expo-asset':'export const Asset={};','@react-native-async-storage/async-storage':'export default {getItem:async k=>k===\'settings:music\'&&__ctx.musicOff?\'off\':null,setItem:async()=>{}};'}[a.path]}));
 b.onLoad({filter:/\.(wav|mp3)$/},a=>({loader:'js',contents:`module.exports=${JSON.stringify(path.basename(a.path))};`}));
 }}]});
 const calls=[],players=[];let modeReady=false;
 const ctx={musicOff,mode:async()=>{calls.push(['mode']);await Promise.resolve();if(failMode)throw Error('audio session unavailable');modeReady=true;},createPlayer(source){calls.push(['create',source]);if(failCreate)throw Error('native player unavailable');const p={source,volume:1,loop:false,currentTime:0,playing:false,addListener(name,fn){p.complete=()=>{p.playing=false;p.currentTime=0.03;fn({didJustFinish:true});};return{remove(){}};},setPlaybackRate(){},seekTo:async()=>{calls.push(['seek',source]);p.currentTime=0;},play(){calls.push(['play',source,modeReady]);if(failPlay)throw Error('session interrupted');p.playing=true;},pause(){p.playing=false;calls.push(['pause',source]);},remove(){calls.push(['remove',source]);}};players.push(p);return p;}};
 const box={module:{exports:{}},__ctx:ctx,console,setTimeout,clearTimeout};vm.runInNewContext(build.outputFiles[0].text,box);return{api:box.module.exports,calls,players};
}
async function masteryRuntime(){
 const ctx={remote:null,cache:null,offline:false};
 const build=await esbuild.build({entryPoints:[path.join(root,'src/account/sprintMastery.ts')],bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'mastery-boundary',setup(b){
 b.onResolve({filter:/^@react-native-async-storage\/async-storage$|^\.\/api$/},a=>({path:a.path,namespace:'test'}));
 b.onLoad({filter:/.*/,namespace:'test'},a=>({loader:'js',contents:a.path==='./api'?'export async function api(){if(__ctx.offline)throw Error("offline");return __ctx.remote;}':'export default {getItem:async()=>__ctx.cache,setItem:async(k,v)=>{__ctx.cache=v;}};'}));
 }}]});
 const box={module:{exports:{}},__ctx:ctx,console};vm.runInNewContext(build.outputFiles[0].text,box);return{api:box.module.exports,ctx};
}
(async()=>{
 // Native constructors and session activation can throw. Startup/input must survive.
 for(const failure of [{failCreate:true},{failPlay:true},{failMode:true}]){
 const r=await audioRuntime(failure);await Promise.all([r.api.initSounds(),r.api.initMusic()]);assert.doesNotThrow(()=>r.api.setMusicScene('menu'));assert.doesNotThrow(()=>r.api.play('key'));assert.doesNotThrow(()=>r.api.play('wrong'));await new Promise(r=>setImmediate(r));
 }
 const r=await audioRuntime();await Promise.all([r.api.initSounds(),r.api.initMusic()]);
 assert(r.calls.filter(c=>c[0]==='create'&&!c[1].startsWith('music-')).length<=5,'Opening app does not construct every SFX player');
 assert(r.calls.filter(c=>c[0]==='play').every(c=>c[2]),'Session mode is configured before either sound or music plays');
 const before=r.calls.length;r.api.play('key');assert(r.calls.slice(before).some(c=>c[0]==='play'),'A prepared key at time zero starts immediately, without waiting on an AVPlayer seek');
 const keyVoice=r.players.find(p=>p.source==='key.wav');keyVoice.complete();await new Promise(resolve=>setImmediate(resolve));const seekCount=r.calls.filter(c=>c[0]==='seek').length;r.api.play('key');r.api.play('key');r.api.play('key');assert.equal(r.calls.filter(c=>c[0]==='seek').length,seekCount,'Finished key voices rewind while idle, outside the next input handler');
 const off=await audioRuntime({musicOff:true});await off.api.initMusic();assert.equal(off.players.length,0,'Muted music must not allocate/play silent layers at startup');await off.api.setMusicOn(true);assert.equal(off.players.length,5);
 const m=await masteryRuntime();
 const good={version:'sprint-mastery-v3',tier:3,completed:false,passes:1,recent:[false,true],best:{'1':32000},attempts:8,verified:true};
 m.ctx.remote=good;assert.equal((await m.api.loadMastery(null)).tier,3);
 m.ctx.cache=null;await m.api.loadMastery('old-owner',()=>false);assert.equal(m.ctx.cache,null,'An obsolete request must not write into the previous owner cache');
 m.ctx.cache=JSON.stringify(good);assert.equal((await m.api.readCachedMastery('saved-owner')).tier,3);assert.equal((await m.api.readCachedMastery('saved-owner')).verified,false);
 for(const bad of [{version:good.version,tier:1},{...good,tier:1.5},{...good,recent:null},{...good,best:null},{...good,passes:'1'}]){
 m.ctx.offline=true;m.ctx.cache=JSON.stringify(bad);const state=await m.api.loadMastery(null);
 assert.equal(state.tier,1);assert.equal(state.verified,false);assert.doesNotThrow(()=>{Object.keys(state.best);state.recent.map(Boolean);});
 }
 m.ctx.offline=false;m.ctx.remote={version:good.version,tier:2};m.ctx.cache=JSON.stringify(good);assert.equal((await m.api.loadMastery(null)).tier,3,'Invalid server payload falls back to valid local state');
 const h=await esbuild.build({entryPoints:[path.join(root,'src/audio/haptics.ts')],bundle:true,write:false,platform:'node',format:'cjs',define:{__DEV__:'false'},plugins:[{name:'unavailable-haptics',setup(b){b.onResolve({filter:/^(react-native|expo-haptics)$/},a=>({path:a.path,namespace:'test'}));b.onLoad({filter:/.*/,namespace:'test'},a=>({loader:'js',contents:a.path==='react-native'?"export const Platform={OS:'ios'};":"export const selectionAsync=()=>{throw Error('unavailable')},impactAsync=async()=>{throw Error('interrupted')},notificationAsync=selectionAsync,ImpactFeedbackStyle={},NotificationFeedbackType={};"}));}}]});const timers=[];const box={module:{exports:{}},console,setTimeout:fn=>timers.push(fn)};vm.runInNewContext(h.outputFiles[0].text,box);for(const kind of ['select','light','medium','heavy','success','error','warning','smash'])assert.doesNotThrow(()=>box.module.exports.haptic(kind));for(const fn of timers)assert.doesNotThrow(fn);await new Promise(resolve=>setImmediate(resolve));
 console.log('PASS: native audio failures, session ordering, lightweight startup, immediate ready-key sound, muted music allocation; malformed mastery cannot crash home.');
})().catch(e=>{console.error(e);process.exitCode=1;});
