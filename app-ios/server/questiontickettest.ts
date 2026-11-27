import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {PREVIOUS_RULESET,RULESET,type ModeId,type RunResult} from '../src/engine/modes';
import {createRun,applyAnswer,skipQuestion} from '../src/engine/run';
import {createTower,towerQuestion,climb,loseTowerHeart} from '../src/engine/tower';
const dir=mkdtempSync(join(tmpdir(),'nham-question-tickets-'));process.env.DB_PATH=join(dir,'test.sqlite');
const {accountApi}=await import('./accounts');
const http=createServer((req,res)=>void accountApi(req,res));
await new Promise<void>(ok=>http.listen(0,'127.0.0.1',ok));
const base=`http://127.0.0.1:${(http.address() as any).port}/api/`,cookies=new Map<string,string>();
async function call(path:string,data?:unknown){const r=await fetch(base+path,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Cookie:[...cookies].map(([k,v])=>k+'='+v).join('; ')},body:data===undefined?undefined:JSON.stringify(data)});for(const c of r.headers.getSetCookie()){const [k,v]=c.split(';')[0].split('=');cookies.set(k,v);}return {status:r.status,data:await r.json()};}
const db=new DatabaseSync(process.env.DB_PATH);
function sample(mode:ModeId,seed:number,rules:string):RunResult{
 const run=createRun(seed,mode,1,undefined,rules),log:RunResult['log']=[];let at=0;
 if(mode==='zen'){
  const t=createTower(seed,rules);
  for(let n=0;t.hearts>0;n++){const q=towerQuestion(t);at+=100;const correct=n<9;log.push({q:q.text,typed:correct?q.answer:q.answer+1,correct,t:at,ms:100});if(correct)climb(t,q.diff,n+1,100,10000);else loseTowerHeart(t);}
 }else{
  while(mode==='sprint'?run.correct<20:log.length<35){const q=run.question;at+=100;const skipped=log.length%13===8,typed=skipped?-1:q.answer+(log.length%17===7?1:0);if(skipped)skipQuestion(run);else applyAnswer(run,String(typed),100);log.push({q:q.text,typed,correct:!skipped&&typed===q.answer,skipped,t:at+(mode==='sprint'?run.penalty:0),ms:100});}
 }
 return {mode,seed,rules,durationMs:mode==='blitz'?60000:at+run.penalty,score:0,correct:0,wrong:0,skipped:0,penalty:0,bestCombo:0,maxLevel:1,log};
}
try{
 for(const mode of ['sprint','blitz','zen'] as const){
  const ticket=await call('start',{mode});assert.equal(ticket.status,200);
  // Giả lập ticket đã được cấp ở bản trước, chưa nộp khi server cập nhật.
  db.prepare('UPDATE guest_tickets SET rules=?,started=? WHERE id=?').run(PREVIOUS_RULESET[mode],Date.now()-70000,ticket.data.id);
  const result=sample(mode,ticket.data.seed,PREVIOUS_RULESET[mode]);
  assert.equal((await call('runs',{ticket:ticket.data.id,result:{...result,rules:RULESET[mode]}})).status,409);
  let saved=await call('runs',{ticket:ticket.data.id,result});assert.equal(saved.status,200,JSON.stringify(saved.data));assert.equal(saved.data.status,'guest');
  saved=await call('runs',{ticket:ticket.data.id,result});assert.equal(saved.status,200);
  const stored=JSON.parse((db.prepare('SELECT result FROM guest_tickets WHERE id=?').get(ticket.data.id) as any).result);assert.equal(stored.rules,PREVIOUS_RULESET[mode]);
 }
 const registered=await call('register',{username:'old_question_tickets',password:'test-password-123',email:'oldtickets@example.com',name:'Kiểm tra đề cũ'});assert.equal(registered.status,200,JSON.stringify(registered.data));
 const rows=db.prepare('SELECT mode,rules FROM runs WHERE user_id=?').all(registered.data.user.id);assert.equal(rows.length,3);
 for(const row of rows)assert.equal(row.rules,PREVIOUS_RULESET[row.mode as ModeId]);
 assert.equal((await call('me')).status,200);
 console.log('✓ Ticket trước cập nhật của cả 3 chế độ vẫn chấm, retry và nhận vào tài khoản; giữ đúng nhãn luật cũ; không cho đổi nhãn sang luật mới');
}finally{db.close();await new Promise<void>(ok=>http.close(()=>ok()));rmSync(dir,{recursive:true,force:true});}
