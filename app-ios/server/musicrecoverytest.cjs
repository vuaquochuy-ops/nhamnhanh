const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const root=path.join(__dirname,'..');
(async()=>{
 const ctx={players:[],notReady:false,failCreate:false,failPlay:false};const timers=new Map();let serial=0;
 const built=await esbuild.build({entryPoints:[path.join(root,'src/audio/music.ts')],bundle:true,write:false,platform:'node',format:'cjs',define:{__DEV__:'false'},plugins:[{name:'music-recovery',setup(b){
 b.onResolve({filter:/^(react-native|expo-audio|@react-native-async-storage\/async-storage)$|^\.\/sounds$/},a=>({path:a.path,namespace:'mock'}));
 b.onLoad({filter:/.*/,namespace:'mock'},a=>({loader:'js',contents:{'react-native':"export const Platform={OS:'ios'};",'expo-audio':'export const createAudioPlayer=__ctx.createPlayer,setAudioModeAsync=async()=>{};','@react-native-async-storage/async-storage':'export default {getItem:async()=>null,setItem:async()=>{}};','./sounds':'export const loadWebBuffer=async()=>null,onAudioUnlocked=()=>{},webAudio=()=>null;'}[a.path]}));
 b.onLoad({filter:/\.(wav|mp3)$/},a=>({loader:'js',contents:`module.exports=${JSON.stringify(path.basename(a.path))};`}));
 }}]});
 ctx.createPlayer=(source,options)=>{
  if(ctx.failCreate)throw Error('player construction failed');
  const listeners=new Set();const p={source,options,loop:false,volume:0,playing:false,isLoaded:!ctx.notReady,plays:0,removed:false,
   play(){p.plays++;if(ctx.failPlay)throw Error('session activation failed');p.playing=true;},pause(){p.playing=false;},remove(){p.removed=true;},
   addListener(event,listener){listeners.add(listener);return{remove:()=>listeners.delete(listener)};},
   emit(status){if('isLoaded'in status)p.isLoaded=status.isLoaded;if('playing'in status)p.playing=status.playing;for(const f of listeners)f(status);},
  };ctx.players.push(p);return p;
 };
 const sandbox={module:{exports:{}},__ctx:ctx,console,setTimeout:(fn,ms)=>{const id=++serial;timers.set(id,{fn,ms});return id;},clearTimeout:id=>timers.delete(id)};
 vm.runInNewContext(built.outputFiles[0].text,sandbox);const music=sandbox.module.exports,settle=()=>new Promise(resolve=>setImmediate(resolve));
 const tick=()=>{for(const [id,t]of [...timers]){timers.delete(id);t.fn();}};
 ctx.notReady=true;music.setMusicScene('menu');await music.initMusic();
 assert.equal(ctx.players.length,5);assert(ctx.players.every(p=>p.plays===0),'Wait until all five local music layers are ready, not just created');
 ctx.players.slice(0,4).forEach(p=>p.emit({isLoaded:true,playing:false}));assert(ctx.players.every(p=>p.plays===0));
 ctx.players[4].emit({isLoaded:true,playing:false});assert(ctx.players.every(p=>p.playing),'Late asset readiness must start music automatically');
 const vol=name=>ctx.players.find(p=>p.source===name).volume;
 assert(vol('music-a.wav')>0&&vol('music-temple.wav')===0,'Menu keeps the temple layer silent');
 music.setMusicScene('temple');assert(vol('music-temple.wav')>0&&['a','b','c','d'].every(l=>vol(`music-${l}.wav`)===0),'Temple scene plays only the sacred layer');
 assert(ctx.players.every(p=>p.playing),'Temple scene keeps every loop running in phase');
 music.setMusicScene('game');assert(vol('music-temple.wav')===0&&vol('music-b.wav')>0,'Leaving the temple silences its layer');
 music.setMusicScene('menu');
 ctx.notReady=false;
 assert(ctx.players.every(p=>p.options.keepAudioSessionActive===true),'Pausing a music layer must not deactivate the shared feedback session');
 assert(ctx.players.some(p=>p.volume>0));
 // A failed/paused music stream must be recoverable by the On button itself.
 ctx.players.forEach(p=>p.playing=false);await music.setMusicOn(true);await settle();assert(ctx.players.every(p=>p.playing),'On retries playback even when started was already true');
 music.suspendMusic();assert(ctx.players.every(p=>!p.playing));music.resumeMusic();await settle();assert(ctx.players.every(p=>p.playing),'Return from background restores requested music');
 await music.setMusicOn(false);music.suspendMusic();music.resumeMusic();await settle();assert(ctx.players.every(p=>!p.playing),'Returning to app cannot override explicit Music Off');
 await music.setMusicOn(true);await settle();ctx.players.forEach(p=>p.emit({isLoaded:true,playing:false}));
 tick();await settle();assert(ctx.players.every(p=>p.playing),'Unexpected stopped players get a bounded recovery outside input');
 const same=ctx.players.length;await music.initMusic();assert.equal(ctx.players.length,same,'Repeated init cannot leak another set of loops');
 ctx.failPlay=true;ctx.players.forEach(p=>p.emit({isLoaded:true,playing:false,error:'interrupted'}));
 for(let i=0;i<8;i++){tick();await settle();}
 assert.equal(timers.size,0,'Permanent failure must not retry forever');
 assert(ctx.players.slice(0,5).every(p=>p.removed),'Errored streams are removed before recreating the music bank');
 const live=()=>ctx.players.filter(p=>!p.removed);
 assert.equal(live().length,5,'Recovery cannot leak active music players');
 ctx.failPlay=false;await music.setMusicOn(true);await settle();assert(live().every(p=>p.playing),'Explicit On can retry after bounded auto retries stop');
 music.setMusicScene('off');music.resumeMusic();await settle();assert(live().every(p=>!p.playing),'Foregrounding must respect an off scene');
 music.setMusicScene('menu');music.setMusicOn(true);await music.setMusicOn(false);await settle();assert(live().every(p=>!p.playing),'Late recovery must respect a newer Off choice');
 music.setMusicScene('off');await music.setMusicOn(true);await settle();
 live()[0].emit({isLoaded:false,error:'asset failed while off'});assert.equal(timers.size,0);
 music.setMusicScene('menu');tick();await settle();
 assert.equal(live().length,5);assert(live().every(p=>p.playing),'An error received in an off scene must recover when the menu requests music');
 console.log('PASS: music readiness, explicit On recovery, background/foreground, Off preservation, shared init and bounded failure retries.');
})().catch(e=>{console.error(e);process.exitCode=1;});
