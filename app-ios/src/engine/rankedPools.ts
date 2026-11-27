import { SKILLS, tierOfD } from './skills';
import { createRng, type Rng } from './rng';
import type { Question } from './questions';
import { questionKey, QuestionPoolExhausted } from './questionHistory';

export const RANKED_POOL_VERSION = 'ranked-pools-1';
export const RANKED_POOL_MIX = { warmupShare: .3, opening: 3, blockSize: 20, maxD: 4.2 } as const;
export const RANKED_BOT_WAIT = { empty: [10000, 15000], occupied: [15000, 25000] } as const;
export const RANKED_POOLS = [
 { id:'class-1-3', name:'Lớp 1–3', maxTier:2, warmup:['C1','C2','M1'], main:['C3','C4','C5','C5a','D1','D2','M3','S2'] },
 { id:'class-4-6', name:'Lớp 4–6', maxTier:5, warmup:['C2','C3','S2'], main:['C4','C5a','C5b','C6','M2','M3','D2','S1'] },
 { id:'class-7-8', name:'Lớp 7–8', maxTier:7, warmup:['C3','C5','M3'], main:['C4','C5b','C6','C7','M2','M4','D2','P1','X2'] },
 { id:'class-9-10', name:'Lớp 9–10', maxTier:9, warmup:['C5','C5a','M3'], main:['C6','C7','C8','M4','M4a','D3','P1','X2','X3'] },
 { id:'class-11-12', name:'Lớp 11–12', maxTier:11, warmup:['C5a','C5b','M4'], main:['C6','C7','C8','M4a','M6','D3','X2','X3'] },
 { id:'university', name:'Đại học', maxTier:13, warmup:['C5b','M4','D3'], main:['C7','C8','C9','M5','M6','P1','X2','X3'] },
 { id:'academic', name:'Học hàm + Thiên tài', maxTier:17, warmup:['C6','M4a','X2'], main:['C7','C8','C9','M5','M6','P2','X3','X5'] }
] as const;
export interface RankedPoolRef { id:string; version:string }
export function poolForTier(tier:number): RankedPoolRef {
 const pool=RANKED_POOLS.find(p=>tier<=p.maxTier) ?? RANKED_POOLS[6];
 return {id:pool.id,version:RANKED_POOL_VERSION};
}
export function rankedPool(ref:RankedPoolRef) {
 if(ref.version!==RANKED_POOL_VERSION) throw Error('Unsupported ranked pool version: '+ref.version);
 const pool=RANKED_POOLS.find(p=>p.id===ref.id);
 if(!pool) throw Error('Unknown ranked pool: '+ref.id);
 return pool;
}
/** Immutable v1 sequence. Outcomes never change the kth question. Extra questions after
 * the 20-question base are main-only, including all extra work caused by penalties. */
export class RankedPoolStream {
 private rng:Rng;
 private seen=new Set<string>();
 private bags={warmup:[] as string[],main:[] as string[]};
 private warmSlots=new Set<number>();
 private n=0;
 readonly pool:ReturnType<typeof rankedPool>;
 constructor(seed:number,readonly ref:RankedPoolRef) {
  this.pool=rankedPool(ref);this.rng=createRng(seed);
  const slots=Array.from({length:RANKED_POOL_MIX.blockSize-RANKED_POOL_MIX.opening},(_,i)=>i+RANKED_POOL_MIX.opening);
  this.shuffle(slots);
  for(let i=0;i<RANKED_POOL_MIX.opening;i++)this.warmSlots.add(i);
  for(const i of slots.slice(0,Math.round(RANKED_POOL_MIX.blockSize*RANKED_POOL_MIX.warmupShare)-RANKED_POOL_MIX.opening))this.warmSlots.add(i);
 }
 private shuffle<T>(xs:T[]) {for(let i=xs.length-1;i>0;i--){const j=Math.floor(this.rng()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]];}return xs;}
 next():Question {
  const part=this.warmSlots.has(this.n++)?'warmup':'main';
  return this.pick(part);
 }
 private pick(part:'warmup'|'main'):Question {
  const excluded=new Set<string>();
  while(excluded.size<this.pool[part].length){
   if(!this.bags[part].length)this.bags[part]=this.shuffle([...this.pool[part]]);
   const id=this.bags[part].pop()!;
   if(excluded.has(id))continue;
   const skill=SKILLS.find(s=>s.id===id)!;
   if(!skill||skill.d>RANKED_POOL_MIX.maxD)throw Error('Invalid ranked skill: '+id);
   for(let retry=0;retry<1024;retry++){
    const q={...skill.gen(this.rng),skill:id,d:skill.d,diff:tierOfD(skill.d)};
    const key=questionKey(q.text);
    if(this.seen.has(key))continue;
    this.seen.add(key);return q;
   }
   excluded.add(id);
  }
  throw new QuestionPoolExhausted();
 }
}
