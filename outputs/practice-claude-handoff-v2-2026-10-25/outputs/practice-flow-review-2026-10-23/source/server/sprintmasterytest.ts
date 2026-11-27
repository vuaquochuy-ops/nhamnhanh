import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from 'node:http';import {DatabaseSync} from 'node:sqlite';
import {createRun,applyAnswer,skipQuestion} from '../src/engine/run';
import {MASTERY_VERSION,PREVIOUS_MASTERY_VERSION,LEGACY_MASTERY_VERSION,SPRINT_TIERS,isMasterySlot,tierConfig} from '../src/engine/sprintMastery';
import {initSprintMastery,masteryState,reserveMastery,finishMastery,claimMastery} from './sprintMastery';
import {verifyRun} from './verifyRun';import {sprintMasteryReport} from './sprintMasteryReport';import {RULESET,type RunResult} from '../src/engine/modes';
const dir=mkdtempSync(join(tmpdir(),'nham-mastery-'));process.env.DB_PATH=join(dir,'test.sqlite');
const {accountApi}=await import('./accounts');const http=createServer((req,res)=>void accountApi(req,res));await new Promise<void>(ok=>http.listen(0,'127.0.0.1',ok));const base=`http://127.0.0.1:${(http.address() as any).port}/api/`;
class Browser{cookies=new Map<string,string>();async call(path:string,data?:any){const r=await fetch(base+path,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Cookie:[...this.cookies].map(([k,v])=>k+'='+v).join('; ')},body:data===undefined?undefined:JSON.stringify(data)});for(const c of r.headers.getSetCookie()){const [k,v]=c.split(';')[0].split('=');if(/Max-Age=0(?:;|$)/.test(c))this.cookies.delete(k);else this.cookies.set(k,v);}return {status:r.status,data:await r.json()};}}
const db=new DatabaseSync(process.env.DB_PATH);
function result(t:any,wrong=false):RunResult{const run=createRun(t.seed,'sprint',t.sprintTier??1,t.masteryVersion);const log:RunResult['log']=[];let at=0;
 if(wrong){const q=run.question;at+=100;applyAnswer(run,String(q.answer+1),100);log.push({q:q.text,typed:q.answer+1,correct:false,ms:100,t:at+run.penalty});}
 for(let i=0;i<20;i++){const q=run.question;at+=100;applyAnswer(run,String(q.answer),100);log.push({q:q.text,typed:q.answer,correct:true,ms:100,t:at+run.penalty});}
 return {mode:'sprint',seed:t.seed,rules:RULESET.sprint,...(t.masteryVersion?{sprintTier:t.sprintTier,masteryVersion:t.masteryVersion}:{}),durationMs:at+run.penalty,correct:20,wrong:run.wrong,skipped:0,penalty:run.penalty,bestCombo:run.bestCombo,score:run.score,maxLevel:run.maxLevel,log};}
