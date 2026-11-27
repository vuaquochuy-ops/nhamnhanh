import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {initVersusHistory,claimVersusGuest,recordVersusMatch,issueVersusCredential,consumeVersusIdentity} from './versusHistory';
import {initVersusExperiment,recordVersusObservation} from './versusExperiment';
import {initPairStudy,bindStudyDevice,enrollPair,startStudyMatch,inputStudyMatch,endStudyMatch,closeStudyEncounter,recoverPairStudy,retirePairStudy,studyStoppedAt,startMainStudy,deleteStudyIdentity,DAY,WINDOW,PAIR_STUDY} from './versusPairStudy';
import {pairStudyReport,sampleRatio} from './versusPairReport';
import {VERSUS_PAIR_ADMIN_SCRIPT} from './versusPairAdmin';
import {assignVersus} from './versusExperiment';
const base=Date.parse('2026-10-01T08:00:00+07:00');
function database(){const db=new DatabaseSync(':memory:');initVersusHistory(db);initVersusExperiment(db);db.exec('CREATE TABLE research_flags(identity TEXT PRIMARY KEY,is_test INTEGER,note TEXT,updated INTEGER)');initPairStudy(db,base);return db;}
const id=(n:number)=>n.toString(16).padStart(32,'0');
let serial=0;
function players(db:DatabaseSync,a:string,b:string){return [a,b].map(owner=>{const visitor=id(++serial);bindStudyDevice(db,owner,visitor,base);return {owner,visitor,rules:'vs7'};});}
function pairFor(arm:string,n=0){for(let i=n;i<n+10000;i++){const os=['g:pair'+i,'g:friend'+i];if(assignVersus(os,['vs7','vs7'],false,PAIR_STUDY+':pilot').arm===arm)return os as [string,string];}throw Error('Thiếu cặp');}
function finish(db:DatabaseSync,a:any,encounter:string,id:string,at:number,cause='finish'){
 startStudyMatch(db,id,a.id,encounter,at);inputStudyMatch(db,id,'g:input');endStudyMatch(db,id,cause,at+1000);
}
const db=database();
try{
 const os=pairFor('control'),ps=players(db,...os),first=enrollPair(db,ps,false,'room1',base+100);
 assert.equal(first.arm,'control');
 const again=enrollPair(db,ps.slice().reverse(),false,'room2',base+200);assert.equal(again.id,first.id);
 let report:any=pairStudyReport(db,[],base+WINDOW+101);let control=report.groups.find((g:any)=>g.arm==='control');
 assert.equal(control.assigned,1);assert.equal(control.zeroCompleted,1);assert.equal(control.completedPerPair.mean,0,'Cặp rời trước sẵn sàng vẫn là 0 trong mẫu');
 report=pairStudyReport(db,[],base+WINDOW);assert.equal(report.groups.find((g:any)=>g.arm==='control').pending,1,'Không đủ 168 giờ không vào kết quả chính');
 finish(db,first,'room1','m1',base+500);finish(db,first,'room2','m2',base+DAY);finish(db,first,'room2','outside',base+WINDOW+1000);
 endStudyMatch(db,'m2','disconnect',base+DAY+2000);assert.equal(db.prepare("SELECT cause FROM versus_study_matches WHERE id='m2'").get()!.cause,'finish','Kết quả ghi đúng một lần');
 report=pairStudyReport(db,[],base+WINDOW+5000);control=report.groups.find((g:any)=>g.arm==='control');assert.equal(control.completedPerPair.mean,2);assert.equal(control.second,1);assert.equal(control.daysPerPair.mean,2);assert.equal(control.returnDaysPerPair.mean,1);assert.equal(control.converted,2);assert.equal(control.missingGamePairs,1);
 // Cùng cặp khách đăng nhập giữ nhánh gán trước thay vì băm lại.
 claimVersusGuest(db,os[0].slice(2),'account');const logged=[{...ps[0],owner:'u:account'},ps[1]];
 const afterLogin=enrollPair(db,logged,false,'room3',base+DAY*2);assert.deepEqual(afterLogin,first);
 const credential=issueVersusCredential(db,'u:account',base,id(99));assert.deepEqual(consumeVersusIdentity(db,credential,base+1),{owner:'u:account',visitor:id(99)});assert.equal(consumeVersusIdentity(db,credential,base+2),null);
 const cOs=pairFor('combat',1000),cp=players(db,...cOs),combat=enrollPair(db,cp,false,'combat',base+300);
 const snapshot=JSON.parse(String(db.prepare('SELECT snapshot FROM versus_study_assignments WHERE id=?').get(combat.id)!.snapshot));assert.deepEqual(snapshot.priorVs7,[false,false]);
 const other=players(db,cOs[0],'g:new-friend');const exposed=enrollPair(db,other,false,'exposed',base+400);assert(JSON.parse(String(db.prepare('SELECT snapshot FROM versus_study_assignments WHERE id=?').get(exposed.id)!.snapshot)).reasons.includes('prior_vs7'));
 const preview=enrollPair(db,players(db,'u:preview','g:previewFriend'),true,'preview',base+500);assert.equal(preview.arm,'preview');
 const legacy=enrollPair(db,[{...ps[0],rules:'vs6'},ps[1]],false,'legacy',base+500);assert.equal(legacy.arm,'legacy');
 const unassigned=enrollPair(db,[{owner:null,rules:'vs7'},ps[1]],false,'missing',base+500);assert.equal(unassigned.arm,'unassigned');
 report=pairStudyReport(db,[],base+WINDOW+1000);assert(report.exclusions.prior_vs7>=1);assert.equal(report.diagnostics.unassigned,1);assert.equal(report.exclusions.preview,1);
 // Tên/kinh nghiệm lịch sử được chụp trước gán; snapshot không đổi khi có thêm trận.
 const hs=players(db,'u:historicalA','u:historicalB');recordVersusMatch(db,{id:'old',players:[{id:'a',name:'a',owner:hs[0].owner},{id:'b',name:'b',owner:hs[1].owner}],winner:'a',cause:'finish',durationMs:2000,rules:'vs6',created:base-1000});
 const historical=enrollPair(db,hs,false,'history',base+1000),facts=JSON.parse(String(db.prepare('SELECT snapshot FROM versus_study_assignments WHERE id=?').get(historical.id)!.snapshot));assert.equal(facts.pairHistory,'returning');assert.deepEqual(facts.priorMatches,[1,1]);
 db.prepare('INSERT INTO research_flags VALUES(?,1,?,?)').run(hs[0].visitor,'test',base);report=pairStudyReport(db,[],base+WINDOW+5000);assert(report.exclusions.test>=1);
 // Trận đang chạy bị restart có terminal kỹ thuật; init lại không làm đóng nhầm live.
 startStudyMatch(db,'broken',combat.id,'combat',base+1000);initPairStudy(db,base+2000);assert.equal(db.prepare("SELECT ended FROM versus_study_matches WHERE id='broken'").get()!.ended,null);recoverPairStudy(db,base+3000);assert.equal(db.prepare("SELECT cause FROM versus_study_matches WHERE id='broken'").get()!.cause,'server_restart');
 // Toàn game nối đúng hai owner và không đọc heartbeat sau mép cửa sổ.
 const event=(event:string,visitor:string,play:string,type:string,at:number,mode:string,data:any={})=>({event,visitor,play,type,occurred:at,mode,user_id:null,data});
 const people=ps.map((p,i)=>({visitor:p.visitor,events:[event('e'+i,p.visitor,'game'+i,'start',base+2000,'sprint'),event('i'+i,p.visitor,'game'+i,'first_input',base+2001,'sprint'),event('h'+i,p.visitor,'game'+i,'heartbeat',base+3000,'sprint',{inputActiveMs:60000}),event('late'+i,p.visitor,'game'+i,'finish',base+WINDOW+1000,'sprint',{inputActiveMs:999999})]}));
 for(let i=0;i<ps.length;i++)for(const e of people[i].events)db.prepare('INSERT INTO versus_study_event_owners VALUES(?,?)').run(e.event,ps[i].owner);
 report=pairStudyReport(db,people,base+WINDOW+5000);control=report.groups.find((g:any)=>g.arm==='control');assert.equal(control.gameMinutesPerPair.mean,2);assert.equal(control.gameStartsPerPair.mean,2);assert.equal(control.gameFinishedPerPair.mean,0);assert.equal(control.otherMinutesPerPair.mean,2);
 assert.equal(sampleRatio(50,50).failed,false);assert.equal(sampleRatio(100,0).failed,true);assert.equal(sampleRatio(5100,4900).failed,false);assert.equal(sampleRatio(9000,1000).failed,true);
 // Kế hoạch khóa trước đo chính, chờ đủ cả mẫu/thời gian và không tự chọn bản thắng.
 assert.throws(()=>startMainStudy(db,{},base+DAY*2));
 startMainStudy(db,{confirmation:'BAT DAU DO CHINH',qualityReviewed:true,mde:10,sample:20,recruitDays:7,rationale:'Ước tính từ pilot và điều chỉnh người trùng cặp.'},base+DAY*2);
 assert.throws(()=>startMainStudy(db,{confirmation:'BAT DAU DO CHINH',qualityReviewed:true,mde:20,sample:20,recruitDays:7,rationale:'Không được sửa ngưỡng sau khi bắt đầu'},base+DAY*3));
 report=pairStudyReport(db,[],base+DAY*3);assert.equal(report.reveal,false);assert(report.status.includes('insufficient_sample'));
 const mainAgain=enrollPair(db,logged,false,'mainpair',base+DAY*2+1);assert.equal(mainAgain.arm,assignVersus(['u:account',os[1]],['vs7','vs7'],false,PAIR_STUDY+':main').arm);assert.notEqual(mainAgain.id,first.id);
 // Xóa tài khoản ẩn danh cả alias, snapshot thiết bị, mapping và inputs, giữ số trận.
 deleteStudyIdentity(db,[os[0],'u:account'],'deleted:anonymous',[ps[0].visitor]);
 const dump=JSON.stringify(db.prepare('SELECT * FROM versus_study_assignments').all());assert(!dump.includes(os[0]));assert(!dump.includes('u:account'));assert(!dump.includes(ps[0].visitor));assert(dump.includes('deleted:anonymous'));
 assert.equal(db.prepare('PRAGMA integrity_check').get()!.integrity_check,'ok');
 console.log('✓ Cặp 0 trận, 168h, đấu lại/alias, preview/legacy/unassigned/test/đã thấy vs7, lịch sử, restart, toàn game/mép cửa sổ, SRM, khóa kế hoạch và ẩn danh');
}finally{db.close();}
// Import bằng chứng vs7 cũ không xóa hoặc biến thành cặp mới chưa thấy.
const imported=new DatabaseSync(':memory:');initVersusHistory(imported);initVersusExperiment(imported);recordVersusObservation(imported,{id:'prior',started:base-1000,rules:'vs7',arm:'combat',cause:'finish',duration:1000,players:[{owner:'g:before'}]});initPairStudy(imported,base);const a=enrollPair(imported,players(imported,'g:before','g:after'),false,'historical',base+1);assert(JSON.parse(String(imported.prepare('SELECT snapshot FROM versus_study_assignments WHERE id=?').get(a.id)!.snapshot)).reasons.includes('prior_vs7'));imported.close();
// Đợt đo chính: ngưỡng/thời gian có hiệu lực trên server, không chỉ ẩn bằng giao diện.
const mainDb=database();
try{
 for(const arm of ['control','combat'])enrollPair(mainDb,players(mainDb,...pairFor(arm,arm==='control'?20000:30000)),false,'pilot-'+arm,base+100);
 startMainStudy(mainDb,{confirmation:'BAT DAU DO CHINH',qualityReviewed:true,mde:10,sample:20,recruitDays:7,rationale:'Cỡ mẫu từ mô phỏng số trận trên mỗi cặp, có hệ số người trùng.'},base+DAY);
 let next=40000;
 for(const arm of ['control','combat'])for(let n=0;n<20;n++){
  let os:[string,string];do{os=['g:main'+next,'g:friend'+next++];}while(assignVersus(os,['vs7','vs7'],false,PAIR_STUDY+':main').arm!==arm);
  const e='main-'+arm+n,assignment=enrollPair(mainDb,players(mainDb,...os),false,e,base+DAY+1000);
  assert.equal(assignment.arm,arm);
  if(n)for(let k=0;k<(arm==='control'?2:3);k++)finish(mainDb,assignment,e,e+'-'+k,base+DAY+2000+k*2000);
 }
 let r:any=pairStudyReport(mainDb,[],base+DAY*9);assert.equal(r.reveal,false);assert(r.status.includes('waiting_for_full_window'));assert(r.groups.every((g:any)=>g.completedPerPair.mean===null));
 r=pairStudyReport(mainDb,[],base+DAY*15);assert.equal(r.reveal,true);assert.equal(r.status.length,0);assert.deepEqual(r.groups.map((g:any)=>g.mature),[20,20]);assert.deepEqual(r.groups.map((g:any)=>g.zeroCompleted),[1,1]);assert.equal(r.groups[0].completedPerPair.mean,1.9);assert(Math.abs(r.lift-50)<0.0001);
 const late=enrollPair(mainDb,players(mainDb,'g:lateA','g:lateB'),false,'late',base+DAY*10);assert(JSON.parse(String(mainDb.prepare('SELECT snapshot FROM versus_study_assignments WHERE id=?').get(late.id)!.snapshot)).reasons.includes('after_enrollment'));
 // Thiếu mã thiết bị không loại cặp có danh tính ổn định khỏi mẫu số chính.
 const noDevice=enrollPair(mainDb,[{owner:'g:noDeviceA',rules:'vs7'},{owner:'g:noDeviceB',rules:'vs7'}],false,'no-device',base+DAY+500);
 const snap=JSON.parse(String(mainDb.prepare('SELECT snapshot FROM versus_study_assignments WHERE id=?').get(noDevice.id)!.snapshot));assert.equal(snap.missingDevice,true);assert.deepEqual(snap.reasons,[]);
 console.log('✓ Main: 0 trận vẫn trong trung bình, không đọc sớm, đạt đủ mẫu/168h/lịch tuyển mới mở; late ngoài mẫu, thiếu thiết bị giữ mẫu chính');
}finally{mainDb.close();}

