import AsyncStorage from '@react-native-async-storage/async-storage';
import {api} from './api';
import {emptyMastery,MASTERY_VERSION,PREVIOUS_MASTERY_VERSION,type SprintMasteryState} from '../engine/sprintMastery';
const currentState=(s:SprintMasteryState):SprintMasteryState=>s.version===MASTERY_VERSION?s:{...emptyMastery(),tier:s.tier,completed:s.version===PREVIOUS_MASTERY_VERSION&&s.completed,previousBest:{...s.previousBest,...s.best},previousCompleted:s.previousCompleted||s.completed,verified:false};
const key=(user:string|null)=>'sprint-mastery:cache:v1:'+(user??'guest');
export async function readCachedMastery(user:string|null):Promise<SprintMasteryState>{
 try{const s=JSON.parse(await AsyncStorage.getItem(key(user))??'null');if(s&&s.tier>=1&&s.tier<=5)return {...currentState(s),verified:false};}catch{}
 return {...emptyMastery(),verified:false};
}
export async function loadMastery(user:string|null,isCurrent:()=>boolean=()=>true):Promise<SprintMasteryState>{
 try{const s=currentState(await api<SprintMasteryState>('sprint-mastery',undefined,{timeoutMs:2500}));if(isCurrent())await cacheMastery(user,s);return s;}
 catch{return readCachedMastery(user);}
}
export async function cacheMastery(user:string|null,s:SprintMasteryState){try{await AsyncStorage.setItem(key(user),JSON.stringify(s));}catch{}}
