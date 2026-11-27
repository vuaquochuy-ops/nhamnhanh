import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {libraryData,libraryCourseFor,libraryDirections,libraryCommand,type LibraryOwner} from '../../work/practice-prod-audit-20261026/server/trainingLibrary';
import {emptyOwner} from '../../work/practice-prod-audit-20261026/server/trainingEngine';
import {initTraining,trainingRequest,recommendations} from '../../work/practice-prod-audit-20261026/server/training';
import {towerRecommendations} from '../../work/practice-prod-audit-20261026/server/trainingTower';
import {makeSampler,contract} from '../../work/practice-prod-audit-20261026/src/engine/towerContent';
import {extendedKey} from '../../work/practice-prod-audit-20261026/server/trainingExtended';
import {RULESET} from '../../work/practice-prod-audit-20261026/src/engine/modes';
import {MASTERY_VERSION} from '../../work/practice-prod-audit-20261026/src/engine/sprintMastery';
import * as E from '../../work/practice-prod-audit-20261026/src/training/library/engine.js';
process.env.APP_ENV='staging';
const out:any={commit:'3f68a6e7f64549cff701f59415e74a4917968199',timeUtc:new Date().toISOString(),checks:[],findings:[]};
const check=(name:string,value:any)=>{out.checks.push({name,...value});console.log(name,JSON.stringify(value));};
const db=new DatabaseSync(':memory:');initTraining(db);db.exec('CREATE TABLE guest_tickets(id TEXT PRIMARY KEY,started INTEGER,ranked INTEGER)');
const owner='g:synthetic-readiness',now=1_800_000_000_000;
function sample(floor:number,slot:number,seed:number){const q=makeSampler(seed)(floor,slot);return {q:q.text,typed:q.answer,t:100,ms:4500,correct:false,skipped:false,timedOut:false,skill:q.source.split('→')[0],tower:{floor,slot,profile:q.profileId,task:q.task,band:q.band,role:contract(floor).rows[slot-1].role,attempt:0,budgetMs:q.seconds*1000,features:q.features}};}
function unique(floor:number,slot:number,n:number){const rows=new Map();for(let seed=1;rows.size<n&&seed<10000;seed++){const q=sample(floor,slot,seed);rows.set(extendedKey(q.q),q);}assert.equal(rows.size,n);return [...rows.values()] as ReturnType<typeof sample>[];}
function clear(){db.exec('DELETE FROM training_game_evidence; DELETE FROM training_owners; DELETE FROM guest_tickets');}
function store(id:string,mode:string,log:any[],received=now,start=now-1000,extra:any={}){db.prepare('INSERT OR REPLACE INTO guest_tickets VALUES(?,?,1)').run(id,start);db.prepare('INSERT OR REPLACE INTO training_game_evidence VALUES(?,?,?,?,?)').run(id,owner,JSON.stringify({mode,rules:RULESET[mode as 'sprint'|'blitz'|'zen'],durationMs:10000,correct:0,penalty:0,log,...extra}),1,received);}
const mappings:any[]=[];for(const c of libraryData.courses)for(const q of c.questions){const resolved=libraryCourseFor(q.source,q.prompt,c.method);if(resolved?.id!==c.id)mappings.push({expected:c.id,source:q.source,prompt:q.prompt,actual:resolved?.id??null});}
check('bank-course-mapping',{facts:2932,mismatches:mappings.length,examples:mappings.slice(0,10)});
clear();let inverse:ReturnType<typeof sample>[]=[];
for(let floor=8;floor<40&&!inverse.length;floor++)if(contract(floor).rows[6].task==='inverse'){const rows=unique(floor,7,4);if(rows.every(q=>q.typed>=12&&q.typed<=29))inverse=rows;}
assert.ok(inverse.length);store('inverse-authored','zen',inverse);
const tower=towerRecommendations(db,owner,now),hub:any=trainingRequest(db,owner,null,now,true);
check('tower-inverse-library-route',{prompt:inverse[0].q,source:inverse[0].skill,selectedOperation:tower.selected[0]?.itemId,libraryCourses:hub.libraryHome.directions.map((r:any)=>({id:r.id,title:r.skill,modes:r.modes})),unavailable:hub.libraryHome.unavailable});
if(tower.selected[0]?.itemId==='X4'&&hub.libraryHome.directions[0]?.id!=='X4')out.findings.push('Tower inverse task selects X4 but library opens another course');
const routedId=hub.libraryHome.directions[0].id;let inverseRecord:any,inverseSeq=0,inverseTime=now+10000;
const inverseAct=(action:string,extra:any={})=>{const body={policyVersion:'practice-library-v2',requestId:'inverse-audit-'+(++inverseSeq),courseId:routedId,action,...(inverseRecord?{revision:inverseRecord.revision,epoch:inverseRecord.epoch,token:inverseRecord.state.runId}:{}),...extra};const response:any=trainingRequest(db,owner,body,++inverseTime);inverseRecord=response.libraryV2.sessions[routedId];};
inverseAct('OPEN');inverseAct('START',{phase:'exam',source:'guided',targetGame:'zen'});
while(inverseRecord.state.view==='run'){inverseAct('BEGIN');inverseTime+=100;inverseAct('SUBMIT',{answer:String(E.question(libraryData,inverseRecord.state).answer),elapsed:100});inverseAct('EXAM_NEXT');}
const inverseAfter:any=trainingRequest(db,owner,null,inverseTime,true);
check('tower-inverse-wrong-course-closes-goal',{trainedCourse:routedId,master:inverseRecord.state.completion[routedId].exam,before:tower.suggestions.map(g=>g.skill),after:inverseAfter.operationSuggestions.zen.map((g:any)=>g.skill)});

