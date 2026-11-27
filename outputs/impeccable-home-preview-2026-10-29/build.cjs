const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../../work/app-practice-key-fix-20261029');
const esbuild=require(require.resolve('esbuild',{paths:[root,root+'/server']}));
const homePath=root+'/src/native/NativeHomeScreen.tsx', feedbackPath=root+'/src/components/ResearchCard.tsx';
function replaceOnce(text,from,to){if(text.split(from).length!==2)throw Error('Patch anchor not unique: '+from.slice(0,90));return text.replace(from,to);}
let home=fs.readFileSync(homePath,'utf8');
home=replaceOnce(home,"const modes=['sprint','blitz','zen'] as const;","const previewClarify=new URLSearchParams(window.location.search).get('clarify')==='1';\nconst modes=['sprint','blitz','zen'] as const;");
home=replaceOnce(home,"{!compact&&<Text style={s.note}>{mastery.completed?'Tiếp tục bậc 5 để phá kỷ lục.':", "{(!compact||previewClarify)&&<Text style={s.note}>{mastery.completed?'Tiếp tục bậc 5 để phá kỷ lục.':previewClarify&&compact?'Đạt mốc 2/3 lượt gần nhất để lên bậc.':");
home=replaceOnce(home,'<Pressable accessibilityRole="button" onPress={()=>setHelp(true)} style={s.quiet}><Text style={s.quietText}>{mode===\'sprint\'?\'20 câu · Sai +2s, bỏ +3s\':\'Xem cách chơi\'}</Text></Pressable>', '<Pressable accessibilityRole="button" accessibilityLabel={previewClarify&&mode===\'sprint\'?\'Cách chơi Nước Rút\':undefined} onPress={()=>setHelp(true)} style={[s.quiet,previewClarify&&mode===\'sprint\'&&{flexDirection:\'row\',justifyContent:\'space-between\',paddingHorizontal:0,gap:8}]}><Text style={[s.quietText,previewClarify&&mode===\'sprint\'&&{flexShrink:1}]}>{mode===\'sprint\'?\'20 câu · Sai +2s, bỏ +3s\':\'Xem cách chơi\'}</Text>{previewClarify&&mode===\'sprint\'&&<Text style={{fontSize:12,fontWeight:\'700\',color:colors.ink}}>Cách chơi ›</Text>}</Pressable>');
let feedback=fs.readFileSync(feedbackPath,'utf8');
feedback=replaceOnce(feedback,'const styles = StyleSheet.create({',"const previewQuiet=new URLSearchParams(window.location.search).get('quiet')==='1';\nconst styles = StyleSheet.create({");
feedback=replaceOnce(feedback,"borderRadius: 14, backgroundColor: colors.highlighter, boxShadow: '2px 2px 0 #1C2A4A'", "borderRadius: 14, backgroundColor: previewQuiet?colors.key:colors.highlighter, boxShadow: previewQuiet?'none':'2px 2px 0 #1C2A4A'");
const mock={
 account:`export const useAccount=()=>({user:null,records:[],sessionState:'unavailable'});`,
 api:`export class ApiError extends Error{};export const api=async()=>({ok:true,available:true,eligible:false,visible:false,completed:false,profile:{age:null,motive:null},libraryHome:{directions:[]}});`,
 track:`export const trackEngagement=()=>{},flushTracking=async()=>{},trackingSession=()=>'preview',visitorId=async()=>'preview';`,
 records:`export const getBest=async()=>null;`,
 pencil:`export const usePencilPreference=()=>({available:false,preparing:false});`,
 haptics:`export const haptic=()=>{};`,
 layout:`export const useIsDesktop=()=>false;`,
};
const routes=[[/\/account\/AccountProvider$/,'account'],[/\/account\/api$/,'api'],[/\/account\/track$/,'track'],[/\/engine\/records$/,'records'],[/\/pencil\/preference$/,'pencil'],[/\/audio\/haptics$/,'haptics'],[/^\.\/layout$/,'layout']];
const entry=`import React from 'react';import {createRoot} from 'react-dom/client';import {View} from 'react-native';import {SafeAreaProvider} from 'react-native-safe-area-context';import {NativeHomeScreen} from './src/native/NativeHomeScreen';import {NativeTabs} from './src/native/NativeChrome';
const p=new URLSearchParams(location.search),state=p.get('state')||'normal',mode=p.get('mode')||'sprint';
const mastery=state==='loading'?undefined:state==='complete'?{version:'sprint-mastery-v3',tier:5,completed:true,passes:2,recent:[true,true,false],best:{1:37000,5:58400},verified:true,attempts:20}:{version:'sprint-mastery-v3',tier:2,completed:false,passes:1,recent:[true,false],best:{1:37000,2:51200},verified:state!=='offline',attempts:4};
const notify=(message)=>parent.postMessage({kind:'preview-note',message},location.origin);
function Preview(){const [selected,setSelected]=React.useState(mode);return <SafeAreaProvider initialMetrics={{frame:{x:0,y:0,width:innerWidth,height:innerHeight},insets:{top:0,left:0,right:0,bottom:0}}}><View style={{flex:1}}><NativeHomeScreen mastery={mastery} mode={selected} starting={false} onSelect={setSelected} onPlay={()=>notify('Đây là bản xem giao diện; chưa mở ván chơi.')} onAccount={()=>notify('Cài đặt giữ nguyên; bản xem này chỉ tập trung vào Home.')} onFriends={()=>{}} onPractice={()=>notify('Góc luyện tập giữ nguyên trong bản xem này.')}/><NativeTabs active="play" onSelect={()=>notify('Thanh tab được giữ nguyên để so bố cục Home.')}/></View></SafeAreaProvider>};createRoot(document.getElementById('root')).render(<Preview/>);`;
(async()=>{
 await esbuild.build({stdin:{contents:entry,resolveDir:root,loader:'tsx'},outfile:__dirname+'/home.js',bundle:true,platform:'browser',format:'iife',jsx:'automatic',mainFields:['browser','module','main'],resolveExtensions:['.web.tsx','.web.ts','.web.jsx','.web.js','.tsx','.ts','.jsx','.js','.json'],nodePaths:[root+'/node_modules'],define:{__DEV__:'false','process.env.NODE_ENV':'"production"'},alias:{'react-native':require.resolve('react-native-web',{paths:[root]})},plugins:[{name:'preview-only',setup(b){
 for(const [filter,name] of routes)b.onResolve({filter},a=>({path:name,namespace:'preview-mock'}));
 b.onLoad({filter:/.*/,namespace:'preview-mock'},a=>({contents:mock[a.path],loader:'js'}));
 b.onLoad({filter:/NativeHomeScreen\.tsx$/},()=>({contents:home,loader:'tsx',resolveDir:path.dirname(homePath)}));
 b.onLoad({filter:/ResearchCard\.tsx$/},()=>({contents:feedback,loader:'tsx',resolveDir:path.dirname(feedbackPath)}));
 }}]});
 let html=fs.readFileSync(root+'/public/index.html','utf8');html=html.replace('</body>','<script src="home.js"></script></body>');fs.writeFileSync(__dirname+'/home.html',html);
 const digest=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
 fs.writeFileSync(__dirname+'/source-manifest.json',JSON.stringify({sourceRoot:root,head:'c3655ba31608e6eaa12aec21335c6f19bcc860b2',homeSha256:digest(homePath),feedbackSha256:digest(feedbackPath),description:'Only in-memory transforms in isolated preview bundle. No application source writes. Data/network/tracking/haptics mocked.'},null,2));
 console.log('Built isolated preview:',__dirname);
})().catch(e=>{console.error(e);process.exitCode=1;});
