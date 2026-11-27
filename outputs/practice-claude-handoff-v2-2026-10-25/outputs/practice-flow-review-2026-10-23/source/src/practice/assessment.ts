import {groupKey,timingKey,variantKey,copyContext,type Attempt,type Context} from './model';
export const DAY=86400000;
const right=(r:Attempt)=>r.status==='correct';
export const independent=(r:Attempt)=>!r.hint&&!r.inputError&&!r.exactRetry&&(right(r)||r.status==='wrong');
const valid=(r:Attempt)=>!r.inputError&&!r.exactRetry&&!r.interrupted&&r.status!=='unanswered';
const day=(at:number)=>Math.floor((at+7*3600000)/DAY);
export function history(records:Attempt[],c:Context,now=Date.now()):Attempt[]{
 const seen=new Set<string>();
 return records.filter(r=>groupKey(r)===groupKey(c)&&valid(r)&&r.at>=now-30*DAY&&r.at<=now)
 .sort((a,b)=>a.at-b.at).filter(r=>{const k=variantKey(r);if(seen.has(k))return false;seen.add(k);return true;});
}
export type Need='accuracy'|'check'|'speed'|'bottleneck'|'review'|'ready'|'new';
export interface Timing {context:Context; n:number; slow:number; fast:number; expired:number; need:boolean; ready:boolean; at:number}
export interface Assessment {context:Context; status:Need; rank:number; label:string; reason:string; correct:number; n:number; stable:boolean; latest:number; frequency:number; timings:Timing[]}
export function assess(records:Attempt[],c:Context,scope:ModeIdOrAll='all',now=Date.now()):Assessment {
 const archive=history(records,c,now),all=archive.slice(-20),recent=all.slice(-5),answered=all.filter(independent).slice(-10);
 const correct=answered.filter(right).length,accurate=answered.length===10&&correct>=9;
 const wrong=recent.filter(r=>r.status==='wrong'&&!r.hint).length,check=recent.filter(r=>r.hint||r.status==='skipped').length;
 const trouble=recent.filter(r=>r.hint||['wrong','skipped','timedOut'].includes(r.status));
 const combined=trouble.length>=2&&new Set(trouble.map(r=>r.hint?'hint':r.status)).size>=2;
 const mixedProof=(xs:Attempt[])=>xs.filter(right).length>=9&&new Set(xs.map(r=>day(r.at))).size>=2&&xs.filter(r=>right(r)&&r.mixed).length>=2;
 const proofs=archive.filter(independent),currentProof=mixedProof(answered);
 // A proof requires accuracy and two dates; avoid scanning impossible historical windows.
 const previous=accurate&&!currentProof&&new Set(proofs.map(r=>day(r.at))).size>=2&&proofs.some((_,i)=>i>=9&&mixedProof(proofs.slice(i-9,i+1)));
 const stable=accurate&&(currentProof||previous)&&wrong<2&&check<2&&!combined;
 const timingRows=archive.filter(r=>Number.isFinite(r.ms)&&r.ms! >= 0&&r.budgetMs>0&&r.targetMs>0);
 const keys=[...new Set(timingRows.filter(r=>scope==='all'||r.mode===scope).map(timingKey))];
 const timings=keys.map(key=>{const rows=timingRows.filter(r=>timingKey(r)===key).slice(-20),last=rows[rows.length-1],speed=rows.filter(r=>independent(r)&&right(r)&&!r.speedExcluded).slice(-5),slow=speed.filter(r=>r.ms! > r.targetMs).length,expired=rows.slice(-5).filter(r=>r.status==='timedOut').length;
 return {context:copyContext(last),n:speed.length,slow,fast:speed.length-slow,expired,at:last.at,need:accurate&&(speed.length===5&&slow>=3||expired>=2),ready:stable&&speed.length===5&&speed.length-slow>=4&&expired<2};});
 const timeouts=all.filter(r=>scope==='all'||r.mode===scope).slice(-5).filter(r=>r.status==='timedOut').length;
 let status:Need='new',rank=99,label=answered.length?'Đang làm quen':'Chưa có dữ liệu',reason=answered.length?'Cần thêm lần tự làm để xác nhận.':'Thử một lượt ngắn để làm quen.';
 let context=c;
 if(wrong>=2){status='accuracy';rank=0;label='Ôn cách nhẩm';reason='Sai lặp lại trong các lần gặp gần nhất.';}
 else if(check>=2||timeouts>=2&&!accurate||combined){status='check';rank=1;label='Thử lại dạng này';reason=combined?'Có nhiều loại vướng: sai, bỏ qua, cần hướng dẫn hoặc hết giờ câu.':'Bỏ qua, cần hướng dẫn hoặc hết giờ câu lặp lại.';}
 else if(timings.some(t=>t.need)){const t=timings.filter(t=>t.need).sort((a,b)=>b.at-a.at)[0];context=copyContext(t.context);status='speed';rank=2;label='Luyện nhịp';reason='Đã thường làm đúng; cần luyện kịp mốc trong bối cảnh này.';}
 else if(stable){status='ready';label='Làm đúng ổn định';reason='Đã xác nhận qua nhiều ngày và có câu trộn.';}
 else if(answered.length>=6&&correct===answered.length){label='Đang làm tốt';reason='Gặp lại ở lượt khác để xác nhận.';}
 const latest=all[all.length-1]?.at??0;
 if(status==='ready'&&now-latest>=7*DAY){status='review';rank=4;label='Ôn duy trì';reason='Đã ít nhất 7 ngày chưa gặp lại dạng này.';}
 return {context,status,rank,label,reason,correct,n:answered.length,stable,latest,frequency:all.length,timings};
}
export type ModeIdOrAll='all'|Context['mode'];
export function groups(records:Attempt[],scope:ModeIdOrAll='all'):Context[]{
 const map=new Map<string,Context>();for(const r of records)if(scope==='all'||r.mode===scope)map.set(groupKey(r),copyContext(r));return [...map.values()];
}
export const rank=(xs:Assessment[])=>[...xs].sort((a,b)=>a.rank-b.rank||b.latest-a.latest||b.frequency-a.frequency||groupKey(a.context).localeCompare(groupKey(b.context)));
export function assessAll(records:Attempt[],scope:ModeIdOrAll='all',now=Date.now()){
 // Knowledge can transfer across modes in the same exact content group. Index once,
 // then retain the selected mode's context and timing scope without rescanning the archive per skill.
 const byGroup=new Map<string,Attempt[]>();for(const row of records){const k=groupKey(row);const list=byGroup.get(k)??[];list.push(row);byGroup.set(k,list);}
 return rank(groups(records,scope).map(c=>assess(byGroup.get(groupKey(c))??[],c,scope,now)));
}

/** Practice needs recent observed game encounters, not self-generated practice history. */
export function hasGameEvidence(records:Attempt[],scope:ModeIdOrAll='all',now=Date.now()):boolean {
 return records.some(r=>r.source==='game'&&(scope==='all'||r.mode===scope)&&valid(r)&&r.at>=now-30*DAY&&r.at<=now);
}
