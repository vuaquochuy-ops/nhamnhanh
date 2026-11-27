// Execute current production-source modules with saved OFF settings and a mounted desktop shell.
// Fake audio/React host verifies hydration logic, not actual Safari or speaker output.
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../work/result-cham-bai-20261027');
const esbuild = require(path.join(root, 'server/node_modules/esbuild'));
(async () => {
  const stubs = {
    react: 'export const useState=host.useState;',
    'react/jsx-runtime': 'export const jsx=host.jsx,jsxs=host.jsx,Fragment="Fragment";',
    'react-native': 'export const Platform={OS:"web"},View="View",Text="Text",Pressable="Pressable",StyleSheet={create:x=>x},useWindowDimensions=()=>({width:1280});',
    'expo-audio': 'export const createAudioPlayer=()=>{},setAudioModeAsync=async()=>{};',
    'expo-asset': 'export const Asset={fromModule:x=>({uri:x})};',
    '@react-native-async-storage/async-storage': 'export default {getItem:async()=>"off",setItem:async()=>{}};',
    '../i18n/ui': 'export const Text="Text",Pressable="Pressable";',
    './GridPaper': 'export const GridPaper="GridPaper";',
    '../theme': 'export const colors={},num={};',
    '../debug': 'export const isOff=()=>false;',
  };
  const bundle = await esbuild.build({stdin:{contents:
    'export * from "./src/audio/sounds";export * from "./src/audio/music";export {DesktopShell} from "./src/components/layout";',
    resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',
    plugins:[{name:'audit-host',setup(b){
      b.onResolve({filter:/.*/},a=>a.path in stubs?{path:a.path,namespace:'audit'}:null);
      b.onLoad({filter:/.*/,namespace:'audit'},a=>({contents:stubs[a.path],loader:'js'}));
      b.onLoad({filter:/\.wav$/},a=>({contents:'module.exports='+JSON.stringify(path.basename(a.path)),loader:'js'}));
    }}]});
  let cursor=0;const slots=[];
  const host={useState(initial){const i=cursor++;if(!(i in slots))slots[i]=typeof initial==='function'?initial():initial;
    return [slots[i],value=>{slots[i]=value;}];},jsx:(type,props)=>({type,props})};
  const node=()=>({gain:{value:0,setTargetAtTime(){}},threshold:{},knee:{},ratio:{},attack:{},release:{},connect(){return this;}});
  class AudioContext {constructor(){this.state='suspended';this.destination={};}createGain(){return node();}createDynamicsCompressor(){return node();}decodeAudioData(data,resolve){resolve({});}}
  const sandbox={module:{exports:{}},exports:null,host,window:{AudioContext},document:{addEventListener(){}},
    fetch:async()=>({arrayBuffer:async()=>new ArrayBuffer(0)}),console,setTimeout,clearTimeout};
  sandbox.exports=sandbox.module.exports;vm.runInNewContext(bundle.outputFiles[0].text,sandbox);
  const a=sandbox.module.exports;
  const render=()=>{cursor=0;return a.DesktopShell({children:null,active:'versus',onNavigate(){}});};
  const switches=tree=>{const found=[];function walk(n){if(!n)return;if(Array.isArray(n))return n.forEach(walk);
    if(n.props?.accessibilityRole==='switch')found.push(n);walk(n.props?.children);}walk(tree);return found;};
  let controls=switches(render());assert(controls.every(x=>x.props.accessibilityState.checked));
  await Promise.all([a.initSounds(),a.initMusic()]);
  assert.equal(a.isSoundOn(),false);assert.equal(a.isMusicOn(),false);
  controls=switches(render());assert(controls.every(x=>x.props.accessibilityState.checked));
  console.log('CONFIRMED: after saved OFF hydration, real DesktopShell still renders both switches ON, including on rerender.');
  controls.forEach(x=>x.props.onPress());
  assert.equal(a.isSoundOn(),false);assert.equal(a.isMusicOn(),false);
  controls=switches(render());controls.forEach(x=>x.props.onPress());
  assert.equal(a.isSoundOn(),true);assert.equal(a.isMusicOn(),true);
  console.log('CONFIRMED: first click sets OFF again; second click enables audio, matching the reported toggle cycle.');
})().catch(e=>{console.error(e);process.exitCode=1;});
