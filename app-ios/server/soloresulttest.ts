import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { buildScoreInsight, towerRoast, questionsToNextTitle, towerQuestionsLeft, scoreGoals, scoreResultMeasure } from '../src/engine/soloResult';
import { positionFor, scorePositionLine } from '../src/engine/sprintField';
import { computeRating, TITLES } from '../src/engine/rank';
import { RULESET, type RunResult } from '../src/engine/modes';
import { initScoreField, warmScoreField, scoreField, clearSprintField } from './sprintField';
import { cleanSprintResultMeasure } from '../src/engine/sprintResultTracking';
import { createTower, climb, towerQuestion } from '../src/engine/tower';
import { t, setTranslationLanguage } from '../src/i18n/core';
const base = {floor:1,firstRun:true,timedOut:0,wrong:0,skipped:0,newRecord:false,worse:false,stale:0};
const cases: [Partial<typeof base>,string][] = [
 [{},'tower_classroom'],[{floor:2},'tower_library'],[{firstRun:false},'tower_again'],[{floor:3},'tower_stairs'],[{floor:5},'tower_high'],[{floor:7},'tower_wind'],[{floor:10,newRecord:true},'tower_top'],[{firstRun:false,newRecord:true},'tower_record'],[{firstRun:false,worse:true},'tower_worse'],[{firstRun:false,timedOut:3},'tower_timeout'],[{firstRun:false,stale:5},'tower_stale'],
];
for (const [patch,id] of cases) assert.equal(towerRoast({...base,...patch}).id,id);
assert.equal(towerRoast({...base,floor:12,firstRun:false,timedOut:3,newRecord:true,worse:true,stale:9}).id,'tower_top');
assert.equal(towerRoast({...base,firstRun:false,timedOut:1,newRecord:true,worse:true,stale:9}).id,'tower_timeout');
assert.equal(towerRoast({...base,firstRun:false,newRecord:true,worse:true,stale:9}).id,'tower_record');
assert.equal(towerRoast({...base,firstRun:false,worse:true,stale:9}).id,'tower_worse');
assert.equal(towerRoast({...base,timedOut:3,newRecord:true,worse:true,stale:9}).id,'tower_classroom');
const run=(correct=12,wrong=3):RunResult=>({mode:'blitz',rules:RULESET.blitz,seed:7,durationMs:60000,score:1200,correct,wrong,skipped:0,penalty:120,bestCombo:5,maxLevel:2,log:Array.from({length:correct},(_,i)=>({q:'1+1',typed:2,t:i*1000,correct:true,skill:'C1',d:1.4,score:i*110}))});
for (let correct=0;correct<=80;correct++) for(const wrong of [0,1,3,10]) {
 const r=run(correct,wrong), goal=questionsToNextTitle(r);
 if (!goal) {assert.equal((computeRating(r)??0)>=65,true);continue;}
 const weight=correct?1.05:0.9;
 const virtual=(k:number)=>({...r,correct:correct+k,log:Array.from({length:correct+k},(_,i)=>({q:'1+1',typed:2,t:i*1000,correct:true,skill:'C1',d:weight/0.75}))});
 assert.ok((computeRating(virtual(goal.questions))??-1)>=TITLES[goal.next].min);
 assert.ok((computeRating(virtual(goal.questions-1))??-1)<TITLES[goal.next].min,'minimal integer estimate');
}
const tower=createTower(17,'t4');
for(let i=0;i<28;i++) {
 const r={...run(i,0),mode:'zen' as const,rules:'t4',zen:{floor:tower.floor,bosses:tower.bosses,hearts:0,timedOut:3}};
 assert.equal(towerQuestionsLeft(r),9-tower.progress);
 assert.equal(scoreGoals(r,{isNew:false,previous:1500})[0].label,`Lên tầng ${tower.floor+1}`);
 const q=towerQuestion(tower);assert.equal(q.tower?.role==='boss',towerQuestionsLeft(r)===1);
 climb(tower,q.diff,0,1000,q.tower!.budgetMs);
}
const f=(values:number[])=>({mode:'blitz' as const,version:'b8',tier:0,total:values.length,at:1,exact:values});
assert.equal(positionFor(f([]),0,0).kind,'first');
assert.equal(positionFor(f([10,20]),0,20).kind,'fastest');
assert.equal(scorePositionLine(positionFor(f([10,20]),0,0),'blitz'),'2/2 người chơi Cháy Não hơn bạn.');
const p=positionFor(f(Array.from({length:100},(_,i)=>i)),0,14);
assert.deepEqual(p,{kind:'percent',tier:0,total:100,behindPct:85,abovePct:14});
assert.equal((positionFor(f(Array(100).fill(10)),0,0) as any).behindPct,99);
const input={history:{plays:2,last:{0:1400},stale:{}},bestTitle:5,record:{isNew:false,previous:1500},field:f([1000,2000])};
const insight=buildScoreInsight(run(),input);assert.equal(insight.roast.punch,'cháy ngược à?');assert.equal(insight.goals[1].value,'Thêm 301 điểm (~3 câu đúng)');
assert.equal(buildScoreInsight(run(),{...input,history:{plays:0,last:{},stale:{}},bestTitle:null,record:{isNew:true,previous:null},field:f([])}).shareUp,false);
assert.equal(buildScoreInsight(run(),{...input,field:f([1,2]),history:{plays:2,last:{},stale:{}}}).shareUp,true);
assert.equal(buildScoreInsight(run(),{...input,field:f([1200,1200]),history:{plays:2,last:{},stale:{}}}).shareUp,false,'top ties are not a >90% win');
assert.equal(cleanSprintResultMeasure(scoreResultMeasure(run(),insight) as any).resultLayout,'blitz-v1');
setTranslationLanguage('en');
for(const [patch] of cases) {const roast=towerRoast({...base,...patch});assert.notEqual(t(roast.lead),roast.lead);assert.notEqual(t(roast.punch),roast.punch);}
assert.equal(t('cháy ngược à?'),'burning backwards?');
assert.equal(t(scorePositionLine(p,'blitz')),'You did worse than 85% of Brain Burn players.');
setTranslationLanguage('vi');
// Database fixture: current ranked rules, accounts + guests, claim dedupe and self/test exclusion.
const db=new DatabaseSync(':memory:');
db.exec(`CREATE TABLE runs(user_id TEXT,mode TEXT,rules TEXT,ranked INTEGER,score INTEGER);
CREATE TABLE guest_tickets(owner TEXT,mode TEXT,rules TEXT,ranked INTEGER,claimed_user TEXT,result TEXT);
CREATE TABLE research_flags(identity TEXT,is_test INTEGER);`);
initScoreField(db);clearSprintField();
const add=db.prepare('INSERT INTO runs VALUES(?,?,?,?,?)'), guest=db.prepare('INSERT INTO guest_tickets VALUES(?,?,?,?,?,?)');
add.run('me','blitz','b8',1,100);add.run('me','blitz','b8',1,200);add.run('test','blitz','b8',1,999);db.prepare('INSERT INTO research_flags VALUES(?,1)').run('test');
add.run('claimed','blitz','b8',1,300);add.run('old','blitz','b7',1,500);add.run('challenge','blitz','b8',0,900);add.run('tower','zen','t4',1,600);
guest.run('g1','blitz','b8',1,null,JSON.stringify({score:400}));guest.run('g1','blitz','b8',1,null,JSON.stringify({score:350}));
guest.run('g2','blitz','b8',1,'claimed',JSON.stringify({score:300}));guest.run('g3','zen','t4',1,null,JSON.stringify({score:700}));guest.run('g4','zen','t3',1,null,JSON.stringify({score:999}));
assert.equal(scoreField(db,'blitz','b8','u:me'),undefined,'cold request returns before query');
warmScoreField(db,'blitz','b8');warmScoreField(db,'zen','t4');
assert.deepEqual(scoreField(db,'blitz','b8','u:me')?.exact,[300,400]);
assert.deepEqual(scoreField(db,'blitz','b8','g:g1')?.exact,[200,300]);
assert.deepEqual(scoreField(db,'blitz','b8','u:me',Date.now(),['g:g1'])?.exact,[300],'exclude current browser guest alias from a pre-claim cache too');
assert.deepEqual(scoreField(db,'zen','t4','u:tower')?.exact,[700]);
const old=scoreField(db,'blitz','b8','u:me',Date.now()+700000);assert.equal(old?.total,2,'stale cache returned without waiting');
const plan=db.prepare("EXPLAIN QUERY PLAN SELECT user_id,MAX(score) FROM runs WHERE mode='blitz' AND rules='b8' AND ranked=1 GROUP BY user_id").all();assert.ok(plan.some(r=>String(r.detail).includes('solo_result_field')));
clearSprintField();db.close();
console.log('PASS solo results: 11 tower roasts/priorities, minimum question goals, actual t4 boss slots, strict score positions, share ties, EN, mixed guest/account fields, claim/self/test/rules, nonblocking cache');
