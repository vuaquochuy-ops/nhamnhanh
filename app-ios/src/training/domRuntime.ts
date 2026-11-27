import type {LibraryMeasure} from '../engine/libraryMeasure';
import type {GatewayReply} from './nativeGateway';
export type PracticeEffect={kind:'library';measure:LibraryMeasure}|{kind:'sound';name:string;options?:{volume?:number;rate?:number;priority?:number}}|
  {kind:'correct';combo:number}|{kind:'haptic';name:string}|{kind:'mute';on:boolean}|
  {kind:'countdown';value:number}|{kind:'stamp';trigger:number};
export type DomRuntime={
  request:(id:string,path:string,body:unknown,timeoutMs:number)=>Promise<GatewayReply>;
  cancel:(id:string)=>Promise<void>;effect:(value:PracticeEffect)=>Promise<void>;
  active:boolean;sound:boolean;
};
let runtime:DomRuntime|null=null;
export function configurePracticeRuntime(next:DomRuntime){runtime=next;}
export const practiceHidden=()=>!runtime?.active||(typeof document!=='undefined'&&document.hidden);
const ignored=(work:Promise<unknown>)=>{void work.catch(()=>{});};
export const practiceEffect=(value:PracticeEffect)=>{if(runtime)ignored(runtime.effect(value));};
export const play=(name:string,options?:{volume?:number;rate?:number;priority?:number})=>practiceEffect({kind:'sound',name,options});
export const playCorrect=(combo:number)=>practiceEffect({kind:'correct',combo});
export const haptic=(name:string)=>practiceEffect({kind:'haptic',name});
export const isSoundOn=()=>runtime?.sound??true;
export const setSoundOn=async(on:boolean)=>{if(runtime){runtime={...runtime,sound:on};await runtime.effect({kind:'mute',on});}};
export async function api(path:string,body?:unknown,options?:{signal?:AbortSignal;timeoutMs?:number}){
  const host=runtime;if(!host)throw Error('Practice bridge is not ready');
  const cancelled=()=>Object.assign(new Error('Request cancelled'),{name:'AbortError'});
  if(options?.signal?.aborted)throw cancelled();
  const id=`p-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let rejectCancel!:(error:Error)=>void;
  const interrupted=new Promise<never>((_,reject)=>{rejectCancel=reject;});
  const cancel=()=>{rejectCancel(cancelled());ignored(host.cancel(id));};
  options?.signal?.addEventListener('abort',cancel,{once:true});
  try{
    const result=await Promise.race([host.request(id,path,body??null,options?.timeoutMs??8000),interrupted]);
    if(options?.signal?.aborted)throw cancelled();
    if(!result.ok)throw Object.assign(new Error(result.error.message),result.error);
    return result.data;
  }finally{options?.signal?.removeEventListener('abort',cancel);}
}
