import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {reportFixture,fixtureUntil} from './reportoptimizationfixture';
import {researchReport} from './research';
const dir=mkdtempSync(join(tmpdir(),'nham-report-cache-http-')),file=join(dir,'test.sqlite');
const fixture=reportFixture(file);fixture.close();
const child=spawn(process.execPath,['--import','tsx','index.ts'],{cwd:import.meta.dirname,env:{...process.env,DB_PATH:file,NODE_ENV:'development',PORT:'0',ADMIN_TOKEN:'report-cache-fixture-only'},stdio:['ignore','pipe','pipe']});
let log='',db:DatabaseSync|undefined;child.stdout.on('data',x=>log+=x);child.stderr.on('data',x=>log+=x);
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));
try{
 let base='';for(let i=0;i<200;i++){const match=log.match(/Kiểm thử ở cổng (\d+)/);if(match){base='http://127.0.0.1:'+match[1];break;}await sleep(30);}assert(base,log);
 const path='/api/admin/research?async=1&since=0&until='+fixtureUntil;
 assert.equal((await fetch(base+path)).status,404);
 const headers={Authorization:'Bearer report-cache-fixture-only'};
 const linksPath=base+'/api/admin/research-links';
 assert.equal((await fetch(linksPath)).status,404);
 const links=await fetch(linksPath,{headers});
 assert.equal(links.status,200);
 assert.equal(links.headers.get('Cache-Control'),'no-store');
 assert.equal((await links.json()).links.length,2);
 const get=async(suffix='')=>{const started=performance.now(),r=await fetch(base+path+suffix,{headers});assert.equal(r.status,200);assert.equal(r.headers.get('Cache-Control'),'no-store');const body=await r.json();assert(performance.now()-started<1000,'Polling must return without waiting for full history.');return body;};
 let out=await get();assert.equal(out.status,'pending');
 assert.equal((await fetch(base+'/health')).status,200);
 for(let i=0;i<100&&out.status==='pending';i++){await sleep(50);out=await get();}
 assert.equal(out.status,'ready',JSON.stringify(out));
 db=new DatabaseSync(file);const changes=db.prepare('SELECT total_changes() n').get()!.n;
 assert.deepEqual(out.value,JSON.parse(JSON.stringify(researchReport(db,0,fixtureUntil,false,{mode:'',device:'',browser:'',app:'',auth:'',layout:'',source:'',audience:''}))));
 const hit=await get();assert.equal(hit.snapshotAt,out.snapshotAt);assert.deepEqual(hit.value,out.value);
 const metadataOnly=await get('&known='+encodeURIComponent(out.snapshotAt+':'+out.completedAt));assert.equal(metadataOnly.status,'ready');assert(!('value' in metadataOnly));assert.equal(metadataOnly.completedAt,out.completedAt);
 const refreshed=await get('&refresh=1');assert.equal(refreshed.status,'ready');assert.equal(refreshed.refreshing,true);assert.deepEqual(refreshed.value,out.value);
 db.exec("INSERT INTO research_flags VALUES('http-control-change',1,'fixture',1)");const invalidated=await get();assert.equal(invalidated.status,'pending');assert(!('value' in invalidated));
 let next=invalidated;for(let i=0;i<100&&next.status==='pending';i++){await sleep(60);next=await get();}assert.equal(next.status,'ready');assert.notEqual(next.revision,out.revision);
 assert.equal(db.prepare('PRAGMA integrity_check').get()!.integrity_check,'ok');assert.equal(db.prepare('SELECT total_changes() n').get()!.n,Number(changes)+1);
 console.log('PASS HTTP auth/no-store, immediate pending/health response, full JSON parity, immediate cache hit, explicit background refresh and control-change invalidation while computing.');
}finally{db?.close();child.kill('SIGTERM');await Promise.race([new Promise(r=>child.once('exit',r)),sleep(10000)]);if(child.exitCode===null)child.kill('SIGKILL');rmSync(dir,{recursive:true,force:true});}
