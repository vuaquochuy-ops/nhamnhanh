/** Headless component/interaction QA, not a browser or pixel-layout assertion.
 * Uses actual GameScreen, DesktopGame, NumPad, keyboard hooks, ZenBar and useGame.
 * Drawing/audio/storage/tracking leaves are isolated from production. */
const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
(async()=>{
const root=path.join(__dirname,'..');
const mocks={
 'src/native/useAndroidBack':`export const useAndroidBackAction=()=>{};`,
 'src/native/NativeGameHeader':`export const NativeGameHeader=()=>null;`,
 'src/pencil/preference':`export const usePencilPreference=()=>({available:false,ready:false,mode:'keys'});`,
 'src/pencil/PencilAnswer':`export const PencilAnswer=()=>null;`,
 'src/components/QuestionBoard':`export const QuestionBoard=p=>__ctx.jsx('QuestionBoard',p);`,
 'src/components/PlaySurface':`export const PlayPadHeight={value:260},PlayPadCompact={value:false};export const PlaySurface=p=>__ctx.jsx('PlaySurface',{children:[p.board,p.pad]});`,
 'src/components/layout':`export const useIsDesktop=()=>__ctx.desktop,useDesktopSize=()=>({roomy:true,side:240}),isHovered=()=>false,Kbd=p=>__ctx.jsx('Kbd',p);`,
 'src/components/AudioToggle':`export const AudioToggle=()=>null;`,
 'src/components/GridPaper':`export const GridPaper=()=>null;`,
 'src/components/Countdown':`export const Countdown=p=>__ctx.jsx('Countdown',p);`,
 'src/components/GhostInfo':`export const useGhost=()=>null;`,
 'src/components/live':`export const LiveTime=p=>__ctx.jsx('LiveTime',p),GhostLineLive=()=>null,GhostMarkerLive=()=>null,ProgressTrack=()=>null,TimeTrack=()=>null;`,
 'src/components/HeatBackground':`export const HeatBackground=()=>null,HeatBanner=()=>null;`,
 'src/components/Celebration':`export const Celebration=p=>__ctx.jsx('Celebration',p);`,
 'src/components/RecordSlam':`export const RecordStage=p=>__ctx.jsx('RecordStage',p);`,
 'src/components/PenaltyTicker':`export const PenaltyTicker=()=>null;`,
 'src/components/RulesCard':`export const RulesGate=p=>p.children;`,
 'src/engine/useRecordBreak':`export const useRecordBreak=()=>0;`,
 'src/engine/records':`export const getBest=async()=>null;`,
 'src/audio/useMusicScene':`export const useMusicScene=()=>{};`,
 'src/audio/haptics':`export const haptic=()=>{};`,
 'src/audio/sounds':`export const play=()=>{};`,
 'src/audio/feedback':`export const answerFeedback=()=>{},failureFeedback=()=>{};`,
 'src/account/api':`export const api=async()=>({});`,
 'src/account/track':`export const trackSkills=()=>{};export function beginPlay(){const t={playId:__ctx.playId,shown:[],answers:[],firstInput(){},present(m){this.shown.push(m)},answer(...a){this.answers.push(a)},finish(d){this.ended=(this.ended||0)+1;this.end=d},quit(reason){this.quitReason=reason}};__ctx.track=t;return t;}`,
};
const built=await esbuild.build({stdin:{contents:"export {GameScreen} from './src/screens/GameScreen';export {COUNTDOWN_FROM,COUNTDOWN_STEP_MS} from './src/engine/modes';export {contract} from './src/engine/towerContent';export {newTowerReplay,replayTowerChunk,towerReplayResult} from './server/towerReplay';",resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',plugins:[require('./localizationLegacyMock.cjs'),{name:'screen-qa',setup(b){
 b.onResolve({filter:/^(react|react-native|react\/jsx-runtime|@react-native-safe-area-context|react-native-safe-area-context|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'qa'}));
 b.onResolve({filter:/^\./},a=>{const name=path.resolve(path.dirname(a.importer),a.path).replace(/\.(tsx?|jsx?)$/,'').slice(root.length+1);return mocks[name]?{path:name,namespace:'qa'}:null});
 b.onLoad({filter:/.*/,namespace:'qa'},a=>({loader:'js',contents:mocks[a.path]??(a.path==='react'?`export const {useRef,useState,useReducer,useEffect,useLayoutEffect,useCallback,useMemo,useContext,useSyncExternalStore}=__ctx.hooks;export const memo=x=>x;`:a.path==='react/jsx-runtime'?`export const jsx=(t,p,k)=>__ctx.jsx(t,p,k),jsxs=jsx;export const Fragment='Fragment';`:a.path==='react-native'?`export const AppState={addEventListener:()=>({remove(){}})};class AnimValue{constructor(v){this.v=v}setValue(v){this.v=v}stopAnimation(){}interpolate(){return 0}}const anim=()=>({start(){},stop(){}});export const Animated={Value:AnimValue,View:'View',timing:anim,sequence:anim,parallel:anim,spring:anim,delay:anim},Easing={in:x=>x,out:x=>x,quad:x=>x,cubic:x=>x,linear:x=>x};export const Platform={OS:'web'},Text='Text',View='View',Pressable='Pressable',ScrollView='ScrollView';export const StyleSheet={create:x=>x,absoluteFill:{},hairlineWidth:1};export const useWindowDimensions=()=>__ctx.viewport;`:a.path.includes('safe-area')?`export const SafeAreaView='SafeAreaView';export const useSafeAreaInsets=()=>({top:0,bottom:0,left:0,right:0});`:`export default {getItem:async()=>__ctx.layout,setItem:async()=>{}};`)}));
 }}]});
