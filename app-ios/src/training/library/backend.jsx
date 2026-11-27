/** @jsxImportSource ../localized */
import React,{createContext,useContext,useEffect,useRef,useState}from'react';
import{practiceHidden}from'../domRuntime';
import{LibraryConnection}from'./connection';
import{play,playCorrect}from'../domRuntime';
import{haptic}from'../domRuntime';
import * as E from'./engine.js';
const Backend=createContext(null);
const emptyConnection={snapshot:null,error:'',retrying:false,recovering:false,recoveryVersion:0};
/** @param {{children:any,owner:any,onExit:any,onPlay?:any,returnMode?:any,meter?:any}} props */
export function ServerLibrary({children,owner,onExit,onPlay,returnMode,meter=null}){
 const [view,setView]=useState({...emptyConnection,owner}),connection=useRef(null),entry=useRef(null);
 useEffect(()=>{
  entry.current=null;setView({...emptyConnection,owner});
  const client=new LibraryConnection(v=>{if(connection.current===client)setView({...v,owner});});connection.current=client;
  client.measure=meter;
  void client.load().catch(()=>{});
  const online=()=>client.wake(),visible=()=>{if(!practiceHidden())client.wake();};
  window.addEventListener('online',online);document.addEventListener('visibilitychange',visible);
  return()=>{client.dispose();window.removeEventListener('online',online);document.removeEventListener('visibilitychange',visible);};
 },[owner,meter]);
 const {snapshot,error,retrying,recovering,recoveryVersion}=view.owner===owner?view:emptyConnection;
 const load=()=>connection.current.load(),request=(command,quiet=false)=>connection.current.request(command,quiet),release=id=>connection.current.release(id);
 const retry=()=>void connection.current.retry().catch(()=>{}),reload=()=>void connection.current.reload().catch(()=>{});
 if(!snapshot)return <div className="practice-library-v2"><div role="status" className="lp-server-loading">{error||(retrying?'Đang kết nối lại…':'Đang tải tiến độ luyện tập…')}<button disabled={retrying||recovering} onClick={retry}>Tải lại</button><button onClick={onExit}>Quay lại</button></div></div>;
 const takeEntry=id=>{const selected=entry.current;entry.current=null;return selected?.courseId===id?{source:selected.source,...(selected.targetGame?{targetGame:selected.targetGame}:{})}:{}};
 const data={...children.props.data,serverMeter:meter,serverCompletion:snapshot.libraryV2?.completion??{},serverDirections:snapshot.libraryHome?.directions??[],serverUnavailable:snapshot.libraryHome?.unavailable??[],serverChooseGoal:row=>{entry.current={courseId:row.id,source:'guided',targetGame:row.chosenMode??row.modes[0]}},serverChooseFree:id=>{entry.current={courseId:id,source:'free'}},serverExit:onExit,serverPlay:onPlay,serverReturnMode:returnMode};
 return <Backend.Provider value={{meter,request,load,release,snapshot,takeEntry,error,recovering,recoveryVersion}}><div className="practice-library-v2">{error&&<div className="lp-server-error" role="alert">{error}<button disabled={recovering} onClick={retry}>Thử lại</button><button disabled={recovering} onClick={reload}>Tải lại tiến độ</button></div>}{retrying&&!error&&<div role="status" className="lp-server-loading">Đang kết nối lại…</div>}{React.cloneElement(children,{data})}</div></Backend.Provider>;
}
// Apply input locally; the server replays the ordered journal for official progress.
const OPTIMISTIC=new Set(['SUBMIT','CHOOSE','CHOOSE_MULTIPLE','NEXT','EXAM_NEXT','BEGIN','HINT','MICRO','EXPAND','DIRECT','EXPLORE_MODEL','TIMEOUT','FINISH']);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const monotonic=()=>globalThis.performance?.now?.()??Date.now();
const step=(a,b)=>({action:a.type,token:b.runId,typedInput:b.input,...(a.phase?{phase:a.phase}:{}),...(a.id?{id:a.id}:{}),...(a.elapsed!==undefined?{elapsed:a.elapsed}:{}),...(a.type==='SUBMIT'?{answer:a.answer===undefined?b.input:String(a.answer)}:{})});
export function useServerPlayer(data,id){
 const backend=useContext(Backend),[state,setState]=useState(()=>E.initial(id)),[busy,setBusy]=useState(true);
 const current=useRef(state),record=useRef(null),locked=useRef(true),alive=useRef(true),clock=useRef(null),edits=useRef(null);
 const steps=useRef([]),flight=useRef(null),failed=useRef(null),broken=useRef(false),recovery=useRef(backend.recoveryVersion),generation=useRef(0);
 const apply=s=>{current.current=s;setState(s)};
 function setRecord(next){
  record.current=next;
  if(next.journal?.id!==clock.current?.id)clock.current=next.journal?{...next.journal,base:next.journal.ms,origin:monotonic()}:null;
 }
 const feedback=(before,after)=>{
  if(after.mistakes>before.mistakes||after.result&&!before.result&&!after.result.qualified){play('wrongClear',{priority:4});haptic('error')}
  else if(Object.keys(after.values).some(k=>!Object.hasOwn(before.values,k))||after.result?.qualified&&!before.result){playCorrect(after.index+1);haptic('light')}
 };
 const passed=after=>after.view==='result'&&!after.endedEarly&&!after.simulated&&!E.course(data,after).assessment.pending&&after.examRows.length===E.course(data,after).assessment.count&&after.examRows.filter(x=>x.qualified).length>=E.course(data,after).assessment.minQualified;
 // Rebase all pending events on the complete receipt, including row grades and typed answers.
 // Preserve keyboard edits on the same step; completion always comes from the server.
 function project(freshPass=false){
  let local=record.current.state,hold=null;
  for(const item of steps.current){
   if(item.settle)break; // START/PAUSE/leave/help keep their existing server-confirmed flow.
   const before=local;
   local=E.reduce(data,{...local,input:item.body.typedInput},{...item.event,token:item.body.token});
   if(before.view==='run'&&local.view==='result')hold=before;
  }
  const typed=edits.current;
  if(typed&&local.view===typed.view&&local.phase===typed.phase&&local.runId===typed.runId&&local.index===typed.index)local={...local,input:typed.input,error:typed.error};
  local={...local,completion:record.current.state.completion,freshPass};current.current=local;
  // Keep the existing final-question transition until the current attempt is confirmed.
  setState(hold?{...hold,completion:local.completion,freshPass:false}:{...local});
 }
 function accept(next,group){
  const prior=record.current?.state;
  steps.current.splice(0,group.length);setRecord(next);
  const fresh=prior?.view!=='result'&&passed(next.state);
  group.forEach(x=>x.done?.(next.state));project(fresh);if(fresh)play('win');
  group.forEach(x=>x.settle?.());
  if(group.some(x=>x.leaves))void backend.load().catch(()=>{});
  group.forEach(x=>x.afterCommit?.());
 }
 useEffect(()=>{
  const version=++generation.current;alive.current=true;locked.current=true;setBusy(true);steps.current.splice(0);flight.current=null;failed.current=null;broken.current=false;record.current=null;clock.current=null;edits.current=null;
  backend.request({action:'OPEN',courseId:id,journalVersion:1,...backend.takeEntry(id)}).then(r=>{if(!alive.current||version!==generation.current||!r)return;setRecord(r.libraryV2.sessions[id]);apply(record.current.state);locked.current=false;setBusy(false)}).catch(()=>{if(alive.current&&version===generation.current){locked.current=false;setBusy(false)}});
  return()=>{alive.current=false;generation.current++;backend.release(id)};
 },[id]);
 useEffect(()=>{
  const next=backend.snapshot.libraryV2?.sessions?.[id],reloaded=recovery.current!==backend.recoveryVersion;
  if(!next||backend.recovering||flight.current||backend.error)return;
  if(!reloaded&&record.current&&next.revision===record.current.revision&&next.epoch===record.current.epoch)return;
  recovery.current=backend.recoveryVersion;
  if(failed.current&&next.epoch===record.current?.epoch&&next.journal?.id===record.current?.journal?.id&&next.revision===record.current.revision+failed.current.length){
   const group=failed.current;failed.current=null;broken.current=false;accept(next,group);pump();return;
  }
  steps.current.splice(0).forEach(x=>x.settle?.());failed.current=null;broken.current=false;edits.current=null;setRecord(next);apply(next.state);locked.current=false;setBusy(false);
 },[backend.snapshot,backend.recoveryVersion,backend.recovering,backend.error,id]);
 // Retain the unacknowledged queue through errors. A recovered receipt removes
 // only its own group; later locally graded answers are still sent in order.
 function pump(){
  if(flight.current||!alive.current||broken.current||!steps.current.length)return;
  let n=0;if(steps.current[0].settle)n=1;else while(n<steps.current.length&&n<24&&!steps.current[n].settle)n++;
  const group=steps.current.slice(0,n),version=generation.current;flight.current=group;
  void(async()=>{
   const legacyTimeout=!group[0].body.journal&&group.some(x=>x.body.action==='TIMEOUT');
   try{let tries=0,response;
    for(;;){const r=record.current,command={courseId:id,revision:r.revision,epoch:r.epoch,...(group.length===1?group[0].body:{action:'BATCH',batch:group.map(x=>x.body)})};
     try{response=await backend.request(command,legacyTimeout&&tries<12);break}
     catch(e){if(!alive.current||version!==generation.current||!legacyTimeout||e?.status!==409||++tries>12)throw e;await wait(350);if(!alive.current||version!==generation.current)return}}
    if(!alive.current||version!==generation.current||!response)return;
    accept(response.libraryV2.sessions[id],group);
   }catch{if(version===generation.current){broken.current=true;failed.current=group}}
   finally{if(version!==generation.current)return;flight.current=null;pump()}
  })();
 }
 function send(a,afterCommit){
  if(locked.current||backend.error||backend.recovering||broken.current)return;
  if(a.type==='KEY'){const next=E.reduce(data,current.current,a);if(next.input!==current.current.input){backend.meter?.interact(/^\d$/.test(a.key));play('key',{volume:.35});}edits.current=next;apply(next);return;}
  if(!record.current)return;
  const before=current.current,body={...step(a,before),...(a.type==='START'?{journalVersion:1}:{})},event={...a,...(a.type==='SUBMIT'?{answer:body.answer}:{})};
  const optimistic=OPTIMISTIC.has(a.type)&&!(a.type==='HINT'&&before.phase==='exam'&&before.active);
  const after=optimistic?E.reduce(data,before,event):before;if(optimistic&&after===before)return;edits.current=null;
  if(a.type!=='START'&&clock.current){const c=clock.current;c.ms=Math.max(c.ms,Math.floor(c.base+monotonic()-c.origin));body.journal={id:c.id,seq:++c.seq,ms:c.ms};}
  if(optimistic){
   feedback(before,after);current.current=after;
   steps.current.push({body,event,leaves:after.view!=='run'});project();pump();return;
  }
  locked.current=true;setBusy(true);
  steps.current.push({body,event,afterCommit,done:after=>feedback(current.current,after),settle:()=>{if(alive.current){locked.current=false;setBusy(false)}}});pump();
 }
 return [state,send,busy||!!backend.error||backend.recovering||broken.current,()=>send({type:'PREP'},data.serverPlay)];
}
