import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {initTraining,trainingRequest,recommendations,findQuestion} from './training';
import {blitzRecommendations,type SelectionEvidence} from './trainingBlitz';
import {emptyOwner} from './trainingEngine';
import {LIBRARY_CONTENT} from './trainingLibrary';
import {RULESET} from '../src/engine/modes';
import {MASTERY_VERSION} from '../src/engine/sprintMastery';
import {budgetMsForD} from '../src/engine/speed';
import {SKILLS} from '../src/engine/skills';
process.env.APP_ENV='staging';
const db=new DatabaseSync(':memory:');initTraining(db);const owner='g:evidence-routing',now=1_800_000_000_000;let checks=0;
const check=(name:string,fn:()=>void)=>{db.exec('DELETE FROM training_game_evidence;DELETE FROM training_owners');fn();checks++;console.log('PASS',name)};
const q=(percent:number,n:number,correct=false,ms=10)=>({q:`${percent}% của ${n}`,skill:'P2',d:3,t:10,ms,correct,skipped:false,timedOut:false});
function store(id:string,log:any[],created=now,mode:'sprint'|'blitz'='sprint',extra:any={},timing=1){db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run(id,owner,JSON.stringify({mode,rules:RULESET[mode],sprintTier:4,masteryVersion:MASTERY_VERSION,durationMs:10000,correct:0,penalty:0,log,...extra}),timing,created)}
const current=()=>{store('current-a',[q(75,120)],now-20);store('current-b',[q(75,160)],now-1)};
function assertCourse(id='P2-75',mode:'sprint'|'blitz'='sprint'){
 const h:any=trainingRequest(db,owner,null,now,true);assert.equal(h.operationSuggestions[mode][0].libraryCourseId,id,JSON.stringify(h.libraryHome));assert.deepEqual(h.libraryHome.directions.map((r:any)=>r.id),[id]);
 assert.ok(!('selectionEvidence' in h.operationSuggestions[mode][0]),'routing rows stay internal');
}
check('old rules excluded by selector cannot vote for 25% over current 75%',()=>{
 current();store('old',Array.from({length:20},(_,i)=>q(25,120+i*4)),now-10,'sprint',{rules:'old-unsupported-rules'});
 assertCourse();const rows:SelectionEvidence=new Map();recommendations(db,owner,now,true,{},undefined,rows);assert.deepEqual(rows.get('P2')!.map(r=>r.prompt).sort(),['75% của 120','75% của 160']);
});
check('different tier cannot change method for the current Sprint need',()=>{
 current();store('other-tier',Array.from({length:20},(_,i)=>q(25,120+i*4)),now-10,'sprint',{sprintTier:3});assertCourse();
});
check('evidence outside the Sprint selector time window cannot vote',()=>{
 current();store('eight-days-old',Array.from({length:20},(_,i)=>q(25,120+i*4)),now-8*86400000);assertCourse();
});
check('latest corrected canonical facts replace duplicate historical errors for routing too',()=>{
 current();store('old-errors',Array.from({length:20},()=>q(25,120)),now-15);store('corrected',[q(25,120,true)],now-5);assertCourse();
});
check('exact post-training course cutoff is shared by selector and method routing',()=>{
 current();store('retired-25',Array.from({length:20},(_,i)=>q(25,120+i*4)),now-10);
 const o:any=emptyOwner();o.libraryV2={contentVersion:LIBRARY_CONTENT,sessions:{},completion:{},goalCutoffs:{[JSON.stringify([LIBRARY_CONTENT,'sprint','P2-25',''])]:now}};
 db.prepare('INSERT INTO training_owners VALUES(?,?)').run(owner,JSON.stringify(o));assertCourse();
});
check('Blitz old rules cannot enter the compatible five-play routing evidence',()=>{
 store('valid',[q(75,160)],now-1,'blitz');store('old',Array.from({length:20},(_,i)=>q(25,120+i*4)),now-10,'blitz',{rules:'old'});assertCourse('P2-75','blitz');
});
check('Blitz routes the winning speed need using valid per-question timing, separate from entry credits',()=>{
 const ms=budgetMsForD(SKILLS.find(s=>s.id==='P2')!.d)*.9;
 const log=[...Array.from({length:20},(_,i)=>q(25,120+i*4,true,ms*5)),q(75,160,true,ms)];
 store('timing',log,now-1,'blitz',{trainingQuestionTiming:[...Array(20).fill(false),true]});
 const rows:SelectionEvidence=new Map();const goals=blitzRecommendations(db,owner,now,emptyOwner(),findQuestion,undefined,rows);
 assert.equal(goals[0].need!.accuracy,0);assert.ok(goals[0].need!.speed>0);assert.equal(goals[0].mode,'accuracy','entry may still need learning');
 assert.deepEqual(rows.get('P2')!.map(r=>r.prompt),['75% của 160']);assertCourse('P2-75','blitz');
});
check('Sprint speed routing excludes answers whose timing the selector rejected',()=>{
 for(let run=0;run<2;run++)store('speed-'+run,Array.from({length:3},(_,i)=>q(75,120+40*(run*3+i),true,10000)),now-20+run*19);
 store('invalid-clock',Array.from({length:20},(_,i)=>q(25,120+i*4,true,20000)),now-10,'sprint',{},0);
 assertCourse();
});
check('unresolvable selected evidence is unavailable instead of guessing a source course',()=>{
 store('unknown',[{...q(75,160),q:'unknown expression'}],now-1,'blitz');
 const h:any=trainingRequest(db,owner,null,now,true);assert.equal(h.operationSuggestions.blitz[0].libraryCourseId,null);assert.equal(h.libraryHome.directions.length,0);assert.equal(h.libraryHome.unavailable.length,1);
});
db.close();console.log(JSON.stringify({status:'PASS',checks}));
