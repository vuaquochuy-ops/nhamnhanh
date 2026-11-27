import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {config} from './hocHanh/config';
import {pool} from '../src/hocHanh/pools';
import {buildQuestions,scoreAttempt} from '../src/hocHanh/attempt';
import {required,scoreFor,failedAlready} from '../src/hocHanh/config';
import {initHocHanh,issueHocHanh,startHocHanh,finishHocHanh,hocHanhProgress,claimHocHanh,replayHocHanh} from './hocHanh/store';
import {hocHanhReport} from './hocHanh/report';
import {createRng} from '../src/engine/rng';
import type {Answer,PlayQuestion} from '../src/hocHanh/types';
// Independent arithmetic interpreter: it does not call any pool/scoring arithmetic.
function evaluate(text:string):number{
 let s=text.replace(/√(\d+)/g,(_,n)=>String(Math.sqrt(Number(n)))).replace(/(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(_,a,b)=>`(${a}**${[...b].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')})`).replaceAll('×','*').replaceAll('÷','/').replaceAll('−','-');
 assert.match(s,/^[\d\s+*/().-]+$/);return Function('"use strict";return ('+s+')')();
}
function verify(q:PlayQuestion|ReturnType<ReturnType<typeof pool>['at']>){
 let value:number;const ns=q.text.match(/\d+(?:,\d+)?/g)?.map(x=>Number(x.replace(',','.')))??[];
 if(q.promptLabel==='Trung bình cộng'){const ints=q.text.match(/\d+/g)!.map(Number);value=ints.reduce((a,b)=>a+b,0)/ints.length;}
 else if(q.text.startsWith('Dư của'))value=ns[0]%ns[1];
 else if(q.promptLabel?.startsWith('Từ ')){const [h,m,H,M]=q.text.match(/\d+/g)!.map(Number);value=(H-h)*60+M-m;}
 else if(q.promptLabel?.startsWith('Đổi ra')){
  if(q.text.includes('giờ'))value=ns[0]*60+(ns[1]??0);
  else if(q.text.includes('phút'))value=ns[0]/60;
  else value=ns[0]*(q.text.includes('km')||q.text.includes('kg')?1000:100)+(ns[1]??0);
 }else if(q.text.includes('?')){const [lhs,rhs]=q.text.replace('của ? là','* ? / 100 =').replace('%','').split('=');assert.equal(evaluate(lhs.replace('?',String(q.answer))),evaluate(rhs));value=q.answer;}
 else if(q.text.includes('% của'))value=ns[0]*ns[1]/100;
 else if(q.text.includes('tăng')||q.text.includes('giảm'))value=ns[0]*(100+(q.text.includes('tăng')?1:-1)*ns[1])/100;
 else if(q.text.includes(' của ')){const [a,b]=q.text.split(' của ');value=evaluate(a)*Number(b);}
 else value=evaluate(q.text);
 assert.ok(Number.isSafeInteger(q.answer)&&q.answer>=0,q.text);assert.ok(Math.abs(q.answer-value)<1e-8,q.text+" got "+value);
}
let facts=0;const random=createRng(16112026);
for(const n of config.nac){const p=pool(n.id),seen=new Set<string>(),limit=p.length<=2000?p.length:2000;
 if(p.length<=2000){for(const q of p){verify(q);assert.ok(!seen.has(q.factKey),n.id+q.text);seen.add(q.factKey);facts++;}}
 else {const positions=new Set([0,p.length-1,Math.floor(p.length/2)]);while(positions.size<limit)positions.add(Math.floor(random()*p.length));for(const i of positions){const q=p.at(i);verify(q);assert.ok(!seen.has(q.factKey),n.id+':'+q.text);seen.add(q.factKey);facts++;}}
}
let tickets=0;
for(const l of config.levels)for(let seed=0;seed<30;seed++){
 const qs=buildQuestions(l,seed),N=l.nac?Math.max(8,Math.min(20,pool(l.nac).length)):20;assert.equal(qs.length,N);assert.deepEqual(qs,buildQuestions(l,seed));
 if(l.slots)for(const [id,n]of Object.entries(l.slots))assert.equal(qs.filter(q=>q.nacId===id).length,n);
 const seen=new Set<string>();for(let i=0;i<qs.length;i++){const q=qs[i];verify(q);assert.equal(q.budgetMs,Math.round((l.mocCau??l.mocCauTheoNac![q.nacId])*1000));if(pool(q.nacId).length>=8)assert.ok(!seen.has(q.factKey),l.no+':'+q.factKey);if(i)assert.notEqual(q.factKey,qs[i-1].factKey);seen.add(q.factKey);}
 if(l.nac&&pool(l.nac).length<8){const size=pool(l.nac).length;for(let i=0;i<qs.length;i+=size)assert.equal(new Set(qs.slice(i,i+size).map(q=>q.factKey)).size,Math.min(size,qs.length-i));}
 tickets++;
}
const answers=(qs:PlayQuestion[],count=qs.length):Answer[]=>qs.map((q,i)=>({nacId:q.nacId,factKey:q.factKey,typed:String(i<count?q.answer:q.answer+1),shownMs:i*550,answeredMs:i*550+400,action:'answer'}));
const qs=buildQuestions(config.levels[0],1);
for(const [correct,score,pass]of [[16,8,true],[17,8.5,true],[20,10,true],[15,7.5,false]] as const){const result=scoreAttempt(qs,{reason:'complete',answers:answers(qs,correct)});assert.equal(result.score,score);assert.equal(result.passed,pass);}
assert.equal(required(9),8);assert.equal(required(8),7);assert.equal(scoreFor(8,9),8.5);assert.equal(failedAlready(4,20),false);assert.equal(failedAlready(5,20),true);
const timeout=answers(qs);timeout[0]={...timeout[0],typed:null,action:'timeout',answeredMs:3000};for(let i=1;i<timeout.length;i++){timeout[i].shownMs+=3000;timeout[i].answeredMs+=3000;}assert.equal(scoreAttempt(qs,{reason:'complete',answers:timeout}).counted,19);
const late=answers(qs);late[0].answeredMs=3000;for(let i=1;i<late.length;i++){late[i].shownMs+=3000;late[i].answeredMs+=3000;}assert.equal(scoreAttempt(qs,{reason:'complete',answers:late}).late,1);
const db=new DatabaseSync(':memory:');initHocHanh(db);initHocHanh(db);db.exec('CREATE TABLE research_flags(identity TEXT PRIMARY KEY,is_test INTEGER);');
const at=Date.now()-1000000,owner='g:test',other='g:other';
assert.throws(()=>issueHocHanh(db,owner,2,{},at),/chưa mở/);
const t=issueHocHanh(db,owner,1,{},at);startHocHanh(db,owner,t.ticketId,at+3000);const log=answers(buildQuestions(t.level,t.seed),16),input={ticketId:t.ticketId,reason:'complete' as const,answers:log};
assert.throws(()=>finishHocHanh(db,other,input,at+20000),/không thuộc/);
const forged=structuredClone(input);forged.answers[0].factKey='forged';assert.throws(()=>finishHocHanh(db,owner,forged,at+20000),/không hợp lệ/);
const quick=structuredClone(input);quick.answers[0].answeredMs=149;assert.throws(()=>finishHocHanh(db,owner,quick,at+20000),/không hợp lệ/);
assert.throws(()=>finishHocHanh(db,owner,input,at+100),/không hợp lệ/);
const receipt=finishHocHanh(db,owner,input,at+20000);assert.equal(receipt.passed,true);assert.equal(receipt.progress.unlocked,2);assert.equal(receipt.progress.levels[0].attempts,1);
finishHocHanh(db,owner,input,at+30000);assert.equal(hocHanhProgress(db,owner).levels[0].attempts,1);
const t2=issueHocHanh(db,owner,1,{},at+30000);const bad={ticketId:t2.ticketId,reason:'complete' as const,answers:answers(buildQuestions(t2.level,t2.seed),0)};finishHocHanh(db,owner,bad,at+50000);assert.equal(hocHanhProgress(db,owner).levels[0].best_score,8);
const hidden=issueHocHanh(db,owner,2,{},at+60000);finishHocHanh(db,owner,{ticketId:hidden.ticketId,reason:'hidden',answers:[]},at+61000);assert.equal(hocHanhProgress(db,owner).levels.find(l=>l.level_no===2),undefined);assert.equal(replayHocHanh(db,owner,2).recent,null);
db.exec('BEGIN');claimHocHanh(db,owner,'u:account');db.exec('COMMIT');assert.equal(hocHanhProgress(db,owner).unlocked,1);assert.equal(hocHanhProgress(db,'u:account').unlocked,2);assert.equal(replayHocHanh(db,'u:account',1).best.score,8);assert.throws(()=>finishHocHanh(db,owner,input,at+100000),/không thuộc/);
claimHocHanh(db,owner,'u:account');assert.equal(hocHanhProgress(db,'u:account').levels[0].attempts,2);
// A threshold edit after issue cannot change the stored contract.
const locked=issueHocHanh(db,'u:account',2,{},at+200000),original=config.levels[1].mocCau;config.levels[1].mocCau=.1;const lockedReceipt=finishHocHanh(db,'u:account',{ticketId:locked.ticketId,reason:'complete',answers:answers(buildQuestions(locked.level,locked.seed))},at+220000);config.levels[1].mocCau=original;assert.equal(lockedReceipt.passed,true);
const report=hocHanhReport(db,[],0,Date.now());assert.ok(report.available);db.prepare('INSERT INTO research_flags VALUES(?,1)').run('account');assert.equal(hocHanhReport(db,[],0,Date.now()).total?.starts,0);
db.close();console.log(JSON.stringify({status:'PASS',nac:145,independentlyVerifiedFacts:facts,deterministicTickets:tickets,serverCases:16}));
