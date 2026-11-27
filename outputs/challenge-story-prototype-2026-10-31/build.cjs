const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../../work/admin-report-memory-20261030');
const visual='/Users/danghuy/.codex/visualizations/2026/10/31/01a19165-b582-7503-a0fa-efc770b08606/nham-nhanh-thach-dau-lien-mach.html';
const esbuild=require(require.resolve('esbuild',{paths:[root,root+'/server']}));
const sourcePath=root+'/src/screens/ChallengeScreen.tsx',original=fs.readFileSync(sourcePath,'utf8');
function once(s,a,b){if(s.split(a).length!==2)throw Error('Non-unique anchor '+a);return s.replace(a,b);}
let challenge=once(original,'            <Text style={styles.kicker}>Lời thách đấu</Text>','');
challenge=once(challenge,'<Text verbatim style={styles.name}>{c.name}</Text> thách bạn!','Nhanh hơn <Text verbatim style={styles.name}>{c.name}</Text> không?');
challenge=once(challenge,`              Bạn bắt đầu từ <Text style={styles.bold}>cùng bộ đề gốc</Text> với <Text verbatim>{c.name}</Text>; mức khó theo nhịp trả lời. Đua với{' '}
              <Text style={styles.bold}>bóng ma</Text> của <Text verbatim>{c.name}</Text> ngay trên thanh tiến độ.`,`              <Text verbatim>{c.name}</Text> đã chơi xong. Bạn có thể đấu ngay, không cần chờ bạn ấy online. Cùng bộ đề gốc; mức khó theo nhịp trả lời.`);
challenge=once(challenge,'Để sau, vào màn hình chính','Để sau');
fs.writeFileSync(__dirname+'/ChallengeScreen.preview.tsx',challenge);
const mocks={
 ui:`import {Animated} from 'react-native';export {Text,TextInput,Pressable,View} from 'react-native';export const AnimatedText=Animated.Text;`,
 core:`export const t=s=>s,localeTag=()=>'vi-VN',getLanguage=()=>'vi';`,store:`export const useLanguage=()=>'vi';`,
 layout:`import React from 'react';import {View} from 'react-native';export const useIsDesktop=()=>false,Narrow=({children})=><View style={{flex:1,minHeight:0}}>{children}</View>,Kbd=()=>null;`,
 track:`export const track=()=>{},trackEngagement=()=>{},trackKeyboard=()=>{},trackPractice=()=>{},flushTracking=()=>{};`,
 account:`export const useAccount=()=>({user:null,records:[],sessionState:'unavailable'});`,
 storage:`export default {getItem:async()=>null,setItem:async()=>{},removeItem:async()=>{},multiGet:async()=>[]};`,
 api:`export const api=async()=>{throw Error('Network disabled in prototype')};`,
 sounds:`export const play=()=>{},isSoundOn=()=>false,setSoundOn=async()=>{};`,haptics:`export const haptic=()=>{};`,
 music:`export const isMusicOn=()=>false,setMusicOn=async()=>{},useMusicScene=()=>{};`,
 debug:`export const isOff=()=>false,debugEnabled=()=>false;`,
 keyboard:`export const useKeyboardLayout=()=>'calculator',getKeyboardLayout=()=>'calculator',KEYBOARD_LAYOUTS={calculator:{rows:[['7','8','9'],['4','5','6'],['1','2','3'],['clear','0','del']]}};`,
};
const routes=[[/\/i18n\/ui$/,'ui'],[/\/i18n\/core$/,'core'],[/\/i18n\/store$/,'store'],[/\/components\/layout$/,'layout'],[/\/account\/track$/,'track'],[/\/account\/AccountProvider$/,'account'],[/^@react-native-async-storage\/async-storage$/,'storage'],[/\/account\/api$/,'api'],[/\/audio\/sounds$|^\.\/sounds$/,'sounds'],[/\/audio\/music$|^\.\/music$/,'music'],[/\/audio\/haptics$/,'haptics'],[/\/debug$/,'debug'],[/\/keyboardLayout$/,'keyboard']];
const touched=['src/screens/ChallengeScreen.tsx','src/engine/challenge.ts','src/components/QuestionBoard.tsx','src/components/NumPad.tsx','src/components/Button.tsx','src/theme.ts'];
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');const before=Object.fromEntries(touched.map(p=>[p,sha(fs.readFileSync(root+'/'+p))]));
(async()=>{
 await esbuild.build({stdin:{contents:fs.readFileSync(__dirname+'/preview.tsx','utf8'),resolveDir:root,loader:'tsx'},outfile:__dirname+'/preview.js',bundle:true,minify:true,platform:'browser',format:'iife',jsx:'automatic',mainFields:['browser','module','main'],resolveExtensions:['.web.tsx','.web.ts','.web.jsx','.web.js','.tsx','.ts','.jsx','.js','.json'],nodePaths:[root+'/node_modules'],define:{__DEV__:'false','process.env.NODE_ENV':'"production"'},alias:{'react-native':require.resolve('react-native-web',{paths:[root]})},plugins:[{name:'story-fixture',setup(b){
  b.onResolve({filter:/^story-model$/},()=>({path:__dirname+'/model.cjs'}));
  for(const [filter,name] of routes)b.onResolve({filter},()=>({path:name,namespace:'fixture'}));
  b.onLoad({filter:/.*/,namespace:'fixture'},a=>({contents:mocks[a.path],loader:'tsx',resolveDir:root}));
  b.onLoad({filter:/screens\/ChallengeScreen\.tsx$/},()=>({contents:challenge,loader:'tsx',resolveDir:path.dirname(sourcePath)}));
 }}]});
 const js=fs.readFileSync(__dirname+'/preview.js','utf8').replace(/<\/script/gi,'<\\/script');
 const html=fs.readFileSync(__dirname+'/fragment.html','utf8').replace('/* STORY_BUNDLE */',js);
 if(Buffer.byteLength(html)>=1000000)throw Error('Fragment too large');fs.writeFileSync(visual,html);
 fs.writeFileSync(__dirname+'/index.html','<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nhẩm Nhanh · Thách đấu thành tích</title><style>body{margin:0;padding:20px;background:#f8fafc}button{cursor:pointer}button:focus-visible,[role=button]:focus-visible{outline:3px solid #1E8C6E;outline-offset:3px}@media(max-width:420px){body{padding:12px}}</style>'+html+'</html>');
 for(const p of touched)if(before[p]!==sha(fs.readFileSync(root+'/'+p)))throw Error('Source changed '+p);
 fs.writeFileSync(__dirname+'/source-manifest.json',JSON.stringify({root,head:'c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c',visual,bytes:Buffer.byteLength(html),sourceSha256:before,components:'Real Button, QuestionBoard, NumPad, ChallengeScreen. ChallengeScreen copy modified in memory; no kicker; no game source edits.',fixture:'All scores/times/messages synthetic. Three final questions of a prefilled 20-question demo. No real share, server, audio, tracking or game storage.'},null,2));
 console.log(JSON.stringify({visual,bytes:Buffer.byteLength(html)}));
})().catch(e=>{console.error(e);process.exitCode=1});
