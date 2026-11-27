const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../../work/admin-report-memory-20261030');
const visual='/Users/danghuy/.codex/visualizations/2026/10/31/01a190ce-9864-76e1-82e2-79ed07a2684f/nham-nhanh-web-result-simple.html';
const esbuild=require(require.resolve('esbuild',{paths:[root,root+'/server']}));
const sourcePath=root+'/src/screens/ResultScreen.tsx';
const original=fs.readFileSync(sourcePath,'utf8');
function once(s,a,b){if(s.split(a).length!==2)throw Error('Non-unique anchor: '+a);return s.replace(a,b);}
let source=once(original,'interface Props {','interface Props {\n  prototypeComparison?: { headline: string; punchline: string; nextTaunt: string; ahead: number; secondsToNext: number | null };');
source=once(source,'export function ResultScreen({ onReview,','export function ResultScreen({ prototypeComparison, onReview,');
source=once(source,'<Text style={styles.caption}>{tr.title.caption}</Text>',`<Text style={styles.caption}>{prototypeComparison ? <><Text style={styles.bold}>{prototypeComparison.headline}</Text>{prototypeComparison.punchline ? ' ' + prototypeComparison.punchline : ''}</> : tr.title.caption}</Text>
                {prototypeComparison && <View style={{marginTop:12,gap:4}}>
                  <Text style={[styles.caption,styles.bold,{marginTop:0}]}>{prototypeComparison.ahead < 1 ? <>Còn chưa đến <Text>1%</Text> người chơi ở phía trước.</> : <>Còn <Text>{Math.ceil(prototypeComparison.ahead)}%</Text> người chơi ở phía trước.</>}</Text>
                  <Text style={[styles.nextText,{marginTop:0}]}>Ván này · <Text style={styles.bold}>Top {prototypeComparison.ahead < 1 ? '<1' : Math.ceil(prototypeComparison.ahead)}%</Text> · Bậc {r.sprintTier ?? 1}</Text>
                </View>}`);
source=once(source,`Còn {Math.max(1, Math.round((1 - tr.progressToNext) * 100))}% nữa lên{' '}
                      <Text style={styles.bold}>{tr.next.name}</Text>`,`{prototypeComparison?.secondsToNext != null ? <>Nhanh hơn khoảng <Text style={styles.bold}>{prototypeComparison.secondsToNext.toFixed(1).replace('.', ',')}s</Text> là lên{' '}<Text style={styles.bold}>{tr.next.name}</Text></> : <>Còn {Math.max(1, Math.round((1 - tr.progressToNext) * 100))}% nữa lên{' '}<Text style={styles.bold}>{tr.next.name}</Text></>}`);
