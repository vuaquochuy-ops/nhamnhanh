const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
const root=path.resolve(__dirname,'..'),settle=async()=>{for(let i=0;i<30;i++)await Promise.resolve();};
(async()=>{
 const build=await esbuild.build({stdin:{contents:"export {useServerPlayer} from './src/training/library/backend.jsx';export {PracticeJourney} from './src/training/practiceJourney';export * as E from './src/training/library/engine.js';",resolveDir:root,loader:'jsx'},bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',plugins:[{name:'host',setup(b){
  b.onResolve({filter:/^(react|react\/jsx-runtime)$/},a=>({path:a.path,namespace:'host'}));b.onResolve({filter:/domRuntime$|\/account\/track$|^\.\/connection$/},a=>({path:a.path,namespace:'host'}));
  b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:a.path==='react'?"export const {useState,useRef,useEffect}=__ctx.hooks;export const createContext=()=>({}),useContext=()=>__ctx.backend;export default {};":a.path==='react/jsx-runtime'?"export const jsx=(t,p)=>({t,p}),jsxs=jsx;":a.path.endsWith('/track')?"export const trackPractice=(...args)=>__ctx.events.push(args);":a.path==='./connection'?"export class LibraryConnection{}":"export const play=()=>{},playCorrect=()=>{},haptic=()=>{},practiceHidden=()=>false;"}));
 }}]});
 function host(){
  const slots=[],effects=[],ctx={events:[]};let cursor=0,out;
  ctx.hooks={useRef:v=>slots[cursor++]??={current:v},useState:v=>{const i=cursor++;if(!(i in slots))slots[i]=typeof v==='function'?v():v;return[slots[i],v=>slots[i]=typeof v==='function'?v(slots[i]):v]},useEffect:(fn,d)=>{const i=cursor++;if(!slots[i]||d.some((x,n)=>x!==slots[i].d[n])){slots[i]?.cleanup?.();slots[i]={d};effects.push(()=>slots[i].cleanup=fn());}}};
  const box={module:{exports:{}},__ctx:ctx,console,Math,Date,Set,Map,setTimeout,clearTimeout};vm.runInNewContext(build.outputFiles[0].text,box);const api=box.module.exports;
  const calls=[];let played=0;
  ctx.backend={snapshot:{libraryV2:{sessions:{}}},recoveryVersion:0,recovering:false,error:'',takeEntry:()=>({source:'free'}),load:async()=>{},release(){},request:c=>new Promise((resolve,reject)=>calls.push({c,resolve:data=>{ctx.backend.snapshot=data;resolve(data)},reject}))};
  const h={ctx,api,calls,get played(){return played},get player(){return out},render(){cursor=0;out=api.useServerPlayer({serverPlay:()=>played++},'S1');while(effects.length)effects.shift()();return out;},close(){for(const s of slots)s?.cleanup?.();}};h.render();return h;
 }
 let h=host();const state={...h.api.E.initial('S1'),view:'result',phase:'exam',examRows:[],completion:{S1:{exam:true}}},reply=s=>({libraryV2:{completion:s.completion,sessions:{S1:{state:s,revision:1,epoch:'one'}}}});
 h.calls[0].resolve(reply(state));await settle();h.render();h.player[3]();assert.equal(h.played,0,'return waits for server');assert.equal(h.calls[1].c.action,'PREP');h.calls[1].resolve(reply({...state,view:'prep'}));await settle();assert.equal(h.played,1);h.close();
 h=host();h.calls[0].resolve(reply(state));await settle();h.render();h.player[3]();h.calls[1].reject(Error('network'));await settle();assert.equal(h.played,0,'failed commit never leaves');h.close();
 h=host();h.calls[0].resolve(reply(state));await settle();h.render();h.player[3]();h.close();h.calls[1].resolve(reply(state));await settle();assert.equal(h.played,0,'late old-player receipt cannot navigate');
 // Approved tracking schema only; dedupe confirmed replies, never optimistic/past pass inference.
 const entry={visit:'a'.repeat(32),owner:'owner',source:'result',mode:'sprint',sourcePlay:'b'.repeat(32)};
 const journey=new h.api.PracticeJourney(entry);journey.open();const confirmed=(s,completion={})=>({libraryV2:{completion,sessions:{S1:{state:s,epoch:'session',origin:{source:'guided'}}}}});
 journey.observe({requestId:'open',courseId:'S1',action:'OPEN'},confirmed(state));
 journey.observe({requestId:'start',courseId:'S1',action:'START'},confirmed({...state,view:'run'}));
 const failed={...state,runId:40,assessment:{count:2,minQualified:2},examRows:[{qualified:true},{qualified:false}]};
 journey.observe({requestId:'done',courseId:'S1',action:'BATCH'},confirmed(failed,{S1:{exam:true}}));assert.equal(journey.returning().completed,0,'old Master does not certify this attempt');
 const passed={...failed,examRows:[{qualified:true},{qualified:true}]};journey.observe({requestId:'restart',courseId:'S1',action:'START'},confirmed({...passed,view:'run'}));journey.observe({requestId:'passed',courseId:'S1',action:'BATCH'},confirmed(passed,{S1:{exam:true}}));journey.observe({requestId:'passed',courseId:'S1',action:'BATCH'},confirmed(passed,{S1:{exam:true}}));assert.equal(journey.returning().completed,1);
 const events=h.ctx.events;assert.equal(events.filter(([p])=>p.action==='complete').length,2);assert(events.every(([p,mode,owner])=>p.version==='practice-measure-v1'&&mode==='sprint'&&owner==='owner'&&!JSON.stringify(p).includes('qualified')));
 journey.close('owner_change');const n=events.length;journey.observe({requestId:'late',courseId:'S1',action:'START'},confirmed(state));journey.open();assert.equal(events.length,n);
 console.log('PASS actual practice player and journey: commit-before-return, network failure, late unmounted receipt, confirmed-pass tracking, stable replay dedupe, prior-pass exclusion and owner closure.');
})().catch(e=>{console.error(e);process.exitCode=1});
