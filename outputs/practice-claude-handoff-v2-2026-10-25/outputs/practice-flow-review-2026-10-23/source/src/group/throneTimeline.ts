export type ThronePhase='intro'|'kneel'|'impact'|'done';
/** Một lịch duy nhất cho camera, âm thanh và thao tác bỏ qua. */
export function runThroneTimeline({count,reduced,phase,sound,impact,after=(ms,fn)=>setTimeout(fn,ms),cancel=id=>clearTimeout(id)}:{count:number;reduced:boolean;phase:(p:ThronePhase)=>void;sound:(s:'levelup'|'stamp')=>void;impact:()=>void;after?:(ms:number,fn:()=>void)=>ReturnType<typeof setTimeout>;cancel?:(id:ReturnType<typeof setTimeout>)=>void}){
 let active=true;const timers:ReturnType<typeof setTimeout>[]=[];
 const at=(ms:number,fn:()=>void)=>timers.push(after(ms,()=>{if(active)fn();}));
 if(reduced)phase('done');
 else {phase('intro');sound('levelup');at(1100,()=>phase('kneel'));for(let i=0;i<Math.min(7,count);i++)at(1100+i*90,()=>sound('stamp'));at(1900,()=>{phase('impact');impact();});at(3200,()=>phase('done'));}
 return()=>{active=false;timers.forEach(cancel);};
}
