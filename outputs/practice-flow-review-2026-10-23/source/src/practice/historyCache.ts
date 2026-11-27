import {measureId,practiceEvent} from './telemetry';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {api} from '../account/api';
import {SKILLS} from '../engine/skills';
import type {PracticeHistory} from '../net/practiceHistory';
const FRESH=5*60000,MAX_AGE=86400000,MAX_BYTES=16000;
const key=(owner:string)=>`practice:history:v1:${owner}`;
let epoch=0;
const cache=new Map<string|null,{data:PracticeHistory;at:number}>();
const writes=new Map<string,Promise<void>>();
const pending=new Map<string|null,{promise:Promise<PracticeHistory>;abort:AbortController}>();
const skills=new Set(SKILLS.map(s=>s.id)),modes=new Set(['sprint','blitz','zen']);
function valid(h:PracticeHistory,owner:string|null){return h?.version===1&&h.account===owner&&Array.isArray(h.knownModes)&&h.knownModes.length<=3&&h.knownModes.every(m=>modes.has(m))&&Array.isArray(h.suggestions)&&h.suggestions.length<=30&&h.suggestions.every(s=>!!s&&modes.has(s.mode)&&skills.has(s.skill)&&['questions','summary','verified'].includes(s.source)&&['n','correct','wrong','skipped','timedOut','unclassified','latest'].every(k=>Number.isSafeInteger(s[k as keyof typeof s])&&Number(s[k as keyof typeof s])>=0)&&s.n===s.correct+s.wrong+s.skipped+s.timedOut+s.unclassified&&s.latest<=Date.now()+60000);}
export function peekHistory(owner:string|null){const c=cache.get(owner);return c&&Date.now()-c.at<MAX_AGE?c.data:undefined;}
export async function restoreHistory(owner:string|null,origin:'hub'|'preload'='hub'){
 const load=measureId(),started=Date.now();
 if(peekHistory(owner)){practiceEvent('load',load,{loadOrigin:origin,loadSource:'memory',loadState:'hit'},owner);return peekHistory(owner);}if(!owner)return;const version=epoch;
 try{const raw=await AsyncStorage.getItem(key(owner));if(!raw||raw.length>MAX_BYTES||version!==epoch)return;const c=JSON.parse(raw);if(valid(c.data,owner)&&Number.isFinite(c.at)&&c.at<=Date.now()&&Date.now()-c.at<MAX_AGE){if(!cache.has(owner))cache.set(owner,c);practiceEvent('load',load,{loadOrigin:origin,loadSource:'disk',loadState:'hit',elapsedMs:Date.now()-started,cacheAgeMs:Date.now()-c.at,bytes:raw.length},owner);return peekHistory(owner);}}catch{/* Cache is optional. */}
}
export function fetchHistory(owner:string|null,force=false,origin:'hub'|'preload'='hub'):Promise<PracticeHistory>{
 const cached=cache.get(owner);if(!force&&cached&&Date.now()-cached.at<FRESH){practiceEvent('load',measureId(),{loadOrigin:origin,loadSource:'memory',loadState:'hit',cacheAgeMs:Date.now()-cached.at},owner);return Promise.resolve(cached.data);}
 const existing=pending.get(owner);if(existing)return existing.promise;
 const version=epoch,abort=new AbortController(),load=measureId(),started=Date.now();practiceEvent('load',load,{loadOrigin:origin,loadSource:'network',loadState:'start'},owner);
 const promise=api<PracticeHistory>('practice/history',{account:owner},{timeoutMs:8000,signal:abort.signal}).then(async data=>{
  if(version!==epoch||abort.signal.aborted)throw Object.assign(Error('cancelled'),{name:'AbortError'});
  if(!valid(data,owner))throw Error('Invalid history');const entry={data,at:Date.now()};cache.set(owner,entry);
  // Never delay the screen for a cache write. Guest data stays in memory, avoiding a claimed-cookie cache after logout.
  if(owner){const raw=JSON.stringify(entry);if(raw.length<=MAX_BYTES){const write=(writes.get(owner)??Promise.resolve()).then(()=>{if(version===epoch)return AsyncStorage.setItem(key(owner),raw);}).catch(()=>{});writes.set(owner,write);}}
  practiceEvent('load',load,{loadOrigin:origin,loadSource:'network',loadState:'success',elapsedMs:Date.now()-started,count:data.suggestions.length,bytes:JSON.stringify(data).length},owner);return data;
 }).catch(e=>{practiceEvent('load',load,{loadOrigin:origin,loadSource:'network',loadState:abort.signal.aborted?'cancelled':'error',elapsedMs:Date.now()-started,reason:(e as {code?:string})?.code==='API_TIMEOUT'?'timeout':'network'},owner);throw e;}).finally(()=>{if(pending.get(owner)?.abort===abort)pending.delete(owner);});
 pending.set(owner,{promise,abort});return promise;
}
export function cancelHistoryRequests(){for(const request of pending.values())request.abort.abort();pending.clear();}
export function clearHistorySession(){epoch++;cancelHistoryRequests();cache.clear();}
export function invalidateHistory(owner:string|null){const c=cache.get(owner);if(c)c.at=Date.now()-FRESH-1;}
export async function forgetHistory(owner:string){clearHistorySession();await writes.get(owner);writes.delete(owner);await AsyncStorage.removeItem(key(owner));}
