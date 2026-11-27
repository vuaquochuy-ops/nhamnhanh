import assert from 'node:assert/strict';
import {SKILLS} from '../src/engine/skills';
import {createRng} from '../src/engine/rng';
import legacy from '../src/training/catalog.json';
import {EXTENDED_STAGES} from '../src/training/extendedLibrary';
import {catalog,candidates,canonical,unpack,solution,start,command,emptyOwner,rowSpeedTarget,view,type Owner} from './trainingEngine';
import {findQuestion} from './training';
import {describeExtended,extendedLibrary} from './trainingExtended';
import {parseArithmetic,evaluate} from './trainingArithmetic';
import type {Command,Suggestion} from '../src/training/types';
import {writeFileSync} from 'node:fs';

let now=1_800_000_000_000,sequence=0,checks=0;
const test=(name:string,fn:()=>void)=>{fn();checks++;console.log('PASS',name);};
function act(o:Owner,action:Command['action'],extra:Partial<Command>={}){
 const s=o.session!;command(o,{requestId:`library-${++sequence}`,action,sessionId:s.id,revision:s.revision,questionId:s.question?.id,flowVersion:2,...extra},now);
}
function answer(o:Owner,ms=1000,right=true){
 if(o.session!.phase==='stage_ready')act(o,'begin_stage');
 act(o,'present');now+=ms;act(o,'answer',{answer:right?String(o.session!.question!.answer):'99999999',elapsedMs:ms,timingValid:true});act(o,'next');
}
function speed(skill:string){const o=emptyOwner();start(o,{requestId:`speed-${++sequence}`,action:'start',skill,source:'free',mode:'speed',targetGame:'blitz',flowVersion:2},`speed-${sequence}`,now);return o;}

