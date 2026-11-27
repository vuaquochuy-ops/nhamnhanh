import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes} from 'node:crypto';
import {initResearch,ingestEvents,researchReport,researchTimeline,setResearchFlag} from './research';
import {initReturnSurvey,returnSurveyAction} from './returnSurvey';
import {RETURN_SURVEY_VERSION as version} from '../src/engine/returnSurvey';
const db=new DatabaseSync(':memory:'),id=()=>randomBytes(16).toString('hex');
db.exec('CREATE TABLE events(visitor TEXT,user_id TEXT,type TEXT,mode TEXT,created INTEGER,device TEXT,ms INTEGER,score INTEGER,correct INTEGER,floor INTEGER,level INTEGER,wrong INTEGER)');
initResearch(db);initResearch(db);
const today=Date.parse('2026-10-15T12:00:00+07:00'),v=id(),u=id(),s=id(),play=id();
function emit(visitor:string,session:string,play:string,type:string,at:number,data:any={},user:string|null=null){
 ingestEvents(db,[{event:id(),visitor,session,play,type,occurred:at,version:'distribution-v1',mode:'sprint',source:{link:'unknown'},device:'mobile',data}],user,at);
}
const action=(visitor=v,session=s,extra:any={},user:string|null=null,now=today)=>returnSurveyAction(db,{visitor,session,version,...extra},user,now);
emit(v,s,play,'start',today-10000);emit(v,s,play,'first_input',today-9000);emit(v,s,play,'finish',today-1000,{correct:20});
assert.equal(action(v,s,{action:'open',play}).eligible,false,'Không mời người mới');
emit(v,id(),id(),'first_input',today-86400000);
const claim=action(v,s,{action:'open',play}) as any;
assert.equal(claim.eligible,true);assert.equal(claim.choices.length,8);
assert.equal(action(v,s,{action:'open',play}).eligible,false,'Không lặp trong cùng lần vào');
assert.throws(()=>action(v,s,{action:'submit',id:claim.id,reason:'record'}),/mở lại/);
action(v,s,{action:'seen',id:claim.id});
assert.throws(()=>action(v,s,{action:'submit',id:claim.id,reason:'bad'}));
action(v,s,{action:'submit',id:claim.id,reason:'record',note:'Muốn vượt 40 giây'});
action(v,s,{action:'submit',id:claim.id,reason:'social'});
assert.equal((db.prepare('SELECT reason FROM research_return_surveys WHERE id=?').get(claim.id) as any).reason,'record','Retry không ghi đè');
assert.throws(()=>action(id(),s,{action:'seen',id:claim.id}));
let report=researchReport(db,0,today);
assert.equal(report.returnSurvey.seen,1);assert.equal(report.returnSurvey.submitted,1);assert.equal(report.returnSurvey.reasons.find(r=>r.id==='record')!.n,1);
assert.equal(researchReport(db,0,today-1).returnSurvey.submitted,0,'Không đọc tương lai');
// Cùng tài khoản ở thiết bị khác: xác định lần quay lại và không hỏi lại sau khi đã trả lời.
const accountVisitor=id(),accountSession=id(),accountPlay=id();
emit(accountVisitor,accountSession,accountPlay,'first_input',today-86400000,{},u);
emit(accountVisitor,accountSession,accountPlay,'finish',today-1000,{correct:20},u);
const claimed=action(accountVisitor,accountSession,{action:'open',play:accountPlay},u) as any;
action(accountVisitor,accountSession,{action:'seen',id:claimed.id},u);action(accountVisitor,accountSession,{action:'submit',id:claimed.id,reason:'practice'},u);
const other=id(),os=id(),op=id();emit(other,os,op,'first_input',today-5000,{},u);emit(other,os,op,'finish',today-100,{correct:20},u);
assert.equal(action(other,os,{action:'open',play:op},u).eligible,false);
// Bỏ qua: ván sau cùng lần vào không hỏi; lần vào mới cùng ngày hỏi lại sau ván đầu.
const skipped=id(),ss=id(),sp=id();emit(skipped,id(),id(),'finish',today-86400000,{correct:1});emit(skipped,ss,sp,'finish',today-100,{correct:1});
const first=action(skipped,ss,{action:'open',play:sp}) as any;action(skipped,ss,{action:'seen',id:first.id});action(skipped,ss,{action:'skip',id:first.id});
const samePlay=id();emit(skipped,ss,samePlay,'finish',today+1000,{correct:1});assert.equal(action(skipped,ss,{action:'open',play:samePlay},null,today+1100).eligible,false);
for(let visit=1;visit<=3;visit++){
 const next=today+visit*60000,ns=id(),np=id();
 assert.equal(action(skipped,ns,{action:'open',play:np},null,next).eligible,false,'Chưa xong một ván thì không hỏi');
 emit(skipped,ns,np,'finish',next-100,{correct:1});
 const nextClaim=action(skipped,ns,{action:'open',play:np},null,next) as any;assert.equal(nextClaim.eligible,true,'Lần vào tiếp theo cùng ngày phải hỏi lại, không giới hạn hai lần');
 action(skipped,ns,{action:'seen',id:nextClaim.id},null,next);
 action(skipped,ns,{action:visit===3?'submit':'skip',id:nextClaim.id,reason:'practice'},null,next);
}
const answeredSession=id(),answeredPlay=id();emit(skipped,answeredSession,answeredPlay,'finish',today+5*60000,{correct:1});assert.equal(action(skipped,answeredSession,{action:'open',play:answeredPlay},null,today+5*60000).eligible,false,'Đã trả lời thì dừng hỏi');
// Giữ trang mở nhưng quay lại sau một phiên hoạt động mới cũng được hỏi lại.
const resumed=id(),rs=id(),rp=id(),activation1=id(),activation2=id();emit(resumed,id(),id(),'finish',today-86400000,{correct:1});
emit(resumed,rs,rp,'finish',today-100,{correct:1,schema:'engagement-v1',activation:'activation-v1',activationSession:activation1});
const resumedClaim=action(resumed,rs,{action:'open',play:rp}) as any;action(resumed,rs,{action:'seen',id:resumedClaim.id});action(resumed,rs,{action:'skip',id:resumedClaim.id});
const newPlay=id();emit(resumed,rs,newPlay,'finish',today+3600000,{correct:1,schema:'engagement-v1',activation:'activation-v1',activationSession:activation2});
assert.equal(action(resumed,rs,{action:'open',play:newPlay},null,today+3600000).eligible,true);
// The new eligibility rules reject channel changes without trusting a client flag.
const moved=id(),destinationSession=id(),destinationPlay=id();
emit(moved,id(),id(),'finish',today-86400000,{correct:1});
emit(moved,destinationSession,destinationPlay,'finish',today-100,{correct:1});
db.exec('CREATE TABLE escape_redemptions (source_visitor TEXT,destination_visitor TEXT,redeemed INTEGER,destination_session TEXT)');
db.prepare('INSERT INTO escape_redemptions VALUES(?,?,?,?)').run(v,moved,today-500,destinationSession);
assert.deepEqual(action(moved,destinationSession,{action:'open',play:destinationPlay}),{eligible:false,suppressReason:'escape_arrival'});
const firstIcon=id(),iconPlay=id();
emit(moved,firstIcon,iconPlay,'finish',today-100,{correct:1});
ingestEvents(db,[{event:id(),visitor:moved,session:firstIcon,type:'homescreen_flow',occurred:today-500,version:'distribution-v1',source:{},device:'mobile',data:{schema:'engagement-v1',action:'standalone_first_open'}}],null,today);
assert.deepEqual(action(moved,firstIcon,{action:'open',play:iconPlay}),{eligible:false,suppressReason:'standalone_first'});
const realReturn=id(),returnPlay=id();
emit(moved,realReturn,returnPlay,'finish',today+86400000-100,{correct:1});
assert.equal(action(moved,realReturn,{action:'open',play:returnPlay},null,today+86400000).eligible,true);
const spent=id(),spentPlay=id();
emit(moved,spent,spentPlay,'finish',today-100,{correct:1});
ingestEvents(db,[{event:id(),visitor:moved,session:spent,type:'escape_flow',occurred:today,version:'distribution-v1',source:{},device:'mobile',data:{schema:'engagement-v1',action:'prompt_shown',promptAutomatic:1}}],null,today);
assert.deepEqual(action(moved,spent,{action:'open',play:spentPlay}),{eligible:false,suppressReason:'budget'});
const suppressId=id();
ingestEvents(db,[{event:suppressId,visitor:moved,session:spent,type:'prompt_suppressed',occurred:today,version:'distribution-v1',source:{},device:'mobile',data:{schema:'engagement-v1',promptSuppressed:'return_survey',suppressReason:'budget',url:'https://private.invalid',code:'private-code',name:'private-name'}}],null,today);
const measured=JSON.parse(String(db.prepare('SELECT data FROM research_events WHERE event=?').get(suppressId)?.data));
assert.equal(measured.promptSuppressed,'return_survey');
assert.equal(measured.suppressReason,'budget');
assert(!JSON.stringify(measured).includes('private'));
assert.deepEqual(researchReport(db,0,today).promptSuppressions,[{invite:'return_survey',reason:'budget',events:1}]);
// Migration bỏ UNIQUE theo ngày nhưng bảo toàn câu trả lời cũ và chạy lại an toàn.
const legacy=new DatabaseSync(':memory:');legacy.exec('CREATE TABLE research_events(user_id TEXT,occurred INTEGER)');
const sql=(db.prepare("SELECT sql FROM sqlite_master WHERE name='research_return_surveys'").get() as any).sql;
legacy.exec(sql.replace(/\)$/,',UNIQUE(visitor,return_day))'));
const oldRow=db.prepare('SELECT * FROM research_return_surveys WHERE id=?').get(claim.id)!;
legacy.prepare('INSERT INTO research_return_surveys VALUES('+Object.keys(oldRow).map(()=>'?').join(',')+')').run(...Object.values(oldRow));
initReturnSurvey(legacy);initReturnSurvey(legacy);
assert.equal((legacy.prepare('SELECT reason FROM research_return_surveys WHERE id=?').get(claim.id) as any).reason,'record');
assert(!/UNIQUE\s*\(\s*visitor\s*,\s*return_day/i.test((legacy.prepare("SELECT sql FROM sqlite_master WHERE name='research_return_surveys'").get() as any).sql));legacy.close();
// Thiếu nhập số và không có đáp án đúng thì không mời dù có finish.
const idle=id(),is=id(),ip=id();emit(idle,id(),id(),'finish',today-86400000,{correct:1});emit(idle,is,ip,'finish',today-100,{correct:0});assert.equal(action(idle,is,{action:'open',play:ip}).eligible,false);
// Bảng A: chỉ đủ D1 sau khi hết ngày, giữ người chưa đủ quan sát riêng; không dùng trả lời muộn.
const base=Date.parse('2026-10-09T12:00:00+07:00'),mv=id(),ms=id(),mp=id();
emit(mv,ms,mp,'first_input',base);emit(mv,id(),id(),'first_input',base+86400000);
db.prepare("INSERT INTO research_surveys(visitor,version,submitted,motive,replay) VALUES(?,?,?,?,?)").run(mv,'A2',base+1000,'mastery',5);
let a=researchReport(db,0,base+86400000).retentionMotives.groups.find(r=>r.dimension==='motive'&&r.key==='mastery');assert.equal(a.d1Eligible,0);
a=researchReport(db,0,base+2*86400000).retentionMotives.groups.find(r=>r.dimension==='motive'&&r.key==='mastery');assert.equal(a.d1Eligible,1);assert.equal(a.d1Returned,1);
setResearchFlag(db,{identity:v,is_test:true});assert.equal(researchReport(db,0,today).returnSurvey.responses.some(r=>r.visitor===v),false);
// Phân trang không bỏ/mất sự kiện cùng timestamp, giữ API cũ 500 phần tử.
const pv=id(),ps=id();for(let i=0;i<1002;i++)emit(pv,ps,id(),'heartbeat',today-10000,{correct:1});
const one=researchTimeline(db,pv),two=researchTimeline(db,pv,one.nextCursor!),three=researchTimeline(db,pv,two.nextCursor!);
assert.equal(one.events.length,500);assert.equal(two.events.length,500);assert.equal(three.events.length,2);assert.equal(new Set([...one.events,...two.events,...three.events].map(e=>e.event)).size,1002);assert.equal(three.nextCursor,null);
assert.throws(()=>researchTimeline(db,pv,'{}'));
console.log('Khảo sát quay lại, cohort A và phân trang timeline: đạt.');
