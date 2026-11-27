import {DatabaseSync} from 'node:sqlite';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
process.env.APP_ENV='production';
process.env.TRAINING_LIBRARY_ENABLED='1';
const {trainingRequest}=await import('../../work/practice-library-tracking-20261027/server/training.ts');
const db=new DatabaseSync(':memory:'),now=1793099000000;
db.exec(`CREATE TABLE research_events(event TEXT PRIMARY KEY,visitor TEXT,user_id TEXT,play TEXT,mode TEXT,occurred INTEGER,data TEXT);
CREATE INDEX practice_research_owner ON research_events(user_id,occurred);
CREATE INDEX research_visitor ON research_events(visitor,occurred);
CREATE INDEX research_play ON research_events(visitor,play,mode);
CREATE TABLE versus_study_event_owners(event TEXT PRIMARY KEY,owner TEXT NOT NULL);
CREATE INDEX versus_study_event_owner ON versus_study_event_owners(owner);`);
const put=db.prepare('INSERT INTO research_events VALUES(?,?,?,?,?,?,?)');
const map=db.prepare('INSERT INTO versus_study_event_owners VALUES(?,?)');
db.exec('BEGIN');
for(let i=0;i<120500;i++){
  const own=i>=120000,id=`synthetic-${i}`;
  put.run(id,own?'own':'other',null,id,i%2?'sprint':'blitz',now-i,'{}');
  if(own)map.run(id,'g:synthetic-owner');
}
db.exec('COMMIT');
const originalPrepare=db.prepare.bind(db);
let bounded=false;
let queries:{sql:string;ms:number}[]=[];
(db as any).prepare=(source:string)=>{
  const sql=bounded?source.replace('o JOIN research_events e','o CROSS JOIN research_events e'):source;
  const statement=originalPrepare(sql);
  return new Proxy(statement,{get(target,key){
    const v=(target as any)[key];
    if(typeof v!=='function')return v;
    return (...args:any[])=>{
      const start=performance.now();
      try{return v.apply(target,args);}finally{queries.push({sql:source,ms:performance.now()-start});}
    };
  }});
};
async function measure(useBounded:boolean){
  bounded=useBounded;queries=[];
  let last=performance.now();
  const stages:Record<string,number>={};
  const start=performance.now();
  const timer=new Promise<number>(resolve=>setTimeout(()=>resolve(performance.now()-start),0));
  const result=trainingRequest(db,'g:synthetic-owner',null,now,false,now,{compact:true,timing:{mark(name){const at=performance.now();stages[name]=+(at-last).toFixed(3);last=at;}}});
  const totalMs=+(performance.now()-start).toFixed(3);
  const topQueries=queries.sort((a,b)=>b.ms-a.ms).slice(0,3).map(q=>({...q,ms:+q.ms.toFixed(3)}));
  return {totalMs,stages,timerDelayMs:+(await timer).toFixed(3),hash:createHash('sha256').update(JSON.stringify(result)).digest('hex'),topQueries};
}
const original=await measure(false),boundedJoin=await measure(true);
const result={sourceCommit:'51577a9f8e63a398897bca8f6e73b3e34ebeaa9a',environment:'Local Node24, synthetic in-memory DB; rewrite only in test harness; source and production unchanged',original,boundedJoin,sameResponse:original.hash===boundedJoin.hash};
console.log(JSON.stringify(result,null,2));
db.close();
if(!result.sameResponse)process.exitCode=1;
