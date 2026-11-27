const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..'),ctx={};
 const build=await esbuild.build({stdin:{contents:`export {useGame} from './src/engine/useGame';export * from './src/practice/model';export * from './src/practice/generator';export * from './src/practice/storage';export {PracticeSession} from './src/practice/session';`,resolveDir:root,loader:'ts'},write:false,bundle:true,platform:'node',format:'cjs',plugins:[{name:'practice-client-host',setup(b){
 b.onResolve({filter:/^(react|react-native|@react-native-async-storage\/async-storage)$/},a=>({path:a.path,namespace:'host'}));
 b.onResolve({filter:/^\.\.\/(audio\/(haptics|feedback|sounds)|account\/(api|track))$/},a=>({path:a.path,namespace:'host'}));
 b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:a.path==='react'?`export const {useRef,useState,useReducer,useCallback,useEffect,useSyncExternalStore}=__ctx.hooks;`:a.path==='react-native'?`export const Platform={OS:'web'};export const AppState={addEventListener:(e,fn)=>{__ctx.background=fn;return {remove(){}}}};`:a.path==='@react-native-async-storage/async-storage'?`export default {getItem:async k=>__ctx.storage.get(k)??null,setItem:async(k,v)=>{__ctx.storage.set(k,v);},removeItem:async k=>__ctx.storage.delete(k)};`:a.path.endsWith('/api')?`export const api=async()=>({});`:a.path.endsWith('/track')?`export const trackPractice=()=>{},flushTracking=async()=>{},trackSkills=()=>{};export function beginPlay(){return {playId:'a'.repeat(32),present(){},answer(){},firstInput(){},finish(){},quit(){}};}`:`export const haptic=()=>{},answerFeedback=()=>{},failureFeedback=()=>{},play=()=>{};`}));
 }}]});
 let slots=[],effects=[],intervals=new Map(),timers=new Map(),cursor=0,timer=0,time=1000000;ctx.storage=new Map();
 const equal=(a,b)=>a&&b&&a.length===b.length&&a.every((x,i)=>x===b[i]);
 ctx.hooks={useRef:v=>{const i=cursor++;slots[i]??={current:v};return slots[i]},useState:v=>{const i=cursor++;if(!(i in slots))slots[i]=typeof v==='function'?v():v;return[slots[i],v=>slots[i]=typeof v==='function'?v(slots[i]):v]},useReducer:(fn,v)=>{const i=cursor++;if(!(i in slots))slots[i]=v;return[slots[i],a=>slots[i]=fn(slots[i],a)]},useCallback:(fn,deps)=>{const i=cursor++;if(!equal(slots[i]?.deps,deps))slots[i]={fn,deps};return slots[i].fn},useEffect:(fn,deps)=>{const i=cursor++;if(!equal(slots[i]?.deps,deps)){slots[i]?.cleanup?.();slots[i]={deps};effects.push(()=>slots[i].cleanup=fn());}}};
 class TestDate extends Date{static now(){return time}}
 const sandbox={process:{env:{EXPO_PUBLIC_APP_ENV:'production',EXPO_PUBLIC_TRAINING_LIBRARY_ENABLED:'1'}},module:{exports:{}},exports:null,__ctx:ctx,Date:TestDate,console,Math,setTimeout:(f,delay)=>{timers.set(++timer,{f,at:time+delay});return timer},clearTimeout:i=>timers.delete(i),setInterval:f=>{intervals.set(++timer,f);return timer},clearInterval:i=>intervals.delete(i)};sandbox.exports=sandbox.module.exports;vm.runInNewContext(build.outputFiles[0].text,sandbox);const api=sandbox.module.exports;
 const cleanup=()=>{for(const s of slots)s?.cleanup?.();slots=[];effects=[];intervals.clear();timers.clear();cursor=0;};
 let matches=0,answers=0;
 for(const mode of ['sprint','blitz','zen'])for(const variant of [0,1,2,3,4]){
  cleanup();time+=100000;let result,finishes=0;
  const render=()=>{cursor=0;const g=api.useGame(mode,r=>{result=r;finishes++;},42+variant,mode==='sprint'?{tier:variant+1}:undefined);while(effects.length)effects.shift()();return g;};
  let g=render();const countdown=[...intervals.values()][0];for(let i=0;i<3;i++){time+=650;countdown();}g=render();assert.equal(g.phase,'playing');
  const expected=[];
  const input=(kind)=>{const q=JSON.parse(JSON.stringify(g.run.question));const ms=kind==='timeout'?g.questionBudgetMs+1:120+variant*30;time+=ms;
   expected.push({q:q.text,answer:q.answer,kind,tower:q.tower});if(kind==='skip')g.skip();else if(kind==='timeout')g.press('1');else if(kind==='wrong'){const n=String(q.answer),wrong=n.split('').map(()=>9).join('');for(const d of wrong===n?'0'.repeat(n.length):wrong)g.press(d);}else for(const d of String(q.answer))g.press(d);
   answers++;g=render();};
  input('wrong');if(mode!=='zen'||variant>0)input('skip');
  if(mode==='sprint'){while(g.run.correct<20)input('correct');}
  else if(mode==='blitz'){for(let n=0;n<20;n++)input('correct');time+=60000;const due=[...timers.values()].filter(t=>t.at<=time).sort((a,b)=>a.at-b.at);for(const t of due)t.f();g=render();}
  else if(variant===0){input('timeout');input('skip');}
  else {for(let n=0;n<20;n++)input('correct');g.endNow();g=render();}
  assert(result,mode+' result');assert.equal(finishes,1);const match=api.reviewFor(result);assert(match);assert.equal(match.rows.filter(r=>r.status!=='unanswered').length,expected.length);
  expected.forEach((e,i)=>{const r=match.rows[i];assert.equal(r.q,e.q);assert.equal(r.answer,e.answer);assert.equal(r.status,e.kind==='timeout'?'timedOut':e.kind==='skip'?'skipped':e.kind==='wrong'?'wrong':'correct');if(e.tower){assert.equal(r.tower.profile,e.tower.profile);assert.equal(r.tower.slot,e.tower.slot);}});
  assert.equal(match.rows.filter(r=>r.status==='unanswered').length,mode==='blitz'||mode==='zen'&&variant>0?1:0,'only total-clock/manual pending snapshot');
  assert(result.log.every(r=>!('answer'in r)&&!('inputError'in r)),'ranked log stays unchanged');
  const sourceJSON=JSON.stringify(result.log),matchJSON=JSON.stringify(match);await api.recordMatch(null,match,result);await api.recordMatch(null,match,result);let data=await api.loadPractice(null);assert.equal(data.matches.filter(m=>m.id===match.id).length,1);
  const failed=match.rows.find(r=>r.status==='wrong'),target={...failed,targetMs:failed.budgetMs*.6,goal:'bonus'},plan=api.focusPlan(target,data.attempts,771+variant),s=new api.PracticeSession(plan,'train',()=>time);
  assert(plan.questions.every(q=>q.context.profile!==target.profile||q.context.skill!==target.skill||q.context.targetMs===target.targetMs));
  while(s.phase!=='summary'){time+=250;const active=s.question;for(const d of String(active.answer))s.key(d,s.inputVersion);if(s.phase==='feedback')s.next();}
  await api.recordAttempts(null,s.rows);assert.equal(JSON.stringify(result.log),sourceJSON);assert.equal(JSON.stringify(match),matchJSON,'practice cannot overwrite original game');
  await api.markInputError(null,failed.id,true);data=await api.loadPractice(null);assert.equal(data.attempts.find(r=>r.id===failed.id).inputError,true);assert.equal(data.matches.find(m=>m.id===match.id).rows.find(r=>r.id===failed.id).inputError,true);
  assert.equal((await api.loadPractice('other-account')).attempts.length,0);matches++;
 }
 // Background time cannot become evidence for a weak skill, and duplicate finishes are ignored.
 cleanup();let result;const render=()=>{cursor=0;const g=api.useGame('blitz',r=>result=r,91);while(effects.length)effects.shift()();return g;};let g=render();const cb=[...intervals.values()][0];for(let n=0;n<3;n++){time+=650;cb();}g=render();ctx.background('background');time+=10000;for(const d of String(g.run.question.answer))g.press(d);g=render();g.endNow();g=render();assert(api.reviewFor(result).rows[0].interrupted);const size=api.reviewFor(result).rows.length;g.endNow();assert.equal(api.reviewFor(result).rows.length,size);
 await api.clearPractice('other-account');assert.equal((await api.loadPractice('other-account')).attempts.length,0);assert((await api.loadPractice(null)).attempts.length>0);assert([...ctx.storage.keys()].every(k=>k.startsWith('practice:v1:')));cleanup();
 console.log(`PASS actual hook → result → immutable review → generated practice → persistent summary: ${matches} games, ${answers} answers, all five Sprint tiers, total/question timeouts, tower profiles, exact targets, account isolation, typo marks and background exclusion. No production telemetry.`);
})().catch(e=>{console.error(e);process.exitCode=1});
