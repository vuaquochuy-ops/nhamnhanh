import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {reportEvents,ReportPayloads} from './reportEvents';

const dir=mkdtempSync(join(tmpdir(),'nham-report-payloads-'));
try{
 const file=join(dir,'synthetic.sqlite'),writer=new DatabaseSync(file);
 writer.exec('PRAGMA journal_mode=WAL; CREATE TABLE research_events(event TEXT,visitor TEXT,user_id TEXT,session TEXT,play TEXT,type TEXT,mode TEXT,occurred INTEGER,received INTEGER,version TEXT,source TEXT,device TEXT,data TEXT)');
 const insert=writer.prepare('INSERT INTO research_events VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)');
 const payloads=[{zero:0,no:false,empty:'',missing:null,questions:[{n:1,ms:20,outcome:'correct',tower:{variant:'x'}}],futureField:{unicode:'Nhẩm 🌟'}},{value:2},{value:3}];
 payloads.forEach((p,i)=>insert.run('event'+i,'visitor',null,'session','play','heartbeat','zen',10-i,100+i,'v1','{"link":"fixture"}','mobile',JSON.stringify(p)));
 const reader=new DatabaseSync(file,{readOnly:true});reader.exec('PRAGMA query_only=ON; BEGIN');
 let reads=0;
 const observed=new Proxy(reader,{get(t,k){if(k==='prepare')return (sql:string)=>{const s=t.prepare(sql);if(sql==='SELECT data FROM research_events WHERE rowid=?')return {get(n:number){reads++;return s.get(n);}};return s;};const v=Reflect.get(t,k,t);return typeof v==='function'?v.bind(t):v;}});
 const cache=new ReportPayloads(observed,4096,2);
 assert.deepEqual(cache.get(1),payloads[0]);assert.deepEqual(cache.get(1),payloads[0]);assert.equal(reads,1);
 cache.get(2);cache.get(3);assert.deepEqual(cache.get(1),payloads[0]);assert.equal(reads,4,'entry count is bounded; evicted payloads reload without losing keys');
 const tooSmall=new ReportPayloads(observed,8,2);tooSmall.get(1);tooSmall.get(1);assert.equal(reads,6,'oversized payloads are read intact but never cached');
 const byteLimited=new ReportPayloads(observed,500,10),beforeBytes=reads;
 byteLimited.get(2);byteLimited.get(3);byteLimited.get(2);
 assert.equal(reads-beforeBytes,3,'byte budget evicts even before the entry cap');
 const lru=new ReportPayloads(observed,4096,2),beforeLRU=reads;
 lru.get(1);lru.get(2);lru.get(1);lru.get(3);lru.get(1);lru.get(2);
 assert.equal(reads-beforeLRU,4,'touching a non-tail entry protects it during eviction');
 const rows=[...reportEvents(reader,10)];
 const direct=reader.prepare('SELECT * FROM research_events WHERE occurred<=10 ORDER BY occurred,event').all().map(r=>({...r,source:JSON.parse(String(r.source)),data:JSON.parse(String(r.data))}));
 assert.deepEqual(JSON.parse(JSON.stringify(rows)),direct,'full enumerable event shape and chronological tie order are preserved');
 assert.deepEqual({...rows[0]},direct[0],'spreads retain data for audience/filter handling');
 assert.equal(rows[0].source,rows[1].source,'identical sources can share storage');
 writer.prepare('UPDATE research_events SET data=? WHERE rowid=1').run('{"changed":true}');
 cache.get(2);cache.get(3);assert.deepEqual(cache.get(1),payloads[0],'evicted rows remain in the same read snapshot');
 assert.equal(reader.prepare('SELECT total_changes() n').get()!.n,0);
 reader.exec('COMMIT');reader.close();
 // The serialized payload volume exceeds the 128 MiB heap used for this regression.
 const padding='x'.repeat(16000),count=12000;
 writer.exec('DELETE FROM research_events; BEGIN');
 for(let i=0;i<count;i++)insert.run(String(i),'visitor',null,'session',null,'visit',null,i,i,'v1','{}','mobile',JSON.stringify({index:i,padding,questions:[{n:i,ms:i}]}));
 writer.exec('COMMIT');writer.close();
 const stress=new DatabaseSync(file,{readOnly:true});stress.exec('PRAGMA query_only=ON; BEGIN');
 const events=[...reportEvents(stress,count-1)];assert.equal(events.length,count);
 for(let i=0;i<count;i++){assert.equal(events[i].data.index,i);assert.equal(events[i].data.padding.length,16000);}
 for(let i=count-1;i>=0;i--)assert.equal(events[i].data.questions[0].n,i);
 assert.equal(stress.prepare('SELECT total_changes() n').get()!.n,0);stress.exec('ROLLBACK');stress.close();
 console.log('PASS lossless payloads, bounded byte/entry cache, oversized rows, enumerable event parity, WAL snapshot consistency and 192 MB payload traversal under 128 MiB heap.');
}finally{rmSync(dir,{recursive:true,force:true});}
