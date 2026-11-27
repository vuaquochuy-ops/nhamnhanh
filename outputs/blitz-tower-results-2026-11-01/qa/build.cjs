const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../../work/sprint-result-20261031');
const esbuild=require(require.resolve('esbuild',{paths:[root+'/server']}));
const output='/private/tmp/nham-solo-results-web';
const mocks={
 account:`export const useAccount=()=>({user:null,records:[],queuedRuns:[],sessionState:'ready'});`,
 track:`export const track=()=>{},trackResultAction=()=>{},trackMasteryView=()=>{},trackEngagement=()=>{};`,
 settings:`export const loadName=async()=>'QA',saveName=async()=>{};`,
 records:`export const getBestTitle=async()=>null,saveBestTitle=async()=>{};`,
 sounds:`export const play=()=>{},isSoundOn=()=>false,setSoundOn=async()=>{};`,
 music:`export const isMusicOn=()=>false,setMusicOn=async()=>{};`,
 audioSettings:`export const useMusicOn=()=>false,useSoundOn=()=>false;`,
 haptics:`export const haptic=()=>{};`,
 research:`export const SurveyA=()=>null,Feedback=()=>null;`,
 celebration:`export const useCountUp=(v)=>v,Celebration=()=>null;`,
 stage:`import React from 'react';import {View} from 'react-native';export const RecordStage=({children,style})=><View style={style}>{children}</View>;`,
 store:`import {getLanguage} from './src/i18n/core';export const useLanguage=()=>({language:getLanguage()});`,
};
const routes=[[/\/account\/AccountProvider$/,'account'],[/\/account\/track$/,'track'],[/\/settings$/,'settings'],[/\/engine\/records$/,'records'],[/\/audio\/sounds$/,'sounds'],[/\/audio\/music$/,'music'],[/\/audio\/useAudioSettings$/,'audioSettings'],[/\/audio\/haptics$/,'haptics'],[/\/components\/ResearchCard$/,'research'],[/\/(?:components\/)?Celebration$/,'celebration'],[/\/components\/RecordSlam$/,'stage'],[/\/i18n\/store$/,'store']];
(async()=>{
 await esbuild.build({stdin:{contents:fs.readFileSync(__dirname+'/preview.tsx','utf8'),resolveDir:root,loader:'tsx'},outfile:output+'/qa-fixture.js',bundle:true,minify:true,platform:'browser',format:'iife',jsx:'automatic',mainFields:['browser','module','main'],resolveExtensions:['.web.tsx','.web.ts','.web.jsx','.web.js','.tsx','.ts','.jsx','.js','.json'],nodePaths:[root+'/node_modules'],define:{'process.env.EXPO_PUBLIC_APP_ENV':'"qa"',__DEV__:'false','process.env.NODE_ENV':'"production"'},alias:{'react-native':require.resolve('react-native-web',{paths:[root]})},plugins:[{name:'fixture',setup(b){
 for(const [filter,name]of routes)b.onResolve({filter},()=>({path:name,namespace:'fixture'}));
 b.onLoad({filter:/.*/,namespace:'fixture'},a=>({contents:mocks[a.path],loader:'tsx',resolveDir:root}));
 b.onLoad({filter:/share\/shareCard\.ts$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace('function drawCard(', 'export function drawCard('),loader:'ts',resolveDir:path.dirname(a.path)}));
 }}]});
 fs.writeFileSync(output+'/qa-fixture.html',`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Solo result QA</title><style>html,body,#root{height:100%;min-height:0}#root{display:flex;flex-direction:column}body{margin:0;background:#eef2f7;font-family:system-ui}nav{display:flex;gap:12px;flex-wrap:wrap;padding:8px;font-size:12px;background:white}output{overflow-wrap:anywhere;max-width:100%;font-size:10px}main{flex:1;min-height:0;display:flex}#card{position:fixed;right:0;top:65px;z-index:1000;max-width:95vw}</style></head><body><div id="root"></div><script>window.global=window;</script><script src="/qa-fixture.js"></script></body></html>`);
 console.log('Built actual-component QA fixtures (only in temporary export)');
})().catch(e=>{console.error(e);process.exitCode=1});
