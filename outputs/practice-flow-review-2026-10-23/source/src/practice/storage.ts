import {measureId,practiceEvent} from './telemetry';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {DAY} from './assessment';
import {emptyData,type Attempt,type Match,type PracticeData} from './model';
import {tierConfig} from '../engine/sprintMastery';
import type {RunResult} from '../engine/modes';
const key=(owner:string|null)=>`practice:v1:${owner??'guest'}`;
const memory=new Map<string,PracticeData>();
let queue:Promise<unknown>=Promise.resolve();
export async function loadPractice(owner:string|null,loadOrigin?:'hub'|'preload'):Promise<PracticeData>{
 const load=measureId(),started=Date.now(),note=(loadState:'success'|'hit'|'error',loadSource:'memory'|'disk',count?:number,reason?:'storage'|'invalid')=>{if(loadOrigin)practiceEvent('load',load,{loadOrigin,loadState,loadSource,elapsedMs:Date.now()-started,count,reason},owner);};
 const k=key(owner);if(memory.has(k)){note('hit','memory',memory.get(k)!.attempts.length);return memory.get(k)!;}
 try{const raw=await AsyncStorage.getItem(k);if(memory.has(k)){note('hit','memory',memory.get(k)!.attempts.length);return memory.get(k)!;}
 const value=raw?JSON.parse(raw):null;
 if(value?.version===1&&Array.isArray(value.attempts)&&Array.isArray(value.matches)){memory.set(k,value);note('success','disk',value.attempts.length);return value;}
 note(raw?'error':'success','disk',0,raw?'invalid':undefined);
 }catch{note('error','disk',undefined,'storage');/* Local storage can be unavailable; the current session remains usable. */}
 const value=emptyData();memory.set(k,value);return value;
}
export function updatePractice(owner:string|null,mutate:(data:PracticeData)=>PracticeData):Promise<PracticeData>{
 const task=queue.then(async()=>{const k=key(owner),data=mutate(await loadPractice(owner)),cutoff=Date.now()-30*DAY;
 const next={...data,attempts:data.attempts.filter(r=>r.at>=cutoff).slice(-10000),matches:data.matches.filter(m=>m.at>=cutoff).slice(-20)};
 memory.set(k,next);try{await AsyncStorage.setItem(k,JSON.stringify(next));}catch{throw Error('Chưa lưu được tiến trình. Bạn vẫn có thể tiếp tục luyện.');}return next;});
 queue=task.catch(()=>{});return task;
}
export function recordMatch(owner:string|null,match:Match,result:RunResult){
 const snapshot={...match,passed:result.mode==='sprint'?result.correct>=20&&result.durationMs<=tierConfig(result.sprintTier??1,result.masteryVersion).seconds*1000:undefined};
 return updatePractice(owner,d=>d.matches.some(m=>m.id===match.id)?d:{...d,attempts:[...d.attempts,...match.rows],matches:[...d.matches,snapshot]});
}
export const recordAttempts=(owner:string|null,rows:Attempt[])=>updatePractice(owner,d=>{const updates=new Map(rows.map(r=>[r.id,r]));const ids=new Set(d.attempts.map(r=>r.id));return {...d,attempts:[...d.attempts.map(r=>updates.has(r.id)?{...updates.get(r.id)!,inputError:r.inputError}:r),...rows.filter(r=>!ids.has(r.id))]};});
export const markInputError=(owner:string|null,id:string,value:boolean)=>updatePractice(owner,d=>({...d,attempts:d.attempts.map(r=>r.id===id?{...r,inputError:value}:r),matches:d.matches.map(m=>({...m,rows:m.rows.map(r=>r.id===id?{...r,inputError:value}:r)}))}));
export function clearPractice(owner:string|null){return updatePractice(owner,()=>emptyData());}

/** Keep cold-start JSON work small; large archives are loaded only when practice is opened. */
export async function warmPractice(owner:string|null,allowed:()=>boolean=()=>true){
 const k=key(owner);if(memory.has(k))return;const load=measureId(),started=Date.now();
 try{const raw=await AsyncStorage.getItem(k);if(!allowed()||!raw||raw.length>262144||memory.has(k))return;const value=JSON.parse(raw);if(value?.version===1&&Array.isArray(value.attempts)&&Array.isArray(value.matches)){memory.set(k,value);practiceEvent('load',load,{loadOrigin:'preload',loadSource:'local',loadState:'success',elapsedMs:Date.now()-started,count:value.attempts.length,bytes:raw.length},owner);}}catch{practiceEvent('load',load,{loadOrigin:'preload',loadSource:'local',loadState:'error',reason:'storage',elapsedMs:Date.now()-started},owner);}
}
