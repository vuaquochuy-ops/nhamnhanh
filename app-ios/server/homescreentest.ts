import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash,randomBytes} from 'node:crypto';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {initRunStorage} from './runStorage';
import {initSprintMastery,masteryState} from './sprintMastery';
import {initTraining} from './training';
import {browserContext,guideKind,homescreenCardEligible,homescreenPromptEligible,homescreenUrl} from '../src/engine/homescreen';
import {mergeSnapshot,MAX_ESCAPE_BYTES} from '../src/engine/escapeFlow';
import {HOMESCREEN_TTL,initHomescreen,createHomescreen,refreshHomescreen,redeemHomescreen,resolveGuestOwner,purgeHomescreen,homescreenInstalled} from './homescreenHandoff';

const ios='Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148';
const safari=ios+' Version/26.0 Safari/604.1',android='Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/139.0 Mobile Safari/537.36';
for(const [ua,context,kind] of [[safari,'safari','generic'],[ios+' Version/18.6 Safari/604.1','safari','ios18'],[ios+' Safari/604.1','safari','generic'],[safari+' Barcelona','inapp-ios','generic'],[android+'; wv)','inapp-android','generic'],[android,'chrome-android','android'],[safari+' CriOS/139','other','generic']] as const){assert.equal(browserContext(ua),context);assert.equal(guideKind(ua,context),kind);}
assert.equal(browserContext(safari,'',0,true),'standalone');assert.equal(browserContext('Safari/604.1 Version/26.0','MacIntel',5),'safari');
assert.equal(browserContext('Mozilla Chrome/139 Safari/537'),'other');
const p={context:'safari' as const,completed:2,installed:false,closed:false,later:0,prompted:false,fromApp:false};
assert(homescreenPromptEligible(p));assert(homescreenPromptEligible({...p,completed:3}));
for(const q of [{completed:1},{installed:true},{closed:true},{later:1},{prompted:true},{fromApp:true},{context:'standalone' as const},{context:'inapp-ios' as const}])assert(!homescreenPromptEligible({...p,...q}));
assert(homescreenCardEligible({...p,fromApp:true,prompted:true} as typeof p));
for(const q of [{completed:0},{completed:1},{installed:true},{closed:true},{context:'other' as const}])assert(!homescreenCardEligible({...p,...q}));
const url=new URL(homescreenUrl('https://example.com/?link=x&arrival=y&repeat=1&repeat=2&h=old#anchor','once'));
assert.equal(url.searchParams.get('link'),'x');assert.equal(url.searchParams.get('arrival'),'y');assert.deepEqual(url.searchParams.getAll('repeat'),['1','2']);assert.equal(url.searchParams.get('hs'),'once');assert.equal(url.searchParams.get('h'),null);assert.equal(url.hash,'#anchor');