function player(id:string){const o=emptyOwner() as LibraryOwner;let time=now+10000;libraryCommand(o,{courseId:id,action:'OPEN'},time);const record=()=>o.libraryV2!.sessions[id];const act=(action:string,extra:any={},goals:any={})=>{const r=record();libraryCommand(o,{courseId:id,action,revision:r.revision,epoch:r.epoch,token:r.state.runId,...extra},++time,goals);return r.state;};const exam=()=>{while(record().state.view==='run'){act('BEGIN');time+=100;act('SUBMIT',{answer:String(E.question(libraryData,record().state).answer),elapsed:100});act('EXAM_NEXT');}};return {o,record,act,exam};}
const goal:any={skill:'C6',operationSourceSkill:'C6',operationMethodId:'main',mode:'accuracy',reason:'Synthetic case',meanMs:null,targetMs:null,milestones:[],stage:null};
for(const reload of [false,true]){
 const p=player('C6');p.act('START',{phase:'practice',source:'guided',targetGame:'sprint'},{sprint:[goal]});
 if(reload){libraryCommand(p.o,{courseId:'C6',action:'OPEN'},now+12000);p.act('START',{phase:'exam'});}else p.act('START',{phase:'exam',source:'guided',targetGame:'sprint'},{sprint:[goal]});
 p.exam();const record=p.record();check(reload?'guided-after-reload':'guided-without-reload',{master:record.state.completion.C6.exam,cutoffKeys:Object.keys(p.o.libraryV2!.goalCutoffs),context:record.context??null});
 if(reload&&record.state.completion.C6.exam&&!Object.keys(p.o.libraryV2!.goalCutoffs).length)out.findings.push('Reload then next phase loses guided context; pass cannot retire need');
}
const rootGoal:any={...goal,skill:'S6',operationSourceSkill:'S6',operationMethodId:'main',explanation:{latestError:{prompt:'√289'}}};
const rootDirection=libraryDirections({blitz:[rootGoal]}).directions[0];assert.equal(rootDirection.id,'ROOT13-19');
const pending=player(rootDirection.id);pending.act('START',{phase:'exam',source:'guided',targetGame:'blitz'},{blitz:[rootGoal]});pending.exam();
check('pending-guided-course',{id:rootDirection.id,title:rootDirection.skill,count:pending.record().state.examRows.length,qualified:pending.record().state.examRows.filter((r:any)=>r.qualified).length,master:pending.record().state.completion[rootDirection.id].exam,cutoffs:Object.keys(pending.o.libraryV2!.goalCutoffs).length});

