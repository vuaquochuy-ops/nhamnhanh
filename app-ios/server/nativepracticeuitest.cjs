// Render actual shared UI with a deterministic server snapshot; no browser or network.
const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),esbuild=require('esbuild');
(async()=>{
 const root=path.join(__dirname,'..'),build=await esbuild.build({stdin:{contents:`export {LibraryApp,CoursePlayer,libraryMastery} from './src/training/library/App.jsx';export * as E from './src/training/library/engine.js';import raw from './src/training/library/learning-library.json';import {applyAssessmentPolicy} from './src/training/library/assessment-policy.js';export const data=applyAssessmentPolicy(raw);export {setSnapshot} from './src/training/library/backend.jsx';`,resolveDir:root,loader:'jsx'},bundle:true,platform:'node',format:'cjs',jsx:'automatic',write:false,external:['react','react/jsx-runtime'],plugins:[{name:'snapshot',setup(b){b.onResolve({filter:/backend\.jsx$/},()=>({path:'backend',namespace:'qa'}));b.onResolve({filter:/celebrate\.jsx$/},()=>({path:'celebrate',namespace:'qa'}));b.onResolve({filter:/domMotion$/},()=>({path:'motion',namespace:'qa'}));b.onLoad({filter:/.*/,namespace:'qa'},({path:p})=>({contents:p==='backend'?`let snapshot;export function setSnapshot(s){snapshot=s}export function useServerPlayer(){return [snapshot,()=>{},false]}`:p==='celebrate'?`export function PassCelebration(){return null}export function EntryCountdown(){return null}export function playGo(){}`:`export const TIER_OUT=650;export function animateWebNode(){return null}`,loader:'js'}))}}]});
 const mod={exports:{}};vm.runInNewContext(build.outputFiles[0].text,{module:mod,exports:mod.exports,require,console,URL,setTimeout,clearTimeout,performance,localStorage:{getItem(){return null}}});
 const {data,E,LibraryApp,CoursePlayer,libraryMastery,setSnapshot}=mod.exports;
 const mastery=libraryMastery(data);assert.equal(mastery.total,83);assert.equal(mastery.pending,0);
 const home=renderToStaticMarkup(React.createElement(LibraryApp,{data:{...data,serverCompletion:{},serverDirections:[]}}));assert.ok(home.includes('83'));assert.ok(!home.includes('12 dạng luyện tự do'));
 const render=s=>{setSnapshot(s);return renderToStaticMarkup(React.createElement(CoursePlayer,{data:{...data,serverCompletion:s.completion},id:s.courseId,notes:{},setNotes(){},onBack(){}}))};
 let checks=2;
 for(const c of data.courses.filter(c=>c.assessment.policyVersion)){
  const prep=render(E.initial(c.id));assert.ok(prep.includes(`${c.assessment.count} câu · cần ${c.assessment.minQualified} câu đạt`),c.id);
  let s=E.reduce(data,E.initial(c.id),{type:'START',phase:'exam'});
  while(s.view==='run'){s=E.reduce(data,s,{type:'BEGIN'});s=E.reduce(data,s,{type:'SUBMIT',answer:String(E.question(data,s).answer),elapsed:100});s=E.reduce(data,s,{type:'EXAM_NEXT'})}
  const result=render(s);assert.ok(result.includes('Dạng này đã master!'),c.id);assert.ok(!result.includes('Xong bài ngắn rồi đấy.'),c.id);checks+=2;
 }
 // Render every shipped course at preparation, each learning phase, pause and final result.
 let journeys=0,steps=0;
 const advance=(s,phase)=>{
  if(phase==='exam'){
   if(s.result)return E.reduce(data,s,{type:'EXAM_NEXT'});
   if(!s.active)return E.reduce(data,s,{type:'BEGIN'});
   return E.reduce(data,s,{type:'SUBMIT',answer:String(E.question(data,s).answer),elapsed:100});
  }
  if(s.solved)return E.reduce(data,s,{type:'NEXT'});
  const task=E.task(data,s);assert(task,s.courseId+' must have an actionable task');
  const option=task.options?.find(o=>o.valid);
  return E.reduce(data,s,task.role==='select'?{type:'CHOOSE',id:option.id}:task.role==='multiple'&&task.options?{type:'CHOOSE_MULTIPLE',id:option.id}:{type:'SUBMIT',answer:String(task.value)});
 };
 for(const c of data.courses){
  assert(render(E.initial(c.id)).includes('Hiểu cách làm'),c.id+' preparation');checks++;
  for(const phase of ['learn','practice','exam']){
   let state=E.reduce(data,E.initial(c.id),{type:'START',phase});assert(render(state).includes('lib-player'),c.id+' '+phase);checks++;
   let guard=0;
   while(state.view==='run'){
    const next=advance(state,phase);assert.notEqual(next,state,c.id+' '+phase+' cannot stall');assert(!next.error,c.id+':'+next.error);state=next;steps++;assert(++guard<1000,'Bounded course journey');
   }
   const html=render(state);assert(html.length>100,c.id+' completed screen');assert(['learnDone','practiceDone','result'].includes(state.view));checks++;journeys++;
  }
  let state=E.reduce(data,E.initial(c.id),{type:'START',phase:'exam'});state=E.reduce(data,state,{type:'BEGIN'});state=E.reduce(data,state,{type:'PAUSE',elapsed:100});assert(render(state).includes('Đang tạm dừng'),c.id+' pause');checks++;
 }
 const old={...E.initial('ROOT13-19'),phase:'exam',view:'run',hasSession:true,questionOrder:[0,1,2,3,4,5,6]};let s=old;
 while(s.view==='run'){s=E.reduce(data,s,{type:'BEGIN'});s=E.reduce(data,s,{type:'SUBMIT',answer:String(E.question(data,s).answer),elapsed:100});s=E.reduce(data,s,{type:'EXAM_NEXT'})}
 const legacy=render(s);assert.ok(legacy.includes('Xong bài ngắn rồi đấy.'));assert.ok(!legacy.includes('Dạng này đã master!'));checks++;
 console.log(JSON.stringify({status:'PASS',checks,journeys,steps,eligible:83,finiteDomains:12,scope:'static shared UI; no browser/device acceptance'}));
})().catch(e=>{console.error(e);process.exitCode=1});
