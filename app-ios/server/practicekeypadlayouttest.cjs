// Bàn phím Luyện tập theo setting 123/789: Pad thật, PracticeDom nhận setting từ app, web vẫn đọc setting đã lưu.
const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),esbuild=require('esbuild');
const root=path.join(__dirname,'..'),settle=async()=>{for(let i=0;i<20;i++)await Promise.resolve();};
const run=(code,extra={})=>{const mod={exports:{}};vm.runInNewContext(code,{module:mod,exports:mod.exports,require,console,URL,setTimeout,clearTimeout,performance,Promise,...extra});return mod.exports;};
const PHONE=['1','2','3','4','5','6','7','8','9','Xoá','0','⌫'],CALC=['7','8','9','4','5','6','1','2','3','Xoá','0','⌫'];
(async()=>{
 // 1) Pad thật trong màn luyện (SSR khung điện thoại 390×844 nên Pad được vẽ) đổi thứ tự theo store.
 const lib=await esbuild.build({stdin:{contents:`export {CoursePlayer} from './src/training/library/App.jsx';export * as E from './src/training/library/engine.js';import raw from './src/training/library/learning-library.json';import {applyAssessmentPolicy} from './src/training/library/assessment-policy.js';export const data=applyAssessmentPolicy(raw);export {setSnapshot} from './src/training/library/backend.jsx';export {applyKeyboardLayout,getKeyboardLayout} from './src/keyboardLayoutStore';`,resolveDir:root,loader:'jsx'},bundle:true,platform:'node',format:'cjs',jsx:'automatic',write:false,external:['react','react/jsx-runtime'],plugins:[{name:'snapshot',setup(b){b.onResolve({filter:/backend\.jsx$/},()=>({path:'backend',namespace:'qa'}));b.onResolve({filter:/celebrate\.jsx$/},()=>({path:'celebrate',namespace:'qa'}));b.onResolve({filter:/useWebMotion$/},()=>({path:'motion',namespace:'qa'}));b.onLoad({filter:/.*/,namespace:'qa'},({path:p})=>({contents:p==='backend'?`let snapshot;export function setSnapshot(s){snapshot=s}export function useServerPlayer(){return [snapshot,()=>{},false]}`:p==='celebrate'?`export function PassCelebration(){return null}export function EntryCountdown(){return null}export function playGo(){}`:`export const TIER_OUT=650;export function animateWebNode(){return null}`,loader:'js'}))}}]});
 const L=run(lib.outputFiles[0].text,{localStorage:{getItem(){return null}}});
 const course=L.data.courses.find(c=>c.assessment.policyVersion);
 let state=L.E.reduce(L.data,L.E.initial(course.id),{type:'START',phase:'exam'});state=L.E.reduce(L.data,state,{type:'BEGIN'});
 const keys=()=>{L.setSnapshot(state);const html=renderToStaticMarkup(React.createElement(L.CoursePlayer,{data:{...L.data,serverCompletion:state.completion},id:state.courseId,notes:{},setNotes(){},onBack(){}}));const pad=html.match(/<div class="keypad"[^>]*>([\s\S]*?)<\/div>/);assert(pad,'run view renders the practice keypad');return [...pad[1].matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map(m=>m[1]);};
 assert.equal(L.getKeyboardLayout(),'calculator');assert.deepEqual(keys(),CALC,'default stays 789 on top');
 L.applyKeyboardLayout('phone');assert.deepEqual(keys(),PHONE,'123 setting puts 123 on top');
 L.applyKeyboardLayout('calculator');assert.deepEqual(keys(),CALC,'switching back restores 789');

 // 2) PracticeDom áp setting app truyền vào trước khi vẽ; không prop thì giữ nguyên.
 // Gói PracticeDom thật với store thật; các phần khác của tài liệu luyện được thay bằng bản rỗng.
 const probe=await esbuild.build({stdin:{contents:"export {default as PracticeDom} from './src/training/PracticeDom.tsx';export {getKeyboardLayout} from './src/keyboardLayoutStore';",resolveDir:root,loader:'ts'},bundle:true,platform:'node',format:'cjs',jsx:'automatic',write:false,plugins:[{name:'dom-host',setup(b){
  b.onResolve({filter:/.*/},a=>a.importer.endsWith('PracticeDom.tsx')&&a.path!=='../keyboardLayoutStore'?{path:a.path,namespace:'stub'}:a.importer.endsWith('keyboardLayoutStore.ts')&&a.path==='react'?{path:'react',namespace:'stub'}:null);
  b.onLoad({filter:/.*/,namespace:'stub'},a=>({loader:'js',contents:a.path==='react'?"export const useEffect=()=>{},useLayoutEffect=f=>f(),useSyncExternalStore=(s,g)=>g();export default {};":a.path==='react/jsx-runtime'?"export const jsx=(type,props)=>({type,props}),jsxs=jsx;":/\.json$/.test(a.path)?"export default {};":/\.css$/.test(a.path)?"":"export const useLibraryDomTelemetry=()=>({root:null,meter:null}),useDOMImperativeHandle=()=>{},practiceAndroidBack=()=>{},LibraryApp='LibraryApp',ServerLibrary='ServerLibrary',applyAssessmentPolicy=x=>x,configurePracticeRuntime=()=>{},PracticeLocale={Provider:'Provider'};"}));
 }}]});
 const P=run(probe.outputFiles[0].text,{document:{dispatchEvent(){},documentElement:{lang:'',style:{getPropertyValue:()=>'0px',setProperty(){}}}},Event:class{},window:undefined,queueMicrotask});
 const props=layout=>({owner:null,active:true,sound:true,language:'vi',keyboardLayout:layout,onRequest:async()=>({}),onCancel:async()=>{},onEffect:async()=>{},onExit:async()=>{},onPlay:async()=>{},returnMode:'sprint'});
 assert.equal(P.getKeyboardLayout(),'calculator');
 P.PracticeDom(props('phone'));assert.equal(P.getKeyboardLayout(),'phone','app setting reaches the WebView store before paint');
 P.PracticeDom(props(undefined));assert.equal(P.getKeyboardLayout(),'phone','missing prop keeps the current order');
 P.PracticeDom(props('calculator'));assert.equal(P.getKeyboardLayout(),'calculator','changing the app setting updates practice');
 P.PracticeDom(props('bogus'));assert.equal(P.getKeyboardLayout(),'calculator','invalid values are ignored');

 // 3) Tài liệu luyện trong WebView không gói bộ nhớ máy (setting chỉ đến từ app).
 const real=await esbuild.build({entryPoints:[path.join(root,'src/training/PracticeDom.tsx')],bundle:true,write:false,format:'esm',platform:'browser',metafile:true,outfile:'practice.js',jsx:'automatic'});
 const inputs=Object.keys(real.metafile.inputs);
 assert(inputs.some(p=>p.endsWith('src/keyboardLayoutStore.ts')),'practice document uses the shared order store');
 assert(!inputs.some(p=>p.endsWith('src/keyboardLayout.ts')||/async-storage/.test(p)),'practice document must not read WebView storage for the keyboard');

 // 4) Web/app: setting đã lưu vẫn được nạp; người chơi đổi trước khi bộ nhớ trả về thì giữ lựa chọn mới.
 const web=async(stored)=>{let release;const saved=[];const late=new Promise(r=>release=r);
  const b=await esbuild.build({stdin:{contents:"export * from './src/keyboardLayout';",resolveDir:root,loader:'ts'},bundle:true,platform:'node',format:'cjs',write:false,external:['react'],plugins:[{name:'storage',setup(x){x.onResolve({filter:/^@react-native-async-storage\/async-storage$/},()=>({path:'s',namespace:'storage'}));x.onLoad({filter:/.*/,namespace:'storage'},()=>({loader:'js',contents:"export default {getItem:k=>__storage.get(k),setItem:async(k,v)=>__storage.set(k,v)};"}))}}]});
  const m=run(b.outputFiles[0].text,{__storage:{get:k=>{assert.equal(k,'keyboard:layout:v1');return late;},set:(k,v)=>saved.push([k,v])}});
  return {m,saved,release:()=>release(stored)};};
 let w=await web('phone');assert.equal(w.m.getKeyboardLayout(),'calculator');w.release();await settle();assert.equal(w.m.getKeyboardLayout(),'phone','saved 123 setting loads on web/app');
 w=await web('phone');w.m.setKeyboardLayout('calculator');w.release();await settle();assert.equal(w.m.getKeyboardLayout(),'calculator','a choice made before storage answers wins');assert.deepEqual(w.saved,[['keyboard:layout:v1','calculator']]);
 w=await web('garbage');w.release();await settle();assert.equal(w.m.getKeyboardLayout(),'calculator','invalid stored value keeps default');

 console.log('PASS practice keypad layout: Pad follows 123/789, PracticeDom applies the app setting before paint, practice document has no storage dependency, web keeps saved setting.');
})().catch(e=>{console.error(e);process.exitCode=1;});
