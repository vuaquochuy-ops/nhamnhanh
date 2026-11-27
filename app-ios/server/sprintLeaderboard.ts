import type { DatabaseSync } from 'node:sqlite';
import { MASTERY_VERSION } from '../src/engine/sprintMastery';

export type SprintBoardTier = 'all' | 1 | 2 | 3 | 4 | 5;
interface Row { id:string; name:string; username:string; tier:number; value:number; plays:number; rank:number }
interface Prepared { at:number; boards:Map<SprintBoardTier,Row[]>; owners:Map<string,Row[]>; counts:Record<string,number> }
const caches = new WeakMap<DatabaseSync,Prepared>();
const brackets = [3000,2000,1500,1000,500,200,100,50,20,10,3,1];
export function invalidateSprintLeaderboard(db:DatabaseSync) { caches.delete(db); }
export function parseSprintBoardTier(value:string):SprintBoardTier {
 if(value==='all')return value;
 if(!/^[1-5]$/.test(value))throw Error('Bậc Nước Rút không hợp lệ.');
 return Number(value) as SprintBoardTier;
}
function prepare(db:DatabaseSync,now:number):Prepared {
 const cached=caches.get(db);if(cached&&now-cached.at<30_000)return cached;
 // One covering-index aggregation for every tier; no run/rule migration or guest population.
 const best=db.prepare(`SELECT u.id,u.name,u.username,a.tier,MIN(a.duration) value,COUNT(*) plays
 FROM sprint_mastery_attempts a JOIN users u ON u.id=substr(a.owner,3)
 WHERE a.owner LIKE 'u:%' AND a.version=? AND a.status='finished' AND a.duration>0 AND a.tier BETWEEN 1 AND 5
 GROUP BY a.owner,a.tier`).all(MASTERY_VERSION) as unknown as Row[];
 const owners=new Map<string,Row[]>();
 for(const row of best){const list=owners.get(row.id)??[];list.push(row);owners.set(row.id,list);}
 const boards=new Map<SprintBoardTier,Row[]>(),counts:Record<string,number>={};
 const order=(a:Row,b:Row)=>b.tier-a.tier||a.value-b.value||(a.username<b.username?-1:a.username>b.username?1:0);
 for(const tier of ['all',1,2,3,4,5] as const){
  const list=(tier==='all'?[...owners.values()].map(rows=>rows.reduce((a,b)=>a.tier>b.tier?a:b)):best.filter(r=>r.tier===tier)).sort(order);
  const ranked=list.map((row,i)=>({...row,rank:i&&list[i-1].tier===row.tier&&list[i-1].value===row.value?0:i+1}));
  for(let i=1;i<ranked.length;i++)if(!ranked[i].rank)ranked[i].rank=ranked[i-1].rank;
  boards.set(tier,ranked);counts[tier]=ranked.length;
 }
 const result={at:now,boards,owners,counts};caches.set(db,result);return result;
}
export function sprintTierLeaderboard(db:DatabaseSync,viewer:string|null,tier:SprintBoardTier,now=Date.now()) {
 const prepared=prepare(db,now),list=prepared.boards.get(tier)!,index=viewer?list.findIndex(r=>r.id===viewer):-1,mine=list[index];
 const personal=viewer?prepared.owners.get(viewer)??[]:[];
 const state=viewer?db.prepare('SELECT tier FROM sprint_mastery_state WHERE owner=?').get('u:'+viewer) as {tier:number}|undefined:undefined;
 const currentTier=Math.max(1,Math.min(5,state?.tier??1));
 const rankedTier=personal.some(r=>r.tier===currentTier)?currentTier:personal.reduce((n,r)=>Math.max(n,r.tier),1);
 const own=personal.find(r=>r.tier===rankedTier);
 let goal:{bracket:number;value:number}|{tierUp:{tier:number;landingRank:number;passed:number}}|null=null;
 if(mine&&mine.rank>1){
  const bracket=brackets.find(n=>n<mine.rank)??1,target=list[Math.min(bracket-1,list.length-1)];
  if(tier==='all'&&target.tier>mine.tier){
   const next=Math.min(5,mine.tier+1),landingRank=list.filter(r=>r.tier>=next).length+1;
   goal={tierUp:{tier:next,landingRank,passed:Math.max(0,mine.rank-landingRank)}};
  }else goal={bracket,value:mine.value-target.value+10};
 }
 return {rows:list.slice(0,50),total:list.length,rules:MASTERY_VERSION,versions:[{rules:MASTERY_VERSION,current:true}],tier,counts:prepared.counts,
  viewer:viewer?{id:viewer,currentTier,rankedTier,record:own?{...own,rank:prepared.boards.get(rankedTier as SprintBoardTier)!.find(r=>r.id===viewer)!.rank}:null}:null,
  me:mine?{...mine,next:null,goal,near:index>=12?list.slice(Math.max(0,index-2),index+3):[]}:null};
}
