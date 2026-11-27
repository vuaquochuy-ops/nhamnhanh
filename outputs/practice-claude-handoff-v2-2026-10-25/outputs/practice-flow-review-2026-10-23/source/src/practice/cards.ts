import {questionKey} from '../engine/questionHistory';
import {assessAll,type Assessment,type ModeIdOrAll,DAY} from './assessment';
import {fresh,sampleContext} from './generator';
import {groupKey,groupName,type Attempt,type Context} from './model';
import {historySuggestions,type PracticeHistory} from './history';
export interface PracticeCard {context:Context;errors:number;label:string;historical:boolean;rank:number;latest:number}
const previews=new Map<string,string>();
export function preview(c:Context){const key=groupKey(c);let q=previews.get(key);if(!q){q=fresh(c,137).q;previews.set(key,q);}return q;}
export function example(c:Context){const q=preview(c);return q.includes('?')?q:`${q} = ?`;}
export function errorCount(records:Attempt[],c:Context,scope:ModeIdOrAll='all',now=Date.now()){
 const seen=new Set<string>();return records.filter(r=>groupKey(r)===groupKey(c)&&(scope==='all'||r.mode===scope)&&r.at>=now-30*DAY&&r.at<=now&&!r.inputError&&!r.interrupted&&!r.exactRetry&&['wrong','skipped','timedOut'].includes(r.status)).filter(r=>{const k=r.session+':'+questionKey(r.q);if(seen.has(k))return false;seen.add(k);return true;}).length;
}
export function practiceCards(records:Attempt[],history:PracticeHistory,scope:ModeIdOrAll,now=Date.now(),assessed:Assessment[]=assessAll(records,scope,now)):PracticeCard[]{
 const old=historySuggestions(history,records,scope,now);
 const local=assessed.filter(a=>!old.some(h=>h.skill===a.context.skill&&h.mode===a.context.mode)).map(a=>({context:a.context,errors:errorCount(records,a.context,scope,now),label:a.rank===2?'Cần nhanh hơn':a.label,historical:false,rank:a.rank,latest:a.latest}));
 const historical=old.map(h=>({context:sampleContext(h.skill,h.mode),errors:h.wrong+h.skipped+h.timedOut+h.unclassified,label:'Kiểm tra lại',historical:true,rank:1.5,latest:h.latest}));
 return [...local,...historical].sort((a,b)=>a.rank-b.rank||b.errors-a.errors||b.latest-a.latest||groupName(a.context).localeCompare(groupName(b.context)));
}