clear();const sprintMeta={sprintTier:4,masteryVersion:MASTERY_VERSION};
store('valid75-a','sprint',[{q:'75% của 120',skill:'P2',d:3,ms:10,t:10,correct:false,skipped:false}],now-20,now-1000,sprintMeta);
store('valid75-b','sprint',[{q:'75% của 160',skill:'P2',d:3,ms:10,t:10,correct:false,skipped:false}],now-10,now-900,sprintMeta);
store('old25','sprint',Array.from({length:20},(_,i)=>({q:`25% của ${120+i*4}`,skill:'P2',d:3,ms:10,t:10,correct:false,skipped:false})),now-15,now-950,{...sprintMeta,rules:'old-unsupported-rules'});
const raw=recommendations(db,owner,now,true),mixed:any=trainingRequest(db,owner,null,now,true);
check('method-vote-with-old-rules',{raw:raw.map((g:any)=>({skill:g.skill,mode:g.mode,example:g.explanation?.latestError?.prompt})),operation:mixed.operationSuggestions.sprint.map((g:any)=>({skill:g.skill,method:g.operationMethodId,libraryCourse:g.libraryCourseId,example:g.explanation?.latestError?.prompt})),library:mixed.libraryHome.directions.map((g:any)=>g.id)});
if(raw.some(g=>g.skill==='P2')&&mixed.libraryHome.directions.some((g:any)=>g.id==='P2-25'))out.findings.push('Method routing counts incompatible old-rule evidence excluded by Sprint selector');

clear();store('root-blitz','blitz',[{q:'√289',skill:'S6',d:4,ms:10,t:10,correct:false,skipped:false}]);
const rootHub:any=trainingRequest(db,owner,null,now,true);check('actual-blitz-pending-direction',{directions:rootHub.libraryHome.directions.map((g:any)=>({id:g.id,title:g.skill})),unavailable:rootHub.libraryHome.unavailable});

const allSources=[...new Set(libraryData.courses.flatMap((c:any)=>c.sourceIds))];
const modeRows:any[]=[];for(const source of allSources){clear();const qs=libraryData.courses.filter((c:any)=>c.sourceIds.includes(source)).flatMap((c:any)=>c.questions).filter((q:any)=>q.source===source).slice(0,3);assert.ok(qs.length,source);store('blitz-source','blitz',qs.map((q:any,i:number)=>({q:q.prompt,skill:source,d:q.d,ms:10,t:10+i,correct:false,skipped:false})));const h:any=trainingRequest(db,owner,null,now,true);modeRows.push({source,prompts:qs.map((q:any)=>q.prompt),operation:h.operationSuggestions.blitz.map((g:any)=>({id:g.skill,method:g.operationMethodId})),library:h.libraryHome.directions.map((g:any)=>g.id),unavailable:h.libraryHome.unavailable});}
check('blitz-source-coverage',{sources:allSources.length,withDirection:modeRows.filter(r=>r.library.length).length,empty:modeRows.filter(r=>!r.library.length)});out.modeRows=modeRows;
const courseRows:any[]=[];for(const c of libraryData.courses){clear();const source=c.questions[c.learnIndex].source,qs=c.questions.filter((q:any)=>q.source===source).slice(0,3);store('course-'+c.id,'blitz',qs.map((q:any,i:number)=>({q:q.prompt,skill:source,d:q.d,ms:10,t:10+i,correct:false,skipped:false})));const h:any=trainingRequest(db,owner,null,now,true),actual=h.libraryHome.directions.map((g:any)=>g.id);courseRows.push({expected:c.id,source,prompts:qs.map((q:any)=>q.prompt),actual,unavailable:h.libraryHome.unavailable});}
check('blitz-course-coverage',{courses:83,matched:courseRows.filter(r=>r.actual.includes(r.expected)).length,mismatches:courseRows.filter(r=>!r.actual.includes(r.expected))});out.courseRows=courseRows;
process.env.APP_ENV='production';let production:any;try{trainingRequest(db,owner,null,now,true);production={available:true};}catch(e:any){production={available:false,status:e.status,message:e.message};}check('production-api-gate',production);
db.close();fs.writeFileSync(new URL('./probes.json',import.meta.url),JSON.stringify(out,null,2));
