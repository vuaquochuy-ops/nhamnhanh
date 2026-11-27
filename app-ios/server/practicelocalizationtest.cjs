const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),fs=require('node:fs'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),esbuild=require('esbuild');
(async()=>{
 const root=path.resolve(__dirname,'..');
 const options={stdin:{contents:`export {LibraryApp,CoursePlayer} from './src/training/library/App.jsx';export * as E from './src/training/library/engine.js';import raw from './src/training/library/learning-library.json';import {applyAssessmentPolicy} from './src/training/library/assessment-policy.js';export const data=applyAssessmentPolicy(raw);export {setSnapshot} from './src/training/library/backend.jsx';export {PracticeLocale,jsx} from './src/training/localized/jsx-runtime';export {practiceText,vietnamese,matchesPracticeCourse} from './src/training/localized/text';`,resolveDir:root,loader:'jsx'},bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',external:['react','react/jsx-runtime'],plugins:[{name:'snapshot',setup(b){
  b.onResolve({filter:/^(react-native|react-native-safe-area-context)$/},()=>({path:'rn',namespace:'qa'}));b.onResolve({filter:/backend\.jsx$/},()=>({path:'backend',namespace:'qa'}));b.onResolve({filter:/celebrate\.jsx$/},()=>({path:'celebrate',namespace:'qa'}));b.onResolve({filter:/domMotion$/},()=>({path:'motion',namespace:'qa'}));
  b.onLoad({filter:/.*/,namespace:'qa'},({path:p})=>({contents:p==='rn'?`export const Platform={OS:'web'},AppState={addEventListener:()=>({remove(){}})};export const View=()=>null,Animated={},Easing={};`:p==='backend'?`let snapshot;export function setSnapshot(s){snapshot=s}export function useServerPlayer(){return [snapshot,()=>{},false,()=>{}]}`:p==='celebrate'?`export function PassCelebration(){return null}export function EntryCountdown(){return null}export function playGo(){}`:`export const TIER_OUT=650;export function animateWebNode(){return null}`,loader:'js'}));
 }}]};
 const build=await esbuild.build(options);
 const baselineBuild=await esbuild.build({...options,plugins:[...options.plugins,{name:'phase3-source',setup(b){b.onLoad({filter:/src\/training\/library\/.*\.jsx$/},a=>({contents:require('node:child_process').execFileSync('git',['show','4da309804baeb88fa775fedb235ee0e5889a69a1:'+path.relative(root,a.path)],{cwd:root,encoding:'utf8'}),loader:'jsx',resolveDir:path.dirname(a.path)}));}}]});
 const baseline={exports:{}};vm.runInNewContext(baselineBuild.outputFiles[0].text,{module:baseline,exports:baseline.exports,require,console,URL,setTimeout,clearTimeout,performance,localStorage:{getItem:()=>null}});
 const mod={exports:{}};vm.runInNewContext(build.outputFiles[0].text,{module:mod,exports:mod.exports,require,console,URL,setTimeout,clearTimeout,performance,localStorage:{getItem:()=>null}});
 const {data,E,LibraryApp,CoursePlayer,setSnapshot,PracticeLocale,practiceText,vietnamese,matchesPracticeCourse,jsx}=mod.exports,h=React.createElement;
 const leftovers=new Map();let renders=0,transitions=0,vietnameseParity=0;
 function inspect(html,where){renders++;const visible=html.replace(/<[^>]*>/g,'|'),attributes=[...html.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]*)"/g)].map(m=>m[1]);for(const text of [...visible.split('|'),...attributes])if(vietnamese.test(text)){const t=text.trim();if(t)leftovers.set(t,(leftovers.get(t)??new Set()).add(where));}}
 const render=(s,locale='en')=>{
  const props={data:{...data,serverCompletion:s.completion,serverPlay:()=>{},serverReturnMode:'sprint'},id:s.courseId,notes:{},setNotes(){},onBack(){}};setSnapshot(s);
  const currentVi=renderToStaticMarkup(h(PracticeLocale.Provider,{value:'vi'},h(CoursePlayer,props)));baseline.exports.setSnapshot(s);
  const main=html=>html.match(/<main\b[^>]*class="[^"]*tp-run[\s\S]*?<\/main>/)?.[0];
  const overview=html=>html.match(/<section class="sp-overview">[\s\S]*?<\/details><\/section>/)?.[0];
  const baselineVi=renderToStaticMarkup(h(baseline.exports.CoursePlayer,props));
  if(s.view==='prep')assert.equal(overview(currentVi),overview(baselineVi),s.courseId+' Vietnamese teaching model and copy parity');
  if(s.view==='run')assert.equal(main(currentVi),main(baselineVi),s.courseId+' Vietnamese play surface parity');
  // The approved app route/header and return-to-game action differ from web. Both locales still undergo all-content scans below.
  vietnameseParity++;
  return locale==='vi'?currentVi:renderToStaticMarkup(h(PracticeLocale.Provider,{value:locale},h(CoursePlayer,props)));
 };
 const advance=(s,phase)=>phase==='exam'?E.reduce(data,s,s.result?{type:'EXAM_NEXT'}:!s.active?{type:'BEGIN'}:{type:'SUBMIT',answer:String(E.question(data,s).answer),elapsed:100}):E.reduce(data,s,s.solved?{type:'NEXT'}:(t=>t.role==='select'?{type:'CHOOSE',id:t.options.find(o=>o.valid).id}:t.role==='multiple'&&t.options?{type:'CHOOSE_MULTIPLE',id:t.options.find(o=>o.valid).id}:{type:'SUBMIT',answer:String(t.value)})(E.task(data,s)));
 inspect(renderToStaticMarkup(h(PracticeLocale.Provider,{value:'en'},h(LibraryApp,{data:{...data,serverDirections:[],serverCompletion:{},serverPlay:()=>{},serverReturnMode:'zen'}}))),'home');
 const filteredCount=jsx('p',{children:[1,'/83 dạng']});
 assert.equal(renderToStaticMarkup(h(PracticeLocale.Provider,{value:'en'},filteredCount)),'<p>1/83 types</p>');
 assert.equal(renderToStaticMarkup(h(PracticeLocale.Provider,{value:'vi'},filteredCount)),'<p>1/83 dạng</p>');
 const searchExample=practiceText('Nhân 11, lũy thừa, phần trăm…','en').split(',')[0];
 assert(data.courses.some(course=>matchesPracticeCourse(course,searchExample,'en')),'English search example finds a course');
 for(const c of data.courses){
  inspect(render(E.initial(c.id)),c.id+':prep');
  for(const phase of ['learn','practice','exam']){
   let s=E.reduce(data,E.initial(c.id),{type:'START',phase}),guard=0;
   const resume=E.reduce(data,s,{type:'PREP'}),resumeEn=render(resume),resumeVi=render(resume,'vi');inspect(resumeEn,c.id+':resume-'+phase);
   const label=phase==='learn'?'Continue example':`Continue question 1/${E.count(data,s)}`;assert(resumeEn.includes(label),c.id+' '+label);assert(resumeVi.includes(phase==='learn'?'Tiếp tục ví dụ':`Tiếp tục câu 1/${E.count(data,s)}`));
   if(c===data.courses[0]&&phase!=='learn'){
    const mid={...resume,index:Math.min(3,E.count(data,s)-1)},next=`${mid.index+1}/${E.count(data,s)}`;
    assert(render(mid).includes('Continue question '+next));assert(render(mid,'vi').includes('Tiếp tục câu '+next));
   }
   while(s.view==='run'){inspect(render(s),c.id+':'+phase+':'+s.index);s=advance(s,phase);transitions++;assert(++guard<1000,c.id+' bounded journey');}
   inspect(render(s),c.id+':'+phase+':done');
  }
  let s=E.reduce(data,E.initial(c.id),{type:'START',phase:'exam'});s=E.reduce(data,s,{type:'BEGIN'});
  inspect(render(E.reduce(data,s,{type:'SUBMIT',answer:String(E.question(data,s).answer+99999),elapsed:100})),c.id+':wrong');
  inspect(render(E.reduce(data,s,{type:'SUBMIT',answer:String(E.question(data,s).answer),elapsed:120000})),c.id+':slow');
  inspect(render(E.reduce(data,s,{type:'HINT',elapsed:100})),c.id+':help');
  s=E.reduce(data,s,{type:'PAUSE',elapsed:100});inspect(render(s),c.id+':pause');
  let p=E.reduce(data,E.initial(c.id),{type:'START',phase:'practice'});p=E.reduce(data,p,{type:'SUBMIT',answer:'999999999'});inspect(render(p),c.id+':practice-error');
  assert(matchesPracticeCourse(c,practiceText(c.title,'en'),'en'),c.id+' English search');assert(matchesPracticeCourse(c,c.title,'en'),c.id+' Vietnamese search');assert(matchesPracticeCourse(c,c.id,'en'),c.id+' ID search');

 }
 fs.writeFileSync(path.join(require('node:os').tmpdir(),'baseline-practice-english-leftovers.json'),JSON.stringify([...leftovers].map(([text,where])=>({text,where:[...where].slice(0,4)})),null,2));
 assert.equal(practiceText('75% gồm bao nhiêu phần 10%?','en'),'75% consists of how many 10% parts?');assert.equal(practiceText('Lấy 20 trừ 7.','en'),'Subtract 7 from 20.');assert.equal(practiceText('13 × 24','en'),'13 × 24');assert.equal(practiceText('  8 + 7  ','vi'),'  8 + 7  ');
 const value='Tên của tôi: Cộng 7',field=jsx('input',{value,readOnly:true,placeholder:'Tìm dạng toán','aria-label':'Đáp án đang nhập'}),html=renderToStaticMarkup(h(PracticeLocale.Provider,{value:'en'},field));assert(html.includes('value="'+value+'"'));assert(html.includes('placeholder="Find a question type"'));assert(html.includes('aria-label="Answer being entered"'));
 let copyChecks=0;for(const row of require('../scripts/practice-copy-inventory.cjs').rows){
  const result=practiceText(row.source,'en');if(vietnamese.test(result)){leftovers.set(result,new Set(['inventory:'+row.files[0]]));}
  const numbers=s=>s.match(/\d+(?:[.,]\d+)?/g)?.sort()??[];
  // This existing native rank label names a school stage, not a mathematical value.
  if(row.source!=='Học sinh cấp 3'&&JSON.stringify(numbers(result))!==JSON.stringify(numbers(row.source)))leftovers.set('NUMBER CHANGE: '+row.source+' => '+result,new Set(['inventory']));copyChecks++;
 }
 fs.writeFileSync(path.join(require('node:os').tmpdir(),'baseline-practice-english-leftovers.json'),JSON.stringify([...leftovers].map(([text,where])=>({text,where:[...where].slice(0,4)})),null,2));
 console.log(JSON.stringify({copyChecks,vietnameseParity,renders,transitions,leftovers:leftovers.size,scope:'actual React SSR text/attributes; no browser/native-device claim'}));assert.equal(leftovers.size,0,'Remaining Vietnamese: see baseline-practice-english-leftovers.json in the OS temporary directory');
})().catch(e=>{console.error(e);process.exitCode=1});
