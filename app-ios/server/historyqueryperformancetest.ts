import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {performance} from 'node:perf_hooks';
import {initTraining,trainingRequest} from './training';
import {initPracticeHistory,readPracticeHistory} from './practiceHistory';
import {MASTERY_VERSION} from '../src/engine/sprintMastery';

process.env.APP_ENV='production';process.env.TRAINING_LIBRARY_ENABLED='1';
const now=1793099000000,DAY=86400000;
function database(){
 const db=new DatabaseSync(':memory:');
 db.exec(`CREATE TABLE research_events(event TEXT PRIMARY KEY,visitor TEXT,user_id TEXT,play TEXT,mode TEXT,occurred INTEGER,data TEXT);
 CREATE INDEX research_visitor ON research_events(visitor,occurred);
 CREATE INDEX research_play ON research_events(visitor,play,mode);
 CREATE TABLE skill_stats(id INTEGER PRIMARY KEY,visitor TEXT,user_id TEXT,mode TEXT,skill TEXT,n INTEGER,ok INTEGER,sk INTEGER,created INTEGER);
 CREATE TABLE runs(user_id TEXT,mode TEXT,created INTEGER);
 CREATE TABLE guest_tickets(owner TEXT,mode TEXT,started INTEGER,claimed_user TEXT,result TEXT);
 CREATE TABLE versus_aliases(alias TEXT PRIMARY KEY,owner TEXT);
 CREATE INDEX versus_alias_owner ON versus_aliases(owner);
 CREATE TABLE versus_study_event_owners(event TEXT PRIMARY KEY,owner TEXT NOT NULL);
 CREATE INDEX versus_study_event_owner ON versus_study_event_owners(owner);`);
 initPracticeHistory(db);initTraining(db);return db;
}
const body=(skill='C1')=>JSON.stringify({rules:'b8',ms:60000,questions:[{n:1,skill,outcome:'wrong',ms:1000}]});
const db=database(),sqls=new Set<string>(),plans:string[][]=[];
const put=db.prepare('INSERT INTO research_events VALUES(?,?,?,?,?,?,?)');
const map=db.prepare('INSERT INTO versus_study_event_owners VALUES(?,?)');
db.exec('BEGIN');
for(let i=0;i<120500;i++){
 const own=i>=120000,id='synthetic-'+i;
 put.run(id,own?'own-visitor':'other-visitor',null,id,'blitz',now-i,own?body():body('C4'));
 map.run(id,own?'g:fixture':'g:unrelated');
}
db.exec('COMMIT');
// Capture the actual statements used by both public readers. Assert access work
// is bounded by owner events, without depending on a specific SQL spelling.
const prepare=db.prepare.bind(db);
db.prepare=((sql:string)=>{
 if(sql.includes('SELECT event FROM versus_study_event_owners WHERE owner=?')){
  sqls.add(sql);
  const plan=prepare('EXPLAIN QUERY PLAN '+sql).all('g:fixture',now-30*DAY,now).map(r=>String(r.detail));
  const lookup=plan.findIndex(p=>/SEARCH e .*\(event=\?\)/.test(p));
  const ownerScan=plan.findIndex(p=>/SCAN o\b/.test(p));
  assert(lookup>ownerScan&&ownerScan>=0,'history query must read the bounded owner set before event-key lookups: '+JSON.stringify(plan));
  plans.push(plan);
 }
 return prepare(sql);
}) as typeof db.prepare;
const times:Record<string,number>={};
const measured=<T>(name:string,fn:()=>T):T=>{const start=performance.now();const result=fn();times[name]=+(performance.now()-start).toFixed(3);return result;};
const start=performance.now();
const timer=new Promise<number>(resolve=>setTimeout(()=>resolve(performance.now()-start),0));
const hub=measured('trainingHub',()=>trainingRequest(db,'g:fixture',null,now,false,now,{compact:true})) as any;
assert.deepEqual(hub.libraryHome.directions.map((d:any)=>d.id),['C1']);
const history=measured('practiceHistory',()=>readPracticeHistory(db,null,'fixture',now));
assert.equal(history.suggestions.length,1);assert.equal(history.suggestions[0].skill,'C1');assert.equal(history.suggestions[0].n,500);
assert.equal(readPracticeHistory(db,null,'unknown',now).suggestions.length,0);
assert.equal((trainingRequest(db,'g:unknown',null,now,false,now,{compact:true}) as any).libraryHome.directions.length,0);
// The same visitor string in unrelated events cannot authorize their history.
assert.equal(readPracticeHistory(db,'other-account',null,now).suggestions.length,0);
db.prepare('INSERT INTO versus_aliases VALUES(?,?)').run('g:fixture','u:account');
assert.equal(readPracticeHistory(db,null,'fixture',now).suggestions.length,0,'claimed guest cannot expose account history after logout');
assert.equal((trainingRequest(db,'g:fixture',null,now,false,now,{compact:true}) as any).libraryHome.directions.length,0);
assert.equal(readPracticeHistory(db,'account',null,now).suggestions[0].n,500);
assert.deepEqual((trainingRequest(db,'u:account',null,now,false,now,{compact:true}) as any).libraryHome.directions.map((d:any)=>d.id),['C1']);
assert.equal(sqls.size,2,'exercise both training and legacy practice history queries');
db.close();

