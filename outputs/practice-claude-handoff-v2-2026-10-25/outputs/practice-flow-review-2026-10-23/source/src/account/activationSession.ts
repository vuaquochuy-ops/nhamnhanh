import AsyncStorage from '@react-native-async-storage/async-storage';
import {ActivationClock,readActivationState} from '../engine/activation';
const KEY='activation:session:v1';
const id=()=>Array.from({length:32},()=>Math.floor(Math.random()*16).toString(16)).join('');
let clock:ActivationClock|null=null,savedAt=0,persistent=true,writing=Promise.resolve();
const ready=(async()=>{let raw:null|string=null;try{raw=await AsyncStorage.getItem(KEY);}catch{persistent=false;}clock=new ActivationClock(readActivationState(raw),id);})();
function persist(force=false){
 if(!clock?.state||!force&&Date.now()-savedAt<5000)return writing;
 savedAt=Date.now();const raw=JSON.stringify(clock.state);
 writing=writing.then(()=>AsyncStorage.setItem(KEY,raw)).catch(()=>{persistent=false;});return writing;
}
/** Chạm/gõ chỉ cập nhật RAM; ghi trạng thái tối đa mỗi 5 giây, không gửi mạng từng phím. */
export function touchActivation(at=Date.now()){
 if(!clock?.state)return;
 const before=clock.state?.session;clock.touch(at);void persist(before!==clock.state.session);
}
export async function activationSession(at:number,activity:boolean){
 await ready;
 const before=clock!.state?.session;
 if(activity)clock!.touch(at);
 await persist(before!==clock!.state?.session);
 const s=clock!.state;
 return s?{activationSession:s.session,activationFirstSession:s.firstSession,activationFirstAt:s.firstAt,activationActiveAt:Math.min(at,s.lastActivity),activationStorage:persistent?'persistent':'memory'} as const:null;
}
export function currentActivationSession(){return clock?.state?.session;}
export function saveActivationSession(){return persist(true);}
export async function resetActivationSession(){await ready;await writing;clock=new ActivationClock(null,id);savedAt=0;await AsyncStorage.removeItem(KEY);}
