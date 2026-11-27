import {initVersusHistory} from './versusHistory';
import {initPairStudy} from './versusPairStudy';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';
import { initResearch,researchReport } from './research';
import { APP_VERSION,ENGAGEMENT_VERSION } from '../src/engine/engagement';
import { ACTIVATION_VERSION } from '../src/engine/activation';
import { TRACKING_VERSION } from '../src/engine/research';
// Dữ liệu tổng hợp trong RAM: lượng ván tương đương ảnh admin, không đọc DB thật.
const db=new DatabaseSync(':memory:');
db.exec('CREATE TABLE events(visitor TEXT,user_id TEXT,type TEXT,mode TEXT,created INTEGER,device TEXT,ms INTEGER,score INTEGER,correct INTEGER,floor INTEGER,level INTEGER,wrong INTEGER)');
initResearch(db);
// REPORT_TEST_VISITORS cho kiểm thử tải lớn với NODE_OPTIONS=--max-old-space-size=384.
const base=Date.parse('2026-10-14T00:00:00+07:00'),n=Number(process.env.REPORT_TEST_VISITORS??3600),plays=4;
// Ngân sách gốc 10 giây cho 3.600 người; stress lớn giữ cùng ngân sách trên mỗi sự kiện.
// Trần luôn dưới timeout worker 45 giây; không bỏ kiểm tra hiệu năng khi tăng fixture.
const maxReportMs=Math.min(40000,Math.ceil(10000*Math.max(1,n/3600)));
const hex=(n:number)=>n.toString(16).padStart(32,'0');
// Đo cả nhánh A/B mới trên cùng 231.000 sự kiện, không chỉ đường báo cáo cũ.
initVersusHistory(db);initPairStudy(db,base-1);
const assignment=db.prepare('INSERT INTO versus_study_assignments VALUES(?,?,?,?,?,?,?,?,?)'),device=db.prepare('INSERT INTO versus_study_devices VALUES(?,?,?,?)');
for(let i=0;i<n;i+=2){
 const ids=[i,i+1].filter(x=>x<n),owners=ids.map(x=>x%2?'u:u'+hex(x+1):'g:'+hex(x+1)),visitors=ids.map(x=>[hex(x+1)]);
 if(owners.length!==2)continue;
 assignment.run('pair'+i,'pilot','pair'+i,owners[0],owners[1],i%4?'combat':'control',i%4?'vs7':'vs6',base,JSON.stringify({owners,visitors,priorVs7:[false,false],priorMatches:[0,0],pairHistory:'new',reasons:[],missingDevice:false}));
 ids.forEach((x,k)=>device.run(owners[k],hex(x+1),base-1,base));
}

