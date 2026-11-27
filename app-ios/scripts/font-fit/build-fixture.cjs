// Native-props host over RN Web: system scale is applied ONLY to unprotected raw Text/Input.
// This is a browser fixture, not a native binary or device acceptance.
const fs=require('fs'),path=require('path'),host=path.resolve(__dirname,'../..'),esbuild=require(host+'/server/node_modules/esbuild');
const repo=fs.realpathSync(process.env.FIXTURE_REPO||host),dest=process.env.FIXTURE_OUT||'/tmp/nn-font-fixture';fs.mkdirSync(dest,{recursive:true});
const entry=`import React from 'react';import {createRoot} from 'react-dom/client';import {FontFitFixtures} from '${repo}/dev/FontFitFixtures';import {chooseLanguage} from '${repo}/src/i18n/store';const q=new URLSearchParams(location.search);chooseLanguage(q.get('lang')==='en'?'en':'vi');createRoot(document.getElementById('root')).render(<FontFitFixtures/>);`;
const stubs={
 '/debug':`export const isOff=()=>true,debugEnabled=()=>false,DEBUG_FLAGS=[],DEBUG_LABELS={},setOffFlags=()=>{},toggleFlag=()=>{},exitDebug=()=>{};`,
 '/account/AccountProvider':`export const useAccount=()=>({user:null,records:[],sessionState:'ready'});`,
 '/account/api':`export async function api(){return {}};`,
 '/account/track':`export const trackEngagement=()=>{},trackResultAction=()=>{},trackResultView=()=>{},setInputDiagnostics=()=>{};`,
 '/account/browserEscape':`export const completeEscapeRound=()=>{};`,
 '/components/ResearchCard':`export const Feedback=()=>null,SurveyA=()=>null;`,
 '/pencil/preference':`export const usePencilPreference=()=>({available:false});`,
 '/pencil/native':`import React from 'react';import {View} from 'react-native';export const PencilCanvas=props=><View style={props.style}/>;`,
 '/audio/sounds':`export const play=()=>{},playCorrect=()=>{},isSoundOn=()=>false,setSoundOn=()=>{},setInputDiagnostics=()=>{};`,
 '/audio/haptics':`export const haptic=()=>{};`,
 '/audio/useAudioSettings':`export const useSoundOn=()=>false,useMusicOn=()=>false;`,
 '/audio/music':`export const isMusicOn=()=>false,setMusicOn=()=>{},setMusicIntensity=()=>{},duckMusic=()=>{};`,
};
const rnw=path.join(host,'node_modules/react-native-web/dist/index.js');
esbuild.build({stdin:{contents:entry,loader:'tsx',resolveDir:repo},outfile:path.join(dest,'fixture.js'),bundle:true,resolveExtensions:['.web.tsx','.web.ts','.web.jsx','.web.js','.tsx','.ts','.jsx','.js','.json'],platform:'browser',format:'iife',jsx:'automatic',nodePaths:[host+'/node_modules'],define:{__DEV__:'false','process.env':'{}','process.env.NODE_ENV':'"production"'},loader:{'.mp3':'dataurl','.wav':'dataurl','.png':'dataurl','.ttf':'dataurl'},plugins:[{name:'font-host',setup(b){
 b.onResolve({filter:/^react-native$/},()=>({path:'rn',namespace:'font-host'}));
 b.onLoad({filter:/.*/,namespace:'font-host'},()=>({loader:'tsx',resolveDir:host,contents:`
 import React,{forwardRef} from 'react';import * as RN from '${rnw}';export * from '${rnw}';
 const q=new URLSearchParams(location.search),os=q.get('os')||'ios',scale=Number(q.get('fontScale')||1);
 export const Platform={...RN.Platform,OS:os,select:o=>o[os]??o.native??o.default};
 const raw=Component=>forwardRef(({allowFontScaling,maxFontSizeMultiplier,style,...props},ref)=>{const s=RN.StyleSheet.flatten(style)||{},k=allowFontScaling===false||os==='web'?1:Math.min(scale,maxFontSizeMultiplier||scale);return <Component {...props} ref={ref} style={[style,k!==1&&s.fontSize&&{fontSize:s.fontSize*k,lineHeight:s.lineHeight?s.lineHeight*k:undefined}]}/>});
 export const Text=raw(RN.Text),TextInput=raw(RN.TextInput);
 export const Modal=props=><RN.Modal {...props} animationType='none'/>;
 export const useWindowDimensions=()=>({...RN.useWindowDimensions(),fontScale:scale});
 export const PixelRatio={...RN.PixelRatio,getFontScale:()=>scale};
 `}));
 b.onResolve({filter:/.*/},a=>{if(!a.path.startsWith('.')&&!a.path.startsWith('/'))return;const resolved=a.path.startsWith('/')?a.path:path.resolve(path.dirname(a.importer),a.path);for(const [key]of Object.entries(stubs))if(resolved===repo+'/src'+key)return {path:key,namespace:'stub'};});
 b.onLoad({filter:/.*/,namespace:'stub'},a=>({contents:stubs[a.path],loader:'tsx',resolveDir:host}));
}}]}).then(()=>{fs.writeFileSync(path.join(dest,'index.html'),`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,#root{margin:0;width:100%;height:100%}#root{display:flex}*{box-sizing:border-box}input{font:inherit}</style><div id="root"></div><script src="fixture.js"></script>`);console.log('Built font fixture '+dest)}).catch(e=>{console.error(e);process.exitCode=1});
