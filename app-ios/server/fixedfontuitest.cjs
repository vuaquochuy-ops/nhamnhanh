const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const root=path.resolve(__dirname,'..');
async function host(os){
 const r=await esbuild.build({stdin:{resolveDir:root,loader:'ts',contents:"export * from './src/i18n/ui';export {Text as PracticeText} from './src/training/localized/ui';"},bundle:true,write:false,platform:'node',format:'cjs',external:['react','react/jsx-runtime'],plugins:[{name:'font-host',setup(b){
 b.onResolve({filter:/^(react-native|react-native-svg)$/},a=>({path:a.path,namespace:'stub'}));
 b.onResolve({filter:/(i18n\/store|\.\/store|\.\.\/components\/tabletLayout|\.\.\/\.\.\/components\/tabletLayout)$/},a=>({path:a.path,namespace:'stub'}));
 b.onLoad({filter:/.*/,namespace:'stub'},a=>({loader:'js',contents:a.path==='react-native'?`export const Text='RawText',TextInput='RawInput',Pressable='Pressable',View='View',Platform={OS:'${os}'},Animated={createAnimatedComponent:x=>x};`:a.path==='react-native-svg'?`export const Text='SvgText';`:`export const useLanguage=()=>({language:'vi'}),usePracticeTextStyle=x=>x;`}));
 }}]});const box={module:{exports:{}},require,console};vm.runInNewContext(r.outputFiles[0].text,box);return box.module.exports;
}
(async()=>{
 for(const os of ['ios','android','web']){
  const ui=await host(os);
  for(const component of [ui.Text,ui.AnimatedText,ui.TextInput,ui.PracticeText]){
   const render=component.render??component,ref={current:null};
   const node=render({children:'7 × 8',value:'42',style:{fontSize:64},allowFontScaling:true,maxFontSizeMultiplier:5},ref);
   assert.equal(node.props.ref,ref);assert.equal(node.props.style.fontSize,64);
   assert.equal(node.props.allowFontScaling,os==='web');assert.equal(node.props.maxFontSizeMultiplier,os==='web'?5:1);
  }
 }
 console.log('PASS Text/Input/AnimatedText/PracticeText enforce native fixed props after caller overrides, preserve web scaling and refs');
})().catch(e=>{console.error(e);process.exitCode=1});