const folder=mkdtempSync(join(tmpdir(),'nham-homescreen-')),file=join(folder,'durable.sqlite');let db=new DatabaseSync(file);
process.env.TRAINING_LIBRARY_ENABLED='1';
const source=randomBytes(32).toString('hex'),dest=randomBytes(32).toString('hex');
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
const initial={'pb:s7:sprint':'50000','pb:b8:blitz':'300','pb:t4:zen':'90','sprint-history:v1:guest':JSON.stringify({plays:3,last:{1:50000},stale:{1:0}})};
const newer={...initial,'pb:s7:sprint':'42000','sprint-history:v1:guest':JSON.stringify({plays:4,last:{1:42000},stale:{1:0}})};
function setup(){db.exec('PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS tickets(id TEXT PRIMARY KEY,user_id TEXT,mode TEXT,seed INTEGER,started INTEGER,used INTEGER DEFAULT 0,rules TEXT); CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY,user_id TEXT,mode TEXT,value REAL,score INTEGER,correct INTEGER,duration REAL,floor INTEGER,created INTEGER,rules TEXT);');initRunStorage(db);initSprintMastery(db);initTraining(db);initHomescreen(db);}
const measures=(snapshot:any,owner=source)=>({tier:masteryState(db,'g:'+owner).tier,pb:{sprint:Number(snapshot['pb:s7:sprint']),blitz:Number(snapshot['pb:b8:blitz']),zen:Number(snapshot['pb:t4:zen'])},localHistory:JSON.parse(snapshot['sprint-history:v1:guest']).plays});
try{
 setup();db.prepare('INSERT INTO sprint_mastery_state(owner,tier,completed) VALUES(?,3,0)').run('g:'+source);
 let cap=createHomescreen(db,source,initial),before=measures(initial);
 const used=redeemHomescreen(db,cap.code,null,null);assert.deepEqual(used.snapshot,initial);assert.equal(resolveGuestOwner(db,hash(used.guestToken!)),source);assert.equal(homescreenInstalled(db,source),true);
 assert.equal(db.prepare('SELECT COUNT(*) AS n FROM homescreen_snapshots').get()!.n,0);assert.throws(()=>redeemHomescreen(db,cap.code,null,null),/homescreen_used/);assert.deepEqual(measures(initial),before);
 console.log(JSON.stringify({case:'within_ttl_and_source_preserved',before,after:measures(used.snapshot)}));
 cap=createHomescreen(db,source,initial,1000);assert.equal(cap.expires,1000+HOMESCREEN_TTL);assert.throws(()=>redeemHomescreen(db,cap.code,null,null,cap.expires),/homescreen_expired/);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM homescreen_handoffs WHERE id=?').get(hash(cap.code))!.n,0);
 console.log(JSON.stringify({case:'expired_source_preserved',before,after:measures(initial)}));
 cap=createHomescreen(db,source,initial);db.close();db=new DatabaseSync(file);setup();const rebooted=redeemHomescreen(db,cap.code,null,null);assert.deepEqual(rebooted.snapshot,initial);
 console.log(JSON.stringify({case:'server_restart',before,after:measures(rebooted.snapshot)}));
 cap=createHomescreen(db,source,initial);refreshHomescreen(db,cap.code,source,newer);assert.throws(()=>refreshHomescreen(db,cap.code,dest,newer),/homescreen_expired/);
 assert.throws(()=>refreshHomescreen(db,cap.code,source,{'pb:s7:sprint':'x'.repeat(MAX_ESCAPE_BYTES)}),/handoff_payload/);
 const refreshed=redeemHomescreen(db,cap.code,null,null);assert.deepEqual(refreshed.snapshot,newer);assert.deepEqual(measures(initial),before);
 console.log(JSON.stringify({case:'played_more_in_safari_then_restore_including_failed_refresh',before,after:measures(refreshed.snapshot)}));
 cap=createHomescreen(db,source,newer);const localStorageCleared=redeemHomescreen(db,cap.code,null,null);assert.deepEqual(localStorageCleared.snapshot,newer);
 console.log(JSON.stringify({case:'source_local_storage_cleared_server_capsule_survives',before:measures(newer),after:measures(localStorageCleared.snapshot)}));
 db.prepare('INSERT INTO sprint_mastery_state(owner,tier,completed) VALUES(?,5,0)').run('g:'+dest);
 cap=createHomescreen(db,source,newer);const withPrior=redeemHomescreen(db,cap.code,dest,null);assert.equal(resolveGuestOwner(db,dest),source);assert.equal(masteryState(db,'g:'+source).tier,5);
 const target={...initial,'pb:s7:sprint':'39000','pb:b8:blitz':'500'};const merged=mergeSnapshot(target,withPrior.snapshot);assert.equal(merged['pb:s7:sprint'],'39000');assert.equal(merged['pb:b8:blitz'],'500');assert.deepEqual(mergeSnapshot(merged,withPrior.snapshot),merged);
 console.log(JSON.stringify({case:'destination_stronger_merge',before:{source:before,destination:{tier:5,sprint:39000,blitz:500}},after:measures(merged)}));
 const previous=createHomescreen(db,source,initial),current=createHomescreen(db,source,newer);assert.deepEqual(redeemHomescreen(db,previous.code,null,null).snapshot,newer);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM homescreen_snapshots').get()!.n,1);assert.deepEqual(redeemHomescreen(db,current.code,null,null).snapshot,newer);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM homescreen_snapshots').get()!.n,0);
 assert.throws(()=>redeemHomescreen(db,'invalid',null,null),/homescreen_expired/);
 purgeHomescreen(db,Date.now()+HOMESCREEN_TTL+1);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM homescreen_handoffs').get()!.n,0);
 const bytes=readFileSync(file);assert(!bytes.includes(Buffer.from(current.code)),'plaintext code must never be stored');
 console.log('PASS homescreen UA/query/eligibility; durable one-use/30-day expiry/restart/refresh/alias/merge/source preservation. Android shared storage and iOS URL selection still require real-device QA.');
}finally{db.close();rmSync(folder,{recursive:true,force:true});}
