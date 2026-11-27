import assert from 'node:assert/strict';
import {catalog,command,emptyOwner,start,view,type Owner} from './trainingEngine';
import type {Command,Suggestion} from '../src/training/types';
import {DatabaseSync} from 'node:sqlite';
import {trainingRequest} from './training';
let now=1_800_100_000_000,seq=0;
function act(o:Owner,action:Command['action'],extra:Partial<Command>={}) {
 const s=o.session!;
 command(o,{flowVersion:2,requestId:'journey-'+(++seq),action,sessionId:s.id,revision:s.revision,questionId:s.question?.id,...extra},now);
}
function answer(o:Owner,correct=true,ms=100) {
 if(o.session!.phase==='stage_ready')act(o,'begin_stage');
 act(o,'present');now+=ms;
 act(o,'answer',{answer:correct?String(o.session!.question!.answer):'99999999',elapsedMs:ms,timingValid:true});act(o,'next');
}
function begin(skill:string,source:'guided'|'free',suggestion?:Suggestion) {
 const o=emptyOwner(),item=catalog.find(i=>i.id===skill)!;
 start(o,{action:'start',flowVersion:2,requestId:'begin-'+(++seq),skill,stage:suggestion?.stage??item.stages[0].id,mode:'accuracy',source},'journey-'+seq,now,suggestion?[suggestion]:[]);
 return o;
}
for(const item of catalog) {
 const o=begin(item.id,'free'),s=o.session!;
 assert.deepEqual(view(s)!.path!.steps.map(st=>st.id),item.stages.map(st=>st.id));
 act(o,'begin_stage');act(o,'present');act(o,'help');
 const old={...s.question!},credits=[...s.completed];
 act(o,'finish_lesson');
 assert.equal(s.phase,'ready',item.id);assert.equal(s.question!.type,old.type);assert.notEqual(s.question!.key,old.key);
 assert.notEqual(s.question!.id,old.id);assert.equal(s.question!.assisted,false);assert.equal(s.question!.timingValid,true);
 assert.deepEqual(s.completed,credits);assert.equal(s.rows.length,1);assert.equal(s.rows[0].independent,false);
 assert.equal(s.rows[0].q.assisted,true);assert.deepEqual(o.completions,{});
 answer(o);assert.ok(s.completed.includes(old.type));
}
console.log('PASS all29 forms: teaching finishes on a fresh independent question, same type; no teaching credit; full authored path DTO');
{
 const o=begin('M4','free');act(o,'begin_stage');act(o,'present');act(o,'help');const id=o.session!.question!.id;
 act(o,'close_help');assert.equal(o.session!.question!.id,id);assert.equal(o.session!.question!.assisted,true);
 assert.throws(()=>act(o,'finish_lesson'),/Chưa thể/);
}
console.log('PASS ordinary help preserves its exact assisted context; lesson action cannot run from another phase');
{
 process.env.APP_ENV='staging';const db=new DatabaseSync(':memory:');
 let d=trainingRequest(db,'g:preview-integrity',{action:'start',flowVersion:2,requestId:'preview-start-1',source:'free',skill:'C1',stage:'A',mode:'accuracy'},now);
 const old=d.session!.question!.id;
 d=trainingRequest(db,'g:preview-integrity',{action:'preview',requestId:'preview-example-1',skill:'C1',stage:'A'},now);
 assert.equal(d.session!.question!.assisted,true);
 d=trainingRequest(db,'g:preview-integrity',{action:'begin_stage',flowVersion:2,requestId:'preview-begin-1',sessionId:d.session!.id,revision:d.session!.revision,questionId:d.session!.question!.id},now);
 assert.notEqual(d.session!.question!.id,old);assert.equal(d.session!.question!.assisted,false);assert.deepEqual(d.session!.completed,[]);
 db.close();
}
console.log('PASS reading a preview cannot certify the same reserved question; begin presents a fresh question with no credit');
const depleted:string[]=[];
for(const item of catalog.filter(x=>x.benchmark)) {
 const b=item.benchmark!;
 const g:Suggestion={skill:item.id,mode:'accuracy',stage:item.stages[0].id,credits:[],reason:'',meanMs:b.targetMs+900,targetMs:b.targetMs,
  benchmarkId:b.id,milestones:[b.targetMs+600,b.targetMs+300,b.targetMs]};
 const o=begin(item.id,'guided',g),s=o.session!,id=s.id;
 const pathIds=view(s)!.path!.steps.map(st=>st.id),target=s.speedGoal!.benchmark.targetMs;
 const skippedAtEntry=[...(s.route?.skipped??[])];
 g.milestones[0]=1;g.targetMs=1;
 let n=0;
 while(s.mode!=='speed'&&n++<130) {
  assert.notEqual(s.phase,'empty',item.id);
  if(s.phase==='help')act(o,'close_help');else answer(o);
 }
 assert.equal(s.id,id);assert.equal(s.mode,'speed',item.id);
 if(s.phase==='empty') {
  depleted.push(item.id);act(o,'leave');now+=86400001;
  start(o,{action:'start',flowVersion:2,requestId:'fresh-speed-'+seq,source:'guided',skill:item.id,mode:'speed'},'unused',now,[]);
 }
 assert.equal(s.phase,'stage_ready',item.id);
 assert.equal(s.benchmark!.targetMs,target);assert.deepEqual(s.milestones,[target+600,target+300,target]);
 assert.deepEqual(view(s)!.path!.steps.map(st=>st.id),pathIds);assert.equal(s.route,undefined);
 assert.ok(skippedAtEntry.every(id=>view(s)!.path!.steps.find(st=>st.id===id)?.status==='skipped'));
 assert.ok(s.learningRows!.length>0);assert.equal(s.rows.length,0);
 act(o,'leave');
 start(o,{action:'start',flowVersion:2,requestId:'resume-speed-'+seq,source:'guided',skill:item.id,mode:'speed'},'unused',now,[]);
 assert.equal(o.session!.id,id);assert.equal(o.session!.benchmark!.targetMs,target);
 for(let i=0;i<8;i++)answer(o);
 assert.equal(o.session!.result!.outcome,'speed_pass');
 assert.deepEqual(o.session!.result!.achieved,[target+600,target+300,target]);
}
console.log('PASS all27 combined guided goals: same session learning→locked speed, frozen path/targets, save/resume without fresh suggestion,8/7 speed');
console.log('Exposure window correctly pauses combined speed for small pools:',depleted.join(',')||'none');
{
 const item=catalog.find(x=>x.id==='C8')!,b=item.benchmark!;
 const g:Suggestion={skill:'C8',mode:'speed',stage:null,reason:'',meanMs:b.targetMs+900,targetMs:b.targetMs,benchmarkId:b.id,milestones:[b.targetMs+600,b.targetMs+300,b.targetMs]};
 const o=emptyOwner();start(o,{action:'start',flowVersion:2,requestId:'retain-speed',skill:'C8',mode:'speed',source:'guided'},'retain',now,[g]);
 for(let i=0;i<8;i++)answer(o);
 const earned=[...o.session!.result!.achieved];act(o,'retry_stage');
 for(let i=0;i<8;i++)answer(o,true,9000);
 assert.equal(o.session!.result!.outcome,'too_slow');assert.deepEqual(o.session!.result!.achieved,earned);
}
{
 const g:Suggestion={skill:'M4',mode:'accuracy',stage:'A',reason:'',meanMs:null,targetMs:null,milestones:[],credits:[]};
 const o=begin('M4','guided',g);assert.equal(view(o.session)!.path!.speedTarget,null);
 let n=0;while(o.session!.phase!=='done'&&n++<30){if(o.session!.phase==='help')act(o,'close_help');else answer(o);}
 assert.equal(o.session!.mode,'accuracy');assert.equal(o.session!.phase,'done');
 const free=begin('M4','free');assert.equal(view(free.session)!.path!.speedOptional,true);
}
{
 const g:Suggestion={skill:'M4',mode:'accuracy',stage:'A',reason:'',meanMs:null,targetMs:null,milestones:[],credits:[]};
 const o=begin('M4','guided',g);act(o,'begin_stage');act(o,'present');act(o,'help');
 assert.throws(()=>act(o,'finish_lesson'),/Chưa thể/);assert.equal(o.session!.route!.phase,'probe');
}
console.log('PASS earned milestones survive slower retry; accuracy-only goals do not invent speed; free speed stays optional; probes cannot be bypassed by teaching action');
{
 const item=catalog.find(x=>x.id==='P2')!,b=item.benchmark!;
 const g:Suggestion={skill:'P2',mode:'accuracy',stage:'S2',reason:'',meanMs:b.targetMs+900,targetMs:b.targetMs,benchmarkId:b.id,
  milestones:[b.targetMs+600,b.targetMs+300,b.targetMs],credits:[]};
 const o=begin('P2','guided',g),s=o.session!;let n=0;
 while(s.mode!=='mixed'&&n++<100){if(s.phase==='help')act(o,'close_help');else answer(o);}
 for(let i=0;i<8;i++)answer(o,i<6);
 assert.equal(s.result!.outcome,'mixed_fail');assert.equal(s.mode,'mixed');assert.ok(s.speedGoal);
 const completed=[...s.completed];act(o,'retry_stage');assert.deepEqual(s.completed,completed);
 for(let i=0;i<8;i++)answer(o);
 assert.equal(s.mode,'speed');assert.equal(s.phase,'stage_ready');
 assert.equal(view(s)!.path!.steps.find(st=>st.id==='S1')!.status,'skipped');
}
console.log('PASS combined P2 goal cannot bypass failed mixed checkpoint; retry retains learning and skipped foundation remains visible at speed');