// On a separate mixed fixture, compare every returned column/order with the
// previous query. Include more mappings than both pre-filter caps (500/1000).
const mixed=database(),insert=mixed.prepare('INSERT INTO research_events VALUES(?,?,?,?,?,?,?)'),mapped=mixed.prepare('INSERT INTO versus_study_event_owners VALUES(?,?)');
mixed.exec('BEGIN');
for(let i=0;i<1205;i++){
 const id='mixed-'+String(i).padStart(4,'0'),kind=i%11;
 const data=kind===6?'x'.repeat(65537):kind===7?'malformed-json':JSON.stringify({rules:kind===8?'b7':'b8',masteryVersion:MASTERY_VERSION,sprintTier:1,ms:60000,questions:[{n:1,skill:'C1',outcome:'wrong'}]});
 insert.run(id,'same-visitor',kind===1?'different-account':null,id,kind===2?'versus':kind===9?'zen':kind===10?'sprint':'blitz',kind===3?now+1:kind===4?now-31*DAY:now-Math.floor(i/3),data);
 mapped.run(id,'g:mixed');
}
// A mapping without a matching event must stay excluded.
mapped.run('missing-event','g:mixed');
mixed.exec('COMMIT');
for(const sql of sqls){
 const prior=sql.replace('o CROSS JOIN research_events e','o JOIN research_events e');
 assert.notEqual(prior,sql);
 for(const owner of ['g:mixed','g:unknown']){
  const args=[owner,now-30*DAY,now];
  const actual=mixed.prepare(sql).all(...args),expected=mixed.prepare(prior).all(...args);
  assert.deepEqual(actual,expected,'preserve owner isolation, time/payload/mode filters, pre-filter caps, and ordering');
  assert(actual.every(r=>r.event!=='missing-event'));
 }
}
mixed.close();
async function finish(){
 times.timerDelay=+(await timer).toFixed(3);
 assert(times.trainingHub<2000&&times.practiceHistory<2000&&times.timerDelay<3000,'large synthetic history must not monopolize the event loop: '+JSON.stringify(times));
 console.log(JSON.stringify({status:'PASS',environment:'synthetic in-memory DB, no production data',unrelatedEvents:120000,ownedEvents:500,timesMs:times,queryPlans:plans.slice(0,2),checks:['both actual reader plans bounded by owner','same historical directions and counts','new guest','account isolation','claimed guest logout and account access','all SQL output columns/order identical to previous query on mixed fixture','time/mode/payload/missing-event filters and 500/1000 caps','event-loop delay bounded']}));
}
finish().catch(e=>{console.error(e);process.exitCode=1;});
