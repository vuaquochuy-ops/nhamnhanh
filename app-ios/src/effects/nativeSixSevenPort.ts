import {SIX_SEVEN_MS,SIX_SEVEN_REDUCED_MS,type SixSevenPort} from '../engine/sixSeven';

export type NativeSixSeven={id:number;duration:number;terminal:boolean}|null;
/** Một cảnh dùng chung ở gốc app để câu 67 cuối ván vẫn kết thúc trên màn kết quả. */
export function createNativeSixSeven(reduced:()=>boolean,sound:(milestone:boolean)=>void){
 let state:NativeSixSeven=null,sequence=0,timer:ReturnType<typeof setTimeout>|undefined;
 const listeners=new Set<()=>void>();
 const cancel=()=>{if(timer)clearTimeout(timer);timer=undefined;if(state){state=null;listeners.forEach(fn=>fn());}};
 const port:SixSevenPort={
  duration:()=>reduced()?SIX_SEVEN_REDUCED_MS:SIX_SEVEN_MS,
  show(duration,milestone,terminal=false){cancel();state={id:++sequence,duration,terminal};sound(milestone);listeners.forEach(fn=>fn());timer=setTimeout(cancel,duration);},
  cancel,
 };
 return {port,snapshot:()=>state,subscribe:(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn);};},release:()=>{if(!state?.terminal)cancel();}};
}
