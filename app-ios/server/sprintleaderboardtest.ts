import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { initSprintMastery,reserveMastery,finishMastery,claimMastery } from './sprintMastery';
import { sprintTierLeaderboard as board,invalidateSprintLeaderboard,parseSprintBoardTier } from './sprintLeaderboard';
import { MASTERY_VERSION,emptyMastery } from '../src/engine/sprintMastery';
import { rankedSprintTier,sprintBoardGoal } from '../src/engine/sprintLeaderboard';
import { setTranslationLanguage,t } from '../src/i18n/core';
const db=new DatabaseSync(':memory:');
db.exec('CREATE TABLE users(id TEXT PRIMARY KEY,name TEXT,username TEXT UNIQUE)');initSprintMastery(db);
db.exec('CREATE INDEX sprint_mastery_field ON sprint_mastery_attempts(version,tier,status,owner,duration)');
const addUser=db.prepare('INSERT INTO users VALUES(?,?,?)'),add=db.prepare("INSERT INTO sprint_mastery_attempts(ticket,owner,tier,version,issued,duration,status) VALUES(?,?,?,?,0,?,?)");let id=0;
function attempt(owner:string,tier:number,value:number,version=MASTERY_VERSION,status='finished'){add.run(String(++id),owner,tier,version,value,status);}
for(const name of ['a','b','c','d','empty'])addUser.run(name,name,name);
attempt('u:a',1,30_000);attempt('u:a',1,40_000);attempt('u:a',3,61_850);attempt('u:b',3,61_850);attempt('u:c',5,100_000);attempt('u:d',1,1_000);
attempt('g:guest',5,1);attempt('u:deleted',5,1);attempt('u:d',5,1,'sprint-mastery-v2');attempt('u:d',5,0);attempt('u:d',5,1,MASTERY_VERSION,'playing');
db.prepare('INSERT INTO sprint_mastery_state VALUES(?,?,0)').run('u:a',4);
let all=board(db,'a','all');assert.deepEqual(all.rows.map(r=>[r.id,r.rank,r.tier]),[['c',1,5],['a',2,3],['b',2,3],['d',4,1]]);
assert.deepEqual(all.counts,{all:4,1:2,2:0,3:2,4:0,5:1});assert.equal(all.viewer!.rankedTier,3);assert.equal(all.viewer!.currentTier,4);assert.equal(all.me!.plays,1);
assert.deepEqual(all.me!.goal,{tierUp:{tier:4,landingRank:2,passed:0}});
assert.equal(board(db,'a',1).me!.plays,2);assert.equal(board(db,null,3).me,null);assert.equal(board(db,'empty',1).viewer!.rankedTier,1);
assert.equal(board(db,'a',4).me,null);assert.equal(board(db,'a',4).viewer!.record!.tier,3);
attempt('u:a',4,70_000);assert.equal(board(db,'a','all').me!.tier,3,'cache within 30s');invalidateSprintLeaderboard(db);assert.equal(board(db,'a','all').me!.tier,4);
reserveMastery(db,'u:a','new-record',1);finishMastery(db,'new-record',50_000,2);assert.equal(board(db,'a',4).me!.value,50_000,'finish invalidates immediately');
attempt('g:claim',5,30_000);board(db,'d','all');claimMastery(db,'g:claim','u:d');assert.equal(board(db,'d','all').me!.tier,5,'claim invalidates');
for(let i=0;i<4001;i++){const user='z'+String(i).padStart(5,'0');addUser.run(user,user,user);attempt('u:'+user,2,10_000+i*1000);}
invalidateSprintLeaderboard(db);
for(const rank of [1,2,3,4,10,11,20,21,50,51,100,101,200,201,500,501,1000,1001,1500,1501,2000,2001,3000,3001,4001]){
 const b=board(db,'z'+String(rank-1).padStart(5,'0'),2);assert.equal(b.me!.rank,rank);assert.equal(b.total,4001);
 if(rank===1)assert.equal(b.me!.goal,null);
 else{const n=[3000,2000,1500,1000,500,200,100,50,20,10,3,1].find(n=>n<rank)!;assert.deepEqual(b.me!.goal,{bracket:n,value:(rank-n)*1000+10});}
 if(rank>12){assert.equal(b.me!.near.find(r=>r.id===b.me!.id)?.rank,rank);assert.deepEqual(b.me!.near.map(r=>r.rank),Array.from({length:Math.min(4001,rank+2)-Math.max(1,rank-2)+1},(_,i)=>Math.max(1,rank-2)+i));}
 else assert.deepEqual(b.me!.near,[]);
}
assert.equal(parseSprintBoardTier('all'),'all');for(const bad of ['0','6','01','2.0','x',''])assert.throws(()=>parseSprintBoardTier(bad));
assert.equal(rankedSprintTier({...emptyMastery(),tier:4,best:{1:1,3:10}}),3);assert.equal(rankedSprintTier({...emptyMastery(),tier:4,best:{3:10,4:20}}),4);
assert.equal(rankedSprintTier({...emptyMastery(),version:'old',tier:4,best:{4:1}}),1);
const sample=board(db,'z00058',2);assert.equal(sprintBoardGoal(sample as any,2,2),'Nhanh hơn 9,01 giây để vào Top 50.');
setTranslationLanguage('en');assert.equal(t(sprintBoardGoal(sample as any,2,2,'en-US')),'9.01 s faster to reach Top 50.');setTranslationLanguage('vi');
const coldAt=performance.now();invalidateSprintLeaderboard(db);board(db,'a','all');const cold=performance.now()-coldAt,warmAt=performance.now();for(let i=0;i<100;i++)board(db,'a',3);const warm=performance.now()-warmAt;
console.log(`PASS tier/overall ordering, ties, current-only accounts, counts/plays, every top bracket, near, promoted fallback, cache finish/claim, VI/EN; 4005 accounts cold ${cold.toFixed(1)}ms / 100 warm ${warm.toFixed(1)}ms`);db.close();
