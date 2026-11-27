import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {randomBytes} from 'node:crypto';import {Script,runInNewContext} from 'node:vm';import {TOWER_ADMIN_SCRIPT} from './towerAdmin';
import {initResearch,ingestEvents,researchReport,setResearchFlag} from './research';import {APP_VERSION} from '../src/engine/engagement';import {proportion} from './towerReport';import {ADMIN_HTML} from './researchAdmin';
const id=()=>randomBytes(16).toString('hex'),db=new DatabaseSync(':memory:'),DAY=86400000,base=Date.parse('2026-10-19T12:00:00+07:00');
db.exec('CREATE TABLE events(visitor TEXT,user_id TEXT,type TEXT,mode TEXT,created INTEGER,device TEXT,ms INTEGER,score INTEGER,correct INTEGER,floor INTEGER,level INTEGER,wrong INTEGER); CREATE TABLE tower_rollouts(version TEXT PRIMARY KEY,activated INTEGER);CREATE TABLE tower_receipts(play TEXT,finished INTEGER,rules TEXT,ranked INTEGER,duration INTEGER,floor INTEGER,correct INTEGER)');initResearch(db);db.prepare('INSERT INTO tower_rollouts VALUES(?,?)').run('t4',base);
const visitor=id(),session=id(),meta={floor:38,slot:8,profile:'mul-4',task:'mul',band:4,attempt:0,budgetMs:12000,role:'prepare',features:'same target',variant:'00000001'};
function send(v:string,play:string,type:string,at:number,data:any={},mode='zen',rules='t4'){
 const event=id();ingestEvents(db,[{event,visitor:v,session,play,type,mode,occurred:at,version:'distribution-v1',source:{},device:'mobile',data:{schema:'engagement-v1',app:APP_VERSION,browser:'safari',auth:'guest',layout:'phone',rules,towerMeasure:'tower-measure-v2',...data}}],null,at);
 return JSON.parse(String(db.prepare('SELECT data FROM research_events WHERE event=?').get(event)!.data));
}
function start(v:string,at:number,rules='t4',mode='zen'){const p=id();send(v,p,'start',at,{},mode,rules);send(v,p,'first_input',at+10,{},mode,rules);return p;}
const lostVisitor=id(),lostPlay=start(lostVisitor,base-DAY,'t3');send(lostVisitor,lostPlay,'quit',base-DAY+50,{},'zen','t3');
const old=start(visitor,base-DAY,'t3');send(visitor,old,'quit',base-DAY+50,{},'zen','t3');
const p=start(visitor,base+100);const rows=[{n:1,outcome:'correct',ms:2000,skill:'M9',tower:meta},{n:2,outcome:'timeout',ms:12000,skill:'M9',tower:{...meta,slot:9,role:'boss',variant:'00000002'}},{n:3,outcome:'correct',ms:3000,skill:'M9',tower:{...meta,slot:9,role:'boss',attempt:1,variant:'00000003'}}];
send(visitor,p,'finish',base+20000,{questions:rows,towerCurrent:{...meta,floor:39,slot:1,role:'entry'},towerPresented:rows.map(q=>q.tower),towerEnd:'manual',activeMs:19900});
send(visitor,p,'tower_save',base+20100,{towerSaveState:'pending',towerSaveStage:'chunk',towerSaveCode:503});send(visitor,p,'tower_save',base+20200,{towerSaveState:'confirmed',towerSaveStage:'finish',towerSaveRanked:1});
db.prepare('INSERT INTO tower_receipts VALUES(?,?,?,?,?,?,?)').run(p,base+20300,'t4',1,19900,39,2);
const day1=start(visitor,base+DAY);send(visitor,day1,'finish',base+DAY+100,{towerEnd:'hearts'});
const before=start(visitor,base-100000,'s7','sprint'),other=id();start(other,base-1000,'s7','sprint');const otherPlay=start(other,base+1000);send(other,otherPlay,'quit',base+2000);
let w=researchReport(db,base,base+2*DAY).tower,g=w.groups.find(g=>g.rules==='t4'&&g.towerHistory==='old_tower')!;
assert.equal(w.legacyAdoption.devices,2);assert.equal(w.legacyAdoption.triedT4,1);assert.equal(w.legacyAdoption.returnedGame,1);assert.equal(w.legacyAdoption.observationComplete,false);assert.equal(g.entered,2);assert.equal(g.cohortDevices,1);assert.equal(g.d1Returned,1);assert.equal(g.d1Eligible,1);assert.equal(g.d7Eligible,0);assert.equal(g.d7Pending,1);assert.equal(g.saves.serverConfirmed,1);assert.equal(g.saves.unobserved,1);assert.equal(w.saveEvents.find(s=>s.state==='pending')!.plays,1);
assert.equal(w.groups.find(g=>g.towerHistory==='other_game')!.entered,1);
const f=w.floors.find(f=>f.rules==='t4'&&f.floor===38)!;assert.equal(f.reached,1);assert.equal(f.cleared,1);assert.equal(f.first.n,2);assert.equal(f.replacement.n,1);assert.equal(f.prepare.correct,1);assert.equal(f.boss.timeout,1);assert.equal(f.boss.correct,0);assert.equal(w.floors.find(f=>f.rules==='t4'&&f.floor===39)!.manual,1);
const late=researchReport(db,base+DAY-100,base+2*DAY).tower.groups.find(g=>g.rules==='t4')!;assert.equal(late.entered,1);assert.equal(late.cohortDevices,0);assert.equal(late.d1Eligible,0,'filter must not re-enrol an existing device');
assert.equal(researchReport(db,base,base+10000).tower.groups.find(g=>g.towerHistory==='old_tower')!.saves.serverConfirmed,0,'no future receipt');
const end7=start(visitor,base+7*DAY);send(visitor,end7,'quit',base+7*DAY+100);
w=researchReport(db,base,base+9*DAY).tower;g=w.groups.find(g=>g.rules==='t4'&&g.towerHistory==='old_tower')!;assert.equal(w.legacyAdoption.observationComplete,true);assert.equal(g.d7Eligible,1);assert.equal(g.d7Returned,1);
assert.equal(w.cohorts.filter(c=>c.rules==='t4'&&c.towerHistory==='old_tower').length,1);
// Same standard + timer, genuinely new variants across dates, with equal per-device weights.
for(const [v,speed] of [[id(),2000],[id(),4000]] as const){for(let d=2;d<=4;d++){
 const p=start(v,base+d*DAY);const qs=Array.from({length:d===2?5:10},(_,i)=>({n:i+1,ms:speed-(d-2)*200,outcome:i<2?'wrong':'correct',skill:'M9',tower:{...meta,slot:1,role:'entry',variant:(d*1000+i).toString(16).padStart(8,'0')}}));
 send(v,p,'finish',base+d*DAY+20000,{questions:qs,towerEnd:'hearts'});
}}
w=researchReport(db,base,base+9*DAY).tower;const progress=w.progress.find(p=>p.profile==='mul-4')!;assert.equal(progress.devices,2);assert.equal(progress.pairs,2);assert.equal(progress.earlyN,10);assert.equal(progress.lateN,20);assert(Math.abs(progress.medianAccuracyDelta!-.2)<1e-9);assert.equal(progress.medianCorrectMsDelta,-400);
const invalid=send(other,id(),'tower_save',base+50000,{towerSaveState:'secret',towerSaveStage:'password',towerSaveCode:999,towerCurrent:{...meta,variant:'<private>'},typed:1234,questions:[{n:1,ms:1000,outcome:'wrong',observedAt:base+50001,tower:meta}]});assert.equal(invalid.questions[0].observedAt,undefined);assert.equal(invalid.towerSaveState,undefined);assert.equal(invalid.towerCurrent.variant,undefined);assert(!JSON.stringify(invalid).includes('1234'));
setResearchFlag(db,{identity:visitor,is_test:true});assert.equal(researchReport(db,base,base+9*DAY).tower.groups.some(g=>g.towerHistory==='old_tower'),false);
for(const match of ADMIN_HTML.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new Script(match[1]);
assert.equal(proportion(0,0).rate,null);assert.equal(proportion(10,10).high,1);assert(proportion(50,100).low!<.5&&proportion(50,100).high!>.5);
const sections:string[]=[];runInNewContext(TOWER_ADMIN_SCRIPT+';renderTower(w,target);',{w,target:{append(){}},section:(_target:any,title:string)=>sections.push(title),table:()=>({}),el:()=>({}),rate:(n:number,total:number)=>total?String(n/total):'—',d:(n:number)=>String(n)});assert(sections.some(s=>s.includes('nhịp từng tầng')));assert(sections.some(s=>s.includes('server xác nhận')));assert(sections.some(s=>s.includes('tiến bộ')||s.includes('Tiến bộ')));
db.close();console.log('PASS tower report v2: global cohort anchors, old-tower split, daily cohorts, maturity, floor outcomes, first vs retry bosses, immutable receipt join, no future leakage, paired fresh-variant progress, whitelist and admin JS.');
