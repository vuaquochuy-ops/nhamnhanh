import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes} from 'node:crypto';
import {Script} from 'node:vm';
import {initResearch,ingestEvents,researchReport,setResearchFlag} from './research';
import {practiceReport} from './practiceReport';
import {PRACTICE_MEASURE,cleanPracticeMeasure,type PracticeMeasure,type PracticeGroup} from '../src/engine/practiceMeasure';
import {APP_VERSION,ENGAGEMENT_VERSION} from '../src/engine/engagement';
import {TRACKING_VERSION} from '../src/engine/research';
import {ADMIN_HTML} from './researchAdmin';
const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE events(visitor TEXT,user_id TEXT,type TEXT,mode TEXT,created INTEGER,device TEXT,ms INTEGER,score INTEGER,correct INTEGER,floor INTEGER,level INTEGER,wrong INTEGER)');initResearch(db);
const id=()=>randomBytes(16).toString('hex'),visitor=id(),session=id(),visit=id(),run=id(),game=id(),at=Date.now()-200000,group:PracticeGroup={group:'a'.repeat(16),timing:'b'.repeat(16),skill:'C7',mode:'blitz',rules:'b8',targetMs:3000,budgetMs:3000};
let offset=0;
function send(p:Partial<PracticeMeasure>&{action:PracticeMeasure['action']},v=visitor,account:string|null='account-a'){
 const event={event:id(),visitor:v,session,play:null,type:'practice_flow',mode:p.group?.mode??null,occurred:at+offset++,version:TRACKING_VERSION,account,source:{},device:'mobile',data:{schema:ENGAGEMENT_VERSION,app:APP_VERSION,screen:'practice',auth:account?'account':'guest',practice:{version:PRACTICE_MEASURE,id:p.id??visit,visit,...p}}};ingestEvents(db,[event],account,event.occurred);return event;
}
const row={...group,n:1,slot:1,outcome:'wrong' as const,ms:1500,tries:1,inputError:0,assisted:0,corrected:0,independent:1,speedEligible:0,fast:0,mixed:0};
send({action:'open',source:'result',sourcePlay:id(),initial:'weak'});send({action:'cards',status:'ready',cards:[{...group,position:1,recommended:1,historical:0,errors:3}]});send({action:'select',group,location:'recommendation'});
send({action:'start',id:run,kind:'focus',seq:1,group,planned:6});send({action:'input',id:run,kind:'focus',seq:2});send({action:'checkpoint',id:run,kind:'focus',seq:3,rows:[row]});send({action:'help_open',id:run,kind:'focus',seq:4});
const terminal=send({action:'complete',id:run,kind:'focus',seq:6,activeMs:2500,helpMs:1500,completed:1,rows:[{...row,tries:2,assisted:1,corrected:1,independent:0}]});ingestEvents(db,[terminal],'account-a',terminal.occurred);
send({action:'checkpoint',id:run,kind:'focus',seq:5,rows:[row]}); // older snapshot arriving later must not undo help
send({action:'return_start',id:run,completed:1});
const aggregate={...group,n:4,correct:2,wrong:2,skipped:0,timedOut:0,assisted:0,fast:1,timed:2,meanMs:2000};
send({action:'transfer',id:run,gamePlay:game,completed:1,before:[aggregate],after:[{...aggregate,correct:4,wrong:0,timed:4,meanMs:1000}]});
send({action:'transfer',id:run,gamePlay:game,before:[aggregate],after:[aggregate]});
send({action:'transfer',id:run,gamePlay:id(),before:[aggregate],after:[{...aggregate,timing:'c'.repeat(16)}]});
const load=id();send({action:'load',id:load,loadOrigin:'preload',loadSource:'network',loadState:'start'});send({action:'load',id:load,loadOrigin:'preload',loadSource:'network',loadState:'success',elapsedMs:123});
const lost=id();send({action:'start',id:lost,kind:'mixed',seq:1});const left=id();send({action:'start',id:left,kind:'focus',seq:1});send({action:'exit',id:left,kind:'focus',seq:2,reason:'manual'});
send({action:'transfer',id:id(),gamePlay:id(),before:[],after:[aggregate]});
const raw=send({action:'select',group:{...group,typed:'123',q:'123 + 123',email:'private@example.test'} as any,password:'secret',roomCode:'123456'} as any);
const data=JSON.parse((db.prepare('SELECT data FROM research_events WHERE event=?').get(raw.event) as {data:string}).data);for(const forbidden of ['typed','123 + 123','private','secret','roomCode'])assert(!JSON.stringify(data).includes(forbidden));
assert.equal(cleanPracticeMeasure({version:PRACTICE_MEASURE,id:'bad',action:'start'}),undefined);assert.equal(cleanPracticeMeasure({version:PRACTICE_MEASURE,id:id(),action:'invented'}),undefined);
const malformed=cleanPracticeMeasure({version:PRACTICE_MEASURE,id:id(),action:'checkpoint',seq:Infinity,rows:[{...row,n:-1}],before:[{...aggregate,n:-1}],group:{...group,timing:'bad'},cards:Array(50).fill({...group,position:1,recommended:1,historical:0,errors:0})})!;assert.equal(malformed.seq,undefined);assert.equal(malformed.group,undefined);assert.equal(malformed.rows!.length,0);assert.equal(malformed.before!.length,0);assert.equal(malformed.cards!.length,32);
const report=researchReport(db,0,Date.now()).engagement;
assert.equal(report.input.runs,0);assert.equal(report.retention.length,0);
const p=report.practice;assert.equal(p.starts,3);assert.equal(p.completed,1);assert.equal(p.left,1);assert.equal(p.lost,1);assert.equal(p.questions.n,1);assert.equal(p.questions.assisted,1);assert.equal(p.questions.correct,0);assert.equal(p.questions.fast,0);assert.equal(p.cards[0].renderedVisits,1);assert.equal(p.cards[0].selectedVisits,1);assert.equal(p.hubStates[0].status,'ready');assert.equal(p.hubStates[0].visits,1);assert.equal(p.sources[0].source,'result');assert.equal(p.sources[0].opens,1);assert.equal(p.loads[0].n,1);assert.equal(p.loads[0].state,'success');assert.equal(p.transferGames,3);assert.equal(p.transfer[0].pairs,1);assert.equal(p.transfer[0].afterCorrect,4);assert.equal(p.noComparableGame,2);assert.equal(p.returnedPractices,1);
assert.equal(researchReport(db,at+100000,Date.now()).engagement.practice.events,0);assert.equal(researchReport(db,0,Date.now(),false,{device:'desktop'}).engagement.practice.events,0);assert.equal(researchReport(db,0,Date.now(),false,{mode:'sprint'}).engagement.practice.events,0);
assert(researchReport(db,0,Date.now(),false,{mode:'blitz'}).engagement.practice.visits>0,'mode funnel keeps its all-mode entry');
send({action:'start',id:run,kind:'mixed',seq:1},visitor,'account-b');assert.equal(researchReport(db,0,Date.now()).engagement.practice.starts,4);
setResearchFlag(db,{identity:visitor,is_test:true});assert.equal(researchReport(db,0,Date.now()).engagement.practice.events,0);
// A returning browser whose first visit predates the date filter is still measured today.
const returning=id(),oldAt=at-86400000;ingestEvents(db,[{event:id(),visitor:returning,session,play:null,type:'visit',mode:null,occurred:oldAt,version:TRACKING_VERSION,account:null,source:{},device:'mobile',data:{schema:ENGAGEMENT_VERSION,app:APP_VERSION}}],null,oldAt);
send({action:'open',id:id(),visit:id(),source:'menu'},returning,null);assert.equal(researchReport(db,at-100,Date.now()).engagement.practice.visits,1);
for(const script of ADMIN_HTML.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new Script(script[1]);assert(ADMIN_HTML.includes('Luyện tập · hành trình riêng'));
const synthetic=Array.from({length:10000},(_,i)=>({visitor:'v'+i,user_id:null,type:'practice_flow',occurred:at,source:{},data:{practice:{version:PRACTICE_MEASURE,action:'start',kind:'focus',id:id(),visit:id(),seq:1}}}));const before=performance.now();const large=practiceReport([{visitor:'all',first:at,events:synthetic}],0,Date.now());assert.equal(large.starts,10000);assert(performance.now()-before<3000);
db.close();console.log('PASS practice ingestion/report: privacy/bounds, deduped snapshots/terminals/transfers, owner isolation, filter/test exclusion, no ranked/retention pollution, load outcomes, comparable transfers, dashboard syntax and 10k-event report.');
