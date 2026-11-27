import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes} from 'node:crypto';
import {Script} from 'node:vm';
import {initResearch,ingestEvents,researchReport,setResearchFlag} from './research';
import {APP_VERSION,ENGAGEMENT_VERSION,EngagementMetrics} from '../src/engine/engagement';
import {TRACKING_VERSION} from '../src/engine/research';
import {ADMIN_HTML} from './researchAdmin';
const db=new DatabaseSync(':memory:');
db.exec('CREATE TABLE events(visitor TEXT,user_id TEXT,type TEXT,mode TEXT,created INTEGER,device TEXT,ms INTEGER,score INTEGER,correct INTEGER,floor INTEGER,level INTEGER,wrong INTEGER)');
initResearch(db);
const id=()=>randomBytes(16).toString('hex'),visitor=id(),session=id();
const day=86400000,base=Date.parse('2026-10-01T10:00:00+07:00'),until=Date.parse('2026-10-10T23:59:59+07:00');
function send(type:string,time:number,play:string|null=null,data:any={},v=visitor,legacy=false){const event={event:id(),visitor:v,session,play,type,mode:play?'sprint':null,occurred:time,version:TRACKING_VERSION,account:null,source:{},device:'mobile',data:legacy?data:{schema:ENGAGEMENT_VERSION,app:APP_VERSION,browser:'safari',layout:'phone',auth:'guest',entry:'manual',...data}};ingestEvents(db,[event],null,time);return event;}
// Dữ liệu cũ không bị xoá, không tự coi có trường đo mới.
const old=id(),op=id();send('visit',base,null,{},old,true);send('start',base,op,{},old,true);send('finish',base+1000,op,{},old,true);
const oldCount=(db.prepare('SELECT COUNT(*) n FROM research_events WHERE visitor=?').get(old) as any).n;
initResearch(db);assert.equal((db.prepare('SELECT COUNT(*) n FROM research_events WHERE visitor=?').get(old) as any).n,oldCount);
send('visit',base);
const p=id();send('start',base,p);send('play_ready',base,p);send('play_ready',base,p);
send('first_input',base+100,p,{firstInputMs:100});send('first_submit',base+1000,p,{firstInputMs:100,firstSubmitMs:1000,questionNo:1,questions:[{n:1,skill:'M4',level:2,d:2.8,ms:1000,outcome:'correct',typed:'123',email:'secret@example.com'}]});
send('first_submit',base+1100,p);
send('finish',base+2000,p,{questionNo:2,ms:2000,acceptedInputs:4,staleInputs:1,duplicatePointers:2,questions:[{n:2,skill:'M4',level:2,d:2.8,ms:900,outcome:'wrong'}]});send('result_view',base+2100,p);send('result_view',base+2100,p);
const next=id();send('start',base+3000,next,{previousPlay:p});send('page_exit',base+4000,next,{ms:1000});
const lost=id();send('start',base+5000,lost);send('heartbeat',base+6000,lost,{ms:1000,questionNo:3,skill:'M4',questionLevel:3,lastOutcome:'wrong',wrongStreak:2});
const left=id();send('start',base+7000,left);send('quit',base+8000,left,{reason:'leave'});
const interrupted=id();send('start',base+9000,interrupted);send('quit',base+10000,interrupted,{reason:'disconnect'});
for(const n of [1,7]){const play=id();send('start',base+n*day,play);send('finish',base+n*day+1000,play);}
const recent=id();send('start',until-1000,recent);
const authEvent=send('auth_flow',base+10000,null,{action:'login',status:'credentials',email:'secret@example.com',password:'secret',stack:'private URL'});
const raw=(db.prepare('SELECT data FROM research_events WHERE event=?').get(authEvent.event) as any).data;assert(!raw.includes('secret'));assert(!raw.includes('stack'));
const qRaw=(db.prepare("SELECT data FROM research_events WHERE type='first_submit' AND play=?").get(p) as any).data;assert(!qRaw.includes('typed'));assert(!qRaw.includes('secret'));
const report=researchReport(db,0,until).engagement;
assert.equal(report.steps.find((s:any)=>s.type==='first_submit')!.events,1);
assert.equal(report.ends.find((s:any)=>s.state==='page_exit')!.count,1);assert.equal(report.ends.find((s:any)=>s.state==='lost')!.count,1);assert.equal(report.ends.find((s:any)=>s.state==='recent')!.count,1);
assert.equal(report.ends.find((s:any)=>s.state==='left')!.count,1);assert.equal(report.ends.find((s:any)=>s.state==='interrupted')!.count,1);
assert.equal(report.questions[0].n,2);assert.equal(report.results.viewed,1);assert.equal(report.results.replayed,1);
assert.equal(report.retention[0].d1Eligible,1);assert.equal(report.retention[0].d1Returned,1);assert.equal(report.retention[0].d7Returned,1);
assert.equal(researchReport(db,0,base+day).engagement.retention[0].d1Eligible,0);
assert.equal(researchReport(db,0,until,false,{layout:'calculator'}).engagement.events,0);
assert.equal(researchReport(db,0,until,false,{mode:'sprint'}).engagement.steps.find((s:any)=>s.type==='visit')!.devices,1);
setResearchFlag(db,{identity:visitor,is_test:true});assert.equal(researchReport(db,0,until).engagement.events,0);
const metrics=new EngagementMetrics();for(let i=0;i<95;i++)metrics.answer(i%2?'wrong':'correct',100,{skill:'M4',level:2});
const rows=[...metrics.take().questions!,...metrics.take().questions!,...metrics.take().questions!];assert.equal(rows.length,95);assert.equal(new Set(rows.map(q=>q.n)).size,95);assert.equal(metrics.take().questions,undefined);
for(const m of ADMIN_HTML.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new Script(m[1]);
assert(ADMIN_HTML.includes('Engagement chi tiết'));assert(ADMIN_HTML.includes('Phễu người mới'));
console.log('✓ Giữ dữ liệu cũ; chống trùng mốc mới; lọc thiết bị/mode; tách kết thúc; D1/D7 đủ thời gian; gom câu; bỏ dữ liệu riêng tư; dashboard hợp lệ');
// Metadata kết quả giữ mã câu/chênh, không thu tên; dữ liệu sai bị loại.
const resultEvent=send('result_view',base+12000,id(),{resultCopy:'reversal',resultCause:'finish',resultWon:1,h2hGap:-2,winnerName:'private winner',loserName:'private loser'});
const resultData=JSON.parse((db.prepare('SELECT data FROM research_events WHERE event=?').get(resultEvent.event) as any).data);
assert.equal(resultData.resultCopy,'reversal');assert.equal(resultData.resultCause,'finish');assert.equal(resultData.resultWon,1);assert.equal(resultData.h2hGap,-2);assert(!JSON.stringify(resultData).includes('private'));
const badResult=send('result_view',base+13000,id(),{resultCopy:'invented',resultCause:'unknown',resultWon:2,h2hGap:Infinity});
const badData=JSON.parse((db.prepare('SELECT data FROM research_events WHERE event=?').get(badResult.event) as any).data);
for(const key of ['resultCopy','resultCause','resultWon','h2hGap'])assert.equal(badData[key],undefined);
// Đếm thiết bị đổi riêng với số lượt; không đếm chọn lại bố cục mặc định.
const keyboardVisitor=id();
send('layout_change',base+14000,null,{layout:'calculator'},keyboardVisitor);
send('layout_change',base+15000,null,{layout:'phone'},keyboardVisitor);
const keyboard=researchReport(db,0,until).engagement.keyboard;
assert.equal(keyboard.changedDevices,1);assert.equal(keyboard.changes,2);
assert.equal(keyboard.layouts.find(x=>x.layout==='phone')!.changedDevices,1);
// Phễu không nhận ván trước khi mở, ván dùng bố cục khác hoặc phiên khác.
const discover=id();
send('start',base+16000,id(),{layout:'phone'},discover);
send('layout_open',base+17000,null,{origin:'menu'},discover);
send('layout_change',base+18000,null,{layout:'phone'},discover);
send('start',base+19000,id(),{layout:'calculator'},discover);
ingestEvents(db,[{event:id(),visitor:discover,session:id(),play:id(),type:'start',mode:'sprint',occurred:base+19500,version:TRACKING_VERSION,account:null,source:{},device:'mobile',data:{schema:ENGAGEMENT_VERSION,app:APP_VERSION,layout:'phone'}}],null,base+19500);
let discovery=researchReport(db,0,until).engagement.keyboard;
assert.equal(discovery.openedDevices,1);assert.equal(discovery.changedAfterOpenDevices,1);assert.equal(discovery.playedAfterChangeDevices,0);
send('start',base+20000,id(),{layout:'phone'},discover);
discovery=researchReport(db,0,until).engagement.keyboard;
assert.equal(discovery.playedAfterChangeDevices,1);
// Chơi lại trong trận không bị gộp với rời game hoặc mất kết nối.
const restartingVisitor=id(),restarted=id(),replacement=id();
send('start',base+21000,restarted,{},restartingVisitor);
send('quit',base+22000,restarted,{reason:'restart',questionNo:2},restartingVisitor);
send('start',base+26000,replacement,{entry:'restart',origin:'game',previousPlay:restarted},restartingVisitor);
send('finish',base+30000,replacement,{},restartingVisitor);
const restartReport=researchReport(db,0,until).engagement;
assert.equal(restartReport.ends.find(x=>x.state==='restarted')!.count,1);
assert.equal(restartReport.restarts.requested,1);assert.equal(restartReport.restarts.started,1);assert.equal(restartReport.restarts.linked,1);
assert.equal(restartReport.paths.find(x=>x.entry==='restart')!.finished,1);
assert.equal(restartReport.ends.find(x=>x.state==='interrupted')!.count,0);
assert.equal(restartReport.results.viewed,0);
// Vinh danh chỉ nhận mã buổi và phiên bản; không nhận tên/token/mã phòng.
for(const action of ['close_vote','close_cancel','finalized','throne_seen','throne_impact','throne_skip','throne_share','throne_share_success','throne_share_opened','throne_share_download','throne_share_cancel','throne_share_failed']){
 const event=send('group_flow',base+31000,null,{groupMeasure:'group-session-v1',groupAction:action,groupFinal:session+':final',groupThroneVersion:'group-throne-v1',winnerName:'private name',roomCode:'123456',token:'private token'});
 const data=JSON.parse((db.prepare('SELECT data FROM research_events WHERE event=?').get(event.event) as any).data);assert.equal(data.groupAction,action);assert.equal(data.groupFinal,session+':final');assert.equal(data.groupThroneVersion,'group-throne-v1');assert(!JSON.stringify(data).includes('private'));assert.equal(data.roomCode,undefined);
}
const oldApp=send('group_flow',base+32000,null,{app:'2026-10-16-shared-question-size',groupMeasure:'group-session-v1',groupAction:'ready'});assert.equal(JSON.parse((db.prepare('SELECT data FROM research_events WHERE event=?').get(oldApp.event) as any).data).app,'2026-10-16-shared-question-size');


// Sprint display metadata survives ingestion, while private/invalid values do not.
const sprintMeasure={resultLayout:'sprint-v1',positionKind:'percent',behindPct:85,abovePct:15,fieldTotal:2519,fieldSource:'bundle',fieldAgeMs:123456,roastId:'first_low',goalNear:'class',shareUp:false,titleUp:false,insightMs:1.25};
const measured=send('result_view',base+20000,id(),{...sprintMeasure,name:'private',typed:'12345'});
const stored=JSON.parse(String(db.prepare('SELECT data FROM research_events WHERE event=?').get(measured.event)!.data));
for(const [key,value] of Object.entries(sprintMeasure))assert.equal(stored[key],value,key);
assert.equal(stored.name,undefined);assert.equal(stored.typed,undefined);
const badSprint=send('result_view',base+21000,id(),{resultLayout:'sprint-v1',positionKind:'private',behindPct:100,faster:-1,fieldSource:'private',roastId:'private',shareUp:1,titleUp:'true',insightMs:Infinity,fieldAgeMs:-1});
const badSprintData=JSON.parse(String(db.prepare('SELECT data FROM research_events WHERE event=?').get(badSprint.event)!.data));
for(const key of ['positionKind','behindPct','faster','fieldSource','roastId','shareUp','titleUp','insightMs','fieldAgeMs'])assert.equal(badSprintData[key],undefined,key);
const arraySprint=send('result_view',base+21500,id(),{resultLayout:'sprint-v1',positionKind:['percent'],fieldSource:['bundle'],roastId:['first_low']});
const arrayData=JSON.parse(String(db.prepare('SELECT data FROM research_events WHERE event=?').get(arraySprint.event)!.data));
for(const key of ['positionKind','fieldSource','roastId'])assert.equal(arrayData[key],undefined,key);
const priorApp=send('result_view',base+22000,id(),{app:'2026-10-27-library-measure-v1'});
assert.equal(JSON.parse(String(db.prepare('SELECT data FROM research_events WHERE event=?').get(priorApp.event)!.data)).app,'2026-10-27-library-measure-v1');
for(const action of ['share_up','share_detail','practice','review']){
 const row=send('result_action',base+23000,id(),{action});
 assert.equal(JSON.parse(String(db.prepare('SELECT data FROM research_events WHERE event=?').get(row.event)!.data)).action,action);
}


// 67 sends bounded aggregate counters on existing events; old app labels remain recognized.
for(const app of [APP_VERSION,'2026-11-01-solo-results-v1','2026-10-31-sixseven-web-v1','2026-10-31-sprint-result']){
 const event=send('finish',base+21000,id(),{app,egg67:3,egg67Discarded:12,egg67SinceMs:120000,typed:'private'});
 const data=JSON.parse((db.prepare('SELECT data FROM research_events WHERE event=?').get(event.event) as any).data);
 assert.equal(data.app,app);assert.equal(data.egg67,3);assert.equal(data.egg67Discarded,12);assert.equal(data.egg67SinceMs,120000);assert.equal(data.typed,undefined);
}
const malformed=send('quit',base+22000,id(),{egg67:-1,egg67Discarded:Infinity,egg67SinceMs:'private'});
const aggregate=JSON.parse((db.prepare('SELECT data FROM research_events WHERE event=?').get(malformed.event) as any).data);
for(const key of ['egg67','egg67Discarded','egg67SinceMs'])assert.equal(aggregate[key],null);

db.close();
