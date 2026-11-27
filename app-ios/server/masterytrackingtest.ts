import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes} from 'node:crypto';
import {initResearch,ingestEvents,researchReport} from './research';
import {sprintMasteryReport} from './sprintMasteryReport';
import {MASTERY_VERSION} from '../src/engine/sprintMastery';
import {activateMastery,reserveMastery,finishMastery,masteryReceipt} from './sprintMastery';
import {PlayClock} from '../src/engine/playClock';
import {APP_VERSION,ENGAGEMENT_VERSION} from '../src/engine/engagement';
const id=()=>randomBytes(16).toString('hex'),day=86400000,at=Date.parse('2026-10-10T10:00:00+07:00'),until=at+10*day;
function setup(){const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE events(visitor TEXT,user_id TEXT,type TEXT,mode TEXT,created INTEGER,device TEXT,ms INTEGER,score INTEGER,correct INTEGER,floor INTEGER,level INTEGER,wrong INTEGER)');initResearch(db);for(const key of ['rollout','rollout:'+MASTERY_VERSION])db.prepare('INSERT INTO sprint_mastery_meta VALUES(?,?)').run(key,String(at));return db;}
function event(db:DatabaseSync,visitor:string,type:string,time:number,play:string|null=null,mode:string|null=null,data:any={},session=id()){
 ingestEvents(db,[{event:id(),visitor,session,play,type,mode,occurred:time,version:'distribution-v1',source:{},device:'mobile',data:{schema:ENGAGEMENT_VERSION,app:APP_VERSION,...data}}],null,time);
}
function play(db:DatabaseSync,visitor:string,time:number,mode='sprint',data:any={}){const p=id(),s=id();event(db,visitor,'start',time,p,mode,data,s);event(db,visitor,'first_input',time+1,p,mode,data,s);event(db,visitor,'finish',time+30000,p,mode,{...data,ms:30000,activeMs:30000,resultValue:30000,correct:20},s);event(db,visitor,'result_view',time+30001,p,mode,data,s);return p;}
const mastery={masteryVersion:MASTERY_VERSION,sprintTier:1};
const results:any={scope:'Kiểm tra code và dữ liệu giả lập trong SQLite tạm; không phải dữ liệu production',findings:[]};
{
 const db=setup(),v=id();play(db,v,at,'sprint',mastery);play(db,v,at+day,'blitz');
 const report=researchReport(db,0,until).sprintMastery.adjustment!;const after=report.periods.find(x=>x.period==='after')!;
 assert.equal(after.d1Returned,0);assert.equal(after.gameRetention.d1Returned,1);
 results.findings.push({id:'retention_is_any_mode',scenario:'Ngày 0 chỉ chơi Nước Rút; D1 chỉ chơi Cháy Não',reportedD1Returned:after.d1Returned,actualSprintD1Returned:0});db.close();
}
{
 const db=setup(),v=id();event(db,v,'visit',at-10*day);play(db,v,at-9*day);play(db,v,at,'sprint',mastery);play(db,v,at+day,'sprint',mastery);
 const filtered=researchReport(db,at-1,until).sprintMastery.adjustment!;
 const events=(db.prepare('SELECT * FROM research_events ORDER BY occurred,event').all() as any[]).map(e=>({...e,data:JSON.parse(e.data),source:JSON.parse(e.source)}));
 const complete=sprintMasteryReport(db,[{visitor:v,first:at-10*day,events}],at-1,until).adjustment!;
 assert.equal(filtered.tiers[0].starts,2);assert.equal(filtered.paired.eligible,1);assert.equal(complete.tiers[0].starts,2);assert.equal(complete.paired.eligible,1);
 results.findings.push({id:'date_filter_drops_existing_players',scenario:'Người đến từ 10 ngày trước, chơi mastery trong khoảng lọc',actualMasteryStarts:2,reportedStartsViaAdminRoute:filtered.tiers[0].starts,pairedViaAdminRoute:filtered.paired,pairedWithFullHistory:complete.paired});db.close();
}
{
 const db=setup();play(db,id(),at,'sprint',mastery);play(db,id(),at+100000,'sprint');
 const after=researchReport(db,0,until).sprintMastery.adjustment!.periods.find(x=>x.period==='after')!;
 assert.equal(after.plays,1);assert.equal(after.legacyAfter,1);
 results.findings.push({id:'post_rollout_includes_unlabelled_runs',scenario:'Sau rollout có 1 ván mastery và 1 ván không nhãn mastery',reportedAfterPlays:after.plays,actualLabelledMasteryPlays:1,unlabelledIncluded:after.legacyAfter});db.close();
}
{
 const db=setup(),v=id();const first=play(db,v,at,'sprint',mastery);play(db,v,at+2*day,'sprint',{...mastery,previousPlay:first});
 const after=researchReport(db,0,until).sprintMastery.adjustment!.periods.find(x=>x.period==='after')!;
 assert.equal(after.replayed,0);
 results.findings.push({id:'replay_has_no_time_or_session_limit',scenario:'Ván tiếp theo sau 2 ngày, khác phiên, vẫn nối previousPlay',reportedReplayed:after.replayed,actualImmediateReplay:0});db.close();
}
{
 const db=setup(),v=id();event(db,v,'start',at,id(),'sprint',{...mastery,app:'2026-10-16-mastery-v3'});
 const data=JSON.parse((db.prepare('SELECT data FROM research_events').get() as any).data);assert.equal(data.app,'2026-10-16-mastery-v3');
 results.findings.push({id:'previous_app_tag_not_preserved_at_ingest',inputApp:'2026-10-16-mastery-v3',storedApp:data.app??null,masteryVersionPreserved:data.masteryVersion});db.close();
}
console.log('✓ Năm tình huống từng sai: retention đúng chế độ, giữ người cũ khi lọc ngày, loại ván khác nhãn, replay ≤30s và giữ nhãn app cũ');
{
 const db=setup(),v=id(),sid=id();play(db,v,at,'sprint',mastery);
 const first=(db.prepare("SELECT play FROM research_events WHERE type='start'").get() as any).play;
 // Hai ván cùng phiên để kiểm tra chơi tiếp thật.
 db.prepare('UPDATE research_events SET session=? WHERE play=?').run(sid,first);
 const second=play(db,v,at+40000,'sprint',mastery);db.prepare('UPDATE research_events SET session=? WHERE play=?').run(sid,second);
 const j=researchReport(db,0,until).sprintMastery.adjustment;
 assert.equal(j.periods[1].replayed,1);
 assert.equal(researchReport(db,0,at+50000).sprintMastery.adjustment.periods[1].replayEligible,0);
 assert.equal(researchReport(db,0,at+day+100000).sprintMastery.adjustment.periods[1].d1Eligible,0);
 assert.equal(researchReport(db,0,until,false,{mode:'blitz'}).sprintMastery.adjustment.periods[1].plays,0);
 assert.equal(researchReport(db,0,until,false,{device:'desktop'}).sprintMastery.adjustment.periods[1].plays,0);
 const week=j.periods[1].week;assert.equal(week.eligible,1);assert.equal(week.time.meanMs,60000);assert.equal(week.plays.meanMs,2);assert.equal(week.inputTime.n,0);
 assert.equal(researchReport(db,at+100,until).sprintMastery.adjustment.paired.exposed,0,'không đặt lại mốc tiếp xúc lần đầu');db.close();
}
console.log('✓ Replay thật và mẫu chờ 30s/D1, bộ lọc, cửa sổ tuần và lịch sử thời gian chưa đo');
{
 const clock=new PlayClock(0,true);clock.sample(10000,true);assert.equal(clock.visibleMs,10000);assert.equal(clock.inputMs,0);
 clock.interact(10000,true);clock.sample(50000,true);assert.equal(clock.visibleMs,50000);assert.equal(clock.inputMs,30000);
 clock.interact(50000,true);clock.sample(55000,false);clock.sample(100000,true);assert.equal(clock.visibleMs,55000);assert.equal(clock.inputMs,35000);
 clock.sample(110000,true);assert.equal(clock.inputMs,35000);clock.interact(110000,true);clock.sample(111000,true);assert.equal(clock.inputMs,36000);
}
console.log('✓ Đồng hồ thao tác chặn idle sau 30s, tách thời gian hiện và không tính tab ẩn');
{
 const db=setup(),owner='g:test',ticket=id();reserveMastery(db,owner,ticket,at);activateMastery(db,ticket,owner,at+10);activateMastery(db,ticket,owner,at+20);
 const first=finishMastery(db,ticket,30000,at+30000)!;assert.equal(first.observation!.before!.passes,0);assert.equal(first.observation!.after.passes,1);
 const v=id(),one=play(db,v,at,'sprint',{...mastery,masteryTicket:ticket});
 event(db,v,'mastery_view',at+31000,one,'sprint',{...mastery,masteryTicket:ticket,masteryMeasure:'mastery-measure-v1',masteryVerified:0,origin:'result',masteryPasses:0});
 event(db,v,'mastery_view',at+32000,one,'sprint',{...mastery,masteryTicket:ticket,masteryMeasure:'mastery-measure-v1',masteryVerified:1,origin:'result',masteryPasses:1});
 const ticket2=id();reserveMastery(db,owner,ticket2,at+40000);activateMastery(db,ticket2,owner,at+40010);const second=finishMastery(db,ticket2,30000,at+70000)!;
 assert.equal(second.promoted,true);assert.equal(second.observation!.before!.passes,1);assert.equal(second.observation!.after.tier,2);
 play(db,v,at+40000,'sprint',{...mastery,masteryTicket:ticket2});play(db,v,at+80000,'sprint',{...mastery,sprintTier:2});
 const j=researchReport(db,0,until).sprintMastery.adjustment;
 assert.equal(j.milestones.find(x=>x.kind==='one_pass')!.devices,1);assert.equal(j.milestones.find(x=>x.kind==='viewed_one_pass')!.devices,1);assert.equal(j.milestones.find(x=>x.kind==='promoted')!.nextTierWithin7,1);assert.equal(j.tiers[0].triedNext,1);
 const again=masteryReceipt(db,ticket)!;assert.equal(again.state.tier,2);assert.deepEqual(again.observation,first.observation);assert.equal(masteryReceipt(db,ticket2)!.promoted,false);
 const past=researchReport(db,0,at+65000).sprintMastery.adjustment;assert.equal(past.tiers[0].verifiedPromoted,0);
 db.prepare("INSERT INTO sprint_mastery_attempts(ticket,owner,tier,version,issued,activated,duration,passed,status) VALUES('old','g:old',1,?,1,1,30000,1,'finished')").run(MASTERY_VERSION);
 const row=db.prepare("SELECT before_state,after_state,finished_at FROM sprint_mastery_attempts WHERE ticket='old'").get() as any;assert.deepEqual([row.before_state,row.after_state,row.finished_at],[null,null,null]);db.close();
}
console.log('✓ Snapshot trước/sau bất biến khi retry, 1/2→lên bậc→thử bậc mới, đã thấy/chưa thấy, không đọc tương lai và không bịa lịch sử');

{
 const db=setup(),v=id();event(db,v,'visit',at-1000);event(db,v,'start',at,id(),'sprint',mastery);
 play(db,v,at+100000,'sprint',mastery);play(db,v,at+day,'sprint',mastery);
 const a=researchReport(db,0,until).sprintMastery.adjustment.periods[1];
 assert.equal(a.sprintRetention.devices,1);assert.equal(a.sprintRetention.d1Returned,1);db.close();
}
{
 const db=setup(),v=id();play(db,v,at,'sprint',mastery);
 const p=id(),s=id(),edge=at+7*day;
 event(db,v,'start',edge-5000,p,'sprint',mastery,s);event(db,v,'first_input',edge-4999,p,'sprint',mastery,s);
 event(db,v,'heartbeat',edge-1,p,'sprint',{...mastery,activeMs:4000},s);
 event(db,v,'finish',edge+5000,p,'sprint',{...mastery,activeMs:10000,correct:20,ms:10000},s);
 const w=researchReport(db,0,until).sprintMastery.adjustment.periods[1].week;
 assert.equal(w.time.meanMs,34000);assert.equal(w.finished.meanMs,1);db.close();
}
console.log('✓ Người bỏ ván chưa nhập vẫn vào cohort khi chơi thật, cửa sổ 7 ngày không đọc kết quả/thời gian sau mép phải');
