import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';

// Web stays tab-scoped. Native has one app session restored from AsyncStorage.
// Server verifies membership, owner and expiry; a capability never grants account access.
export interface EntrySession { token:string;code:string }
const KEY='versus:waiting-session:v1';
const empty=():EntrySession=>({token:'',code:''});
let cached:string|null=null,revision=0,initialized=false,writes=Promise.resolve();
const invalidations=new Set<()=>void>();
function parse(raw:string|null):EntrySession {
  try{
    if(!raw||raw.length>512)return empty();
    const saved=JSON.parse(raw),age=Date.now()-saved.at;
    if(saved&&typeof saved.token==='string'&&/^[a-f0-9]{64}$/.test(saved.token)&&
      typeof saved.at==='number'&&Number.isFinite(age)&&age>=-60000&&age<86400000)
      return {token:saved.token,code:typeof saved.code==='string'&&/^\d{6}$/.test(saved.code)?saved.code:''};
  }catch{/* Invalid/expired storage cannot authorize or block entry. */}
  return empty();
}
export function readEntrySession():EntrySession {
  try{return parse(Platform.OS==='web'&&typeof window!=='undefined'?window.sessionStorage.getItem(KEY):cached);}
  catch{return empty();}
}
export async function loadEntrySession():Promise<EntrySession> {
  if(Platform.OS==='web'||initialized)return readEntrySession();
  const before=revision;
  try{
    const raw=await AsyncStorage.getItem(KEY);
    if(before===revision){cached=raw;initialized=true;}
  }catch{/* Keep the in-memory session when disk is unavailable. */}
  return readEntrySession();
}
export function saveEntrySession(session:EntrySession):void {
  ++revision;initialized=true;
  const raw=session.token?JSON.stringify({...session,at:Date.now()}):null;
  cached=raw;
  if(Platform.OS==='web'){
    try{if(typeof window!=='undefined'){
      if(raw)window.sessionStorage.setItem(KEY,raw);else window.sessionStorage.removeItem(KEY);
    }}catch{/* In-memory reconnect remains available. */}
    return;
  }
  // A delayed save must finish before a later clear/account change.
  writes=writes.catch(()=>{}).then(()=>raw?AsyncStorage.setItem(KEY,raw):AsyncStorage.removeItem(KEY)).catch(()=>{});
}
export function invalidateEntrySession():void {
  saveEntrySession(empty());
  invalidations.forEach(listener=>listener());
}
export function onEntrySessionInvalidated(listener:()=>void):()=>void {
  invalidations.add(listener);
  return()=>{invalidations.delete(listener);};
}
