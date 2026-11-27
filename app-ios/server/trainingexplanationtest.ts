import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {initTraining,recommendations} from './training';

process.env.APP_ENV='staging';
const db=new DatabaseSync(':memory:'),now=1_800_000_000_000,owner='synthetic-evidence-owner';
initTraining(db);db.exec('CREATE TABLE sprint_mastery_state(owner TEXT PRIMARY KEY,tier INTEGER,completed INTEGER)');
db.prepare('INSERT INTO sprint_mastery_state VALUES(?,4,0)').run(owner);
const q=(prompt:string,skill:string,correct=false,extra={})=>({q:prompt,skill,correct,ms:1000,...extra});
function run(id:string,ago:number,mode:string,log:ReturnType<typeof q>[],as=owner) {
  db.prepare('INSERT INTO training_game_evidence VALUES(?,?,?,?,?)').run(id,as,JSON.stringify({mode,rules:mode==='sprint'?'s7':mode==='blitz'?'b8':'t4',sprintTier:mode==='sprint'?4:undefined,masteryVersion:mode==='sprint'?'sprint-mastery-v3':undefined,log,correct:log.filter(x=>x.correct).length,durationMs:log.length*1000,penalty:0}),0,now-ago);
}
// Entirely synthetic logs. Extra, excluded and old runs must retain their place
// in the history viewer without contributing to the selected evidence.
run('excluded',100,'sprint',[q('75% của 120','P2')]);
db.prepare('INSERT INTO training_excluded_evidence VALUES(?,?)').run('excluded','synthetic test exclusion');
run('unrelated',200,'blitz',[q('7 + 8','C1',true)]);
run('new-sprint',1000,'sprint',[q('75% của 40','P2'),q('23 × 4','M6'),q('75% của 200','P2',true),q('75% của 160','P2',false,{timedOut:true})]);
run('supplement-blitz',2000,'blitz',[q('18 × 4','M6'),q('34 × 9','M6',false,{timedOut:true})]);
run('old-sprint',3000,'sprint',[q('75% của 80','P2',false,{skipped:true}),q('75% của 200','P2'),q('18 × 4','M6',true)]);
run('supplement-tower',4000,'zen',[q('34 × 9','M6',false,{skipped:true})]);
run('outside-window',8*86400000,'sprint',[q('75% của 240','P2')]);
const plain=recommendations(db,owner,now),rich=recommendations(db,owner,now,true);
assert.deepEqual(rich.map(({explanation,...g})=>g),plain,'explanations cannot change selection, entry, credits or targets');
assert.ok(plain.every(x=>!x.explanation),'details are opt-in');
assert.deepEqual(rich.map(x=>x.skill),['P2','M6']);
const p=rich[0].explanation!;
assert.equal(p.sprintRuns,2);assert.equal(p.questions,3);assert.equal(p.wrong,1);assert.equal(p.skipped,1);assert.equal(p.correct,1);assert.equal(p.wrongRuns,2);
assert.equal(p.stageTitle,'75% thuận tính');assert.equal(p.rank,1);assert.equal(p.rankingBasis,'recurrence');
assert.deepEqual(p.latestError,{runNumber:3,questionNumber:1,mode:'sprint',prompt:'75% của 40',answer:30,outcome:'wrong',elapsedMs:null});
assert.deepEqual(p.errors.map(x=>[x.prompt,x.answer,x.outcome,x.runNumber,x.questionNumber]),[['75% của 40',30,'wrong',3,1],['75% của 80',60,'skipped',5,1]]);
const m=rich[1].explanation!;
assert.equal(m.wrongRuns,1);assert.equal(m.supplementalRuns,2);assert.equal(m.errors[0].answer,92);
assert.deepEqual(m.supplementalErrors.map(x=>[x.prompt,x.answer,x.outcome,x.runNumber,x.questionNumber]),[['18 × 4',72,'wrong',4,1],['34 × 9',306,'skipped',6,1]]);
assert.ok(!JSON.stringify(rich.map(x=>x.explanation)).includes(owner));
assert.ok(!JSON.stringify(rich.map(x=>x.explanation)).includes('new-sprint'));
assert.deepEqual(recommendations(db,'another-owner',now,true),[]);
assert.equal(db.prepare('SELECT count(*) n FROM training_game_evidence').get()!.n,7,'explanations are read-only');
const improved='second-synthetic-owner';db.prepare('INSERT INTO sprint_mastery_state VALUES(?,4,0)').run(improved);
run('improved-new',1000,'sprint',[q('18 × 4','M6',true)],improved);
run('improved-middle',2000,'sprint',[q('34 × 9','M6')],improved);
run('improved-old',3000,'sprint',[q('17 × 3','M6')],improved);
const improvedGoal=recommendations(db,improved,now,true)[0];
assert.equal(improvedGoal.explanation!.wrongRuns,2);
assert.ok(improvedGoal.credits!.includes('A2'),'new correct evidence remains credited');
assert.deepEqual(improvedGoal.explanation!.laterCorrect.map(x=>[x.prompt,x.answer,x.runNumber]),[['18 × 4',72,1]],'show newer success alongside historical errors');
console.log('PASS explanation provenance, exact arithmetic, history numbering, dedup/latest wins, timeout/test/window exclusions, supplemental modes, no identifiers and unchanged recommendations');
db.close();
