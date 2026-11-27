import AsyncStorage from '@react-native-async-storage/async-storage';
import {api} from './api';
import {emptyMastery, isMasteryVersion, MASTERY_VERSION, PREVIOUS_MASTERY_VERSION, type SprintMasteryState} from '../engine/sprintMastery';
const validBest=(v:unknown):v is Record<string,number>=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).every(([k,n])=>/^[1-5]$/.test(k)&&typeof n==='number'&&Number.isFinite(n)&&n>0);
/** Cached JSON and an HTTP payload are not TypeScript objects until checked.
 * A partial current-version cache used to pass the tier-only check and crash
 * the first home render at mastery.best / mastery.recent. Do not erase it or
 * treat it as verified progress; use the server or a valid cached fallback. */
export function readMastery(value:unknown):SprintMasteryState|null {
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const s=value as SprintMasteryState;
 if(!isMasteryVersion(s.version)||!Number.isInteger(s.tier)||s.tier<1||s.tier>5||
   typeof s.completed!=='boolean'||!Number.isInteger(s.passes)||s.passes<0||s.passes>3||
   !Array.isArray(s.recent)||s.recent.length>3||s.recent.some(v=>typeof v!=='boolean')||
   !validBest(s.best)||!Number.isInteger(s.attempts)||s.attempts<0||typeof s.verified!=='boolean'||
   (s.previousBest!==undefined&&!validBest(s.previousBest))||
   (s.previousCompleted!==undefined&&typeof s.previousCompleted!=='boolean'))return null;
 return s.version===MASTERY_VERSION?s:{...emptyMastery(),tier:s.tier,completed:s.version===PREVIOUS_MASTERY_VERSION&&s.completed,previousBest:{...s.previousBest,...s.best},previousCompleted:s.previousCompleted||s.completed,verified:false};
}
const key=(user:string|null)=>'sprint-mastery:cache:v1:'+(user??'guest');
export async function readCachedMastery(user:string|null):Promise<SprintMasteryState>{
 try{const s=JSON.parse(await AsyncStorage.getItem(key(user))??'null');if(s&&s.tier>=1&&s.tier<=5)return {...readMastery(s)??emptyMastery(),verified:false};}catch{}
 return {...emptyMastery(),verified:false};
}
export async function loadMastery(user:string|null,isCurrent:()=>boolean=()=>true):Promise<SprintMasteryState>{
 try{const s=readMastery(await api<SprintMasteryState>('sprint-mastery',undefined,{timeoutMs:2500}));if(!s)throw Error('Invalid mastery response');if(isCurrent())await cacheMastery(user,s);return s;}
 catch{return readCachedMastery(user);}
}
export async function cacheMastery(user:string|null,s:SprintMasteryState){try{await AsyncStorage.setItem(key(user),JSON.stringify(s));}catch{}}
