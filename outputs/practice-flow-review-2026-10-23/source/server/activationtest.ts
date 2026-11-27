import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {ACTIVATION_VERSION,ACTIVATION_IDLE_MS,ActivationClock,readActivationState} from '../src/engine/activation';
import {APP_VERSION,ENGAGEMENT_VERSION} from '../src/engine/engagement';
import {TRACKING_VERSION} from '../src/engine/research';
import {initResearch,ingestEvents,researchReport,setResearchFlag} from './research';
const hex=(n:number)=>n.toString(16).padStart(32,'0'),base=Date.parse('2026-10-15T10:00:00+07:00'),day=86400000;
let serial=10000;
const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE events(visitor TEXT,user_id TEXT,type TEXT,mode TEXT,created INTEGER,device TEXT,ms INTEGER,score INTEGER,correct INTEGER,floor INTEGER,level INTEGER,wrong INTEGER)');initResearch(db);
const person=(n:number)=>{
 const visitor=hex(n),firstSession=hex(n+100),page=hex(n+200);let seq=0;
 const event=(type:string,dt:number,play:string|null=null,extra:any={},sid=firstSession)=>({event:hex(++serial),visitor,session:hex(n+300),play,type,mode:play?'sprint':null,occurred:base+dt,version:TRACKING_VERSION,source:{},device:'mobile',account:null,data:{schema:ENGAGEMENT_VERSION,app:APP_VERSION,activation:ACTIVATION_VERSION,activationSession:sid,activationFirstSession:firstSession,activationFirstAt:base,activationActiveAt:base+dt,activationStorage:'persistent',activationEligible:1,activationSeq:++seq,pageId:page,screen:'game',entry:'manual',...extra}});
 const send=(e:any)=>{ingestEvents(db,[e],null,e.occurred);return e;};
 return {visitor,firstSession,event,send,add:(type:string,dt:number,play:string|null=null,extra:any={},sid=firstSession)=>send(event(type,dt,play,extra,sid))};
};
const a=person(1),ap=hex(1001),ap2=hex(1002);
a.add('visit',0,null,{screen:'menu'});a.add('game_visit',0,null,{screen:'menu'});a.add('game_interaction',100,null,{screen:'menu',interactionEvidence:'trusted'});a.add('start',200,ap);const input=a.add('first_input',300,ap);a.send(input);a.add('combo_reach',400,ap,{combo:5});a.add('finish',500,ap);a.add('result_view',600,ap,{recordStatus:'first'});a.add('start',700,ap2);a.add('first_input',800,ap2);a.add('quit',900,ap2,{reason:'leave'});
// Reload thay mã phiên cũ và pageId nhưng giữ phiên đo mới: chỉ một người trong phễu.
a.add('game_visit',1000,null,{screen:'menu',pageId:hex(9001)});
for(const offset of [day,7*day]){const sid=hex(700+offset/day),play=hex(800+offset/day);a.add('game_visit',offset,null,{screen:'menu',pageId:hex(1000+offset/day),browser:'chrome'},sid);a.add('start',offset+100,play,{},sid);a.add('first_input',offset+200,play,{},sid);}
const b=person(2);b.add('visit',0);b.add('game_visit',0);
const c=person(3),cp=hex(3001);c.add('game_visit',0);c.add('start',100,cp,{entry:'automatic'});c.add('finish',10000,cp); // Tự chạy hết ván nhưng không nhập không phải chơi thật.
const d=person(4),dp=hex(4001),dp2=hex(4002);d.add('game_visit',0);d.add('game_interaction',50);d.add('start',100,dp);d.add('first_input',200,dp);d.add('quit',300,dp,{reason:'leave'});d.add('start',400,dp2);d.add('first_input',500,dp2);d.add('finish',600,dp2);d.add('result_view',700,dp2,{recordStatus:'improved'});
const recovery=person(5);recovery.add('visit',0,null,{screen:'password-reset',activationEligible:0,activationSession:undefined,activationFirstSession:undefined});
const existing=person(6);existing.send({...existing.event('start',-100,hex(6001)),data:{}});existing.add('game_visit',0);
const unknown=person(7);unknown.send({...unknown.event('visit',-100),data:{}});unknown.add('game_visit',0);
const memory=person(8);memory.add('game_visit',0,null,{activationStorage:'memory'});
const missing=person(9);missing.add('game_visit',1000,null,{},hex(9999));
const e=person(10),ep=hex(10001),ep2=hex(10002);e.add('game_visit',0);e.add('game_interaction',10);e.add('start',20,ep);e.add('first_input',30,ep);e.add('finish',40,ep);e.add('result_view',50,ep,{recordStatus:'improved'});e.send({...e.event('start',60,ep2),mode:'blitz'});e.send({...e.event('first_input',70,ep2),mode:'blitz'});
const badOrder=person(11),bp=hex(11001);badOrder.add('game_visit',0);badOrder.add('game_interaction',5);badOrder.add('first_input',10,bp);badOrder.add('start',20,bp);
const lostInteraction=person(12),lp=hex(12001);lostInteraction.add('game_visit',0);lostInteraction.add('start',10,lp);lostInteraction.add('first_input',20,lp);
const get=(until=base+9*day,filters={})=>researchReport(db,0,until,false,filters).activation;
let r=get();
assert.equal(r.devices,7);assert.equal(r.observed,7);assert.equal(r.pending,0);
assert.deepEqual(r.steps.map(x=>x.n),[7,4,3,2,2,2]);
assert.equal(r.coverage.existing,1);assert.equal(r.coverage.unknown,1);assert.equal(r.coverage.memoryOnly,1);assert.equal(r.coverage.recoveryOnly,1);assert.equal(r.coverage.missingFirst,1);
assert.equal(r.diagnostics.firstPlayQuit,1);assert.equal(r.diagnostics.interactionMissing,1);assert.equal(r.paths.find(x=>x.value==='automatic')!.played,0);
assert.equal(r.retention[0].devices,4);assert.equal(r.retention[0].d1Returned,1);assert.equal(r.retention[0].d7Returned,1);
assert.equal(get(base+14*3600000-1).retention[0].d1Eligible,0); // Chưa hết ngày D1.
assert.equal(get(base+38*3600000).retention[0].d1Eligible,4); // 00:00 ngày 17/10 (D1 kết thúc).
assert.equal(get(base+2000).observed,0);assert.equal(get(base+2000).diagnostics.interactionMissing,0);assert.equal(get(base+2000).steps.find(x=>x.id==='played')!.current,3);
assert.equal(r.aha.find(x=>x.id==='record')!.groups.find(x=>x.reached)!.n,1);assert.equal(r.aha.find(x=>x.id==='record')!.groups.find(x=>!x.reached)!.n,1);
assert.equal(r.aha.find(x=>x.id==='combo5')!.groups.find(x=>x.reached)!.replayed,1);
assert.equal(get(undefined,{browser:'other'}).devices,0);assert.equal(get(undefined,{mode:'sprint'}).steps.at(-1)!.n,2);
assert.equal(get(undefined,{browser:undefined}).devices,7);
setResearchFlag(db,{identity:a.visitor,is_test:true});assert.equal(get().devices,6);assert.equal(get().retention[0].d1Returned,0);
const before=db.prepare('SELECT COUNT(*) n FROM research_events').get();get();assert.deepEqual(db.prepare('SELECT COUNT(*) n FROM research_events').get(),before);
// Ván khởi động trong tab nền chỉ tính sau nhập thật; kết thúc trong nền vẫn thuộc ván đó.
const background=person(13),bgp=hex(13001);
background.add('start',-50,bgp,{activationEligible:0,activationSession:undefined,activationFirstSession:undefined,activationFirstAt:undefined});
background.add('game_visit',0);background.add('game_interaction',10);background.add('first_input',20,bgp);
background.add('finish',100,bgp,{activationEligible:0});background.add('result_view',200,bgp,{recordStatus:'none'});
const afterBackground=get();assert.equal(afterBackground.steps.find(x=>x.id==='played')!.n,3);assert.equal(afterBackground.steps.find(x=>x.id==='finished')!.n,2);assert.equal(afterBackground.steps.find(x=>x.id==='result')!.n,2);
// Phiên đo giữ qua reload, thời hạn theo hoạt động, dữ liệu lưu hỏng không làm hỏng game.
let ids=100;const clock=new ActivationClock(null,()=>hex(++ids));const first=clock.touch(base);const restored=new ActivationClock(readActivationState(JSON.stringify(first)),()=>hex(++ids));
assert.equal(restored.touch(base+1000).session,first.session);restored.touch(base+ACTIVATION_IDLE_MS);assert.equal(restored.state!.session,first.session);restored.touch(base+2*ACTIVATION_IDLE_MS);assert.notEqual(restored.state!.session,first.session);assert.equal(restored.state!.firstSession,first.session);assert.equal(readActivationState('broken'),null);
console.log('✓ Phễu cùng phiên/đúng mã ván, bỏ ván đầu không nhận ván sau, autoplay, reload, khôi phục mật khẩu, dữ liệu cũ và bộ lọc');
console.log('✓ D1/D7 chơi thật đúng ngày, mẫu chưa đủ quan sát, aha/kỷ lục đầu khác cải thiện, loại thử và không sửa dữ liệu');
db.close();
