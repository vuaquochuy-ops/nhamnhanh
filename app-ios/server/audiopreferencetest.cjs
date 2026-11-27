const assert = require('node:assert/strict');
const path = require('node:path');
const vm = require('node:vm');
const esbuild = require('esbuild');

const root = path.join(__dirname, '..');
const tick = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
const deferred = () => { let resolve, reject; const promise = new Promise((a,b) => { resolve=a; reject=b; }); return {promise,resolve,reject}; };

async function build() {
  const stubs = {
    react: 'export const useSyncExternalStore=host.useSyncExternalStore;',
    'react/jsx-runtime': 'export const jsx=host.jsx,jsxs=host.jsx,Fragment="Fragment";',
    'react-native': 'export const Platform={OS:"web"},View="View",Text="Text",Pressable="Pressable",StyleSheet={create:x=>x},useWindowDimensions=()=>({width:1280});',
    'expo-audio': 'export const createAudioPlayer=()=>{},setAudioModeAsync=async()=>{};',
    'expo-asset': 'export const Asset={fromModule:x=>({uri:x})};',
    '@react-native-async-storage/async-storage': 'export default host.storage;',
    '../i18n/ui': 'export const Text="Text",Pressable="Pressable";',
    './GridPaper': 'export const GridPaper="GridPaper";',
    '../theme': 'export const colors={},num={};',
    '../debug': 'export const isOff=()=>false;',
  };
  const result = await esbuild.build({stdin:{contents:
    'export * from "./src/audio/sounds";export * from "./src/audio/music";export * from "./src/audio/preferences";export {DesktopShell} from "./src/components/layout";export {AudioToggle} from "./src/components/AudioToggle";',
    resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',
    plugins:[{name:'audio-settings-host',setup(b){
      b.onResolve({filter:/.*/},a=>a.path in stubs?{path:a.path,namespace:'audit'}:null);
      b.onLoad({filter:/.*/,namespace:'audit'},a=>({contents:stubs[a.path],loader:'js'}));
      b.onLoad({filter:/\.(wav|mp3)$/},a=>({contents:'module.exports='+JSON.stringify(path.basename(a.path)),loader:'js'}));
    }}]});
  return result.outputFiles[0].text;
}

function harness(code, saved = 'off', slowWrites = false) {
  const reads = new Map(), writes = [], pendingWrites = [], disk = new Map();
  let notifications = 0, starts = 0;
  const events = new Map();
  const host = {storage:{
    getItem(key) { const d=deferred(); reads.set(key,d); return d.promise; },
    setItem(key,value) { writes.push([key,value]);
      if (!slowWrites) { disk.set(key,value); return Promise.resolve(); }
      const d=deferred(); pendingWrites.push({value,finish(){disk.set(key,value);d.resolve();},fail(){d.reject(Error('write failed'));}}); return d.promise;
    },
  },useSyncExternalStore(subscribe,get) { subscribe(()=>notifications++); return get(); },jsx:(type,props)=>({type,props})};
  const node=()=>({gain:{value:0,setTargetAtTime(){}},threshold:{},knee:{},ratio:{},attack:{},release:{},connect(){return this;}});
  class AudioContext {constructor(){this.state='suspended';this.destination={};}createGain(){return node();}createDynamicsCompressor(){return node();}decodeAudioData(data,resolve){resolve({});}
    resume(){this.state='running';return Promise.resolve();}
    createBufferSource(){return {playbackRate:{value:1},connect(){return this;},start(){starts++;}};}}
  const sandbox={module:{exports:{}},exports:null,host,window:{AudioContext},document:{addEventListener(name,fn){events.set(name,fn);}},
    fetch:async()=>({arrayBuffer:async()=>new ArrayBuffer(0)}),console,setTimeout,clearTimeout};
  sandbox.exports=sandbox.module.exports;vm.runInNewContext(code,sandbox);
  const a=sandbox.module.exports;
  function controls() {const found=[];function walk(n){if(!n)return;if(Array.isArray(n))return n.forEach(walk);
    if(n.props?.accessibilityRole==='switch')found.push(n);walk(n.props?.children);}
    walk(a.DesktopShell({children:null,active:'versus',onNavigate(){}}));walk(a.AudioToggle());return found;}
  return {a,reads,writes,pendingWrites,disk,controls,get notifications(){return notifications;},get starts(){return starts;},gesture(){events.get('pointerdown')();},
    hydrate(){for(const d of reads.values())d.resolve(saved);}};
}

(async () => {
  const code=await build();
  // The original regression: mounted switches retain defaults after async saved OFF.
  const h=harness(code);assert(h.controls().every(c=>c.props.accessibilityState.checked));
  const init=Promise.all([h.a.initSounds(),h.a.initMusic()]);h.hydrate();await init;
  assert.equal(h.notifications,4,'Both separate controls and the combined switch receive hydration changes.');
  assert(h.controls().every(c=>!c.props.accessibilityState.checked));
  h.gesture();await tick();const before=h.starts;h.a.play('key');assert.equal(h.starts,before,'Saved OFF actually suppresses sound.');
  const sound=h.controls().find(c=>c.props.accessibilityLabel==='Bật/tắt âm thanh');sound.props.onPress();
  assert.equal(h.a.isSoundOn(),true,'One click enables actual SFX.');
  h.a.play('key');assert.equal(h.starts,before+1,'The same click enables source playback, not just the icon.');
  let c=h.controls();assert.equal(c[0].props.accessibilityState.checked,false);assert.equal(c[1].props.accessibilityState.checked,true);assert.equal(c[2].props.accessibilityState.checked,true);
  c[2].props.onPress();assert(h.controls().every(c=>!c.props.accessibilityState.checked));
  h.controls()[2].props.onPress();assert(h.controls().every(c=>c.props.accessibilityState.checked));
  await tick();assert.equal(h.disk.get('settings:sound'),'on');assert.equal(h.disk.get('settings:music'),'on');
  console.log('PASS hydration + mounted controls + one-click enable + synchronization across controls');

  // A user click during (or before) the saved-setting read wins, including when read fails.
  for(const saved of ['on','off',null])for(const reject of [false,true]) {
    const r=harness(code,saved);const init=Promise.all([r.a.soundPreference.init(),r.a.musicPreference.init()]);
    const write=Promise.all([r.a.setSoundOn(false),r.a.setMusicOn(true)]);
    for(const d of r.reads.values())reject?d.reject(Error('storage unavailable')):d.resolve(saved);
    await Promise.all([init,write]);assert.equal(r.a.isSoundOn(),false);assert.equal(r.a.isMusicOn(),true);
  }
  const early=harness(code);await early.a.setSoundOn(false);await early.a.soundPreference.init();
  assert.equal(early.reads.size,0);assert.equal(early.a.isSoundOn(),false);
  const earlyOn=harness(code);await earlyOn.a.setMusicOn(true);await earlyOn.a.musicPreference.init();
  assert.equal(earlyOn.reads.size,0);assert.equal(earlyOn.a.isMusicOn(),true);
  console.log('PASS delayed/missing/failed reads preserve user choices, including choices before init');

  // Rapid changes are written in order; a slow old write cannot become the final saved value.
  const r=harness(code,'off',true);
  const changes=[r.a.setSoundOn(false),r.a.setSoundOn(true),r.a.setSoundOn(false)];await tick();
  assert.equal(r.pendingWrites.length,1);r.pendingWrites[0].finish();await tick();
  assert.equal(r.pendingWrites.length,2);r.pendingWrites[1].finish();await tick();
  assert.equal(r.pendingWrites.length,3);r.pendingWrites[2].finish();await Promise.all(changes);
  assert.equal(r.disk.get('settings:sound'),'off');assert.equal(r.a.isSoundOn(),false);
  const z=harness(code);let count=0;const unsubscribe=z.a.soundPreference.subscribe(()=>count++);
  await z.a.setMusicOn(false);assert.equal(count,0);
  await z.a.setSoundOn(false);assert.equal(count,1);unsubscribe();
  await z.a.setSoundOn(true);assert.equal(count,1);
  console.log('PASS ordered persistence + independent music/SFX + unsubscribe');

  const failed=harness(code);const initFailed=failed.a.soundPreference.init();
  failed.reads.get('settings:sound').reject(Error('unavailable'));await initFailed;assert.equal(failed.a.isSoundOn(),true);
  const f=harness(code,'off',true);const old=f.a.setSoundOn(false);await tick();
  // Failed persistence should leave the in-memory choice functional and the next write usable.
  f.pendingWrites[0].fail();await old;assert.equal(f.a.isSoundOn(),false);
  const retry=f.a.setSoundOn(true);await tick();f.pendingWrites[1].finish();await retry;
  assert.equal(f.disk.get('settings:sound'),'on');assert.equal(f.a.isSoundOn(),true);
  console.log('PASS unavailable storage defaults + failed write does not poison subsequent saves');
})().catch(e=>{console.error(e);process.exitCode=1;});
