const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..'),out=await esbuild.build({entryPoints:[path.join(root,'src/audio/sounds.ts')],bundle:true,write:false,format:'cjs',platform:'node',plugins:[{name:'android-audio',setup(b){
  b.onResolve({filter:/^(react-native|expo-audio|expo-asset|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'host'}));
  b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:{'react-native':"export const Platform={OS:'android'};",'expo-audio':'export const createAudioPlayer=__ctx.create,setAudioModeAsync=async()=>{};', 'expo-asset':'export const Asset={fromModule:source=>({downloadAsync:async()=>{__ctx.assets.add(source)}})};', '@react-native-async-storage/async-storage':'export default {getItem:async()=>null,setItem:async()=>{}};'}[a.path]}));
  b.onLoad({filter:/\.(wav|mp3)$/},a=>({loader:'js',contents:`module.exports=${JSON.stringify(path.basename(a.path))};`}));
 }}]});
 const live=new Set(),assets=new Set(),calls=[];let peak=0;
 const ctx={assets,create(source){const p={source,playing:false,currentTime:0,isLoaded:true,volume:1,setPlaybackRate(){},addListener:()=>({remove(){}}),seekTo:async()=>{p.currentTime=0},play(){assert(live.has(p),'released player must not play');p.playing=true;calls.push(source)},pause(){p.playing=false},remove(){live.delete(p)}};live.add(p);peak=Math.max(peak,live.size);return p;}};
 const box={module:{exports:{}},__ctx:ctx,console,setTimeout,clearTimeout,process:{env:{}}};vm.runInNewContext(out.outputFiles[0].text,box);const a=box.module.exports;
 await a.prepareGameSounds();assert.equal(a.areGameSoundsReady(),true);assert(assets.size>40);assert.equal(live.size,5,'warm assets without creating all AudioTracks');
 for(const name of ['key','correct0','correct1','correct2','correct3','correct4','correct5','correct6','correct7','wrong','win','lose','smash','combo','vai']){a.play(name);for(const p of live)p.playing=false;}
 assert(peak<=11,'at most 8 cached cue players plus 3 key voices');assert(calls.includes('key.wav'));assert(calls.includes('vai.wav'));
 const before=calls.length;await a.setSoundOn(false);a.play('key');assert.equal(calls.length,before);await a.setSoundOn(true);a.play('key');assert.equal(calls.length,before+1);
 console.log('PASS Android Expo fallback: asset warm without decoder explosion, bounded live players, key/cue playback and mute. Host only.');
})().catch(e=>{console.error(e);process.exitCode=1;});
