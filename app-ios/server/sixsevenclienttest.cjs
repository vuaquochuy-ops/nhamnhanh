/** Actual useGame with deterministic timers, real generators/scoring and server verifier. */
const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..');
 const built=await esbuild.build({stdin:{contents:"export {useGame} from './src/engine/useGame';export {SixSevenClock,isSixSeven} from './src/engine/sixSeven';export {verifyRun} from './server/verifyRun';",resolveDir:root,loader:'ts'},write:false,bundle:true,platform:'node',format:'cjs',plugins:[require('./localizationLegacyMock.cjs'),{name:'six-seven-client',setup(b){
 b.onResolve({filter:/^(react|react-native)$/},a=>({path:a.path,namespace:'mock'}));
 b.onResolve({filter:/^\.\.\/(audio\/(haptics|feedback|sounds)|account\/(api|track))$/},a=>({path:a.path,namespace:'mock'}));
 b.onLoad({filter:/.*/,namespace:'mock'},a=>({loader:'js',contents:a.path==='react-native'?`export const Platform={OS:'web'},AppState={addEventListener:()=>({remove(){}})};`:a.path==='react'?`export const {useRef,useState,useReducer,useCallback,useEffect,useSyncExternalStore}=__ctx.hooks;`:a.path==='../account/api'?`export const api=async()=>({});`:a.path==='../account/track'?`export const trackSkills=()=>{};export function beginPlay(mode,snapshot){const t={playId:'a'.repeat(32),snapshot,shown:[],present(m){this.shown.push(m)},firstInput(){},answer(){},finish(d){this.end=d;this.ends=(this.ends||0)+1},quit(){this.quitData=snapshot()}};__ctx.track=t;return t;}`:`export const haptic=()=>{},answerFeedback=()=>{},failureFeedback=()=>{},play=()=>{};`}));
 }}]});
 function session(mode,seed,{duration=1500,enabled=true}={}){
  const slots=[],effects=[],timers=new Map(),ctx={};let cursor=0,time=1000000,serial=0,dirty=false,result,g;
  const equal=(a,b)=>a&&b&&a.length===b.length&&a.every((x,i)=>x===b[i]);
  ctx.hooks={useRef:v=>{const i=cursor++;return slots[i]??(slots[i]={current:v})},useState:v=>{const i=cursor++;if(!(i in slots))slots[i]=v;return[slots[i],v=>{slots[i]=v;dirty=true}]},useReducer:(fn,v)=>{const i=cursor++;if(!(i in slots))slots[i]=v;return[slots[i],a=>{slots[i]=fn(slots[i],a);dirty=true}]},useCallback:(fn,deps)=>{const i=cursor++;if(!equal(slots[i]?.deps,deps))slots[i]={fn,deps};return slots[i].fn},useEffect:(fn,deps)=>{const i=cursor++;if(!equal(slots[i]?.deps,deps)){slots[i]?.cleanup?.();slots[i]={deps};effects.push(()=>slots[i].cleanup=fn());}}};
  class TestDate extends Date{static now(){return time}}
  const listeners=new Map(),document={hidden:false,addEventListener:(k,f)=>{const s=listeners.get(k)||new Set();s.add(f);listeners.set(k,s)},removeEventListener:(k,f)=>listeners.get(k)?.delete(f)};
  const schedule=(f,ms,period)=>{const id=++serial;timers.set(id,{f,at:time+ms,period});return id};
  const sandbox={module:{exports:{}},exports:null,__ctx:ctx,Date:TestDate,performance:{now:()=>time},console,Math,process,document,setTimeout:(f,ms)=>schedule(f,ms,0),clearTimeout:id=>timers.delete(id),setInterval:(f,ms)=>schedule(f,ms,ms),clearInterval:id=>timers.delete(id)};sandbox.exports=sandbox.module.exports;vm.runInNewContext(built.outputFiles[0].text,sandbox);const api=sandbox.module.exports;
  const port={duration:()=>duration,show:(ms,milestone,terminal)=>{ctx.shows??=[];ctx.shows.push({ms,milestone,terminal,at:time})},cancel:()=>ctx.cancelled=true};
  function render(){for(let pass=0;pass<10;pass++){dirty=false;cursor=0;g=api.useGame(mode,r=>{result=r},seed,undefined,undefined,enabled?port:undefined);while(effects.length)effects.shift()();if(!dirty)return;}throw Error('Render loop')}
  function advance(ms,dispatch=true){const end=time+ms;if(dispatch){for(let steps=0;;steps++){const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;assert(steps<1000,'timer loop');const[id,t]=next;time=Math.max(time,t.at);if(t.period)t.at+=t.period;else timers.delete(id);t.f();render();}}time=end;render();}
  function press(k,stamp){g.press(k,stamp);render()}
  function answer(ms=100){advance(ms);const q=g.run.question,old=g.displayQuestion.text;for(const k of String(q.answer))press(k);return{egg:q.answer===67,old,terminal:g.phase==='done'}}
  function visible(){document.hidden=false;for(const f of listeners.get('visibilitychange')||[])f();render()}
  function verify(){assert(result);const checked=api.verifyRun(result);for(const key of ['score','correct','wrong','skipped','penalty','bestCombo','durationMs'])assert.equal(checked[key],result[key],key);return checked}
  render();advance(1950);assert.equal(g.phase,'playing');
  return{get g(){return g},get result(){return result},ctx,api,advance,press,answer,visible,verify,render,close(){for(const s of slots)s?.cleanup?.();},get now(){return time}};
 }
 const f=session('sprint',1);const {SixSevenClock,isSixSeven}=f.api;for(const answer of [670,-67,6.7,6,7])assert(!isSixSeven(true,answer));assert(!isSixSeven(false,67));assert(isSixSeven(true,67));const c=new SixSevenClock();c.trigger(100,1500);assert(c.locked(1599));assert(!c.locked(1600));assert.equal(c.excluded(99999),1500);assert(c.settle(99999));assert.equal(c.excluded(99999),1500);f.close();
 let eggs=0,terminalSeed,collision=false;
 // Natural 67 questions from real engine; all Sprint logs replay without a new rules label.
 for(let seed=1;seed<=600;seed++){
  const s=session('sprint',seed);for(let n=0;n<20;n++){
   const {egg,old,terminal}=s.answer();if(egg){eggs++;const elapsed=s.g.getElapsed();if(terminal){terminalSeed??=seed;assert.equal(s.result.durationMs,2000);assert.equal(s.ctx.shows.at(-1).terminal,true);}
    else{assert(s.g.isSixSevenLocked());assert.equal(s.g.displayQuestion.text,old);const q=s.g.run.question.text,log=s.g.log.length;
     for(const k of ['1','6','7','del','clear'])s.press(k);s.g.skip();s.render();assert.equal(s.g.log.length,log);assert.equal(s.g.inputStore.get(),'');assert.equal(s.g.run.question.text,q);
     s.advance(1499);assert(s.g.isSixSevenLocked());assert.equal(s.g.getElapsed(),elapsed);s.advance(1);const heldInput=s.g.inputStore.get();s.press('9',{version:s.g.inputVersion,at:s.now-1});assert.equal(s.g.inputStore.get(),heldInput);assert(!s.g.isSixSevenLocked());assert(!s.g.sixSevenActive);assert.equal(s.g.getElapsed(),elapsed);assert.equal(s.g.displayQuestion.text,q);
    }
    collision ||= s.ctx.shows.at(-1).milestone;
   }
  }s.verify();assert.equal(s.ctx.track.end.egg67,s.ctx.shows?.length||0);assert.equal(s.ctx.track.ends,1);s.close();
 }
 assert(eggs>10);assert(terminalSeed);assert(collision,'natural combo milestone collision');
 // Blitz and Tower: repeated eggs, no cap, discard input, delayed timers/background, exact replay.
 const details=[];
 for(const mode of ['blitz','zen'])for(const duration of [1500,900]){
  const s=session(mode,42,{duration});let count=0,answers=0;
  while(count<3&&answers<1500&&s.g.phase==='playing'){
   const a=s.answer(mode==='blitz'?10:100);answers++;
   if(a.egg){count++;const at=s.g.getElapsed();assert.equal(s.g.displayQuestion.text,a.old);s.press('9');s.advance(duration-1);assert.equal(s.g.getElapsed(),at);assert(s.g.isSixSevenLocked());
    // First unlock arrives late as if tab hidden; time after deadline must count normally.
    if(count===1){s.advance(201,false);s.visible();assert.equal(s.g.getElapsed(),at+200);assert.equal(s.now-s.g.questionStartAt,200)}else{s.advance(1);assert.equal(s.g.getElapsed(),at)}
   }
  }
  assert.equal(count,3,mode+' should allow repeated 67');
  if(mode==='blitz'){const left=60000-s.g.getElapsed();s.advance(left-1);assert.equal(s.g.phase,'playing');s.advance(1);assert.equal(s.result.durationMs,60000)}
  else{const budget=s.g.questionBudgetMs,hearts=s.g.zen.hearts;s.advance(budget);assert.equal(s.g.zen.hearts,hearts-1);s.g.endNow();s.render()}
  s.verify();assert.equal(s.ctx.track.end.egg67,3);assert.equal(s.ctx.track.end.egg67Discarded,3);details.push({mode,duration,answers,count,serverReplay:'exact'});s.close();
 }
 // Skip and incorrect answer never trigger; native/no-port games keep existing behavior.
 for(const enabled of [true,false]){const s=session('sprint',terminalSeed,{enabled});while(s.g.run.question.answer!==67&&s.g.phase==='playing')s.answer();assert.equal(s.g.run.question.answer,67);s.press('6');s.press('6');assert(!s.g.isSixSevenLocked());assert.equal(s.ctx.shows,undefined);s.g.skip();s.render();assert.equal(s.ctx.shows,undefined);s.g.abandon();s.render();assert.equal(s.ctx.track.quitData.egg67,enabled?0:undefined);s.close()}
 console.log(JSON.stringify({pass:true,eggs,sprintSessions:600,terminalSeed,collision,details},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
