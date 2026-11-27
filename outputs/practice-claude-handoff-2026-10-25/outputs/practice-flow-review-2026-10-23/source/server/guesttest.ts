import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { createRun, applyAnswer } from '../src/engine/run';
import { RULESET, type RunResult, type ModeId } from '../src/engine/modes';
import { createTower, towerQuestion, climb, towerBudget, loseTowerHeart } from '../src/engine/tower';
import { verifyRun } from './verifyRun';
import { modeLeaderboard } from './leaderboard';

const dir=mkdtempSync(join(tmpdir(),'nham-guest-'));
process.env.DB_PATH=join(dir,'test.sqlite');
const { accountApi }=await import('./accounts');
const http=createServer((req,res)=>{void accountApi(req,res);});
await new Promise<void>(resolve=>http.listen(0,'127.0.0.1',resolve));
const base=`http://127.0.0.1:${(http.address() as {port:number}).port}/api/`;
class Browser {
  cookies=new Map<string,string>();
  async request(path:string,data?:unknown) {
    const response=await fetch(base+path,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Cookie:[...this.cookies].map(([k,v])=>`${k}=${v}`).join('; ')},body:data===undefined?undefined:JSON.stringify(data)});
    for(const c of response.headers.getSetCookie()) {const [k,v]=c.split(';')[0].split('=');if(/Max-Age=0(?:;|$)/.test(c))this.cookies.delete(k);else this.cookies.set(k,v);}
    return {status:response.status,data:await response.json()};
  }
}
function sample(mode:ModeId,seed:number):RunResult {
  const log:RunResult['log']=[];let at=0;
  if(mode==='zen') {
    const tower=createTower(seed);let q=towerQuestion(tower);
    for(let i=0;i<6;i++){at+=100;const budget=towerBudget(tower);climb(tower,q.diff,i+1,100,budget);log.push({q:q.text,typed:q.answer,correct:true,t:at,ms:100});q=towerQuestion(tower);}
    for(let i=0;i<3;i++){at+=100;log.push({q:q.text,typed:q.answer+1,correct:false,t:at,ms:100});loseTowerHeart(tower);if(tower.hearts)q=towerQuestion(tower);}
  } else {
    const run=createRun(seed,mode);let q=run.question;
    // Hai lần gõ cách nhau 50 ms: không loại cả ván vì người chơi sửa đáp án nhanh.
    at+=50;applyAnswer(run,String(q.answer+1),50);log.push({q:q.text,typed:q.answer+1,correct:false,t:at+run.penalty,ms:50});
    q=run.question;at+=50;applyAnswer(run,String(q.answer),50);log.push({q:q.text,typed:q.answer,correct:true,t:at+run.penalty,ms:50});
    for(let i=1;i<20;i++){q=run.question;at+=50;applyAnswer(run,String(q.answer),50);log.push({q:q.text,typed:q.answer,correct:true,t:at+run.penalty,ms:50});}
    at+=mode==='sprint'?run.penalty:0;
  }
  return {mode,seed,rules:RULESET[mode],durationMs:mode==='blitz'?60000:at,score:999999,correct:0,wrong:0,skipped:0,penalty:0,bestCombo:0,maxLevel:1,log};
}
const db=new DatabaseSync(process.env.DB_PATH);
function elapsed(id:string){for(const table of ['guest_tickets','tickets'])db.prepare(`UPDATE ${table} SET started=? WHERE id=?`).run(Date.now()-65000,id);}
try {
  const a=new Browser(),b=new Browser();const completed:{ticket:any;result:RunResult}[]=[];
  for(const mode of ['sprint','blitz','zen'] as const){
    const t=await a.request('start',{mode,rules:RULESET[mode]});assert.equal(t.status,200);assert.equal(t.data.userId,null);
    const result=sample(mode,t.data.seed);elapsed(t.data.id);
    const saved=await a.request('runs',{ticket:t.data.id,result});assert.equal(saved.status,200,JSON.stringify(saved.data));assert.equal(saved.data.status,'guest');assert.equal(saved.data.rating,null);
    assert.equal((await a.request(`leaderboard?mode=${mode}`)).data.rows.length,0);
    assert.equal((await b.request('runs',{ticket:t.data.id,result})).status,400,'trình duyệt khác không nhận ván khách');
    completed.push({ticket:t.data,result});
  }
  assert.equal((await a.request('me')).data.guestRuns,3);
  const pending=(await a.request('start',{mode:'sprint'})).data;elapsed(pending.id);
  const challenge=(await a.request('start',{mode:'blitz',challengeSeed:42})).data;elapsed(challenge.id);
  assert.equal(challenge.ranked,false);assert.equal(challenge.seed,42);
  assert.equal((await a.request('runs',{ticket:challenge.id,result:sample('blitz',42)})).status,200);
  // Chấm xong trước khi đổi luật vẫn chuyển được bằng bản đã chấm, không replay bằng luật mới.
  db.prepare('UPDATE guest_tickets SET rules=? WHERE id=?').run('s2',completed[0].ticket.id);
  const signup=await a.request('register',{username:'guest_a', email: 'guest_a@example.com',password:'password-test-123',name:'Khách A'});
  assert.equal(signup.status,200);assert.equal(signup.data.claimed,4);assert.equal(signup.data.records.length,3);assert.equal(signup.data.practiceRecords.length,1);
  const before=signup.data.rating.n;assert.ok(before>0);const id=signup.data.user.id;
  for(const mode of ['sprint','blitz','zen'] as const){const board=(await a.request(`leaderboard?mode=${mode}`)).data;assert.equal(board.rows.length,1);assert.equal(board.me.rank,1);assert.equal(board.rows[0].value, mode==='sprint'?verifyRun(completed[0].result).durationMs:verifyRun(completed.find(x=>x.result.mode===mode)!.result).score);}
  for(const x of completed)assert.equal((await a.request('runs',{ticket:x.ticket.id,result:x.result})).status,200);
  assert.equal((await a.request('me')).data.rating.n,before,'nhận/nộp lại không cộng NQ lần hai');
  const late=await a.request('runs',{ticket:pending.id,result:sample('sprint',pending.seed)});assert.equal(late.status,200);assert.equal(late.data.status,'account');assert.ok(late.data.rating.n>before,'ván chờ mạng trước đăng ký được gắn đúng người');
  const countBefore=db.prepare('SELECT COUNT(*) AS n FROM runs WHERE user_id=?').get(id) as {n:number};
  const local=await a.request('local-runs',{id:'offline-example-1',result:sample('sprint',19)});assert.equal(local.status,200);assert.equal(local.data.ranked,false);
  const n=(await a.request('me')).data.rating.n;
  await a.request('local-runs',{id:'offline-example-1',result:sample('sprint',19)});
  assert.equal((db.prepare('SELECT COUNT(*) AS n FROM runs WHERE user_id=?').get(id) as {n:number}).n,countBefore.n+1);
  assert.equal((await a.request('me')).data.rating.n,n,'thách đấu và ván ngoại tuyến không cộng NQ chính thức');
  const forged=sample('sprint',19);forged.log[3].q='1 + 1';assert.equal((await a.request('local-runs',{id:'offline-forged-1',result:forged})).status,400);
  const newTicket=(await a.request('start',{mode:'sprint'})).data;const fast=sample('sprint',newTicket.seed);
  assert.equal((await a.request('runs',{ticket:newTicket.id,result:fast})).status,400,'không nhận thời gian dài hơn tuổi ticket');elapsed(newTicket.id);
  const reversed=structuredClone(fast);reversed.log[2].t-=100;assert.equal((await a.request('runs',{ticket:newTicket.id,result:reversed})).status,400,'từ chối thời gian đảo ngược');
  const badMs=structuredClone(fast);badMs.log[3].ms=99999;assert.equal((await a.request('runs',{ticket:newTicket.id,result:badMs})).status,400,'từ chối thời gian câu tự khai sai');
  assert.equal((await a.request('runs',{ticket:newTicket.id,result:{...fast,rules:'s2'}})).status,409);
  assert.equal((await a.request('runs',{ticket:newTicket.id,result:fast})).status,200,'nhật ký nhanh thật vẫn nhận sau các lần bị từ chối');
  const other=await b.request('register',{username:'guest_b', email: 'guest_b@example.com',password:'password-test-123',name:'Khách B'});assert.equal(other.data.records.length,0);
  assert.equal((await b.request('runs',{ticket:completed[0].ticket.id,result:completed[0].result})).status,400);
  await a.request('logout',{});const login=await a.request('login',{username:'guest_a',password:'password-test-123'});assert.equal(login.data.claimed,0);assert.equal(login.data.records.length,3);
  // Bảng chung và hồ sơ giữ thành tích bản cũ; hạng của người ngoài top 50 vẫn trả về, điểm bằng nhau cùng hạng.
  const insert=db.prepare('INSERT INTO runs(id,user_id,mode,value,score,correct,duration,created,rules,ranked) VALUES(?,?,?,?,?,?,?,?,?,?)');
  insert.run('archive-example',id,'sprint',1,0,20,1,Date.now(),'s2',1);
  const oldProfile=(await a.request('me')).data;
  assert.ok(oldProfile.archivedRecords.some((x:any)=>x.rules==='s2'));
  assert.equal(oldProfile.records.find((x:any)=>x.mode==='sprint').value,1);
  assert.equal((await a.request('leaderboard?mode=sprint')).data.me.value,1);
  const archive=(await a.request('leaderboard?mode=sprint&rules=s2')).data;assert.equal(archive.rows[0].value,1);assert.equal(archive.rules,'s2');
  for(let i=0;i<55;i++){const uid=`board-${i}`;db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run(uid,uid,uid,'salt','hash');insert.run(uid,uid,'blitz',100000-i,100000-i,1,60000,Date.now(),RULESET.blitz,1);}
  const board=modeLeaderboard(db,'blitz',id);assert.equal(board.rows.length,50);assert.equal(board.total,56);assert.equal(board.me?.rank,56);assert.equal(board.me?.next?.value,99946);
  insert.run('tie-test','board-54','blitz',100000,100000,1,60000,Date.now(),RULESET.blitz,1);
  const tied=modeLeaderboard(db,'blitz',id);assert.equal((tied.rows[0] as {rank:number}).rank,1);assert.equal((tied.rows[1] as {rank:number}).rank,1);
  // Ván khách đã chấm ở b6: nhập lại câu sai không trở thành một lần thử mới khi nhận sau deploy.
  const c = new Browser(), legacyTicket = (await c.request('start', { mode: 'blitz' })).data;
  const legacy: RunResult = { ...sample('blitz', legacyTicket.seed), rules: 'b6', log: [
    { q: '2 + 2', typed: 5, correct: false, t: 500, ms: 500, d: 1.2 },
    { q: '2 + 2', typed: 4, correct: true, t: 1000, ms: 1000, d: 1.2 },
    { q: '3 + 3', typed: 6, correct: true, t: 1500, ms: 500, d: 1.2 },
  ] };
  db.prepare('UPDATE guest_tickets SET rules=?,result=? WHERE id=?').run('b6', JSON.stringify(legacy), legacyTicket.id);
  const legacySignup = await c.request('register', { username: 'guest_legacy', email: 'guest_legacy@example.com', password: 'password-test-123', name: 'Khách cũ' });
  assert.equal(legacySignup.status, 200); assert.equal(legacySignup.data.claimed, 1);
  assert.equal(legacySignup.data.rating.n, 2);
  assert.ok(legacySignup.data.archivedRecords.some((x:any) => x.rules === 'b6'));
  console.log('PASS: khách → đăng ký/đăng nhập, cả ba chế độ, ván chờ mạng, chống nhận nhầm, không cộng trùng, ngoại tuyến/thách đấu, nhập 50 ms, bản cũ, hạng ngoài top 50.');
} finally {db.close();http.closeAllConnections();await new Promise<void>(r=>http.close(()=>r()));rmSync(dir,{recursive:true,force:true});}
