import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {performance} from 'node:perf_hooks';import {towerReport} from './towerReport';
const db=new DatabaseSync(':memory:'),n=Number(process.env.REPORT_TEST_VISITORS??3500),base=Date.parse('2026-10-19T12:00:00+07:00'),DAY=86400000;
db.exec('CREATE TABLE tower_rollouts(version TEXT PRIMARY KEY,activated INTEGER);CREATE TABLE tower_receipts(play TEXT,finished INTEGER,rules TEXT,ranked INTEGER,duration INTEGER,floor INTEGER,correct INTEGER)');db.prepare('INSERT INTO tower_rollouts VALUES(?,?)').run('t4',base);
const people:any[]=[],insert=db.prepare('INSERT INTO tower_receipts VALUES(?,?,?,?,?,?,?)');
for(let i=0;i<n;i++){
 const visitor=i.toString(16).padStart(32,'0'),events:any[]=[];
 const push=(type:string,at:number,play:string,data:any={})=>events.push({visitor,session:visitor,play,type,mode:'zen',occurred:at,source:{},device:'mobile',data:{rules:'t4',auth:'guest',...data}});
 for(let day=0;day<3;day++){
  const play=(1+n+i*3+day).toString(16).padStart(32,'0'),at=base+day*DAY;push('start',at,play);push('first_input',at+1,play);
  const meta={floor:38,slot:9,profile:'mul-4',task:'mul',band:4,attempt:0,budgetMs:12000,role:'boss'};
  const qs=Array.from({length:5},(_,j)=>({n:j+1,ms:1000,observedAt:at+2000,skill:'M9',outcome:j?'correct':'timeout',tower:{...meta,variant:(day*100+j).toString(16).padStart(8,'0')}}));
  push('finish',at+10000,play,{questions:qs,towerCurrent:meta,towerEnd:'hearts',activeMs:10000});insert.run(play,at+10001,'t4',1,10000,38,4);
 }
 people.push({visitor,events});
}
const started=performance.now(),report=towerReport(db,people,0,base+10*DAY),ms=performance.now()-started;
assert.equal(report.groups[0].entered,n*3);assert.equal(report.groups[0].d1Eligible,n);assert.equal(report.groups[0].d1Returned,n);assert.equal(report.groups[0].d7Eligible,n);assert.equal(report.groups[0].d7Returned,0);assert.equal(report.groups[0].saves.serverConfirmed,n*3);assert.equal(report.progress[0].devices,n);assert.equal(report.floors[0].first.n,n*15);assert.equal(report.profiles[0].n,n*15);assert(ms<15000,'Tower report exceeded 15s budget');
console.log('PASS tower report scale:',n,'devices,',n*15,'answers,',Math.round(ms),'ms; no truncation.');db.close();