test('65 unique game domains; original 29 paths/benchmarks unchanged; 36 new forms have no invented Sprint benchmark',()=>{
 assert.deepEqual(new Set(catalog.map(i=>i.id)),new Set(SKILLS.map(s=>s.id)));
 for(const original of legacy){const item=catalog.find(i=>i.id===original.id)!;assert.deepEqual(item.stages,original.stages);assert.deepEqual(item.benchmark,original.benchmark);}
 for(const id of Object.keys(EXTENDED_STAGES)){
  const item=catalog.find(i=>i.id===id)!;assert.equal(item.benchmark,null);assert.deepEqual(item.benchmarks,[]);
  assert.ok(item.blitzBenchmark);assert.ok(item.stages.length);assert.equal(item.speedBlueprint!.length,8);
  assert.ok(item.stages.every(st=>st.types.length>0&&st.method&&st.example.q));
 }
});
const coverage:{id:string;generated:number;types:number;bank:number;stages:number}[]=[];
test('1.3 million fresh engine questions recognized across all 65 domains, every new type exercised',()=>{
 for(const [index,skill] of SKILLS.entries()){
  const rng=createRng(17003211+index),types=new Set<string>(),count=20000;
  for(let i=0;i<count;i++){
   const q=skill.gen(rng),found=findQuestion(q.text,skill.id);
   assert.ok(found,`${skill.id}: ${q.text}`);assert.equal(found.answer,q.answer,q.text);
   assert.equal(found.skill,skill.id);types.add(found.type);
  }
  const item=catalog.find(i=>i.id===skill.id)!;
  if(EXTENDED_STAGES[skill.id])assert.deepEqual(types,new Set(item.stages.flatMap(st=>st.types)),skill.id);
  coverage.push({id:skill.id,generated:count,types:types.size,
   bank:item.stages.flatMap(st=>st.types).reduce((n,t)=>n+candidates(item.id,t).length,0),stages:item.stages.length});
 }
});
let guideCount=0;
test('all authored new-bank teaching arithmetic verified independently, with nonnegative integer intermediates',()=>{
 for(const id of Object.keys(EXTENDED_STAGES))for(const [type,rows] of Object.entries(extendedLibrary.content[id]))for(const raw of rows){
  const q=unpack(raw),help=solution({...q,raw,type},id);
  assert.ok(help.method,id);assert.equal(help.steps.length,help.values.length);assert.ok(help.steps.length>=1);
  for(const [i,line] of help.steps.entries()){
   const lhs=line.slice(0,line.lastIndexOf(' = ')),tree=parseArithmetic(lhs);
   assert.ok(tree,line);assert.equal(evaluate(tree),help.values[i],line);
   assert.ok(Number.isSafeInteger(help.values[i])&&help.values[i]>=0,line);
  }
  assert.equal(help.values.at(-1),q.answer,`${id}: ${q.prompt}`);guideCount++;
 }
});
test('new logs outside sampled banks still map to exact types, while wrong domains are refused',()=>{
 const skill=SKILLS.find(s=>s.id==='M12')!,rng=createRng(9001);
 const bank=new Set(Object.values(extendedLibrary.content.M12).flat().map(raw=>unpack(raw).prompt));
 let outside='';for(let i=0;i<10000&&!outside;i++){const q=skill.gen(rng);if(!bank.has(q.text))outside=q.text;}
 assert.ok(outside);assert.ok(findQuestion(outside,'M12'));
 assert.equal(describeExtended('S3','3²'),null,'supplement is not misclassified as a game power of two');
 assert.equal(describeExtended('S3','2⁶'),null);assert.equal(describeExtended('D3','24 ÷ 6'),null);
 assert.equal(describeExtended('S6','√144'),null);assert.equal(describeExtended('S6','√169')!.answer,13);
 assert.equal(parseArithmetic('globalThis.process.exit()'),null);
});
test('exhausting a representative bank generates fresh same-domain questions instead of a fake domain limit',()=>{
 const o=emptyOwner();
 for(const raw of candidates('M12','A1'))o.exposures['M12|'+canonical(raw)]=now;
 start(o,{requestId:'fresh-pool-123',action:'start',skill:'M12',source:'free',stage:'A',mode:'accuracy',flowVersion:2},'fresh-pool',now);
 assert.notEqual(o.session!.phase,'empty');const q=o.session!.question!;
 assert.equal(describeExtended('M12',q.prompt)!.type,'A1');
 assert.ok(!candidates('M12','A1').some(raw=>canonical(raw)===q.key));
});
let waits=0;
test('all 65 guided paths traverse learning to speed and complete without changing session, including finite-domain waits',()=>{
 for(const item of catalog){
  const o=emptyOwner();const g:Suggestion={skill:item.id,targetGame:'blitz',mode:'accuracy',stage:item.stages[0].id,
   reason:'synthetic',meanMs:null,targetMs:item.blitzBenchmark!.targetMs,milestones:[],credits:[]};
  start(o,{requestId:`route-${++sequence}`,action:'start',skill:item.id,stage:g.stage!,source:'guided',mode:'accuracy',targetGame:'blitz',flowVersion:2},`route-${sequence}`,now,[g]);
  const id=o.session!.id;let guard=0,localWaits=0;
  while(o.session!.phase!=='done'&&guard++<160){
   const s=o.session!;assert.equal(s.id,id);
   if(s.phase==='help'){act(o,'close_help');continue;}
   if(s.phase==='empty'){
    assert.equal(s.questions.length,0,`${item.id}: partial batches cannot count`);
    assert.ok(item.stages.some(st=>st.types.some(t=>candidates(item.id,t).length<10)),`${item.id}: unexpected scarcity`);
    const mode=s.mode,entry=s.flow?.entry??undefined;act(o,'leave');now+=86400001;waits++;localWaits++;
    assert.ok(localWaits<=2,item.id);
    start(o,{requestId:`wait-${++sequence}`,action:'start',skill:item.id,stage:entry,source:'guided',mode,targetGame:'blitz',flowVersion:2},'unused',now,[g]);continue;
   }
   answer(o,s.mode==='speed'?Math.min(1000,rowSpeedTarget(s.benchmark!,s.question!.prompt)-1):1000);
  }
  assert.equal(o.session!.phase,'done',item.id);assert.equal(o.session!.mode,'speed',item.id);
  assert.equal(o.session!.result!.outcome,'speed_pass',item.id);
  assert.equal(o.session!.result!.withinTarget,8,item.id);
  assert.equal(o.goalCompletedAt![`blitz|${item.id}|sprint-path-2026-10-21-v1`],now);
 }
 assert.ok(waits>=3,'finite domains must keep the real exposure window, not fake freshness');
});
test('root batch uses 7 S2 clocks plus the S6 clock for sqrt169, frozen in the session',()=>{
 const o=speed('S2'),snapshot=JSON.stringify(o.session!.benchmark);
 assert.equal(new Set(o.session!.questions.map(q=>q.prompt)).size,8);
 for(let i=0;i<8;i++){
  const s=o.session!,q=s.question!;
  assert.equal(view(s)!.question!.targetMs,q.prompt==='√169'?7800:3900);
  answer(o,q.prompt==='√169'?5000:3000);
 }
 assert.equal(o.session!.result!.withinTarget,8);assert.equal(o.session!.result!.outcome,'speed_pass');
 assert.equal(JSON.stringify(o.session!.benchmark),snapshot);
 assert.ok(!o.goalCompletedAt!['blitz|S6|sprint-path-2026-10-21-v1'],'one supplemental root cannot master all S6');
 const fail=speed('S2');for(let i=0;i<8;i++){
  const q=fail.session!.question!;answer(fail,q.prompt==='√169'?7800:q.prompt==='√36'?3900:1000);
 }
 assert.equal(fail.session!.result!.withinTarget,6);assert.equal(fail.session!.result!.outcome,'too_slow');
});
test('power-of-two batch has exactly five actual targets and three labelled S1 foundations with their own timing',()=>{
 const o=speed('S3'),rows=o.session!.questions;
 assert.equal(rows.filter(q=>describeExtended('S3',q.prompt)).length,5);
 assert.deepEqual(new Set(rows.filter(q=>q.type==='support').map(q=>q.prompt)),new Set(['3²','4²','5²']));
 assert.ok(o.session!.benchmark!.contentLabel!.includes('5'));
 for(let i=0;i<8;i++){const q=o.session!.question!;answer(o,q.type==='support'?3000:5000);}
 assert.equal(o.session!.result!.withinTarget,5);assert.equal(o.session!.result!.outcome,'too_slow');
 const pass=speed('S3');for(let i=0;i<8;i++)answer(pass,1000);
 assert.equal(pass.session!.result!.outcome,'speed_pass');
 assert.ok(!pass.goalCompletedAt!['blitz|S1|sprint-path-2026-10-21-v1']);
});
const summary={forms:catalog.length,newForms:Object.keys(EXTENDED_STAGES).length,
 stages:catalog.reduce((n,i)=>n+i.stages.length,0),types:catalog.reduce((n,i)=>n+i.stages.flatMap(s=>s.types).length,0),
 generatedQuestions:coverage.reduce((n,r)=>n+r.generated,0),guideCount,finiteDomainWaits:waits,
 sprintBenchmarks:catalog.filter(i=>i.benchmark).length,blitzBenchmarks:catalog.filter(i=>i.blitzBenchmark).length,checks,coverage};
if(process.env.TRAINING_LIBRARY_AUDIT_OUTPUT)writeFileSync(process.env.TRAINING_LIBRARY_AUDIT_OUTPUT,JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify({...summary,coverage:undefined}));
