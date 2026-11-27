const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../../work/admin-report-memory-20261030');
const visual='/Users/danghuy/.codex/visualizations/2026/10/31/01a19165-b582-7503-a0fa-efc770b08606/nham-nhanh-moi-ban-1v1.html';
const esbuild=require(require.resolve('esbuild',{paths:[root,root+'/server']}));
const sourcePath=root+'/src/screens/versus/RoomView.tsx',original=fs.readFileSync(sourcePath,'utf8');
function once(s,a,b){if(s.split(a).length!==2)throw Error('Non-unique anchor '+a);return s.replace(a,b);}
let room=once(original,'interface Props {','interface Props {\n onInvite?:()=>void;');
room=once(room,'export function RoomView({ room, myId, end, onReady, onLeave, error }: Props)','export function RoomView({ room, myId, end, onReady, onLeave, error, onInvite }: Props)');
room=once(room,'<Button label="Rời phòng" variant="quiet" onPress={onLeave} />','{end && onInvite && <><Button label="Mời bạn khác" variant="secondary" onPress={onInvite}/><Text style={{fontSize:12,color:colors.inkSoft,textAlign:"center"}}>Bạn sẽ rời phòng hiện tại để tạo lời mời mới.</Text></>}\n<Button label="Rời phòng" variant="quiet" onPress={onLeave} />');
room=once(room,'    width: 40,','    width: 40, flexShrink: 1,');
fs.writeFileSync(__dirname+'/RoomView.preview.tsx',room);
const mocks={
 ui:`import {Animated} from 'react-native';export {Text,TextInput,Pressable,View} from 'react-native';export const AnimatedText=Animated.Text;`,
 core:`export const t=s=>s,localeTag=()=>'vi-VN',getLanguage=()=>'vi';`,
 store:`export const useLanguage=()=>'vi';`,
 layout:`export const useIsDesktop=()=>false;`,
 track:`export const track=()=>{},trackEngagement=()=>{},trackKeyboard=()=>{},trackPractice=()=>{},flushTracking=()=>{};`,
 account:`export const useAccount=()=>({user:null,records:[],sessionState:'unavailable'});`,
 storage:`export default {getItem:async()=>null,setItem:async()=>{},removeItem:async()=>{},multiGet:async()=>[]};`,
 api:`export const api=async()=>{throw Error('Network disabled in prototype')};`,
 sounds:`export const play=()=>{},isSoundOn=()=>false,setSoundOn=async()=>{};`,
 haptics:`export const haptic=()=>{};`,
 research:`export const SurveyA=()=>null,Feedback=()=>null;`,
 debug:`export const isOff=()=>false,debugEnabled=()=>false;`,
 keyboard:`export const useKeyboardLayout=()=>'calculator',getKeyboardLayout=()=>'calculator',KEYBOARD_LAYOUTS={calculator:{rows:[['7','8','9'],['4','5','6'],['1','2','3'],['clear','0','del']]}};`,
};
const routes=[[/\/i18n\/ui$/,'ui'],[/\/i18n\/core$/,'core'],[/\/i18n\/store$/,'store'],[/\/components\/layout$/,'layout'],[/\/account\/track$/,'track'],[/\/account\/AccountProvider$/,'account'],[/^@react-native-async-storage\/async-storage$/,'storage'],[/\/account\/api$/,'api'],[/\/audio\/sounds$/,'sounds'],[/\/audio\/haptics$/,'haptics'],[/\/components\/ResearchCard$/,'research'],[/\/debug$/,'debug'],[/\/keyboardLayout$/,'keyboard']];
const touched=['src/screens/versus/RoomView.tsx','src/components/QuestionBoard.tsx','src/components/NumPad.tsx','src/components/Button.tsx','src/theme.ts'];
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const before=Object.fromEntries(touched.map(p=>[p,sha(fs.readFileSync(root+'/'+p))]));
(async()=>{
 await esbuild.build({stdin:{contents:fs.readFileSync(__dirname+'/preview.tsx','utf8'),resolveDir:root,loader:'tsx'},outfile:__dirname+'/preview.js',bundle:true,minify:true,platform:'browser',format:'iife',jsx:'automatic',mainFields:['browser','module','main'],resolveExtensions:['.web.tsx','.web.ts','.web.jsx','.web.js','.tsx','.ts','.jsx','.js','.json'],nodePaths:[root+'/node_modules'],define:{__DEV__:'false','process.env.NODE_ENV':'"production"'},alias:{'react-native':require.resolve('react-native-web',{paths:[root]})},plugins:[{name:'fixture-only',setup(b){
  b.onResolve({filter:/^prototype-model$/},()=>({path:__dirname+'/model.cjs'}));
  for(const [filter,name] of routes)b.onResolve({filter},()=>({path:name,namespace:'fixture'}));
  b.onLoad({filter:/.*/,namespace:'fixture'},a=>({contents:mocks[a.path],loader:'tsx',resolveDir:root}));
  b.onLoad({filter:/screens\/versus\/RoomView\.tsx$/},()=>({contents:room,loader:'tsx',resolveDir:path.dirname(sourcePath)}));
 }}]});
 const bundle=fs.readFileSync(__dirname+'/preview.js','utf8').replace(/<\/script/gi,'<\\/script');
 const html=fs.readFileSync(__dirname+'/fragment.html','utf8').replace('/* PREVIEW_BUNDLE */',bundle);
 if(Buffer.byteLength(html)>=1000000)throw Error('Fragment too large');
 fs.mkdirSync(path.dirname(visual),{recursive:true});fs.writeFileSync(visual,html);
 fs.writeFileSync(__dirname+'/index.html','<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nhẩm Nhanh · Luồng mời bạn 1v1</title><style>body{margin:0;padding:20px;background:#f8fafc}button,summary{cursor:pointer}button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid #1E8C6E;outline-offset:3px}@media(max-width:620px){body{padding:12px}}</style>'+html+'</html>');
 for(const p of touched)if(before[p]!==sha(fs.readFileSync(root+'/'+p)))throw Error('Source changed '+p);
 fs.writeFileSync(__dirname+'/source-manifest.json',JSON.stringify({head:'c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c',root,sourceSha256:before,visual,bytes:Buffer.byteLength(html),components:'Real Button, QuestionBoard, NumPad, RoomView/VersusResultHero. RoomView adds optional invite action in memory only; room-code cells can flex-shrink inside the narrow preview frame.',fixture:'All actors, invitations, match outcomes and events are synthetic. Three-question local match. No networking, production storage, real share or audio.'},null,2));
 console.log(JSON.stringify({visual,bytes:Buffer.byteLength(html)}));
})().catch(e=>{console.error(e);process.exitCode=1});