source=once(source,'</Text>\n                  </View>\n                )}',`</Text>\n                    {prototypeComparison && <Text style={[styles.nextText, styles.bold]}>{prototypeComparison.nextTaunt}</Text>}\n                    {prototypeComparison?.secondsToNext != null && <Text style={[styles.nextText, {fontSize:12, marginTop:2}]}>Ước tính nếu giữ độ đúng và độ khó.</Text>}\n                  </View>\n                )}`);
source=require('./simplify.cjs')(source,once);
fs.writeFileSync(__dirname+'/ResultScreen.preview.tsx',source);
const mocks={
 account:`export const useAccount=()=>({user:null,records:[],sessionState:'unavailable'});`,
 track:`export const track=()=>{},trackMasteryView=()=>{},trackEngagement=()=>{};`,
 settings:`export const loadName=async()=>'Mẫu',saveName=async()=>{};`,
 records:`export const getBestTitle=async()=>null,saveBestTitle=async()=>{};`,
 sounds:`export const play=()=>{},isSoundOn=()=>false,setSoundOn=async()=>{};`,
 music:`export const isMusicOn=()=>false,setMusicOn=async()=>{};`,
 audioSettings:`export const useMusicOn=()=>false,useSoundOn=()=>false;`,
 haptics:`export const haptic=()=>{};`,
 share:`export const shareResult=async()=>'cancelled',sublineFor=()=>'';`,
 research:`export const SurveyA=()=>null,Feedback=()=>null;`,
 celebration:`export const useCountUp=(v)=>v,Celebration=()=>null;`,
 stage:`import React from 'react';import {View} from 'react-native';export const RecordStage=({children,style})=><View style={style}>{children}</View>;`,
 ui:`export {Text,TextInput,Pressable,View} from 'react-native';`,
 core:`export const t=s=>s,localeTag=()=>'vi-VN',getLanguage=()=>'vi';`,
};
const routes=[[/\/account\/AccountProvider$/,'account'],[/\/account\/track$/,'track'],[/\/settings$/,'settings'],[/\/engine\/records$/,'records'],[/\/audio\/sounds$/,'sounds'],[/\/audio\/music$/,'music'],[/\/audio\/useAudioSettings$/,'audioSettings'],[/\/audio\/haptics$/,'haptics'],[/\/share\/shareCard$/,'share'],[/\/components\/ResearchCard$/,'research'],[/\/(?:components\/)?Celebration$/,'celebration'],[/\/components\/RecordSlam$/,'stage'],[/\/i18n\/ui$/,'ui'],[/\/i18n\/core$/,'core']];
const entry=fs.readFileSync(__dirname+'/preview.tsx','utf8');
(async()=>{
 await esbuild.build({stdin:{contents:entry,resolveDir:root,loader:'tsx'},outfile:__dirname+'/preview.js',bundle:true,minify:true,platform:'browser',format:'iife',jsx:'automatic',mainFields:['browser','module','main'],resolveExtensions:['.web.tsx','.web.ts','.web.jsx','.web.js','.tsx','.ts','.jsx','.js','.json'],nodePaths:[root+'/node_modules'],define:{global:'globalThis',__DEV__:'false','process.env.NODE_ENV':'"production"'},alias:{'react-native':require.resolve('react-native-web',{paths:[root]})},plugins:[{name:'isolated-preview',setup(b){
 for(const [filter,name] of routes)b.onResolve({filter},()=>({path:name,namespace:'fixture'}));
 b.onLoad({filter:/.*/,namespace:'fixture'},a=>({contents:mocks[a.path],loader:'tsx',resolveDir:root}));
 b.onLoad({filter:/screens\/ResultScreen\.tsx$/},()=>({contents:source,loader:'tsx',resolveDir:path.dirname(sourcePath)}));
 }}]});
 const template=fs.readFileSync(__dirname+'/fragment.html','utf8');
 const bundle=fs.readFileSync(__dirname+'/preview.js','utf8').replace(/<\/script/gi,'<\\/script');
 const html=template.replace('/* PREVIEW_BUNDLE */',bundle);fs.writeFileSync(visual,html);
 if(Buffer.byteLength(html)>=1000000)throw Error('Inline fragment exceeds 1MB');
 const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
 if(sha(original)!==sha(fs.readFileSync(sourcePath,'utf8')))throw Error('Source changed');
 fs.writeFileSync(__dirname+'/source-manifest.json',JSON.stringify({sourceRoot:root,head:'c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c',sourceSha256:sha(original),previewSha256:sha(source),visual,bytes:Buffer.byteLength(html),data:'Synthetic results and 1000 fictional player best scores. Comparison counts scores above this result; no ties in fixtures. First result has 850 ahead => Top85%, 85% ahead. Never Give Up is a humorous label with no percentage attached. Not an intelligence assessment.',transforms:'Prototype-only simplification of real ResultScreen. One rank line, main time/title/roast, mastery/NQ/stats/next-goal/save/share in expandable detail. Existing shell, product palette, title styling and replay footer retained. Full previous proposal available for comparison. No application source writes.'},null,2));
 console.log(JSON.stringify({visual,bytes:Buffer.byteLength(html)}));
})().catch(e=>{console.error(e);process.exitCode=1});
