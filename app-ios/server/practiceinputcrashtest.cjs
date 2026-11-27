// Run real React commit effects and actual on-screen number-pad clicks.
const fs=require('node:fs');
const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const React=require('react'),{act}=React;
const {JSDOM}=process.env.NHAM_QA_JSDOM_ROOT?require(path.join(process.env.NHAM_QA_JSDOM_ROOT,'lib/api.js')):require('jsdom');
(async()=>{
 const root=path.resolve(__dirname,'..'),dom=new JSDOM('<!doctype html><html><body></body></html>',{url:'https://qa.invalid/',pretendToBeVisual:true}),w=dom.window;
 for(const k of ['window','document','HTMLElement','Element','Node','Event','MouseEvent','KeyboardEvent','MutationObserver'])globalThis[k]=k==='window'?w:w[k];
 Object.defineProperty(globalThis,'navigator',{value:w.navigator,configurable:true});globalThis.IS_REACT_ACT_ENVIRONMENT=true;
 w.innerWidth=390;w.innerHeight=844;w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});w.HTMLElement.prototype.scrollTo=function(){};
 const raf=()=>1,caf=()=>{};globalThis.requestAnimationFrame=w.requestAnimationFrame=raf;globalThis.cancelAnimationFrame=w.cancelAnimationFrame=caf;
 const CSS={escape:s=>String(s).replace(/[^a-z0-9_-]/gi,'_')},ResizeObserver=class{observe(){}disconnect(){}};globalThis.CSS=w.CSS=CSS;globalThis.ResizeObserver=ResizeObserver;globalThis.getComputedStyle=w.getComputedStyle.bind(w);
 const built=await esbuild.build({stdin:{contents:`export {CoursePlayer} from './src/training/library/App.jsx';export * as E from './src/training/library/engine.js';import raw from './src/training/library/learning-library.json';import {applyAssessmentPolicy} from './src/training/library/assessment-policy.js';export const data=applyAssessmentPolicy(raw);export {PracticeLocale} from './src/training/localized/jsx-runtime';export {configurePracticeRuntime} from './src/training/domRuntime';export {prepareSnapshot,currentSnapshot} from './src/training/library/backend.jsx';`,resolveDir:root,loader:'jsx'},bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',external:['react','react/jsx-runtime'],plugins:[{name:'receipt-host',setup(b){
  b.onResolve({filter:/backend\.jsx$/},()=>({path:'backend',namespace:'qa'}));
  b.onLoad({filter:/.*/,namespace:'qa'},()=>({loader:'js',resolveDir:root,contents:`import {useState} from 'react';import * as E from './src/training/library/engine.js';let initial,current;export const prepareSnapshot=s=>{initial=s};export const currentSnapshot=()=>current;export function useServerPlayer(data){const [state,setState]=useState(initial);current=state;return [state,a=>setState(s=>E.reduce(data,s,a)),false,()=>{}]}`}));
 }}, ...(process.env.NHAM_QA_REINTRODUCE_SHADOW?[{name:'negative-control',setup(b){b.onLoad({filter:/src\/training\/library\/App\.jsx$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace('pick as pickFeedback','pick').replaceAll('pickFeedback(','pick('),loader:'jsx',resolveDir:path.dirname(a.path)}));}}]:[])]});
 const box={module:{exports:{}},require,console,URL,setTimeout,clearTimeout,setInterval,clearInterval,performance,window:w,document:w.document,localStorage:w.localStorage,getComputedStyle,requestAnimationFrame:raf,cancelAnimationFrame:caf,ResizeObserver,CSS,queueMicrotask};vm.runInNewContext(built.outputFiles[0].text,box);const f=box.module.exports;
 f.configurePracticeRuntime({active:true,sound:false,request:async()=>{throw Error('Unexpected network')},cancel:async()=>{},effect:async()=>{}});
 const {createRoot}=require('react-dom/client');
 class Boundary extends React.Component{constructor(p){super(p);this.state={error:null}}static getDerivedStateFromError(error){return{error}}componentDidCatch(e){this.props.record(e)}render(){return this.state.error?React.createElement('div',{'data-qa-error':true},this.state.error.message):this.props.children}}
 let checks=0;const courses=process.env.NHAM_QA_FIRST_COURSE?[process.env.NHAM_QA_FIRST_COURSE]:f.data.courses.map(c=>c.id);
 try{for(const id of courses)for(const phase of ['learn','practice'])for(const language of ['vi','en']){
  const errors=[],host=document.createElement('div');document.body.appendChild(host);const app=createRoot(host,{onCaughtError:()=>{},onUncaughtError:e=>errors.push(e)});
  const initial=f.E.reduce(f.data,f.E.initial(id),{type:'START',phase});f.prepareSnapshot(initial);
  await act(async()=>app.render(React.createElement(Boundary,{record:e=>errors.push(e)},React.createElement(f.PracticeLocale.Provider,{value:language},React.createElement(f.CoursePlayer,{data:f.data,id,notes:{},setNotes(){},onBack(){}})))));
  try{
   let actions=0;
   while(!f.currentSnapshot().solved){
    const before=f.currentSnapshot(),task=f.E.task(f.data,before),option=task.options?.find(o=>o.valid);
    const click=async node=>{assert(node,id+' has actual actionable control');await act(async()=>node.dispatchEvent(new w.MouseEvent('click',{bubbles:true})));if(errors.length)throw Object.assign(Error(`${id}/${phase}/${language}: `+errors[0].message),{cause:errors[0]});assert(host.querySelector('.lib-player'),id+' player remains mounted');};
    if(task.role==='select'){
     const choices=[...host.querySelectorAll('.sp-select button')],index=task.options.indexOf(option);await click(choices[before.index%2?choices.length-1-index:index]);
    }else if(task.role==='multiple'&&task.options){
     await click(host.querySelectorAll('.lib-multiple-choices button')[task.options.indexOf(option)]);
    }else{
     if(['C1','M4'].includes(id)&&actions===0&&task.role!=='multiple'){const answer=String(task.value),wrong=(answer[0]==='9'?'8':'9')+answer.slice(1);for(const digit of wrong)await click(host.querySelector(`.keypad button[aria-label="${digit}"]`));assert(host.querySelector('.lp-voice.is-bad'),id+' wrong input stays mounted and shows correction');await click(host.querySelector('.keypad button[aria-label="Xoá hết"]')??host.querySelector('.keypad button[aria-label="Clear all"]'));}
     for(const digit of String(task.value))await click(host.querySelector(`.keypad button[aria-label="${digit}"]`));
     if(task.role==='multiple')await click(host.querySelector('.lp-check'));
    }
    assert(++actions<40,id+' bounded first question');
    if(task.role!=='select')assert(host.querySelector('.lp-voice'),id+' accepted step shows feedback');
   }
   checks++;
  }finally{await act(async()=>app.unmount());host.remove();}
 }}finally{dom.window.close()}
 console.log(JSON.stringify({status:'PASS',checks,scope:'real React DOM mount + actual number-pad click + actual player effects; server/native-effect boundary isolated; no network/device claim'}));
})().catch(e=>{console.error(e);process.exitCode=1});
