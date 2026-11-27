import assert from 'node:assert/strict';
import {catalog,command,emptyOwner,start,view,type Owner} from './trainingEngine';
import type {Command,Suggestion} from '../src/training/types';
let now=1_800_000_000_000,seq=0;
const act=(o:Owner,action:Command['action'],extra:Partial<Command>={})=>{const s=o.session!;command(o,{flowVersion:2,requestId:'flow-'+(++seq),action,sessionId:s.id,revision:s.revision,questionId:s.question?.id,...extra},now);};
const answer=(o:Owner,correct=true)=>{
 if(o.session!.phase==='stage_ready')act(o,'begin_stage');act(o,'present');now+=1000;
 act(o,'answer',{answer:correct?String(o.session!.question!.answer):'999999',elapsedMs:1000,timingValid:true});act(o,'next');
};
const begin=(skill:string,stage:string,source:'free'|'guided'='free',suggestions:Suggestion[]=[])=>{const o=emptyOwner();start(o,{flowVersion:2,action:'start',requestId:'flow-start-'+(++seq),skill,stage,mode:'accuracy',source},'flow-session-'+seq,now,suggestions);return o;};
let routes=0,steps=0;
for(const item of catalog)for(const entry of item.stages){
 const o=emptyOwner();start(o,{flowVersion:2,action:'start',requestId:'flow-free-'+(++seq),skill:item.id,stage:entry.id,mode:entry.kind==='fixed_batch'?'mixed':'accuracy',source:'free'},'route-'+seq,now);
 assert.equal(o.session!.route,undefined);assert.deepEqual(o.session!.completed,[]);assert.deepEqual(o.completions,{});assert.equal(o.session!.phase,'stage_ready');assert.equal(view(o.session)!.path!.entry,entry.id);
 const before=item.stages.slice(0,item.stages.indexOf(entry));
 assert.ok(view(o.session)!.path!.steps.filter(s=>before.some(b=>b.id===s.id)).every(s=>s.status==='not_selected'));
 const id=o.session!.id;let previous='',count=0;
 while(String(o.session!.phase)!=='done'&&count++<180){
  const s=o.session!;assert.equal(s.id,id);
  if(s.phase==='empty'){
   assert.equal(item.id,'S2');act(o,'leave');now+=86400001;
   start(o,{flowVersion:2,action:'start',requestId:'retry-root-'+seq,skill:item.id,stage:entry.id,mode:entry.kind==='fixed_batch'?'mixed':'accuracy',source:'free'},'unused',now);continue;
  }
  if(s.stage!==previous){assert.equal(s.phase,'stage_ready');steps++;previous=s.stage!;}answer(o);
 }
 assert.equal(o.session!.phase,'done',item.id+entry.id);assert.ok(['stage_complete','mixed_pass'].includes(o.session!.result!.outcome));
 for(const st of before)assert.equal(o.completions[['free',item.id,st.id,'sprint-path-2026-10-21-v1'].join('|')],undefined);
 for(const st of item.stages.slice(item.stages.indexOf(entry)))assert.ok(o.completions[['free',item.id,st.id,'sprint-path-2026-10-21-v1'].join('|')]);routes++;
}
console.log('PASS continuous free paths:',routes,'entry choices,',steps,'stage transitions, no probes or earlier-stage credit');
{
 const o=begin('P2','S4');const id=o.session!.id;answer(o,false);assert.equal(o.session!.stage,'S4');assert.equal(o.session!.completed.length,0);
 answer(o);const completed=[...o.session!.completed];act(o,'leave');
 start(o,{flowVersion:2,action:'start',requestId:'resume-flow-123',skill:'P2',stage:'S4',mode:'accuracy',source:'free'},'unused',now);
 assert.equal(o.session!.id,id);assert.deepEqual(o.session!.completed,completed);if(o.session!.phase==='paused')act(o,'resume');
 while(o.session!.stage==='S4')answer(o);
 assert.equal(o.session!.stage,'S5');assert.equal(o.session!.phase,'stage_ready');assert.equal(view(o.session)!.path!.previous!.stage,'S4');
 act(o,'leave');
 start(o,{flowVersion:2,action:'start',requestId:'resume-after-stage-move',skill:'P2',stage:'S4',mode:'accuracy',source:'free'},'unused',now);
 assert.equal(o.session!.id,id);assert.equal(o.session!.stage,'S5');assert.equal(view(o.session)!.path!.entry,'S4');
 while(o.session!.mode!=='mixed')answer(o);
 for(let i=0;i<8;i++)answer(o,i<6);assert.equal(o.session!.result!.outcome,'mixed_fail');
 const kept=[...o.session!.flow!.completed];act(o,'retry_stage');assert.equal(o.session!.stage,'mixed');assert.equal(o.session!.id,id);assert.deepEqual(o.session!.flow!.completed,kept);
 assert.ok(kept.includes('S4')&&kept.includes('S5')&&kept.includes('S6'));for(let i=0;i<8;i++)answer(o);assert.equal(o.session!.result!.outcome,'mixed_pass');
}
console.log('PASS errors, resume and failed confirmation retry preserve learned stages');
for(const skill of ['P2','C8']){
 const g:Suggestion={skill,mode:'accuracy',stage:skill==='P2'?'S4':'B',credits:[],reason:'',meanMs:null,targetMs:null,milestones:[]};
 const o=begin(skill,g.stage!,'guided',[g]);assert.equal(o.session!.phase,'stage_ready');assert.ok(o.session!.route);assert.equal(o.session!.route!.phase,'probe');
 const frozen=[...view(o.session)!.path!.steps.map(st=>st.id)];answer(o,false);assert.equal(o.session!.route!.phase,'probe');answer(o,false);
 if(String(o.session!.phase)==='help')act(o,'close_help');assert.equal(o.session!.phase,'stage_ready');assert.deepEqual(view(o.session)!.path!.steps.map(st=>st.id),frozen);
 let count=0;while(String(o.session!.phase)!=='done'&&count++<100){assert.notEqual(o.session!.phase,'empty');if(String(o.session!.phase)==='help')act(o,'close_help');else answer(o);}
 assert.equal(o.session!.phase,'done');
 if(skill==='C8'){
   const kept=[...o.session!.completed].filter(t=>t.startsWith('A'));
   act(o,'retry_stage');assert.equal(o.session!.stage,'B');assert.equal(o.session!.route!.phase,'learn');assert.equal(o.session!.phase,'stage_ready');
   assert.ok(kept.every(t=>o.session!.completed.includes(t)));assert.equal(o.session!.types.length,2);
   answer(o);assert.notEqual(o.session!.phase,'done');answer(o);assert.equal(o.session!.phase,'done');
 }
}
console.log('PASS guided cards enter frozen paths; complete pair before fallback; keep later steps in path');

for(const item of catalog.filter(i=>i.benchmark)) {
 const o=emptyOwner();start(o,{flowVersion:2,requestId:'speed-direct-'+(++seq),action:'start',skill:item.id,source:'free',mode:'speed'},'speed-'+seq,now);
 assert.equal(o.session!.phase,'stage_ready');assert.equal(o.session!.route,undefined);assert.equal(view(o.session)!.path!.goal,'speed');
 for(let i=0;i<8;i++)answer(o);assert.equal(o.session!.phase,'done');
}
console.log('PASS all 27 speed goals retain direct entry without learning/probe gates');
