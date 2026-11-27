import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';
import type {Best,Profile} from './api';

// Presentation only. Never use this snapshot to authorize requests or assign run ownership.
export type AccountDisplay = {version:1;savedAt:number;user:{id:string;name:string};records:Best[];nq:number|null};
export const ACCOUNT_DISPLAY_KEY='account:display:v1';
const MAX_AGE=30*24*60*60*1000;
const webStorage=()=>Platform.OS==='web'&&typeof window!=='undefined'?window.localStorage:null;
function clean(value:unknown):AccountDisplay|null {
  const v=value as AccountDisplay;
  if(!v||v.version!==1||!Number.isFinite(v.savedAt)||v.savedAt>Date.now()+60000||Date.now()-v.savedAt>MAX_AGE||
    !v.user||typeof v.user.id!=='string'||!v.user.id||v.user.id.length>128||typeof v.user.name!=='string'||v.user.name.length>128||!Array.isArray(v.records)||v.records.length>3)return null;
  const records:Best[]=[];
  for(const r of v.records){
    if(!r||!['zen','blitz','sprint'].includes(r.mode)||!Number.isFinite(r.value)||r.value<0||!Number.isInteger(r.plays)||r.plays<0||records.some(b=>b.mode===r.mode))return null;
    records.push({mode:r.mode,value:r.value,plays:r.plays});
  }
  return {version:1,savedAt:v.savedAt,user:{id:v.user.id,name:v.user.name},records,nq:typeof v.nq==='number'&&Number.isFinite(v.nq)&&v.nq>=0?v.nq:null};
}
export function parseDisplay(raw:string|null):AccountDisplay|null {
  try{return raw&&raw.length<=4096?clean(JSON.parse(raw)):null;}catch{return null;}
}
export function displayFromProfile(p:Profile):AccountDisplay|null {
  return p.user?clean({version:1,savedAt:Date.now(),user:p.user,records:p.records,nq:p.rating?.nq??null}):null;
}
// Small synchronous read on web: the first render already has the saved name/records.
export function readDisplayNow():AccountDisplay|null {
  try{return parseDisplay(webStorage()?.getItem(ACCOUNT_DISPLAY_KEY)??null);}catch{return null;}
}
export async function readDisplay():Promise<AccountDisplay|null> {
  try{return Platform.OS==='web'?readDisplayNow():parseDisplay(await AsyncStorage.getItem(ACCOUNT_DISPLAY_KEY));}catch{return null;}
}
let writes=Promise.resolve();
export function persistDisplay(value:AccountDisplay|null):Promise<void> {
  // Serialize native writes so an older save cannot resurrect a signed-out account.
  const write=()=>{try{const storage=webStorage();if(storage){if(value)storage.setItem(ACCOUNT_DISPLAY_KEY,JSON.stringify(value));else storage.removeItem(ACCOUNT_DISPLAY_KEY);return Promise.resolve();}
    return value?AsyncStorage.setItem(ACCOUNT_DISPLAY_KEY,JSON.stringify(value)):AsyncStorage.removeItem(ACCOUNT_DISPLAY_KEY);
  }catch{return Promise.resolve();}};
  if(Platform.OS==='web')return write().catch(()=>{});
  writes=writes.catch(()=>{}).then(write).catch(()=>{});return writes;
}
