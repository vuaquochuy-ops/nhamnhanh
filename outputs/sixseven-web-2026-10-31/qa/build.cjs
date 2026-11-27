const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../../work/sprint-result-20261031');
const esbuild=require(require.resolve('esbuild',{paths:[root+'/server']}));
const mocks={
 track:`export const trackSkills=()=>{};export function beginPlay(mode,snapshot){return{playId:'a'.repeat(32),firstInput(){},answer(){},present(){},quit(){},finish(){window.qaTracking=snapshot()}}}`,
 api:`export const api=async()=>({});`,
 records:`export const getBest=async()=>null;`,
 ghost:`export const useGhost=()=>null;`,
 useRecord:`export const useRecordBreak=()=>0;`,
 rules:`export const RulesGate=({children})=>children;`,
 musicScene:`export const useMusicScene=()=>{};`,
 expoAudio:`export const createAudioPlayer=()=>null,setAudioModeAsync=async()=>{};`,
 asset:`export const Asset={fromModule:uri=>({uri})};`,
};
const routes=[[/\/account\/track$/,'track'],[/\/account\/api$/,'api'],[/\/engine\/records$/,'records'],[/\/engine\/useRecordBreak$/,'useRecord'],[/\/components\/GhostInfo$/,'ghost'],[/\/components\/RulesCard$/,'rules'],[/\/audio\/useMusicScene$/,'musicScene'],[/^expo-audio$/,'expoAudio'],[/^expo-asset$/,'asset']];
(async()=>{
 await esbuild.build({stdin:{contents:fs.readFileSync(__dirname+'/preview.tsx','utf8'),resolveDir:root,loader:'tsx'},outfile:__dirname+'/fixture.js',bundle:true,minify:true,platform:'browser',format:'iife',jsx:'automatic',mainFields:['browser','module','main'],resolveExtensions:['.web.tsx','.web.ts','.web.js','.web.jsx','.tsx','.ts','.jsx','.js','.json'],nodePaths:[root+'/node_modules'],loader:{'.wav':'file','.mp3':'file'},assetNames:'assets/[name]-[hash]',define:{__DEV__:'false','process.env.NODE_ENV':'"production"','process.env.EXPO_PUBLIC_APP_ENV':'"staging"'},alias:{'react-native':require.resolve('react-native-web',{paths:[root]})},plugins:[{name:'fixture',setup(b){
 for(const [filter,name]of routes)b.onResolve({filter},()=>({path:name,namespace:'fixture'}));
 b.onResolve({filter:/^\..*\.js$/},a=>{const web=path.resolve(a.resolveDir,a.path.replace(/\.js$/,'.web.js'));return fs.existsSync(web)?{path:web}:null});
 b.onLoad({filter:/.*/,namespace:'fixture'},a=>({contents:mocks[a.path],loader:'tsx',resolveDir:root}));
 b.onLoad({filter:/components\/QuestionBoard\.tsx$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace('<AnimatedText\n        ref={slideMotion}', '<AnimatedText nativeID="qa-current-question"\n        ref={slideMotion}'),loader:'tsx',resolveDir:path.dirname(a.path)}));
 b.onLoad({filter:/effects\/SixSeven\.web\.ts$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace('cancel(); terminalOverlay = terminal;',`const activatedAt=performance.now();cancel(); terminalOverlay = terminal;`).replace('timer = setTimeout(cancel, duration);',`timer = setTimeout(cancel, duration);window.dispatchEvent(new CustomEvent('qa-egg',{detail:{activationMs:performance.now()-activatedAt,duration,milestone}}));`),loader:'ts',resolveDir:path.dirname(a.path)}));
 b.onLoad({filter:/effects\/useSixSeven\.web\.ts$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace('reduced.current = media.matches','reduced.current = media.matches || new URLSearchParams(location.search).has(\'calm\')'),loader:'ts',resolveDir:path.dirname(a.path)}));
 }}]});
 fs.writeFileSync(__dirname+'/fixture.html',`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>67 · actual game QA</title><style>html,body,#root{margin:0;height:100%;background:#eef2f7;font-family:system-ui}*{box-sizing:border-box}nav{display:flex;gap:8px;flex-wrap:wrap;padding:5px;font-size:11px;background:white}nav button{font-size:11px}main{height:calc(100% - 66px)}#metrics{font:11px monospace;margin:0;white-space:pre-wrap;max-height:120px;overflow:auto;position:fixed;bottom:0;background:#fff;z-index:110;pointer-events:none}</style></head><body><div id="root"></div><script>if(new URLSearchParams(location.search).has('desktop')){const media=window.matchMedia.bind(window);window.matchMedia=q=>q==='(pointer: coarse)'?{matches:false,addEventListener(){},removeEventListener(){}}:q==='(hover: hover)'?{matches:true,addEventListener(){},removeEventListener(){}}:media(q)}window.global=window;window.process={env:{NODE_ENV:'production',EXPO_PUBLIC_APP_ENV:'staging'}};</script><script src="/fixture.js"></script></body></html>`);
 console.log('QA bundle built; real GameScreen/useGame/renderer/audio; isolated tracking/API, synthetic seeds only');
})().catch(e=>{console.error(e);process.exitCode=1});
