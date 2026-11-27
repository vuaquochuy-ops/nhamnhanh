import {DatabaseSync} from 'node:sqlite';
import {performance} from 'node:perf_hooks';
import {writeFileSync} from 'node:fs';
process.env.APP_ENV='production';process.env.TRAINING_LIBRARY_ENABLED='1';
const {initRunStorage}=await import('../../work/practice-history-query-fix-20261027/server/runStorage.ts');
const {initTraining,trainingRequest}=await import('../../work/practice-history-query-fix-20261027/server/training.ts');
const {initPracticeHistory}=await import('../../work/practice-history-query-fix-20261027/server/practiceHistory.ts');
const now=1793099000000;
const result:any={source:'89cd7a4e3ef9089b54037fdb1bd1844e12077a34',environment:{node:process.version,syntheticOnly:true},samples:[]};
for(const count of [0,10000,50000]){
 const db=new DatabaseSync(':memory:');
 db.exec(`CREATE TABLE users(id TEXT PRIMARY KEY);CREATE TABLE tickets(id TEXT PRIMARY KEY,user_id TEXT,mode TEXT,seed INTEGER,started INTEGER,used INTEGER,rules TEXT);CREATE INDEX tickets_user ON tickets(user_id);
 CREATE TABLE runs(id TEXT PRIMARY KEY,user_id TEXT,mode TEXT,value REAL,score INTEGER,correct INTEGER,duration REAL,floor INTEGER,created INTEGER,rules TEXT);
 CREATE TABLE skill_stats(id INTEGER PRIMARY KEY,user_id TEXT,created INTEGER);
 CREATE TABLE research_events(event TEXT PRIMARY KEY,visitor TEXT,user_id TEXT,play TEXT,mode TEXT,occurred INTEGER,data TEXT);
 CREATE TABLE versus_aliases(alias TEXT PRIMARY KEY,owner TEXT);CREATE INDEX versus_alias_owner ON versus_aliases(owner);
 CREATE TABLE versus_study_event_owners(event TEXT PRIMARY KEY,owner TEXT);CREATE INDEX versus_study_event_owner ON versus_study_event_owners(owner);`);
 initRunStorage(db);initPracticeHistory(db);initTraining(db);
 db.exec("INSERT INTO users VALUES('unrelated-user')");
 const put=db.prepare('INSERT INTO tower_streams(ticket,user_id,state) VALUES(?,?,?)');
 const ticket=db.prepare('INSERT INTO tickets(id,user_id,mode,seed,started,used,rules,ranked) VALUES(?,?,?,?,?,?,?,?)');
 // Valid JSON state size, but no owner rows: even unrelated streams matter.
 const state=JSON.stringify({previousAt:1000,padding:'x'.repeat(2048)});
 db.exec('BEGIN');
 for(let i=0;i<count;i++){const id='unrelated-'+i;put.run(id,'unrelated-user',state);ticket.run(id,'unrelated-user','zen',1,now-100000,0,'t4',1);}
 db.exec('COMMIT');
 const prepare=db.prepare.bind(db),measurements:any[]=[];
 db.prepare=((sql:string)=>{
  const statement=prepare(sql);
  if(!sql.includes('FROM tower_streams s LEFT JOIN'))return statement;
  return new Proxy(statement,{get(target,key){const value=(target as any)[key];if(key!=='all')return typeof value==='function'?value.bind(target):value;
   return (...args:any[])=>{const plan=prepare('EXPLAIN QUERY PLAN '+sql).all(...args).map(r=>r.detail);const start=performance.now();const rows=(value as Function).apply(target,args);measurements.push({ms:+(performance.now()-start).toFixed(3),rows:rows.length,plan,sql});return rows;};}});
 }) as typeof db.prepare;
 for(const owner of ['u:audit-account','g:audit-guest']){
  const start=performance.now(),stages:Record<string,number>={};let last=start;
  trainingRequest(db,owner,null,now,false,now,{compact:true,timing:{mark(name){const at=performance.now();stages[name]=+(at-last).toFixed(3);last=at;}}});
  result.samples.push({unrelatedStreams:count,ownerKind:owner[0]==='u'?'account':'guest',totalMs:+(performance.now()-start).toFixed(3),stages,towerQuery:measurements.at(-1)});
 }
 db.close();
}
writeFileSync(new URL('tower-history-audit.json',import.meta.url),JSON.stringify(result,null,2));
console.log(JSON.stringify(result));
