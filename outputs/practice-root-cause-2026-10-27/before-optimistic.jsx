import React,{createContext,useContext,useEffect,useRef,useState}from'react';
import{api}from'../../account/api';
import{play,playCorrect}from'../../audio/sounds';
import{haptic}from'../../audio/haptics';
import * as E from'./engine.js';
const Backend=createContext(null),POLICY='practice-library-v2';
const uid=()=>`${Date.now()}-${Math.random().toString(36).slice(2)}`;
export function ServerLibrary({children,owner,onExit}){
 const [snapshot,setSnapshot]=useState(null),[error,setError]=useState('');const alive=useRef(true),pending=useRef(null),latest=useRef(null),entry=useRef(null);
 useEffect(()=>{alive.current=true;void load().catch(()=>{});return()=>{alive.current=false}},[owner]);
 const accept=r=>{if(!alive.current)return;latest.current={...latest.current,...r,libraryV2:{...latest.current?.libraryV2,...r.libraryV2,sessions:{...latest.current?.libraryV2?.sessions,...r.libraryV2?.sessions}}};setSnapshot(latest.current);setError('');};
 async function load(){try{const r=await api('training?hub=1');accept(r);return r}catch(e){if(alive.current)setError(e.message);throw e}}
 async function request(command){const f=latest.current?.fixture,payload={policyVersion:POLICY,requestId:uid(),...command,...(f?{fixtureCase:f.selected,fixtureRevision:f.revision??0}:{})};pending.current=payload;
  try{const r=await api('training',payload);if(!alive.current)return null;pending.current=null;accept(r);return r}catch(e){if(alive.current)setError(e.message);throw e}}
 async function retry(){try{if(pending.current){const r=await api('training',pending.current);pending.current=null;accept(r)}else await load()}catch(e){if(alive.current)setError(e.message)}}
 if(!snapshot)return <div className="practice-library-v2"><div role="status" className="lp-server-loading">{error||'Đang tải tiến độ luyện tập…'}<button onClick={()=>void retry()}>Tải lại</button><button onClick={onExit}>Quay lại</button></div></div>;
 const takeEntry=id=>{const selected=entry.current;entry.current=null;return selected?.courseId===id?{source:selected.source,...(selected.targetGame?{targetGame:selected.targetGame}:{})}:{}};
 const data={...children.props.data,serverCompletion:snapshot.libraryV2?.completion??{},serverDirections:snapshot.libraryHome?.directions??[],serverUnavailable:snapshot.libraryHome?.unavailable??[],serverChooseGoal:row=>{entry.current={courseId:row.id,source:'guided',targetGame:row.chosenMode??row.modes[0]}},serverChooseFree:id=>{entry.current={courseId:id,source:'free'}},serverExit:onExit};
 return <Backend.Provider value={{request,load,snapshot,takeEntry,error}}><div className="practice-library-v2">{error&&<div className="lp-server-error" role="alert">{error}<button onClick={()=>void retry()}>Thử lại</button><button onClick={()=>{const id=pending.current?.courseId;pending.current=null;void load().then(()=>id?request({action:'OPEN',courseId:id}):null).catch(()=>{})}}>Tải lại tiến độ</button></div>}{React.cloneElement(children,{data})}</div></Backend.Provider>;
}
export function useServerPlayer(data,id){
 const backend=useContext(Backend),[state,setState]=useState(()=>E.initial(id)),[busy,setBusy]=useState(true);const current=useRef(state),record=useRef(null),locked=useRef(true),alive=useRef(true);
 const apply=s=>{current.current=s;setState(s)};
 useEffect(()=>{alive.current=true;locked.current=true;setBusy(true);backend.request({action:'OPEN',courseId:id,...backend.takeEntry(id)}).then(r=>{if(!alive.current||!r)return;record.current=r.libraryV2.sessions[id];apply(record.current.state);locked.current=false;setBusy(false)}).catch(()=>{if(alive.current){locked.current=false;setBusy(false)}});return()=>{alive.current=false}},[id]);
 // Retried idempotent commands and explicit reloads are server authority too.
 useEffect(()=>{const next=backend.snapshot.libraryV2?.sessions?.[id];if(!next||record.current&&next.revision===record.current.revision&&next.epoch===record.current.epoch)return;record.current=next;apply(next.state);locked.current=false;setBusy(false)},[backend.snapshot,id]);
 function send(a){
  if(locked.current||backend.error)return;
  if(a.type==='KEY'){const next=E.reduce(data,current.current,a);if(next.input!==current.current.input)play('key',{volume:.35});apply(next);return;}
  if(!record.current)return;
  const before=current.current,r=record.current,payload={action:a.type,courseId:id,revision:r.revision,epoch:r.epoch,token:before.runId,typedInput:before.input,...(a.phase?{phase:a.phase}:{}),...(a.id?{id:a.id}:{}),...(a.elapsed!==undefined?{elapsed:a.elapsed}:{}),...(a.type==='SUBMIT'?{answer:a.answer===undefined?before.input:String(a.answer)}:{})};
  locked.current=true;setBusy(true);
  void backend.request(payload).then(response=>{if(!alive.current||!response)return;const next=response.libraryV2.sessions[id];record.current=next;const after=next.state;
   if(after.mistakes>before.mistakes||after.result&&!before.result&&!after.result.qualified){play('wrongClear',{priority:4});haptic('error')}
   else if(Object.keys(after.values).some(k=>!Object.hasOwn(before.values,k))||after.result?.qualified&&!before.result){playCorrect(after.index+1);haptic('light')}
   apply({...after,freshPass:a.type==='EXAM_NEXT'&&after.view==='result'&&!E.course(data,after).assessment.pending&&after.examRows.filter(x=>x.qualified).length>=E.course(data,after).assessment.minQualified});
   if(['NEXT','EXAM_NEXT','PREP'].includes(a.type))void backend.load().catch(()=>{});
  }).catch(()=>{}).finally(()=>{if(alive.current){locked.current=false;setBusy(false)}});
 }
 return [state,send,busy||!!backend.error];
}
