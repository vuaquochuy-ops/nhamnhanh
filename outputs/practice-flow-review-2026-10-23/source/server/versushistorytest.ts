import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { initVersusHistory,recordVersusMatch,readVersusHistory,issueVersusCredential,consumeVersusCredential,claimVersusGuest,resolveVersusOwner,markVersusReplay,latestVersusResult } from './versusHistory';
import { versusHeadline,type VersusCause } from '../src/engine/versusResult';
const folder=mkdtempSync(join(tmpdir(),'nham-vs-')),path=join(folder,'test.sqlite');
let db=new DatabaseSync(path);initVersusHistory(db);
db.exec('CREATE TABLE runs(id TEXT PRIMARY KEY,score INTEGER);INSERT INTO runs VALUES(\'old\',1234);');
const a={id:'socket-a',name:'Huy',owner:'u:a'},b={id:'socket-b',name:'Minh',owner:'u:b'};
let serial=0;
const match=(winner=a,cause:VersusCause='finish')=>recordVersusMatch(db,{id:'m'+(++serial),players:[a,b],winner:winner.id,cause,durationMs:12345,rules:'vs5',created:100000+serial*1000})!;
const token=issueVersusCredential(db,'u:a',100);
assert.notEqual((db.prepare('SELECT token FROM versus_credentials').get() as {token:string}).token,token);
assert.equal(consumeVersusCredential(db,token,200),'u:a');assert.equal(consumeVersusCredential(db,token,200),null);
assert.equal(consumeVersusCredential(db,issueVersusCredential(db,'u:a',100),300101),null);
assert.equal(latestVersusResult(db,['u:a','u:b']),undefined);
const one=match();assert.equal(latestVersusResult(db,['u:b','u:a']),'m1');assert.equal(latestVersusResult(db,['u:a','u:outsider']),undefined);assert.equal(one.headline.text,'MINH NGU HƠN HUY');assert.deepEqual(one.history.before,[0,0]);
assert.equal(match().headline.id,'lead-2');assert.equal(match().headline.id,'lead-3');assert.equal(match().headline.id,'lead-4');assert.equal(match().headline.id,'lead-5-9');
for(let n=0;n<4;n++)match();assert.equal(match().headline.id,'lead-10');
assert.equal(match(b).headline.id,'comeback');
const count=one.history.completed;
const same=recordVersusMatch(db,{id:'m1',players:[a,b],winner:a.id,cause:'finish',durationMs:12345,rules:'vs5',created:101000})!;
assert.equal(same.history.completed,11);assert.equal(same.headline.text,one.headline.text);assert.equal(count,1);
const prior=match();markVersusReplay(db,'m'+serial,['u:a','u:b'],100000+serial*1000+31000);assert.equal((db.prepare('SELECT replayed_at FROM versus_matches WHERE id=?').get('m'+serial) as any).replayed_at,null);
for(const cause of ['leave','disconnect','cancelled'] as const){const r=match(b,cause);assert.equal(r.history.completed,prior.history.completed);assert.deepEqual(r.history.players.map(p=>p.wins),prior.history.players.map(p=>p.wins));assert.equal(r.headline.id,cause);}
assert.throws(()=>readVersusHistory(db,one.history.pairId,'u:outsider'));
for(let n=0;n<22;n++)match(n%2?a:b);
let page=readVersusHistory(db,one.history.pairId,'u:a'),ids=page.rows.map(r=>r.id);
assert.equal(page.rows.length,5);
while(page.next!==null){page=readVersusHistory(db,one.history.pairId,'u:b',page.next);ids.push(...page.rows.map(r=>r.id));}
assert.equal(ids.length,serial);assert.equal(new Set(ids).size,serial);
a.name='Tên mới';const renamed=match();assert.equal(renamed.history.completed,35);assert.equal(renamed.history.players.find(p=>p.id===a.id)?.name,'Tên mới');
const beforeClose=renamed.history.players.map(p=>p.wins);db.close();db=new DatabaseSync(path);initVersusHistory(db);
assert.equal(readVersusHistory(db,one.history.pairId,'u:a').completed,35);
assert.equal((db.prepare('SELECT score FROM runs').get() as {score:number}).score,1234);
markVersusReplay(db,'m1',['u:a','u:wrong'],102000);assert.equal((db.prepare('SELECT replayed_at FROM versus_matches WHERE id=\'m1\'').get() as any).replayed_at,null);
markVersusReplay(db,'m1',['u:b','u:a'],102000);markVersusReplay(db,'m1',['u:b','u:a'],103000);
assert.equal((db.prepare('SELECT replayed_at FROM versus_matches WHERE id=\'m1\'').get() as any).replayed_at,102000);
const g={id:'guest',name:'Huy',owner:'g:guest'};
const guest=recordVersusMatch(db,{id:'guest-match',players:[g,b],winner:g.id,cause:'finish',durationMs:10000,rules:'vs5'})!;
claimVersusGuest(db,'guest','a');claimVersusGuest(db,'guest','evil');assert.equal(resolveVersusOwner(db,'g:guest'),'u:a');
assert.equal(readVersusHistory(db,guest.history.pairId,'u:a').completed,36);
assert.equal(latestVersusResult(db,['u:a','u:b']),'guest-match');
assert.equal(recordVersusMatch(db,{id:'self',players:[g,a],winner:g.id,cause:'finish',durationMs:1000,rules:'vs5'}),null);
assert.deepEqual(beforeClose,[23,12]);
// Gỡ hòa và lật kèo phải dựa diễn biến trước trận, không suy từ người vừa thắng.
const c={id:'c',name:'C',owner:'u:c'},d={id:'d',name:'D',owner:'u:d'};
function flip(winner=c){return recordVersusMatch(db,{id:'f'+(++serial),players:[c,d],winner:winner.id,cause:'finish',durationMs:1000,rules:'vs5'})!;}
flip();flip();assert.equal(flip(d).headline.id,'catching-up');assert.equal(flip(d).headline.id,'tied');assert.equal(flip(d).headline.id,'reversal');assert.equal(flip(d).headline.id,'lead-2');
const twins=recordVersusMatch(db,{id:'twins',players:[{...c,name:'Minh'},{...d,name:'Minh'}],winner:c.id,cause:'finish',durationMs:1000,rules:'vs5'})!;
assert.notEqual(twins.history.players[0].name,twins.history.players[1].name);
for(const cause of ['finish','leave','disconnect','cancelled'] as const)for(const gap of [undefined,-4,-1,0,1,2,3,4,5,10,100]){
 const h=versusHeadline({winner:'Huy',loser:'Minh',cause,gap});assert.ok(['stamp','burst','surge'].includes(h.effect));assert.ok(h.text.length>0);
}
db.close();rmSync(folder,{recursive:true,force:true});
console.log('✓ Lịch sử bền qua mở lại DB, chống trùng, phân trang, đổi tên, nhận khách, quyền đọc và giữ dữ liệu cũ');
console.log('✓ Câu chênh/gỡ/lật kèo, tên trùng, mọi nguyên nhân có hiệu ứng; bỏ trận không tăng tỷ số; đấu lại thật');
