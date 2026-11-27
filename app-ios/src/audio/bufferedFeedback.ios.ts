import { requireOptionalNativeModule } from 'expo';
import { Asset } from 'expo-asset';

interface FeedbackModule {
 version:number;
 prepareAsync:(sources:Record<string,string>)=>Promise<void>;
 play:(name:string,volume:number,rate:number,priority:number)=>void;
 setEnabled:(on:boolean)=>void;
 prepareHaptics:()=>void;
 haptic:(kind:string)=>void;
}
const native = requireOptionalNativeModule<FeedbackModule>('NhamFeedback');
export const bufferedFeedbackAvailable = native?.version === 1;
let prepared = false;
let hapticsPrepared = false;
let preparing:Promise<boolean>|null = null;

/** Every local WAV is resolved and prepared before gameplay, never at first play. */
export function prepareBufferedSounds(sources:Record<string,number>):Promise<boolean> {
 if(!bufferedFeedbackAvailable||!native)return Promise.resolve(false);
 if(prepared)return Promise.resolve(true);
 preparing ??= (async()=>{
   const paths:Record<string,string>={};
   for(const [name,source] of Object.entries(sources)){
     const asset=Asset.fromModule(source);
     await asset.downloadAsync();
     const uri=asset.localUri??asset.uri;
     if(!uri.startsWith('file://'))throw Error('Local audio asset unavailable');
     paths[name]=uri;
   }
   await native.prepareAsync(paths);
   prepared=true;
   return true;
 })().catch(()=>false).finally(()=>{preparing=null;});
 return preparing;
}
export function playBufferedSound(name:string,volume:number,rate:number,priority:number):boolean {
 if(!prepared||!native)return false;
 // A failure is contained here; never duplicate a cue on both backends.
 try{native.play(name,volume,rate,priority);return true;}catch{return false;}
}
export function setBufferedSoundOn(on:boolean):void { try{native?.setEnabled(on);}catch{} }
export function prepareBufferedHaptics():boolean {
 if(!bufferedFeedbackAvailable||!native)return false;
 try{native.prepareHaptics();hapticsPrepared=true;return true;}catch{return false;}
}
export function bufferedHaptic(kind:string):boolean {
 if(!hapticsPrepared||!native)return false;
 try{native.haptic(kind);}catch{}
 return true;
}
