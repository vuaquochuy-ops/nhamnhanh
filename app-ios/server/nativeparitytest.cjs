const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),fs=require('node:fs'),esbuild=require('esbuild');
const root=path.join(__dirname,'..');
async function runtime(platform){
 const built=await esbuild.build({stdin:{contents:"export * from './src/audio/sounds';export * from './src/audio/music';export * from './src/audio/feedback';export * from './src/audio/duel';",resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',define:{__DEV__:'false'},plugins:[require('./localizationLegacyMock.cjs'),{name:'audio-parity',setup(b){
  b.onResolve({filter:/^(react-native|expo-audio|expo-asset|@react-native-async-storage\/async-storage)$|^\.\/haptics$/},a=>({path:a.path,namespace:'test'}));
  b.onLoad({filter:/.*/,namespace:'test'},a=>({loader:'js',contents:{
   'react-native':`export const Platform={OS:${JSON.stringify(platform)}};`,
   'expo-audio':'export const createAudioPlayer=__ctx.createPlayer,setAudioModeAsync=async()=>{};',
   'expo-asset':'export const Asset={fromModule:uri=>({uri})};',
   '@react-native-async-storage/async-storage':'export default {getItem:async()=>null,setItem:async()=>{}};',
   './haptics':"export const haptic=kind=>__ctx.trace.push(['haptic',kind]);",
  }[a.path]}));
  b.onLoad({filter:/\/audio\/sounds\.ts$/},a=>({loader:'ts',contents:fs.readFileSync(a.path,'utf8')+'\nexport const soundNames=Object.keys(SOURCES);'}));
  b.onLoad({filter:/\.(wav|mp3)$/},a=>({loader:'js',contents:`module.exports=${JSON.stringify(path.basename(a.path))};`}));
 }}]});
 let now=1000,serial=0;const timers=new Map(),listeners=new Map();
 const ctx={trace:[],players:[],musicSources:[],createPlayer(source){let rate=1;const p={source,volume:1,loop:false,setPlaybackRate:r=>{rate=r},seekTo:async()=>{},play(){if(!source.startsWith('music-'))ctx.trace.push(['sound',source,rate,p.volume]);},get playbackRate(){return rate}};ctx.players.push(p);return p;}};
 class Gain{constructor(){this.gain={value:1,setTargetAtTime:v=>{this.gain.value=v}};}connect(next){return next}disconnect(){}}
 class AudioContext{
  state='running';currentTime=0;destination={};
  createGain(){return new Gain()}
  createDynamicsCompressor(){return {threshold:{},knee:{},ratio:{},attack:{},release:{},connect:next=>next}}
  decodeAudioData(data,resolve){resolve({wave:data})}
  resume(){return Promise.resolve()}
  createBufferSource(){const p={buffer:null,playbackRate:{value:1},loop:false,gain:null,onended:null,connect(g){p.gain=g;return g},disconnect(){},stop(){},start(){if(p.buffer.wave.startsWith('music-'))ctx.musicSources.push(p);else{ctx.trace.push(['sound',p.buffer.wave,p.playbackRate.value,p.gain.gain.value]);p.onended?.();}}};return p;}
 }
 class TestDate extends Date{static now(){return now}}
 const document={addEventListener:(name,fn)=>listeners.set(name,fn),hidden:false};
 const box={module:{exports:{}},__ctx:ctx,console,Date:TestDate,window:{AudioContext},document,fetch:async uri=>({arrayBuffer:async()=>uri}),setTimeout:(fn,ms)=>{const id=++serial;timers.set(id,{at:now+ms,fn});return id},clearTimeout:id=>timers.delete(id)};
 vm.runInNewContext(built.outputFiles[0].text,box);const api=box.module.exports;
 await api.initSounds();await api.initMusic();if(platform==='web')listeners.get('pointerdown')();
 const settle=()=>new Promise(resolve=>setImmediate(resolve));await settle();
 const music=()=>platform==='web'?ctx.musicSources.map(p=>p.gain.gain.value):ctx.players.filter(p=>p.source.startsWith('music-')).map(p=>p.volume);
 assert.equal(music().length,5,'All five music layers must be started');
 const snapshot=()=>JSON.parse(JSON.stringify({trace:{sound:ctx.trace.filter(c=>c[0]==='sound'),haptic:ctx.trace.filter(c=>c[0]==='haptic')},music:music()}));
 async function trace(fn){ctx.trace=[];fn();await settle();return snapshot()}
 function advance(ms){now+=ms;for(const[id,t]of timers)if(t.at<=now){timers.delete(id);t.fn();}}
 return {api,ctx,trace,music,advance};
}
(async()=>{
 const web=await runtime('web'),native=await runtime('ios');
 assert.deepEqual(Array.from(native.api.soundNames),Array.from(web.api.soundNames));
 const names=Array.from(web.api.soundNames);
 for(const name of names){
  assert.deepEqual(await native.trace(()=>native.api.play(name)),await web.trace(()=>web.api.play(name)),`Default sound ${name}`);
  assert.deepEqual(await native.trace(()=>native.api.play(name,{volume:.42,rate:1.08})),await web.trace(()=>web.api.play(name,{volume:.42,rate:1.08})),`Configured sound ${name}`);
 }
 let scenarios=names.length*2;
 for(const scene of ['menu','game','off']){
  assert.deepEqual(await native.trace(()=>native.api.setMusicScene(scene)),await web.trace(()=>web.api.setMusicScene(scene)));scenarios++;
 }
 native.api.setMusicScene('game');web.api.setMusicScene('game');
 for(let combo=1;combo<=40;combo++){
  const o={ok:true,combo,prevCombo:combo-1,milestone:combo%5===0};
  const actual=await native.trace(()=>native.api.answerFeedback(o)),expected=await web.trace(()=>web.api.answerFeedback(o));
  assert.deepEqual(actual,expected,'Correct/combo '+combo);
  if(o.milestone)assert.deepEqual(actual.trace.sound.map(c=>c[1]),['combo.wav'],'Milestone cannot double-play correct cue');
  native.advance(400);web.advance(400);assert.deepEqual(native.music(),web.music(),'Music returns after duck');scenarios++;
 }
 for(const previous of [0,4,5,15,20,30])for(const reason of ['wrong','skip','timeout']){
  assert.deepEqual(await native.trace(()=>native.api.failureFeedback(previous,reason)),await web.trace(()=>web.api.failureFeedback(previous,reason)),`${reason} after ${previous}`);
  native.advance(400);web.advance(400);assert.deepEqual(native.music(),web.music());scenarios++;
 }
 for(const kind of ['shot','hit','heal','danger'])for(const combo of [0,5,16,30]){
  assert.deepEqual(await native.trace(()=>native.api.duelImpact(kind,combo)),await web.trace(()=>web.api.duelImpact(kind,combo)),`Duel ${kind}/${combo}`);scenarios++;
 }
 await native.api.setSoundOn(false);await web.api.setSoundOn(false);
 assert.deepEqual(await native.trace(()=>native.api.play('combo')),await web.trace(()=>web.api.play('combo')));
 assert.equal(native.ctx.trace.length,0);await native.api.setSoundOn(true);await web.api.setSoundOn(true);
 await native.api.setMusicOn(false);await web.api.setMusicOn(false);assert.deepEqual(native.music(),[0,0,0,0,0]);assert.deepEqual(native.music(),web.music());
 await native.api.setMusicOn(true);await web.api.setMusicOn(true);assert.deepEqual(native.music(),web.music());
 console.log(`PASS: ${names.length} SFX assets, five music layers and ${scenarios} web/native sound/rate/volume/feedback/mix scenarios; mute and music duck/restore. Mocked backends, not acoustic or latency validation.`);
})().catch(error=>{console.error(error);process.exitCode=1});