const insert=db.prepare('INSERT INTO research_events VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)');let serial=0;
db.exec('BEGIN');
for(let i=0;i<n;i++){
 const visitor=hex(i+1),session=visitor,user=i%2?'u'+visitor:null;
 const data={schema:ENGAGEMENT_VERSION,app:APP_VERSION,auth:user?'account':'guest',layout:'phone',browser:'safari',entry:'manual'};
 insert.run(hex(++serial),visitor,user,session,null,'visit',null,base,base,TRACKING_VERSION,'{}','mobile',JSON.stringify(data));
 for(let j=0;j<plays;j++){
  const play=hex(n+i*plays+j+1),previousPlay=j?hex(n+i*plays+j):undefined;
  for(const [k,type] of ['start','play_ready','first_input','first_submit','heartbeat','finish','result_view','result_action'].entries()){
   const at=base+j*100000+k*1000;
   insert.run(hex(++serial),visitor,user,session,play,type,'sprint',at,at,TRACKING_VERSION,'{}','mobile',JSON.stringify({...data,previousPlay,action:type==='result_action'?'retry':undefined,firstInputMs:100,firstSubmitMs:200,questionNo:20,activeMs:45000,ms:45000}));
  }
 }
}
db.exec('COMMIT');
db.exec("INSERT INTO versus_study_event_owners SELECT event,CASE WHEN user_id IS NULL THEN 'g:'||visitor ELSE 'u:'||user_id END FROM research_events");
const started=performance.now(),report=researchReport(db,0,base+86400000),ms=performance.now()-started;
assert.equal(report.pairStudy.available,true);if(report.pairStudy.available)assert.equal(report.pairStudy.groups?.reduce((sum,g)=>sum+g.assigned,0),n/2);
assert.equal(report.totals.visitors,n);assert.equal(report.totals.started,n);assert.equal(report.totals.finished,n);
assert.equal(report.engagement.events,serial);assert.equal(report.engagement.results.viewed,n*plays);assert.equal(report.engagement.results.replayed,n*(plays-1));
assert.equal(report.engagement.results.actions.find(x=>x.action==='retry')!.n,n*plays);
assert.equal(report.accounts.length,n/2);assert(report.accounts.every(x=>x.starts===plays&&x.finishes===plays));
assert.equal(report.feel.rows.find(r=>r.mode==='sprint')!.starts,n*plays);
assert.equal((db.prepare('SELECT COUNT(*) n FROM research_events').get() as {n:number}).n,serial);
// Ngân sách rộng để CI không nhạy với vài trăm ms; ngăn quay lại quét hàng tỷ lượt.
assert(ms<maxReportMs,`Báo cáo mất ${Math.round(ms)} ms, vượt ngân sách ${maxReportMs} ms cho ${n} người.`);
const guest=researchReport(db,0,base+86400000,false,{auth:'guest'});
assert.equal(guest.engagement.results.viewed,n/2*plays);assert.equal(guest.engagement.results.replayed,n/2*(plays-1));
console.log(`✓ ${serial} sự kiện / ${n*plays} ván: báo cáo đầy đủ ${Math.round(ms)} ms; tỷ số, cohort, lọc và dữ liệu giữ nguyên`);
// Đo cả phiên bản bổ sung với cùng quy mô; không thay bộ dữ liệu hồi quy phía trên.
db.exec('BEGIN');
// Duyệt fixture từng dòng: không giữ thêm toàn bộ JSON thô trong RAM khi đo báo cáo.
const rows=db.prepare('SELECT event,session,type,occurred,data FROM research_events').iterate() as Iterable<{event:string;session:string;type:string;occurred:number;data:string}>;
const update=db.prepare('UPDATE research_events SET type=?,data=? WHERE event=?');
let seq=0;
for(const e of rows){const data=JSON.parse(e.data);update.run(e.type==='visit'?'game_visit':e.type==='play_ready'?'game_interaction':e.type,JSON.stringify({...data,activation:ACTIVATION_VERSION,activationSession:e.session,activationFirstSession:e.session,activationFirstAt:base,activationActiveAt:e.occurred,activationStorage:'persistent',activationEligible:1,pageId:e.session,activationSeq:++seq,screen:'game'}),e.event);}
db.exec('COMMIT');
assert.equal(seq,serial);
assert.equal((db.prepare("SELECT COUNT(*) n FROM research_events WHERE json_extract(data,'$.activation')=?").get(ACTIVATION_VERSION) as {n:number}).n,serial);
const next=performance.now(),activation=researchReport(db,0,base+86400000).activation,newMs=performance.now()-next;
assert.equal(activation.devices,n);assert.equal(activation.observed,n);assert(activation.steps.every(x=>x.n===n));
assert(newMs<maxReportMs,`Phễu mới mất ${Math.round(newMs)} ms, vượt ngân sách ${maxReportMs} ms cho ${n} người.`);
console.log(`✓ activation-v1 cùng ${serial} sự kiện: báo cáo đầy đủ ${Math.round(newMs)} ms, phễu đúng ${n} thiết bị.`);
db.close();
