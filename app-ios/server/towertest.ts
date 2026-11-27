import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {contract,makeSampler,PROFILES,towerPressure} from '../src/engine/towerContent';
import {createTower,towerQuestion,towerBudget,climb,loseTowerHeart} from '../src/engine/tower';
import {questionKey} from '../src/engine/questionHistory';
import {newTowerReplay,replayTowerChunk,towerReplayResult} from './towerReplay';
import {verifyRun} from './verifyRun';
import {createRun,applyAnswer} from '../src/engine/run';
import {check} from './towerAnswerCheck';
import type {AnswerLog} from '../src/engine/modes';
let count=0;
for(let seed=1;seed<=100;seed++){
 const draw=makeSampler(seed),recent:string[]=[];
 for(const floor of [...Array.from({length:110},(_,i)=>i+1),150,222,1000,10000]){
  const c=contract(floor),prepare=c.rows[7],boss=c.rows[8];
  assert.equal(prepare.profile.id,boss.profile.id);assert(c.rows.slice(0,6).some(r=>r.profile.id===boss.profile.id));
  for(let slot=1;slot<=9;slot++){
   const q=draw(floor,slot);assert(check(q.text,q.answer),q.text+'='+q.answer);assert(Number.isSafeInteger(q.answer)&&q.answer>=0);
   const p=PROFILES[q.task][q.band];const raw=q.task==='inverse'?{text:q.text.replace(/^\? × (\d+) = (\d+)$/,'$2 ÷ $1'),answer:q.answer}:q;
   assert(p.accept(raw),q.profileId+': '+q.text);assert(!recent.includes(q.key));recent.push(q.key);if(recent.length>18)recent.shift();assert(q.seconds>=3);count++;
  }
 }
}
// Sustainable worst-case losses: one replacement per floor, replenished only by bosses.
for(let seed=1;seed<=200;seed++){
 const t=createTower(seed);let missed=0;
 while(t.floor<=120){const q=towerQuestion(t);const slot=1+(seed+t.floor)%9;
  if(missed!==t.floor&&q.tower!.slot===slot){missed=t.floor;loseTowerHeart(t);}else climb(t,q.diff,1,100,towerBudget(t));
  assert(t.hearts>0);assert(!t.exhausted);
 }
}
assert(towerPressure(10000)<towerPressure(100));assert(towerPressure(10000)>.72);
for(const floor of [1,8,20,30,38,40,60,80,100,150]){
 const t=createTower(42);t.floor=floor;const q=towerQuestion(t);assert.equal(towerQuestion(t),q,'reading cannot redraw');
 loseTowerHeart(t);const replacement=towerQuestion(t);assert.equal(replacement.tower!.profile,q.tower!.profile);assert.equal(replacement.tower!.slot,q.tower!.slot);assert.equal(replacement.tower!.attempt,1);assert.notEqual(questionKey(replacement.text),questionKey(q.text));assert.equal(t.floor,floor);
}
// Long seeded replay, arbitrary upload boundaries, and forged fields do not alter totals.
const run=createRun(789,'zen');run.stream.next=()=>{throw Error('Tower must not consume legacy stream');};
const t=createTower(789),log:AnswerLog[]=[];let at=0,combo=0;
for(let n=0;n<11000;n++){
 const q=towerQuestion(t),wrong=n%90===8,ms=wrong&&n%180===8?towerBudget(t):100;at+=ms;
 log.push({q:q.text,typed:wrong?q.answer+1:q.answer,correct:!wrong,t:at,ms,timedOut:wrong&&ms>100,tower:{...q.tower!,band:0},d:999,score:999999});
 if(wrong){loseTowerHeart(t);combo=0;run.combo=0;}else {run.question=q;run.level=q.diff;const o=applyAnswer(run,String(q.answer),ms);assert(o.ok);climb(t,q.diff,++combo,ms,towerBudget(t));run.score=t.score;}
 assert(t.hearts>0);
}
let state=newTowerReplay(789);const trusted:AnswerLog[]=[];
for(let n=0;n<log.length;n+=137){const r=replayTowerChunk(state,log.slice(n,n+137),at);state=r.state;trusted.push(...r.log);}
const result=towerReplayResult(state,at+1,trusted);assert.equal(result.score,t.score);assert.equal(result.zen!.floor,t.floor);assert(result.log.every(e=>e.d!<999));
const prior=JSON.stringify(state);assert.throws(()=>replayTowerChunk(state,[{...log[0],q:'forged'}],at));assert.equal(JSON.stringify(state),prior);
const short=log.slice(0,100);const s=replayTowerChunk(newTowerReplay(789),short,at);const old=verifyRun({...towerReplayResult(s.state,short.at(-1)!.t+1),log:short});assert.equal(old.score,s.state.tower.score);
assert.throws(()=>replayTowerChunk(newTowerReplay(789),[{...log[0],ms:999999}],999999));
// Freeze t3 replay output against a fixture produced from the deployed engine.
for(const rules of ['t2','t3']){const q:any[]=[];const a=createTower(637,rules);for(let n=0;n<100;n++){q.push(towerQuestion(a));if(n%17===7)loseTowerHeart(a);else climb(a,a.question!.diff,n,800,10000);}const hash=createHash('sha256').update(JSON.stringify(q)).digest('hex');assert.equal(hash, rules==='t2'?'5cbbaf2f8b7ed5f2fb3cce20a465cb45a1ff408804f0b9f15904f41212ba4073':'04b260c718c02959096988ffefc96a4d1a4d5feb2821ae69a87766cf6b24de2b');}
console.log('PASS tower content:',count,'independent answers; 11,000-answer replay; retry targets; prepared boss; endless floors.');