// Retirement never rewrites assignments or lets unobserved windows mature later.
const stopped=database();
try{
 const old=enrollPair(stopped,players(stopped,...pairFor('combat',80000)),false,'old-b',base+100);
 finish(stopped,old,'old-b','before-stop',base+200);
 const before=JSON.stringify(stopped.prepare('SELECT * FROM versus_study_assignments').all());
 retirePairStudy(stopped,base+DAY);retirePairStudy(stopped,base+DAY*10);
 assert.equal(studyStoppedAt(stopped),base+DAY);
 assert.equal(JSON.stringify(stopped.prepare('SELECT * FROM versus_study_assignments').all()),before);
 assert.throws(()=>enrollPair(stopped,players(stopped,'g:newA','g:newB'),false,'new',base+DAY*2),/đã dừng/);
 assert.throws(()=>enrollPair(stopped,players(stopped,...pairFor('combat',80000)),false,'old-b',base+DAY*2),/đã dừng/);
 assert.throws(()=>startMainStudy(stopped,{},base+DAY*2),/đã dừng/);
 const r=pairStudyReport(stopped,[],base+DAY*20);
 assert.equal(r.until,base+DAY);assert.equal(r.requestedUntil,base+DAY*20);assert(r.status.includes('stopped'));
 assert.equal(r.groups.find(g=>g.arm==='combat')!.mature,0);assert.equal(r.groups.find(g=>g.arm==='combat')!.pending,1);
 assert.equal(r.planning,null);
 const text:string[]=[];
 const el=(tag:string,value?:any)=>{if(value!=null)text.push(String(value));return {append(..._xs:any[]){},className:''};};
 new Function('el','section','table','d','rate','control',VERSUS_PAIR_ADMIN_SCRIPT+'; return renderPairStudy;')(
  el,()=>{},()=>el('table'),String,()=>'',()=>{throw Error('Stopped experiment must not render main form');})(r,el('root'));
 assert(text.some(t=>t.includes('Đã dừng')));assert(!text.some(t=>t.includes('Đang pilot')));
 console.log('✓ Dừng bất biến, giữ assignment B cũ, chặn tuyển/main và đóng cửa sổ báo cáo tại mốc dừng');
}finally{stopped.close();}
