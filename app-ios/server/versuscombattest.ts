import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {newCombat,stepCombat,tickCombat,energyGain} from '../src/engine/versusCombat';
import {createRun,applyAnswer,skipQuestion} from '../src/engine/run';
import {initVersusHistory,recordVersusMatch,readVersusHistory} from './versusHistory';
import {assignVersus,isVersusPreviewOwner,initVersusExperiment,recordVersusObservation} from './versusExperiment';
import {versusMetrics} from './versusMetrics';
import {initResearch,ingestEvents} from './research';
import {randomBytes} from 'node:crypto';
import {combatImpactText} from '../src/engine/combatFeedback';
assert.deepEqual([1,4,5,9,10,14,15,99].map(energyGain),[30,30,45,45,70,70,100,100]);
let s=newCombat();s.players[0].hp=20;s.players[0].energy=90;
let e=stepCombat(s,1000,[{i:0,ok:true,combo:5}]);assert.equal(s.players[0].hp,28);assert.equal(s.players[0].energy,35);assert.equal(s.players[1].hp,92);assert.equal(e[0].heal,8);
assert.equal(e[0].damage,8);assert.equal(combatImpactText(e,0,28,92),'Đánh −8 máu · Đối thủ còn 92/100\nHồi +8 máu · Bạn có 28/100');assert.equal(combatImpactText(e,1,92,28),'Bị đánh −8 máu · Bạn còn 92/100');
const nearKo=newCombat();nearKo.players[1].hp=2;nearKo.players[0].energy=90;const koEvent=stepCombat(nearKo,1,[{i:0,ok:true,combo:1}]);assert.equal(koEvent[0].damage,2);assert.equal(combatImpactText(koEvent,0,100,0),'Đánh −2 máu · Đối thủ còn 0/100','Chữ KO lấy sát thương thực, không báo quá máu còn lại');assert.equal(combatImpactText(koEvent,-1,100,0),'');
stepCombat(s,2000,[{i:0,ok:false,combo:0}]);assert.equal(s.players[0].hp,24);assert.equal(s.players[0].energy,25);
s=newCombat();s.players[0].hp=4;s.players[0].energy=30;s.players[1].energy=30;
stepCombat(s,1000,[{i:0,ok:true,combo:15},{i:1,ok:true,combo:15}]);assert.equal(s.players[0].hp,4);assert.equal(s.players[1].hp,92);assert(!s.over);
s=newCombat();s.players.forEach(p=>p.hp=4);stepCombat(s,0,[{i:0,ok:false,combo:0},{i:1,ok:false,combo:0}]);assert(s.over);assert.equal(s.winner,null);assert.deepEqual(stepCombat(s,1,[{i:0,ok:true,combo:5}]),[]);
s=newCombat();s.players[0].hp=20;tickCombat(s,180000);assert.equal(s.over,false);assert.equal(s.players[0].dangerMs,180000);stepCombat(s,180001,[{i:0,ok:true,combo:5}]);assert.equal(s.players[0].escapes,1);
for(let seed=1;seed<=200;seed++){
 const a=createRun(seed,'versus',1,undefined,'vs6'),b=createRun(seed,'versus',1,undefined,'vs7');
 for(let n=0;n<80;n++){
  assert.deepEqual(a.question,b.question);assert.deepEqual(a.pacing,b.pacing);
  if(n%13===7){skipQuestion(a);skipQuestion(b);}else{const value=n%11===5?'999999':String(a.question.answer);applyAnswer(a,value,1100);applyAnswer(b,value,1100);}
 }
}
let arms=new Set<string>();for(let n=0;n<100;n++){const owners=['u:a','u:'+n];const result=assignVersus(owners,['vs7','vs7']);arms.add(result.arm);assert.deepEqual(assignVersus(owners.reverse(),['vs7','vs7']),result);}
assert.equal(arms.size,2);assert.equal(assignVersus(['u:a','u:b'],['vs6','vs7']).arm,'legacy');assert.equal(assignVersus([null,null],['vs7','vs7']).arm,'unassigned');
assert.deepEqual(assignVersus(['u:a',null],['vs7','vs7'],true),{rules:'vs7',arm:'preview'});
assert.deepEqual(assignVersus(['u:a','u:b'],['vs7','vs6'],true),{rules:'vs6',arm:'legacy'},'Không ép luật mới cho client cũ');
const db=new DatabaseSync(':memory:');initVersusHistory(db);initVersusExperiment(db);
db.exec("CREATE TABLE users(id TEXT PRIMARY KEY,username TEXT,name TEXT);INSERT INTO users VALUES('owner','huydepzai','Tên bất kỳ'),('other','other','huydepzai');INSERT INTO versus_aliases VALUES('g:claimed','u:owner')");
assert(isVersusPreviewOwner(db,'u:owner'));assert(isVersusPreviewOwner(db,'g:claimed'));assert(!isVersusPreviewOwner(db,'u:other'),'Tên hiển thị không được chọn nhánh');assert(!isVersusPreviewOwner(db,'g:huydepzai'));assert(!isVersusPreviewOwner(db,null));assert(!isVersusPreviewOwner(db,'u:missing'));
const players:[any,any]=[{id:'a',owner:'u:a',name:'A'},{id:'b',owner:'u:b',name:'B'}];
recordVersusMatch(db,{id:'one',players,winner:'a',cause:'finish',durationMs:30000,rules:'vs6'});
const draw=recordVersusMatch(db,{id:'draw',players,winner:'',cause:'finish',durationMs:50000,rules:'vs7'})!;
assert.equal(draw.headline.id,'draw');assert.deepEqual(draw.history.players.map(p=>p.wins),[1,0]);assert.equal(draw.history.rows[0].winner,null);
recordVersusMatch(db,{id:'draw',players,winner:'',cause:'finish',durationMs:50000,rules:'vs7'});assert.equal(readVersusHistory(db,draw.history.pairId,'u:a').total,2);
const date=Date.parse('2026-10-16T10:00:00+07:00'),day=86400000,events:any[]=[];
function event(type:string,play:string,at:number,data:any={}){events.push({type,play,visitor:'v',session:'session',mode:'versus',occurred:at,source:{source:'direct'},device:'desktop',data:{rules:'vs7',schema:'engagement-v1',versusMeasure:'versus-combat-v1',versusArm:'combat',...data}});}
event('start','one',date);event('first_input','one',date+100);event('finish','one',date+30000,{ms:30000,activeMs:30000,inputActiveMs:29000,maxCombo:16});event('result_view','one',date+31000);event('result_action','one',date+32000,{action:'ready'});event('start','two',date+33000);event('first_input','two',date+34000);event('quit','two',date+40000,{activeMs:7000,inputActiveMs:6000});
event('start','return',date+day);event('first_input','return',date+day+100);
const p={visitor:'v',first:date-day,events};
let report=versusMetrics(db,[p],date,date+day+40000);let g=report.groups.find(g=>g.arm==='combat')!;
assert.equal(g.replayEligible,1);assert.equal(g.replayed,1);assert.equal(g.d1Eligible,0);assert.equal(g.retentionPendingD1,1);
report=versusMetrics(db,[p],date,date+day*2);g=report.groups.find(g=>g.arm==='combat')!;assert.equal(g.d1Eligible,1);assert.equal(g.d1Returned,1);assert.equal(g.d7Eligible,0);assert.equal(g.quit,1);assert.equal(g.combo15,1);assert.equal(g.missingInputTime,1);
assert.equal(versusMetrics(db,[p],date,date+day*2,{device:'mobile'}).groups.find(g=>g.arm==='combat')!.devices,0);
assert.equal(versusMetrics(db,[p],date+1,date+day*2).groups.find(g=>g.arm==='combat')!.d1Eligible,0,'Không đổi mốc tiếp xúc thành ván thứ hai khi lọc ngày');
const previewPerson={...p,visitor:'preview-device',events:events.map(e=>({...e,data:{...e.data,versusArm:'preview'}}))};
const previewReport=versusMetrics(db,[p,previewPerson],date,date+day*2);
assert.equal(previewReport.groups.find(g=>g.arm==='combat')!.devices,1);assert.equal(previewReport.groups.find(g=>g.arm==='combat')!.d1Eligible,1);assert.equal(previewReport.groups.find(g=>g.arm==='preview')!.devices,1);assert.equal(previewReport.groups.find(g=>g.arm==='preview')!.d1Eligible,1,'Preview có mẫu riêng, không cộng vào B');
const mixedPerson={...p,events:events.map(e=>({...e,data:{...e.data,versusArm:e.play==='one'?'preview':'combat'}}))};
const mixedReport=versusMetrics(db,[mixedPerson],date,date+day*2);assert.equal(mixedReport.groups.find(g=>g.arm==='combat')!.mixedDevices,1);assert.equal(mixedReport.groups.find(g=>g.arm==='combat')!.d1Eligible,0,'Không biến người preview thành cohort B mới');assert.equal(mixedReport.groups.find(g=>g.arm==='preview')!.d1Eligible,1);
recordVersusObservation(db,{id:'x',started:date,rules:'vs7',arm:'combat',cause:'finish',duration:30000,players:[]});recordVersusObservation(db,{id:'x',started:date,rules:'vs7',arm:'combat',cause:'finish',duration:30000,players:[]});assert.equal(db.prepare('SELECT COUNT(*) n FROM versus_observations').get()!.n,1);
const ingestDb=new DatabaseSync(':memory:');ingestDb.exec('CREATE TABLE events(visitor TEXT,user_id TEXT,type TEXT,mode TEXT,created INTEGER,device TEXT,ms INTEGER,score INTEGER,correct INTEGER,floor INTEGER,level INTEGER,wrong INTEGER)');initResearch(ingestDb);
const id=()=>randomBytes(16).toString('hex'),visitor=id(),play=id(),now=Date.now();
const ingested={event:id(),visitor,session:id(),play,type:'finish',mode:'versus',occurred:now,version:'distribution-v1',account:null,source:{},device:'desktop',data:{schema:'engagement-v1',app:'2026-10-16-versus-combat',rules:'vs7',versusMeasure:'versus-combat-v1',versusArm:'combat',versusMatch:'12345678-1234-1234-1234-123456789abc',versusDamage:100,versusHealed:16,versusHp:20,versusSelfDamage:8,versusEscapes:1,versusDeficit:44,versusDangerMs:1200}};
ingestEvents(ingestDb,[ingested],null,now);ingestEvents(ingestDb,[ingested],null,now);
const stored=JSON.parse(String(ingestDb.prepare('SELECT data FROM research_events').get()!.data));assert.equal(stored.versusArm,'combat');assert.equal(stored.versusHealed,16);assert.equal(stored.versusMatch,ingested.data.versusMatch);assert.equal(stored.app,ingested.data.app);assert.equal(ingestDb.prepare('SELECT COUNT(*) n FROM research_events').get()!.n,1);
ingestEvents(ingestDb,[{...ingested,event:id(),play:id(),data:{...ingested.data,versusArm:'preview'}}],null,now);assert.equal(ingestDb.prepare("SELECT COUNT(*) n FROM research_events WHERE json_extract(data,'$.versusArm')='preview'").get()!.n,1,'Ingestion giữ nhãn preview');
ingestDb.close();db.close();console.log('✓ vs7: chiến đấu, hồi/KO đồng thời, đề vs6 khớp16.000 bước, A/B ổn định, hòa không cộng thắng, mẫu số chơi tiếp/D1/D7, ingestion và dữ liệu thiếu');
