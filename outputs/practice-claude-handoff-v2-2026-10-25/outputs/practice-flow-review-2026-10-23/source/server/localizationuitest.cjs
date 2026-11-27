const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),fs=require('node:fs'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..'),built=await esbuild.build({stdin:{contents:`export {sessionFailure} from './src/account/sessionStatus';export {LanguageSettings} from './src/i18n/LanguageSettings';export {LegalLinks} from './src/components/LegalLinks';export {MenuScreen} from './src/screens/MenuScreen';export {LeaderboardScreen} from './src/screens/LeaderboardScreen';export {CombatGame} from './src/screens/versus/CombatGame';export {SessionVictoryCard} from './src/group/SessionVictoryCard';export {createRun} from './src/engine/run';export {newRacer} from './src/engine/group';export {closeGroupSession} from './src/engine/groupSession';export {LobbyView} from './src/screens/versus/LobbyView';export {RoomView} from './src/screens/versus/RoomView';export {HowToPlay1v1} from './src/components/HowToPlay1v1';export {GroupResults} from './src/group/GroupResults';export {newGroupSession,completeGroupRound} from './src/engine/groupSession';export {SprintMasteryCard} from './src/components/SprintMasteryCard';export {PracticePlay} from './src/practice/PracticePlay';export {PracticeSession} from './src/practice/session';export {focusPlan,sampleContext} from './src/practice/generator';export {QuestionBoard} from './src/components/QuestionBoard';export {AccountScreen} from './src/screens/AccountScreen';export {ResultScreen} from './src/screens/ResultScreen';export {DesktopMenu} from './src/screens/DesktopMenu';export {NumPad} from './src/components/NumPad';export {chooseLanguage} from './src/i18n/store';export {renderToStaticMarkup} from 'react-dom/server';export {createElement} from 'react';`,resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',external:['react','react/jsx-runtime','react-dom/server'],plugins:[{name:'copy-screen-host',setup(b){
  b.onResolve({filter:/^(react-native|react-native-svg|react-native-safe-area-context|expo-localization|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'copy-screen'}));
  b.onResolve({filter:/\/account\/AccountProvider$|\/account\/api$|\/account\/track$|\/audio\/|\/pencil\/native$|\/share\/shareCard$/},a=>({path:a.path,namespace:'copy-screen'}));
  b.onLoad({filter:/.*/,namespace:'copy-screen'},a=>({loader:'js',contents:a.path==='react-native'?`
import {createElement,forwardRef} from 'react';const host=tag=>forwardRef(({children,...p},r)=>createElement(tag,{},children));
export const View=host('section'),Text=host('span'),Pressable=host('button'),TextInput=host('input'),ScrollView=host('section'),ActivityIndicator=()=>null,Modal=p=>p.visible?createElement('aside',{},p.children):null;
export const KeyboardAvoidingView=View,Dimensions={get:()=>__ctx.viewport};export const Platform={OS:'web'},StyleSheet={create:s=>s,absoluteFill:{},hairlineWidth:1},useWindowDimensions=()=>__ctx.viewport,AppState={addEventListener:()=>({remove(){}})},Linking={openURL:async()=>{}},Share={share:async()=>({})},AccessibilityInfo={isReduceMotionEnabled:async()=>false,addEventListener:()=>({remove(){}})};
class Value{constructor(v){this.value=v}interpolate(){return this.value}setValue(v){this.value=v}stopAnimation(){}}
const animation=()=>({start(){},stop(){}});export const Animated={Value,View,Text,createAnimatedComponent:c=>c,timing:animation,spring:animation,parallel:animation,sequence:animation,loop:animation,delay:animation,multiply:(a,b)=>a,add:(a,b)=>a},Easing={out:x=>x,in:x=>x,quad:0,cubic:0,linear:0,back:x=>x};
`:a.path==='react-native-svg'?`import {createElement,forwardRef} from 'react';const host=tag=>forwardRef((p,r)=>createElement(tag,{},p.children));export default host('svg');export const Text=host('text'),Path=()=>null,Rect=()=>null,Circle=()=>null,Line=()=>null,Defs=()=>null,LinearGradient=()=>null,RadialGradient=()=>null,Stop=()=>null,Ellipse=()=>null,Polygon=()=>null,G=host('g'),TSpan=host('tspan');`:a.path==='react-native-safe-area-context'?`export {View as SafeAreaView} from 'react-native';export const useSafeAreaInsets=()=>({top:0,bottom:0});`:a.path==='expo-localization'?`export const getLocales=()=>[{languageTag:'en-US'}];`:a.path==='@react-native-async-storage/async-storage'?`export default {getItem:async()=>null,setItem:async()=>{}};`:a.path.endsWith('/AccountProvider')?`export const useAccount=()=>__ctx.account;`:a.path.endsWith('/api')?`export class ApiError extends Error{};export const api=async()=>({});`:a.path.endsWith('/track')?`export const trackPractice=()=>{},duelImpact=()=>{},useMusicScene=()=>{},flushTracking=()=>{},trackingSession=()=>'',visitorId=()=>'',telemetryContext=()=>({}),track=()=>{},trackEngagement=()=>{},trackMasteryView=()=>{},authTelemetry=()=>({});`:a.path.endsWith('/native')?`export const pencilAvailable=false,preparePencil=async()=>{};export const PencilCanvas=()=>null;`:a.path.endsWith('/shareCard')?`export const shareResult=async()=>{},sublineFor=()=>'';`:`export const answerFeedback=()=>{},failureFeedback=()=>{},duelImpact=()=>{},useMusicScene=()=>{},play=()=>{},haptic=()=>{},isSoundOn=()=>true,setSoundOn=()=>{},isMusicOn=()=>true,setMusicOn=()=>{},setMusicIntensity=()=>{},duckMusic=()=>{};`}));
 }}]});
 const account={user:{id:'a',name:'Nước Rút',username:'player'},records:[],queuedRuns:[],sessionState:'ready',rating:null,receiptFor:()=>undefined,recovery:{email:null,promptDue:false},saveLanguage:async()=>{},refresh:async()=>{}};
 const ctx={account,viewport:{width:390,height:844}},sandbox={require,module:{exports:{}},__ctx:ctx,console,Intl,setTimeout,clearTimeout,globalThis:{},__DEV__:false};vm.runInNewContext(built.outputFiles[0].text,sandbox);
 const f=sandbox.module.exports,h=f.createElement,noop=()=>{},mastery={version:'sprint-mastery-v3',tier:2,completed:false,passes:1,recent:[true,false],best:{1:37000,2:48000},verified:true,attempts:4},feedback={id:0,kind:'none',prevCombo:0,milestone:false,points:0,tier:-1,pop:null};
 const samples=[];
 for(const [width,height]of[[320,568],[390,844],[820,1180],[1440,900]]){
  ctx.viewport={width,height};
  for(const language of ['en','vi']){
   f.chooseLanguage(language);
   for(const mode of ['sprint','blitz','zen']){
    samples.push({language,screen:'home-'+mode,html:f.renderToStaticMarkup(h(f.MenuScreen,{mastery,onPractice:noop,onPlay:noop,onAccount:noop,onLeaderboard:noop,onGroup:noop,onVersus:noop}))});
   }
   const room={code:'123456',rules:'vs7',players:[{id:'a',name:'Nước Rút',ready:false,connected:true},{id:'b',name:'Alex',ready:true,connected:true}]};
   const combat={room,myId:'a',phase:'playing',run:f.createRun(42,'versus'),input:'',inputVersion:1,feedback,energy:70,live:[{id:'a',combat:{hp:84}},{id:'b',combat:{hp:92}}],combatFx:{id:0,events:[],text:'Bị đánh −8 máu · Bạn còn 84/100'},press:noop,skip:noop};
   samples.push({language,screen:'combat',html:f.renderToStaticMarkup(h(f.CombatGame,{v:combat,onForfeit:noop}))});
   const racers=['a','b'].map((id,i)=>f.newRacer(id,i?'Alex':'Nước Rút',42,1000));racers[0].correct=30;racers[0].finishedAt=2000;
   const session=f.completeGroupRound(f.newGroupSession('copy-fixture',1000),racers,[],'finish',1000,2000),groupRoom={...room,members:room.players,session};
   samples.push({language,screen:'group-results',html:f.renderToStaticMarkup(h(f.GroupResults,{room:groupRoom,myId:'a'}))});
   samples.push({language,screen:'victory-card',html:f.renderToStaticMarkup(h(f.SessionVictoryCard,{final:f.closeGroupSession(session,3000).closed,myId:'a'}))});
   samples.push({language,screen:'lobby',html:f.renderToStaticMarkup(h(f.LobbyView,{name:'Nước Rút',onNameChange:noop,onCreate:noop,onJoin:noop,onBack:noop,error:'Không thể kết nối server.'}))});
   samples.push({language,screen:'room',html:f.renderToStaticMarkup(h(f.RoomView,{room,myId:'a',end:null,onReady:noop,onLeave:noop}))});
   samples.push({language,screen:'howto',html:f.renderToStaticMarkup(h(f.HowToPlay1v1,{}))});
   samples.push({language,screen:'howto-legacy',html:f.renderToStaticMarkup(h(f.HowToPlay1v1,{legacy:true}))});
   samples.push({language,screen:'language-picker',html:f.renderToStaticMarkup(h(f.LanguageSettings,{initiallyOpen:true}))});
   samples.push({language,screen:'footer',html:f.renderToStaticMarkup(h(f.LegalLinks,{}))});
   samples.push({language,screen:'account',html:f.renderToStaticMarkup(h(f.AccountScreen,{onBack:noop,onDeleted:noop}))});
   for(const [state,failure] of [['checking',null],['unavailable',{code:'API_TIMEOUT'}],['unavailable',{status:502}]]){
    ctx.account={...account,user:null,sessionState:state,sessionError:failure?f.sessionFailure(failure):''};
    const html=f.renderToStaticMarkup(h(f.AccountScreen,{onBack:noop,onDeleted:noop}));
    assert(html.includes(language==='en'?'Back to game':'Về màn chơi'),'Account verification never blocks the play exit');
    assert(!html.includes('khi có mạng'),'A pending or failed identity request is not proof of offline status');
    if(failure?.status)assert(html.includes('HTTP 502'),'Expose the actual server status');
    samples.push({language,screen:'account-'+state,html});
    const home=f.renderToStaticMarkup(h(f.MenuScreen,{mastery,onPractice:noop,onPlay:noop,onAccount:noop,onLeaderboard:noop,onGroup:noop,onVersus:noop}));
    assert(!home.includes('Đang kết nối')&&!home.includes('Kết nối tài khoản')&&!home.includes('Connecting…')&&!home.includes('Connect account'));
    samples.push({language,screen:'home-'+state,html:home});
   }
   for(const state of ['checking','unavailable']){
    ctx.account={...account,user:null,records:[],sessionState:state,sessionError:state==='unavailable'?f.sessionFailure({code:'API_TIMEOUT'}):'',displayProfile:{user:{id:'a',name:'Nước Rút'},records:[{mode:'blitz',value:321,plays:9}],nq:112}};
    const html=f.renderToStaticMarkup(h(f.AccountScreen,{onBack:noop,onDeleted:noop}));
    assert(html.includes('Nước Rút')&&html.includes('321')&&html.includes('112'),'Saved identity and stats remain visible while checking/failing');
    assert(!html.includes('Email:')&&!html.includes('Delete account')&&!html.includes('Xóa tài khoản'),'Unverified display has no sensitive information or account mutation controls');
    assert.equal((html.match(/8 (seconds|giây)/g)||[]).length,state==='unavailable'?1:0,'One timeout message');
    samples.push({language,screen:'account-cached-'+state,html});
    const home=f.renderToStaticMarkup(h(f.MenuScreen,{mastery,onPractice:noop,onPlay:noop,onAccount:noop,onLeaderboard:noop,onGroup:noop,onVersus:noop}));
    assert(home.includes('321'),'Home uses cached records immediately');samples.push({language,screen:'home-cached-'+state,html:home});
   }
   ctx.account=account;
   samples.push({language,screen:'mastery',html:f.renderToStaticMarkup(h(f.SprintMasteryCard,{state:mastery,origin:'menu'}))});
   samples.push({language,screen:'keys',html:f.renderToStaticMarkup(h(f.NumPad,{onPress:noop,inputVersion:1}))});
   samples.push({language,screen:'question',html:f.renderToStaticMarkup(h(f.QuestionBoard,{question:{text:'50% của 80',answer:40,diff:1},input:'',level:1,combo:0,feedback,nativeArena:true,questionKey:'q1',active:true}))});
   const practice=new f.PracticeSession(f.focusPlan(f.sampleContext('P2','blitz'),[],42),'train');
   samples.push({language,screen:'practice-active',html:f.renderToStaticMarkup(h(f.PracticePlay,{session:practice,onRows:noop,onCheckpoint:noop,onPace:noop,onDone:noop,onExit:noop,error:''}))});
   practice.toggleHelp();samples.push({language,screen:'practice-help',html:f.renderToStaticMarkup(h(f.PracticePlay,{session:practice,onRows:noop,onCheckpoint:noop,onPace:noop,onDone:noop,onExit:noop,error:''}))});
   practice.toggleHelp();practice.togglePause();samples.push({language,screen:'practice-pause',html:f.renderToStaticMarkup(h(f.PracticePlay,{session:practice,onRows:noop,onCheckpoint:noop,onPace:noop,onDone:noop,onExit:noop,error:''}))});
   samples.push({language,screen:'desktop',html:f.renderToStaticMarkup(h(f.DesktopMenu,{mastery,onPractice:noop,best:{},journey:null,onPlay:noop,onVersus:noop,onGroup:noop}))});
   const r={mode:'sprint',rules:'s7',seed:42,sprintTier:2,masteryVersion:'sprint-mastery-v3',durationMs:48000,score:200,correct:20,wrong:1,skipped:0,bestCombo:10,maxLevel:3,penalty:2000,log:[]};
   samples.push({language,screen:'result',html:f.renderToStaticMarkup(h(f.ResultScreen,{mastery,result:r,record:{isNew:false,previous:47000},onAccount:noop,onLeaderboard:noop,onRetry:noop,onMenu:noop}))});
  }
 }
 const accent=/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
 const failures=[];for(const item of samples.filter(s=>s.language==='en')){
  const text=item.html.replace(/<[^>]+>/g,' ').replaceAll('Ngôn ngữ / Language','').replaceAll('Tiếng Việt','').replace(/Nhẩm\s+Nhanh/g,'').replaceAll('NHẨM NHANH','').replaceAll('Nước Rút','').replaceAll('NƯỚC RÚT','');
  if(accent.test(text))failures.push({screen:item.screen,text:text.replace(/\s+/g,' ').trim()});
 }
 if(failures.length){console.error(JSON.stringify(failures.slice(0,16),null,2));assert.fail('English screen still contains Vietnamese copy');}
 assert(samples.filter(s=>s.screen==='home-sprint'||s.screen==='desktop').every(s=>s.html.includes(s.language==='en'?'Practice hub':'Góc luyện tập')),'Practice entry must stay visible within the home layout');
 assert(samples.some(s=>s.screen==='home-sprint'&&s.language==='en'&&s.html.includes('Sprint')));
 assert(samples.filter(s=>s.screen==='language-picker').every(s=>s.html.includes('Tiếng Việt')&&s.html.includes('English')),'The picker opens with both self-named languages');
 assert(samples.filter(s=>s.screen==='footer').every(s=>s.html.includes('Ngôn ngữ / Language')),'The footer language entry is visible in both locales');
 assert(samples.filter(s=>s.screen==='account').every(s=>s.html.includes('Ngôn ngữ / Language')),'Language entry must stay bilingual in either locale');
 assert(samples.some(s=>s.screen==='account'&&s.language==='en'&&s.html.includes('Hi Nước Rút!')),'Player name must be kept in greetings');
 assert(samples.filter(s=>s.screen==='room').every(s=>s.html.includes('Nước Rút')),'Names identical to a mode must remain verbatim in the room');
 assert(samples.some(s=>s.screen==='question'&&s.language==='en'&&s.html.includes('50% of 80')));
 console.log(`PASS: ${samples.length} actual screen renders in English/Vietnamese across four sizes, including names, web Home, Account, mastery, keys, question, desktop and results. Host rendering only; device layout QA still required.`);
})().catch(e=>{console.error(e);process.exit(1);});
