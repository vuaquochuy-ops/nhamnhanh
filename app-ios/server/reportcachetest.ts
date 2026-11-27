import {ReportStore} from './reportStore';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {ResearchReportCache,initReportRevision,reportRevision,REPORT_REFRESH_MS,type ResearchRequest,type ResearchSnapshot} from './reportCache';
import {ReportProcess} from './reportProcess';
import {reportFixture,fixtureUntil} from './reportoptimizationfixture';
import {researchReport} from './research';
const tick=()=>new Promise(r=>setImmediate(r));
let now=1000,revision='a',calls=0,finish!:(v:ResearchSnapshot)=>void,fail!:(e:Error)=>void;
const cache=new ResearchReportCache(()=>{calls++;return new Promise((resolve,reject)=>{finish=resolve;fail=reject;});},()=>revision,()=>now);
const request:ResearchRequest={since:0,until:null,afterDistribution:false,filters:{}};
const snapshot=(n:number):ResearchSnapshot=>({value:{totals:{n}},snapshotAt:now,completedAt:now,through:now});
assert.equal(cache.poll(request).status,'pending');await tick();assert.equal(calls,1);
for(let i=0;i<30;i++)assert.equal(cache.poll({...request,filters:{mode:'',device:''}}).status,'pending');
assert.equal(calls,1,'Live upper bound and filter ordering must not create duplicate jobs.');
finish(snapshot(1));await tick();let result=cache.poll(request);assert.equal(result.status,'ready');
assert.deepEqual((result as any).value,{totals:{n:1}});assert.equal(calls,1);
now+=REPORT_REFRESH_MS+1;result=cache.poll(request);assert.equal(result.status,'ready');assert.equal((result as any).refreshing,true);await tick();assert.equal(calls,2);
fail(Error('fixture timeout'));await tick();result=cache.poll(request);assert.equal(result.status,'ready');assert.equal((result as any).error,'fixture timeout');assert.deepEqual((result as any).value,{totals:{n:1}});
now+=31000;cache.poll(request);await tick();revision='flag-changed';assert.equal(cache.poll(request).status,'pending','Sensitive revision must hide stale cache immediately.');
finish(snapshot(2));await tick();assert.equal(cache.poll(request).status,'pending','Old in-flight result cannot publish after invalidation.');await tick();assert.equal(calls,4);finish(snapshot(3));await tick();assert.deepEqual((cache.poll(request) as any).value,{totals:{n:3}});
cache.poll({...request,filters:{mode:'sprint'}});await tick();assert.equal(calls,5);finish(snapshot(4));await tick();assert.deepEqual((cache.poll(request) as any).value,{totals:{n:3}},'Filter keys cannot share result bodies.');
cache.poll(request,true);await tick();cache.invalidate();finish(snapshot(5));await tick();assert.equal(cache.poll(request).status,'pending');await tick();cache.close();finish(snapshot(6));await tick();assert.throws(()=>cache.poll(request),/khởi động/);
console.log('PASS single flight, live cache hit, stale refresh failure, filter isolation, revision/in-flight race, explicit invalidation and close.');

const dir=mkdtempSync(join(tmpdir(),'nham-report-cache-')),file=join(dir,'fixture.sqlite');
let db:DatabaseSync|undefined;const worker=new ReportProcess(file);
try{
 db=reportFixture(file);db.exec('CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY); INSERT INTO users VALUES(\'fixture-account\')');
 const original=reportRevision(db);
 db.exec("INSERT INTO users VALUES('new-account-during-report')");
 assert.equal(reportRevision(db),original,'New accounts must not revoke a coherent historical report.');
 // Continuous registrations must not starve an in-flight report. Deletion still
 // revokes it, including delete+insert with an unchanged account count.
 let publish!:(v:ResearchSnapshot)=>void,computes=0;
 const live=new ResearchReportCache(()=>{computes++;return new Promise(resolve=>publish=resolve);},()=>reportRevision(db!));
 live.poll(request);await tick();
 for(let n=0;n<20;n++){db.prepare('INSERT INTO users VALUES(?)').run('registration-'+n);assert.equal(live.poll(request).status,'pending');}
 assert.equal(computes,1);
 publish({value:{synthetic:true},snapshotAt:1,completedAt:2,through:1});await tick();
 assert.equal(live.poll(request).status,'ready','Registration traffic cannot discard the finished snapshot.');
 live.poll(request,true);await tick();
 db.exec("DELETE FROM users WHERE id='registration-0'; INSERT INTO users VALUES('replacement-account')");
 assert.equal(live.poll(request).status,'pending','Same-count account replacement still revokes cached data.');
 publish({value:{revoked:true},snapshotAt:3,completedAt:4,through:3});await tick();
 assert.equal(live.poll(request).status,'pending','Deleted-account job cannot publish.');await tick();
 publish({value:{safe:true},snapshotAt:5,completedAt:6,through:5});await tick();
 assert.deepEqual((live.poll(request) as any).value,{safe:true});live.close();
 const expected=JSON.parse(JSON.stringify(researchReport(db,0,fixtureUntil,false,{})));
 const fromWorker=await worker.run({kind:'research-cache',since:0,until:fixtureUntil,afterDistribution:false,filters:{}}) as ResearchSnapshot;
 assert.deepEqual(fromWorker.value,expected);assert.equal(fromWorker.through,fixtureUntil);assert(fromWorker.completedAt>=fromWorker.snapshotAt);
 const currentRevision=reportRevision(db),changes=db.prepare('SELECT total_changes() n').get()!.n;
 assert.equal(reportRevision(db),currentRevision);assert.equal(db.prepare('SELECT total_changes() n').get()!.n,changes);
 for(const sql of ["INSERT INTO research_flags VALUES('fixture-flag',1,'fixture',1)","INSERT INTO versus_aliases VALUES('g:fixture-alias','u:fixture-account')","DELETE FROM users WHERE id='fixture-account'","UPDATE research_links SET note='new note' WHERE code='fixture_a'"]){
  const before=reportRevision(db);db.exec(sql);assert.notEqual(reportRevision(db),before,sql);
 }
 initReportRevision(db);
 const store=new ReportStore(join(dir,'reports'));
 const make=()=>new ResearchReportCache(async (_request,publish)=>{
  publish('overview',snapshot(7));
  await tick();
  return snapshot(8);
 },()=>reportRevision(db!),()=>now,store);
 let persistent=make();
 persistent.poll(request,false,'',true);
 await tick();
 assert.equal(persistent.poll(request,false,'',true).status,'partial');
 await tick();
 assert.equal(persistent.poll(request).status,'ready');
 persistent.close();
 db.close();
 db=new DatabaseSync(file);
 persistent=make();
 assert.deepEqual((persistent.poll(request) as any).value,{totals:{n:8}},'Valid report survives restart.');
 persistent.close();
 db.exec("DELETE FROM users WHERE id='replacement-account'");
 db.close();
 db=new DatabaseSync(file);
 persistent=make();
 assert.equal(persistent.poll(request).status,'pending','A deletion while the cache is closed revokes the disk copy.');
 persistent.close();
 assert.equal(db.prepare('PRAGMA integrity_check').get()!.integrity_check,'ok');
 console.log('PASS new-account stability, real read-only worker output parity, consistent snapshot metadata, no revision-query writes and flags/alias/account deletion/link edit invalidation.');
}finally{worker.close();db?.close();rmSync(dir,{recursive:true,force:true});}
