import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {researchReport} from './research';
import {pairStudyReport} from './versusPairReport';
import {engagementReport} from './engagementReport';
import {ENGAGEMENT_VERSION} from '../src/engine/engagement';
import {reportFixture,fixtureBase,fixtureDay,fixtureUntil,fixtureId} from './reportoptimizationfixture';

const db=reportFixture(':memory:','mixed');
const fingerprint=()=>createHash('sha256').update(JSON.stringify(db.prepare('SELECT event,visitor,user_id,occurred,source,data FROM research_events ORDER BY event').all())).digest('hex');
const before=fingerprint(),changes=db.prepare('SELECT total_changes() n').get()!.n;
// Any accidental write now fails, including DDL or a mutation to an unrelated table.
db.exec('PRAGMA query_only=ON');
const queries:string[]=[];
const observed=new Proxy(db,{get(target,key){if(key==='prepare')return (sql:string)=>{queries.push(sql);return target.prepare(sql);};const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;}});
const report=researchReport(observed,0,fixtureUntil);
assert.equal(report.excluded,3,'a test account excludes both devices, plus one test visitor');
assert.equal(report.totals.visitors,9);
assert.equal(report.engagement.library.visits,36,'four in-range library visits per retained device');
assert.equal(report.engagement.library.serverEvents,108,'authoritative receipts survive unchanged');
assert(!report.visitors.some(p=>[fixtureId(1),fixtureId(2),fixtureId(5)].includes(p.visitor)));
assert(report.visitors.some(p=>p.visitor===fixtureId(12)),'disabled flag is retained');
assert.equal(queries.filter(sql=>sql==='SELECT event,owner FROM versus_study_event_owners').length,1);
assert(!queries.some(sql=>sql==='SELECT owner FROM versus_study_event_owners WHERE event=?'),'no per-event SQL ownership probes');
const recent=researchReport(db,fixtureBase+fixtureDay,fixtureUntil);
assert.equal(recent.totals.visitors,0,'old devices cannot become new when the lower date changes');
assert.equal(recent.engagement.library.visits,27,'recent library activity of old devices is retained');
assert.deepEqual(researchReport(db,0,fixtureUntil),report,'repeat calculation has no job-local residue');
assert.equal(db.prepare('SELECT total_changes() n').get()!.n,changes);
assert.equal(fingerprint(),before,'reporting never changes a raw event');
db.close();

// Last non-null value wins, including zero/false, with the exact legacy ordering.
const visitor=fixtureId(90),play=fixtureId(91),session=fixtureId(92);
const events=[
 {type:'start',occurred:fixtureBase,data:{schema:ENGAGEMENT_VERSION,acceptedInputs:5,staleInputs:4,duplicatePointers:3,firstInputMs:100}},
 {type:'heartbeat',occurred:fixtureBase+1,data:{schema:ENGAGEMENT_VERSION,acceptedInputs:null,staleInputs:0,duplicatePointers:undefined}},
 {type:'finish',occurred:fixtureBase+2,data:{schema:ENGAGEMENT_VERSION,acceptedInputs:0,duplicatePointers:1}},
].map((e,n)=>({...e,event:fixtureId(100+n),visitor,user_id:null,session,play,mode:'sprint',source:{}}));
const engagement=engagementReport([{visitor,first:fixtureBase,events}],fixtureUntil);
assert.equal(engagement.input.accepted,0);assert.equal(engagement.input.stale,0);assert.equal(engagement.input.duplicates,1);
assert.equal(engagement.paths.find(p=>p.entry==='manual')?.started,0);
const prototypeData=JSON.parse(JSON.stringify({schema:ENGAGEMENT_VERSION,acceptedInputs:null}));
Object.defineProperty(prototypeData,'__proto__',{value:{acceptedInputs:7},enumerable:true});
const prototypeReport=engagementReport([{visitor,first:fixtureBase,events:[{...events[0],data:prototypeData}]}],fixtureUntil);
assert.equal(prototypeReport.input.accepted,7,'legacy Object.assign setter semantics are preserved for historical payloads');

// Stopped study cannot change when future events are appended to the people input.
const study=reportFixture();
const people=new Map<string,any>();
for(const row of study.prepare('SELECT * FROM research_events ORDER BY occurred,event').iterate()){
 const e:any={...row,source:JSON.parse(String(row.source)),data:JSON.parse(String(row.data))};
 const p=people.get(e.visitor)??{visitor:e.visitor,first:e.occurred,events:[]};p.events.push(e);people.set(e.visitor,p);
}
const ps=[...people.values()],cutoff=fixtureBase+8*fixtureDay;
const clipped=ps.map(p=>({...p,events:p.events.filter((e:any)=>e.occurred<=cutoff)}));
assert.deepEqual(pairStudyReport(study,ps,fixtureUntil),pairStudyReport(study,clipped,fixtureUntil));
// The account-only path does not need to load the guest-owner table.
let ownerScans=0;
const tracked=new Proxy(study,{get(target,key){if(key==='prepare')return (sql:string)=>{if(sql==='SELECT event,owner FROM versus_study_event_owners')ownerScans++;return target.prepare(sql);};const v=Reflect.get(target,key,target);return typeof v==='function'?v.bind(target):v;}});
pairStudyReport(tracked,ps.map(p=>({...p,events:p.events.filter((e:any)=>e.user_id)})),fixtureUntil);
assert.equal(ownerScans,0);
study.close();

// A report's existing read transaction stays coherent while gameplay/flags change.
const folder=mkdtempSync(join(tmpdir(),'nham-report-snapshot-'));
try{
 const file=join(folder,'fixture.sqlite'),writer=reportFixture(file);
 writer.exec('PRAGMA journal_mode=WAL');
 const reader=new DatabaseSync(file,{readOnly:true});
 try{
  const old=researchReport(reader,0,fixtureUntil);
  reader.exec('BEGIN');reader.prepare('SELECT COUNT(*) FROM research_events').get();
  // Late telemetry and administrative changes land after this read snapshot.
  writer.prepare('INSERT INTO research_events SELECT ?,?,NULL,session,play,type,mode,occurred,?,version,source,device,data FROM research_events ORDER BY occurred,event LIMIT 1').run(fixtureId(9000),fixtureId(99),fixtureUntil+100);
  writer.prepare('INSERT INTO research_flags VALUES(?,1,?,?)').run('shared-account','synthetic update',fixtureUntil);
  writer.prepare('UPDATE versus_aliases SET owner=? WHERE alias=?').run('u:new-claim','g:fixture-2');
  assert.deepEqual(researchReport(reader,0,fixtureUntil),old,'bulk ownership, flags and telemetry use the same read snapshot');
  reader.exec('COMMIT');
  const latest=researchReport(reader,0,fixtureUntil);
  assert.equal(latest.totals.visitors,11,'next read sees the late new visitor and excludes two linked test devices');
  assert.equal(latest.excluded,2);assert.notDeepEqual(latest,old);
 }finally{reader.close();writer.close();}
}finally{rmSync(folder,{recursive:true,force:true});}
console.log('✓ Report read-only; linked test devices, old cohorts, authoritative receipts, merge order, stopped-study bounds and concurrent snapshot consistency preserved; one bulk guest scan, no per-event probes.');
