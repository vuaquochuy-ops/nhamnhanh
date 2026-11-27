import {createRng,type Rng} from '../engine/rng';
import {pool} from './pools';
import {levelSize,required,scoreFor} from './config';
import type {Answer,Level,PlayQuestion,Score,Submission} from './types';
function shuffle<T>(xs:T[],rng:Rng){for(let i=xs.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]];}return xs;}
/** Partial Fisher–Yates, O(N) memory even for pools with millions of facts. */
function sample(id:string,n:number,rng:Rng,excluded:Set<string>){
 const p=pool(id),out:ReturnType<typeof p.at>[]=[],swaps=new Map<number,number>();
 let left=p.length;
 while(out.length<n){
  if(!left){left=p.length;swaps.clear();}
  let j=Math.floor(rng()*left),index=swaps.get(j)??j;
  // The small-pool boundary must not repeat the preceding fact.
  if(left===p.length&&out.length&&p.at(index).factKey===out.at(-1)!.factKey){j=(j+1)%left;index=swaps.get(j)??j;}
  const q=p.at(index);left--;swaps.set(j,swaps.get(left)??left);
  if(p.length>=8&&excluded.has(q.factKey)){if(!left)throw Error(`Not enough distinct facts for ${id}`);continue;}
  out.push(q);excluded.add(q.factKey);
 }
 return out;
}
export function buildQuestions(level:Level,seed:number):PlayQuestion[]{
 const rng=createRng(seed),N=levelSize(level,id=>pool(id).length);
 const slots=level.nac?{[level.nac]:N}:level.slots!;
 const used=new Set<string>(),queues=new Map(Object.entries(slots).map(([id,n])=>[id,sample(id,n,rng,used).map(q=>({...q,nacId:id,budgetMs:Math.round((level.mocCau??level.mocCauTheoNac![id])*1000)}))]));
 const order=Object.entries(slots).flatMap(([id,n])=>Array<string>(n).fill(id));
 if(!level.nac)shuffle(order,rng);
 return order.map(id=>queues.get(id)!.shift()!);
}
export function scoreAttempt(questions:PlayQuestion[],submission:Pick<Submission,'reason'|'answers'>,maxElapsedMs=Infinity):Score{
 const {answers,reason}=submission,n=questions.length;
 if(!['complete','quit','restart','hidden'].includes(reason)||!Array.isArray(answers)||answers.length>n||reason==='complete'&&answers.length!==n)throw Error('Nhật ký lượt chưa đầy đủ.');
 let end=0,counted=0,wrong=0,skip=0,late=0;
 const replay=answers.map((a:Answer,i)=>{
  const q=questions[i];
  if(!a||a.factKey!==q.factKey||a.nacId!==q.nacId||!['answer','skip','timeout'].includes(a.action)||!Number.isSafeInteger(a.shownMs)||!Number.isSafeInteger(a.answeredMs)||a.shownMs<end||a.answeredMs-a.shownMs<150||a.answeredMs>maxElapsedMs||a.answeredMs>6*3600000||!(a.typed===null||typeof a.typed==='string'&&/^\d{0,6}$/.test(a.typed)))throw Error('Câu trả lời hoặc thời gian không hợp lệ.');
  const ms=a.answeredMs-a.shownMs;
  // No unbounded gaps or fabricated, arbitrarily delayed timeouts.
  if(a.shownMs-end>10000||a.action==='timeout'&&ms<q.budgetMs||ms>q.budgetMs+2500)throw Error('Thời gian câu hỏi không hợp lệ.');
  end=a.answeredMs;
  const correct=a.action==='answer'&&a.typed!==null&&a.typed!==''&&Number(a.typed)===q.answer;
  const outcome=a.action==='skip'?'skip':a.action==='timeout'?'timeout':correct?(ms<q.budgetMs?'counted':'late'):'wrong';
  if(outcome==='counted')counted++;else if(outcome==='late')late++;else if(outcome==='skip')skip++;else wrong++;
  return {...q,...a,ms,outcome} as const;
 });
 return {n,counted,wrong,skip,late,score:scoreFor(counted,n),passed:reason==='complete'&&counted>=required(n),required:required(n),durationMs:end,replay};
}