let scenarios=0,actions=0,answers=0;const evidence=[];
function session({width,height,layout,seed}){
 let now=1000000,serial=0,current,dirty=false,tree,components=[],hosts=[];const timers=new Map(),instances=new Map(),listeners=new Map();
 const ctx={desktop:width>=1000,viewport:{width,height,scale:1,fontScale:1},layout,playId:seed.toString(16).padStart(32,'a'),jsx:(type,props,key)=>({type,props:props||{},key})};
 const equal=(a,b)=>a&&b&&a.length===b.length&&a.every((v,i)=>v===b[i]);
 function state(initial){const instance=current,i=instance.cursor++;if(!(i in instance.slots))instance.slots[i]=typeof initial==='function'?initial():initial;return[instance.slots[i],v=>{const next=typeof v==='function'?v(instance.slots[i]):v;if(next!==instance.slots[i]){instance.slots[i]=next;dirty=true;}}];}
 function effect(fn,deps){const instance=current,i=instance.cursor++,old=instance.slots[i];if(equal(old?.deps,deps))return;old?.cleanup?.();instance.slots[i]={deps};instance.effects.push(()=>instance.slots[i].cleanup=fn());}
 ctx.hooks={useState:state,useRef:v=>{const i=current.cursor++;return current.slots[i]??(current.slots[i]={current:v})},useReducer:(fn,v)=>{const[val,set]=state(v);return[val,a=>set(x=>fn(x,a))]},useEffect:effect,useLayoutEffect:effect,useCallback:(fn,deps)=>{const i=current.cursor++;if(!equal(current.slots[i]?.deps,deps))current.slots[i]={deps,fn};return current.slots[i].fn},useMemo:(fn,deps)=>{const i=current.cursor++;if(!equal(current.slots[i]?.deps,deps))current.slots[i]={deps,value:fn()};return current.slots[i].value},useContext:c=>c.value,useSyncExternalStore:(_subscribe,get)=>{current.cursor++;return get()}};
 class Clock extends Date{static now(){return now}}
 const sandbox={module:{exports:{}},process:{env:{}},exports:null,__ctx:ctx,Date:Clock,Math,console,performance:{now:()=>now,timeOrigin:0},window:{addEventListener:(t,f)=>{const a=listeners.get(t)||new Set();a.add(f);listeners.set(t,a)},removeEventListener:(t,f)=>listeners.get(t)?.delete(f)},document:{querySelector:()=>null,addEventListener(){},removeEventListener(){},hidden:false},setTimeout:(fn,ms)=>{const id=++serial;timers.set(id,{fn,at:now+ms});return id},clearTimeout:id=>timers.delete(id),setInterval:(fn,ms)=>{const id=++serial;timers.set(id,{fn,at:now+ms,period:ms});return id},clearInterval:id=>timers.delete(id)};sandbox.exports=sandbox.module.exports;vm.runInNewContext(built.outputFiles[0].text,sandbox);const api=sandbox.module.exports;
 let result,restarts=0;const props={mode:'zen',seed,skipRules:true,onFinish:r=>result=r,onQuit(){},onRestart(){restarts++}};
 function resolve(node,key){
  if(node==null||typeof node==='boolean')return null;if(typeof node!=='object')return node;
  if(Array.isArray(node))return node.map((x,i)=>resolve(x,key+'/'+(x?.key??i)));
  if(typeof node.type==='function'){
   components.push(node);const id=key+':'+node.type.name;let instance=instances.get(id);if(!instance){instance={slots:[],effects:[],cursor:0};instances.set(id,instance);}current=instance;instance.cursor=0;
   return resolve(node.type(node.props),id);
  }
  const out={...node,props:{...node.props,children:resolve(node.props.children,key+'/child')}};hosts.push(out);return out;
 }
 function render(){for(let step=0;step<15;step++){dirty=false;components=[];hosts=[];tree=resolve(ctx.jsx(api.GameScreen,props),'root');for(const instance of instances.values())while(instance.effects.length)instance.effects.shift()();if(!dirty)return tree;}throw Error('Render did not settle');}
 function advance(ms,dispatch=true){const end=now+ms;if(!dispatch){now=end;return;}let steps=0;for(;;){const due=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at||a[0]-b[0])[0];if(!due)break;if(++steps>10000)throw Error('timer loop');const[id,t]=due;now=Math.max(now,t.at);if(t.period)t.at+=t.period;else timers.delete(id);t.fn();render();}now=end;render();}
 const board=()=>hosts.find(n=>n.type==='QuestionBoard')?.props;
 const zen=()=>{const n=components.find(n=>/^ZenBar[0-9]*$/.test(n.type.name));if(!n)throw Error('Missing ZenBar: '+components.map(n=>n.type.name).join(',')+' / '+hosts.map(n=>n.type).join(','));return n.props.view;};
 const text=n=>n==null||typeof n==='boolean'?'':typeof n==='string'||typeof n==='number'?String(n):Array.isArray(n)?n.map(text).join(' '):text(n.props?.children);
 const button=label=>hosts.find(n=>n.type==='Pressable'&&(n.props.accessibilityLabel===label||text(n).trim()===label))?.props;
 function key(k,options={}){for(const f of [...(listeners.get('keydown')||[])])f({key:k,code:k===' '?'Space':undefined,timeStamp:now,target:{tagName:options.tag||'BODY'},preventDefault(){},...options});actions++;render();}
 function tap(k){const label=k==='del'?'Xoá một số':k==='clear'?'Xoá hết':k,p=button(label);assert(p,'Missing key '+k);if(p.disabled)return;
  const ev={nativeEvent:{button:0,pointerId:++serial,detail:1},currentTarget:{setPointerCapture(){}},preventDefault(){},timeStamp:now};p.onPointerDown(ev);p.onPointerUp(ev);p.onPress(ev);actions++;render();
 }
 function input(value){for(const digit of value)ctx.desktop?key(digit):tap(digit);}
 function contractCheck(){const b=board(),z=zen(),m=b.question.tower;assert.equal(m.floor,z.level);assert.equal(m.slot,z.xp+1);assert.equal(m.profile,api.contract(z.level).rows[z.xp].profile.id);assert.equal(b.durationMs,m.budgetMs);assert(b.startedAt>0&&b.startedAt<=now);assert.equal(b.timeoutLoss,true);const crown=hosts.find(n=>n.type==='Text'&&text(n)==='👑');assert(crown);const left=Object.assign({},...crown.props.style.filter(Boolean)).left;assert(Math.abs(parseFloat(left)-800/9)<1e-8,'Boss crown must align with 8/9 progress, got '+left);assert.equal(!!b.badge,z.xp===8);if(z.level>=20&&m.task==='add')assert(/^\d{3,} \+ \d{2,}$/.test(b.question.text),b.question.text);}
 function answer(){advance(120);const b=board(),old=b.question.text;input(String(b.question.answer));assert.notEqual(board().question.text,old);answers++;contractCheck();}
 function wrong(){advance(100);const b=board(),old=b.question.tower,heart=zen().hearts;const len=String(b.question.answer).length,value=String(b.question.answer).split('').map((d,i)=>i===len-1?String((+d+1)%10):d).join('');input(value);assert.equal(zen().hearts,heart-1);assert.equal(board().question.tower.profile,old.profile);assert.equal(board().question.tower.slot,old.slot);assert.equal(board().question.tower.attempt,old.attempt+1);}
 function skip(){advance(100);const p=board().onSkip;assert(p);p();actions++;render();}
 function replay(){assert(result);let state=api.newTowerReplay(seed);for(let n=0;n<result.log.length;n+=250)state=api.replayTowerChunk(state,result.log.slice(n,n+250),result.durationMs).state;const checked=api.towerReplayResult(state,result.durationMs);assert.equal(checked.score,result.score);assert.equal(checked.correct,result.correct);assert.equal(checked.zen.floor,result.zen.floor);assert.equal(checked.zen.hearts,result.zen.hearts);}
 render();return{ctx,api,start:()=>advance(api.COUNTDOWN_FROM*api.COUNTDOWN_STEP_MS),advance,render,board,zen,text:()=>text(tree),button,key,tap,input,answer,wrong,skip,contractCheck,replay,result:()=>result,restarts:()=>restarts,timers,listeners,close(){for(const i of instances.values())for(const s of i.slots)s?.cleanup?.();assert.equal(listeners.get('keydown')?.size??0,0);}};
}
for(const viewport of [{width:320,height:568},{width:390,height:844},{width:844,height:390},{width:1440,height:900}])for(const layout of ['calculator','phone'])for(const seed of [42,789]){
 const s=session({...viewport,layout,seed});assert.equal(s.board().active,false);assert.equal(s.board().onSkip,undefined);s.key('7');assert.equal(s.board().inputStore.get(),'');assert.equal(s.button('Chơi lại ngay').disabled,true);assert(/Tầng\s+1/.test(s.text()));s.start();assert(s.board().active);assert.equal(s.zen().hearts,3);s.contractCheck();
 if(!s.ctx.desktop&&String(s.board().question.answer).length>1){assert.equal(s.button('1').disabled,false);s.tap('0');assert.equal(s.board().inputStore.get(),'0');s.tap('del');assert.equal(s.board().inputStore.get(),'');s.tap('0');s.tap('clear');assert.equal(s.board().inputStore.get(),'');}
 s.key('7',{tag:'INPUT'});assert.equal(s.board().inputStore.get(),'');s.key('7',{repeat:true});assert.equal(s.board().inputStore.get(),'');
 // One regular miss, boss miss/retry, healing and cap; every correct advances exactly one slot.
 s.wrong();assert.equal(s.zen().hearts,2);for(let i=0;i<8;i++)s.answer();assert(s.board().badge.includes('CÂU TRÙM'));s.wrong();assert.equal(s.zen().hearts,1);assert.equal(s.zen().level,1);s.answer();assert.equal(s.zen().level,2);assert.equal(s.zen().xp,0);assert.equal(s.zen().hearts,2);
 for(let i=0;i<18;i++)s.answer();assert.equal(s.zen().level,4);assert.equal(s.zen().hearts,3);
 // Old question's skip/keyboard stamp cannot debit the next question.
 const stale=s.board().onSkip;s.answer();const heart=s.zen().hearts;stale();s.render();assert.equal(s.zen().hearts,heart);
 while(s.zen().level<41)s.answer();assert(s.zen().level===41);assert(!s.text().includes('Hết câu mới'));
 s.advance(100);s.button('Kết thúc ván')?.onPress?.();if(!s.result())s.button('Kết thúc').onPress();s.render();assert(s.result());assert.equal(s.ctx.track.end.towerEnd,'manual');assert.equal(s.ctx.track.ended,1);s.replay();s.close();scenarios++;evidence.push({viewport,layout,seed,floor:41,saveReplay:'exact'});
}
// Timers actually fire without a key, cancel on question changes and stop after death.
for(const desktop of [false,true]){
 const s=session({width:desktop?1440:390,height:900,layout:'calculator',seed:637});s.start();const budget=s.board().durationMs;s.advance(budget-1);assert.equal(s.zen().hearts,3);s.advance(1);assert.equal(s.zen().hearts,2);assert.equal(s.board().question.tower.attempt,1);const next=s.board().durationMs;s.advance(next);assert.equal(s.zen().hearts,1);s.advance(s.board().durationMs);assert.equal(s.zen().hearts,0);assert.equal(s.ctx.track.end.towerEnd,'hearts');assert.equal(s.ctx.track.ended,1);s.advance(60000);assert.equal(s.ctx.track.ended,1);assert.equal(s.result().log.length,3);s.replay();s.close();scenarios++;
 const r=session({width:desktop?1440:390,height:900,layout:'phone',seed:8});r.start();const old=r.board().durationMs;r.answer();r.advance(old-121);assert.equal(r.zen().hearts,3);if(desktop)r.key('Tab');else r.skip();assert.equal(r.zen().hearts,2);assert.equal(r.board().question.tower.attempt,1);assert.equal(r.button('Chơi lại ngay').disabled,false);r.button('Chơi lại ngay').onPress();r.render();assert.equal(r.restarts(),1);assert.equal(r.ctx.track.quitReason,'restart');assert.equal(r.result(),undefined);r.advance(60000);assert.equal(r.result(),undefined);r.close();scenarios++;
 const late=session({width:desktop?1440:390,height:900,layout:'calculator',seed:42});late.start();const before=late.board().question.tower;late.advance(late.board().durationMs+500,false);late.key('1');assert.equal(late.zen().hearts,2);assert.equal(late.board().question.tower.slot,before.slot);assert.equal(late.board().question.tower.attempt,1);late.advance(1);assert.equal(late.zen().hearts,2);late.advance(100);late.button('Kết thúc ván')?.onPress?.();if(!late.result())late.button('Kết thúc').onPress();late.render();assert.equal(late.result().correct,0);assert.equal(late.result().zen.timedOut,1);late.replay();late.close();scenarios++;
}
const result={pass:true,kind:'component and event QA; no pixel/browser claim',scenarios,answers,actions,checkedFloors:'1–41 sequential',viewports:4,layouts:2,seeds:[42,789,637,8],checks:['countdown/input disabled','actual NumPad pointer+click dedupe','physical keyboard/repeat/input focus','question/slot/profile/budget/boss props','wrong/boss retry/healing cap','stale callback','automatic timeout without key','timer cancellation','single terminal','restart/unmount cleanup','late key vs delayed timeout','exact server replay']};if(process.env.TOWER_SCREEN_QA_OUTPUT)require('node:fs').writeFileSync(process.env.TOWER_SCREEN_QA_OUTPUT,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