async function start(b:Browser){const x=await b.call('start',{mode:'sprint',masteryVersion:MASTERY_VERSION});assert.equal(x.status,200);for(const table of ['tickets','guest_tickets'])db.prepare(`UPDATE ${table} SET started=? WHERE id=?`).run(Date.now()-100000,x.data.id);return x.data;}
async function finish(b:Browser,t:any){const r=await b.call('runs',{ticket:t.id,result:result(t)});assert.equal(r.status,200,JSON.stringify(r.data));return r.data;}
try{
 // Cùng seed và cùng chuỗi sai/bỏ qua phải sinh cùng đề; bậc 1 không làm đổi đường đề.
 for(let seed=1;seed<=100;seed++){const legacy=createRun(seed,'sprint'),tier1=createRun(seed,'sprint',1);for(let n=0;n<28;n++){assert.equal(JSON.stringify(legacy),JSON.stringify(tier1));if(n%7===0){skipQuestion(legacy);skipQuestion(tier1);}else{const answer=n%9===0?legacy.question.answer+1:legacy.question.answer;applyAnswer(legacy,String(answer),1100);applyAnswer(tier1,String(answer),1100);}}}
 for(let tier=2;tier<=5;tier++)for(let seed=1;seed<=100;seed++){const run=createRun(seed,'sprint',tier);let added=0;const skills:string[]=[];for(let n=0;n<20;n++){const newSkill=SPRINT_TIERS[tier-1].skills.some(id=>id===run.question.skill);assert.equal(newSkill,isMasterySlot(tier,n));added+=+newSkill;if(newSkill)skills.push(run.question.skill!);applyAnswer(run,String(run.question.answer),1000);}assert.equal(added,20-tierConfig(tier).core);assert.deepEqual(skills,SPRINT_TIERS[tier-1].plan);const t={seed,sprintTier:tier,masteryVersion:MASTERY_VERSION};assert.equal(verifyRun(result(t,true)).correct,20);}
 // Đuôi bậc 4 không còn cố định câu 18 nhân M5, câu 19 biểu thức nhân X2.
 for(let seed=1;seed<=1000;seed++){
  const r=createRun(seed,'sprint',4);const tail:string[]=[];
  for(let n=0;n<20;n++){if(n>=15)tail.push(r.question.skill!);applyAnswer(r,String(r.question.answer),1000);}
  assert.equal(tail[1],'C8');assert.equal(tail[3],'X3');assert.equal(tail[4],'P2');assert(!tail.includes('M5'));assert(!tail.includes('X2'));
 }
 // Sai/bỏ tại chính vị trí thử thách không giúp né kỹ năng; replay tính đủ phạt.
 for(let tier=2;tier<=5;tier++){
  const t={seed:578,sprintTier:tier,masteryVersion:MASTERY_VERSION},run=createRun(t.seed,'sprint',tier),log:RunResult['log']=[];let at=0,skips=0,wrongs=0;
  while(run.correct<20){
   if(isMasterySlot(tier,run.correct)){
    const skill=run.question.skill;let q=run.question;at+=100;skipQuestion(run);skips++;log.push({q:q.text,typed:-1,correct:false,skipped:true,ms:100,t:at+run.penalty});assert.equal(run.question.skill,skill);
    q=run.question;at+=100;applyAnswer(run,String(q.answer+1),100);wrongs++;log.push({q:q.text,typed:q.answer+1,correct:false,ms:100,t:at+run.penalty});assert.equal(run.question.skill,skill);
   }
   const q=run.question;at+=100;applyAnswer(run,String(q.answer),100);log.push({q:q.text,typed:q.answer,correct:true,ms:100,t:at+run.penalty});
  }
  const replay=verifyRun({...result(t),durationMs:at+run.penalty,log});assert.equal(replay.correct,20);assert.equal(replay.skipped,skips);assert.equal(replay.wrong,wrongs);assert.equal(replay.penalty,skips*3000+wrongs*2000);
 }
 // Ván v1 còn trong hàng đợi vẫn chấm đúng đề cũ; không mở bậc bằng lượt cũ.
 for(const version of [LEGACY_MASTERY_VERSION,PREVIOUS_MASTERY_VERSION])for(let tier=1;tier<=5;tier++){const t={seed:1123,sprintTier:tier,masteryVersion:version};assert.equal(verifyRun(result(t,true)).correct,20);}
 // Migration giữ bậc/hoàn thành/kỷ lục cũ; lượt đạt, PB và hoàn thành v2 tách riêng.
 const migration=new DatabaseSync(':memory:');
 migration.exec("CREATE TABLE sprint_mastery_state(owner TEXT PRIMARY KEY,tier INTEGER NOT NULL DEFAULT 1,completed INTEGER NOT NULL DEFAULT 0);INSERT INTO sprint_mastery_state VALUES('old',5,1),('partial',2,0)");
 initSprintMastery(migration);initSprintMastery(migration);
 migration.prepare("INSERT INTO sprint_mastery_attempts(ticket,owner,tier,version,issued,activated,duration,passed,status) VALUES(?,?,?,?,?,?,?,?,?)").run('old-best','old',5,LEGACY_MASTERY_VERSION,1,1,44000,1,'finished');
 let migrated=masteryState(migration,'old');assert.equal(migrated.tier,5);assert.equal(migrated.completed,false);assert.equal(migrated.previousCompleted,true);assert.equal(migrated.previousBest!['5'],44000);assert.equal(migrated.best['5'],undefined);assert.equal(migrated.passes,0);
 for(const owner of ['old','partial']){reserveMastery(migration,owner,owner+'legacy',10,LEGACY_MASTERY_VERSION);finishMastery(migration,owner+'legacy',1000);assert.equal(masteryState(migration,owner).passes,0);}
 // Đúng ngưỡng đạt, vượt một mili giây không đạt, riêng từng bậc.
 assert.deepEqual(SPRINT_TIERS.map(x=>[x.core,x.seconds]),[[20,45],[15,49],[12,53],[9,55],[6,60]]);
 for(let tier=1;tier<=5;tier++){
  const owner='threshold'+tier;migration.prepare('INSERT INTO sprint_mastery_state(owner,tier) VALUES(?,?)').run(owner,tier);
  reserveMastery(migration,owner,owner+'a',100);assert.equal(finishMastery(migration,owner+'a',tierConfig(tier).seconds*1000+1)!.passed,false);
  reserveMastery(migration,owner,owner+'b',200);assert.equal(finishMastery(migration,owner+'b',tierConfig(tier).seconds*1000)!.passed,true);assert.equal(masteryState(migration,owner).tier,tier);
  reserveMastery(migration,owner,owner+'c',300);const receipt=finishMastery(migration,owner+'c',tierConfig(tier).seconds*1000)!;assert.equal(receipt.state.tier,Math.min(5,tier+1));assert.equal(receipt.completedNow,tier===5);
 }
 reserveMastery(migration,'old','new5a',400);finishMastery(migration,'new5a',59000);assert.equal(masteryState(migration,'old').completed,false);
 reserveMastery(migration,'old','new5b',500);finishMastery(migration,'new5b',59000);migrated=masteryState(migration,'old');assert.equal(migrated.completed,true);assert.equal(migrated.previousCompleted,true);
 claimMastery(migration,'old','account');migrated=masteryState(migration,'account');assert.equal(migrated.tier,5);assert.equal(migrated.completed,true);assert.equal(migrated.previousCompleted,true);assert.equal(migrated.previousBest!['5'],1000);assert.equal(migrated.best['5'],59000);
 initSprintMastery(migration);assert.equal(masteryState(migration,'threshold5').previousCompleted,false,'không tạo thành tích v1 cho người chỉ hoàn thành v2');migration.close();
 // Người đã chinh phục v2 khó hơn vẫn giữ thành tích; PB v2 không trộn đề v3.
 const archive=new DatabaseSync(':memory:');initSprintMastery(archive);
 archive.prepare('INSERT INTO sprint_mastery_state(owner,tier,completed) VALUES(?,5,1)').run('v2winner');
 archive.prepare('INSERT INTO sprint_mastery_completions(owner,version) VALUES(?,?)').run('v2winner',PREVIOUS_MASTERY_VERSION);
 archive.prepare("INSERT INTO sprint_mastery_attempts(ticket,owner,tier,version,issued,activated,duration,passed,status) VALUES('v1record','v2winner',5,?,1,1,1000,1,'finished')").run(LEGACY_MASTERY_VERSION);
 archive.prepare("INSERT INTO sprint_mastery_attempts(ticket,owner,tier,version,issued,activated,duration,passed,status) VALUES('v2record','v2winner',5,?,1,1,53000,1,'finished')").run(PREVIOUS_MASTERY_VERSION);
 const preserved=masteryState(archive,'v2winner');assert.equal(preserved.completed,true);assert.equal(preserved.tier,5);assert.equal(preserved.passes,0);assert.equal(preserved.best['5'],undefined);assert.equal(preserved.previousBest!['5'],53000);
 claimMastery(archive,'v2winner','v2account');assert.equal(masteryState(archive,'v2account').completed,true);archive.close();
 const a=new Browser(),other=new Browser();let t=await start(a);assert.equal(t.sprintTier,1);assert.equal(t.ranked,true);
 assert.equal((await other.call('sprint-mastery-activate',{ticket:t.id})).status,400);
 let out=await finish(a,t);assert.equal(out.mastery.state.passes,1);assert.equal(out.mastery.state.tier,1);
 const duplicate=await finish(a,t);assert.equal(duplicate.mastery.state.passes,1);assert.equal(duplicate.mastery.promoted,false);
 // Màn chuẩn bị không tính một lượt. Ván bỏ sau đếm ngược tính là chưa đạt trong cửa sổ 3 lượt.
 const reserved=await start(a);assert.equal((await a.call('sprint-mastery')).data.attempts,1);
 const abandoned=await start(a);await a.call('sprint-mastery-activate',{ticket:abandoned.id});
 t=await start(a);out=await finish(a,t);assert.equal(out.mastery.state.tier,2,'đạt, bỏ, đạt vẫn là hai trong ba');assert.equal(out.mastery.promoted,true);
 t=await start(a);assert.equal(t.sprintTier,2);assert.equal(t.ranked,false);
 const forged=result(t);forged.sprintTier=1;assert.equal((await a.call('runs',{ticket:t.id,result:forged})).status,400);
 out=await finish(a,t);assert.equal(out.mastery.state.passes,1);
 const reg=await a.call('register',{username:'mastery_a',password:'test-password-123',email:'mastery@example.com',name:'Thử bậc'});assert.equal(reg.status,200,JSON.stringify(reg.data));assert.equal((await a.call('sprint-mastery')).data.tier,2);assert.equal((await a.call('sprint-mastery')).data.passes,1);
 // Lượt cấp trước đăng ký vẫn thuộc người đó và không được đổi bậc.
 const late=await a.call('runs',{ticket:reserved.id,result:result(reserved)});assert.equal(late.status,200);assert.equal((await a.call('sprint-mastery')).data.tier,2);
 const uid=reg.data.user.id;const boardBefore=(await a.call('leaderboard?mode=sprint')).data.me.value;const nqBefore=(await a.call('me')).data.rating.n;
 for(let tier=2;tier<=5;tier++){const state=(await a.call('sprint-mastery')).data;const needed=2-state.passes;for(let i=0;i<needed;i++){t=await start(a);assert.equal(t.sprintTier,tier);out=await finish(a,t);}assert.equal(out.mastery.state.tier,Math.min(5,tier+1));}
 assert.equal(out.mastery.completedNow,true);assert.equal((await a.call('sprint-mastery')).data.completed,true);
 assert.equal((await a.call('leaderboard?mode=sprint')).data.me.value,boardBefore,'bậc cao không trộn bảng');assert.equal((await a.call('me')).data.rating.n,nqBefore,'không cộng NQ bậc cao');
 assert.equal((await other.call('sprint-mastery')).data.tier,1);
 const legacyTicket=(await a.call('start',{mode:'sprint',masteryVersion:LEGACY_MASTERY_VERSION})).data;assert.equal(legacyTicket.masteryVersion,LEGACY_MASTERY_VERSION);for(const table of ['tickets','guest_tickets'])db.prepare(`UPDATE ${table} SET started=? WHERE id=?`).run(Date.now()-100000,legacyTicket.id);assert.equal((await a.call('runs',{ticket:legacyTicket.id,result:result(legacyTicket)})).status,200);
 const classic=(await a.call('start',{mode:'sprint',challengeSeed:123})).data;assert.equal(classic.mastery,undefined);assert.equal(classic.ranked,false);
 // Báo cáo dùng lịch sử đầy đủ trước khi lọc ngày, tách lần đầu chơi và lần đầu hoàn thành.
 const baseAt=Date.parse('2026-10-01T00:00:00+07:00');db.prepare("DELETE FROM sprint_mastery_meta WHERE key='rollout'").run();
 const ev=(type:string,play:string,occurred:number,data:any={})=>({type,play,occurred,session:'s',mode:'sprint',data,visitor:'v'});
 const p={visitor:'v',events:[ev('start','a',baseAt),ev('first_input','a',baseAt+1),ev('quit','a',baseAt+2000,{ms:2000}),ev('start','b',baseAt+3000),ev('first_input','b',baseAt+3001),ev('finish','b',baseAt+13000,{ms:10000,resultValue:14000,activeMs:9000})]};
 let report=sprintMasteryReport(db,[p],0,baseAt+10*86400000);assert.equal(report.first.firstFinished,0);assert.equal(report.first.firstQuit,1);assert.equal(report.first.firstCompletion.meanMs,14000);assert.equal(report.first.attemptsToFirstCompletion.meanMs,2);assert.equal(report.periods[0].plays,2,'chưa rollout vẫn có baseline');assert.equal(report.periods[1].plays,0);
 report=sprintMasteryReport(db,[p],baseAt+2500,baseAt+10*86400000);assert.equal(report.first.devices,0,'lọc ngày không đổi ván thứ hai thành ván đầu');
 const firstDone={visitor:'w',events:[...p.events.slice(3).map(e=>({...e,visitor:'w'}))]};report=sprintMasteryReport(db,[firstDone],0,baseAt+10*86400000);assert.equal(report.first.scored.meanMs,14000);assert.equal(report.first.wall.meanMs,10000);assert.equal(report.first.thresholds[0].met,1);
 // Hai báo cáo giữ mốc, bậc, thời gian dạng câu và mẫu số phiên bản riêng.
 db.prepare("INSERT INTO sprint_mastery_meta(key,value) VALUES('rollout',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(String(baseAt+10000));
 db.prepare('INSERT INTO sprint_mastery_meta(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run('rollout:'+MASTERY_VERSION,String(baseAt+20000));
 db.prepare('INSERT INTO sprint_mastery_meta(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run('rollout:'+PREVIOUS_MASTERY_VERSION,String(baseAt+16000));
 const mixed={visitor:'mix',events:[
  ev('start','old',baseAt+11000,{masteryVersion:LEGACY_MASTERY_VERSION,sprintTier:2}),ev('first_input','old',baseAt+11001),ev('finish','old',baseAt+15000,{ms:4000,activeMs:4000,resultValue:4000,questions:[{n:1,skill:'C6',ms:1000,outcome:'correct'}]}),
  ev('start','v2',baseAt+16000,{masteryVersion:PREVIOUS_MASTERY_VERSION,sprintTier:2}),ev('first_input','v2',baseAt+16001),ev('finish','v2',baseAt+19000,{ms:3000,activeMs:3000,resultValue:3000,questions:[{n:1,skill:'C6',ms:1500,outcome:'correct'}]}),
  ev('start','new',baseAt+21000,{masteryVersion:MASTERY_VERSION,sprintTier:2}),ev('first_input','new',baseAt+21001),ev('quit','new',baseAt+25000,{reason:'restart',ms:4000,activeMs:4000,questions:[{n:1,skill:'C6',ms:2000,outcome:'correct'}]})
 ].map(e=>({...e,visitor:'mix'}))};
 const versions=sprintMasteryReport(db,[mixed],0,baseAt+10*86400000);
 assert.equal(versions.version,LEGACY_MASTERY_VERSION);assert.equal(versions.tiers[1].starts,1);assert.equal(versions.skills[0].correct.p50Ms,1000);
 assert.equal(versions.adjustment.version,MASTERY_VERSION);assert.equal(versions.adjustment.rollout,baseAt+20000);assert.equal(versions.adjustment.tiers[1].starts,1);assert.equal(versions.adjustment.tiers[1].restarted,1);assert.equal(versions.adjustment.skills[0].correct.p50Ms,2000);
 assert.equal(versions.calibration.version,PREVIOUS_MASTERY_VERSION);assert.equal(versions.calibration.tiers[1].starts,1);assert.equal(versions.calibration.skills[0].correct.p50Ms,1500);assert.equal(versions.adjustment.periods[0].plays,2);assert.equal(versions.adjustment.periods[1].plays,1);assert.deepEqual(versions.adjustment.first.thresholds.map(x=>x.seconds),[45,49,53,55,60]);
 console.log('✓ 5 bậc: cấu trúc 15/12/9/6, mốc 45/49/53/55/60, migration v1/v2→v3, replay v1/v2, PB/hoàn thành tách phiên bản, replay sai, giữ bậc 1, hai trong ba, bỏ dở, chống giả bậc, idempotent, khách→tài khoản, cô lập bảng/NQ, baseline và ván đầu');
}finally{http.closeAllConnections();await new Promise<void>(ok=>http.close(()=>ok()));db.close();rmSync(dir,{recursive:true,force:true});}
