/** Seeded engine simulation; synthetic sessions, no player records. */
import {createRun,applyAnswer} from '../src/engine/run';
import {createTower,towerQuestion,towerBudget,climb,loseTowerHeart} from '../src/engine/tower';
let rnd=0x67f2026;const random=()=>{rnd^=rnd<<13;rnd^=rnd>>>17;rnd^=rnd<<5;return(rnd>>>0)/4294967296};
const rows:any[]=[];let first:any=null;
for(const mode of ['sprint','blitz','zen'] as const)for(const tier of mode==='sprint'?[1,2,3,4,5]:[1])for(const mistakes of mode==='sprint'?[0,.2]:[.15])for(const limit of mode==='sprint'?[20]:mode==='blitz'?[20,35]:[27,45]){
 let withEgg=0,totalEgg=0,multiple=0;
 for(let seed=1;seed<=4000;seed++){
  const run=createRun(seed,mode,tier),tower=mode==='zen'?createTower(seed):null;let eggs=0,n=0;
  if(tower)run.question=towerQuestion(tower);
  while(!run.exhausted&&(mode==='sprint'?run.correct<20:n<limit)&&(!tower||tower.hearts>0)){
   const q=run.question,ok=random()>=mistakes,ms=mode==='blitz'?Math.floor(59000/limit):1000;
   if(ok&&q.answer===67){eggs++;if(mode==='sprint'&&tier===1&&mistakes===0&&(!first||n<first.index))first={seed,index:n,question:q.text};}
   if(tower){if(ok){run.combo++;run.correct++;climb(tower,q.diff,run.combo,ms,towerBudget(tower));}else{run.combo=0;loseTowerHeart(tower)};run.question=towerQuestion(tower)}
   else applyAnswer(run,String(ok?q.answer:q.answer===0?1:0),ms);
   n++;if(n>1000)throw Error('simulation did not finish');
  }
  if(eggs)withEgg++;if(eggs>1)multiple++;totalEgg+=eggs;
 }
 rows.push({mode,tier:mode==='sprint'?tier:undefined,mistakes,questionLimit:limit,sessions:4000,withEgg,totalEgg,multiple,percent:+(withEgg/40).toFixed(2)});
}
console.log(JSON.stringify({baseline:'25de3eb',synthetic:true,rows,earlySprintFixture:first},null,2));
