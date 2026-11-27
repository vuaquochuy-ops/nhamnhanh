import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {initPracticeHistory,readPracticeHistory} from './practiceHistory';
import {historySuggestions} from '../src/practice/history';
import {sampleContext} from '../src/practice/generator';
const db=new DatabaseSync(':memory:'),now=Date.now(),DAY=86400000;
db.exec(`CREATE TABLE research_events(event TEXT PRIMARY KEY,visitor TEXT,user_id TEXT,play TEXT,mode TEXT,occurred INTEGER,data TEXT);
 CREATE TABLE skill_stats(id INTEGER PRIMARY KEY,visitor TEXT,user_id TEXT,mode TEXT,skill TEXT,n INTEGER,ok INTEGER,sk INTEGER,created INTEGER);
 CREATE TABLE runs(user_id TEXT,mode TEXT,created INTEGER);
 CREATE TABLE guest_tickets(owner TEXT,mode TEXT,started INTEGER,claimed_user TEXT,result TEXT);
 CREATE TABLE versus_aliases(alias TEXT PRIMARY KEY,owner TEXT);
 CREATE TABLE versus_study_event_owners(event TEXT PRIMARY KEY,owner TEXT);`);
initPracticeHistory(db);initPracticeHistory(db);
let i=0;
const event=(account:string|null,mode:string,play:string,qs:any[],at=now,visitor='v',owner?:string)=>{
 const id='e'+i++;db.prepare('INSERT INTO research_events VALUES(?,?,?,?,?,?,?)').run(id,visitor,account,play,mode,at,JSON.stringify({questions:qs}));
 if(owner)db.prepare('INSERT INTO versus_study_event_owners VALUES(?,?)').run(id,owner);
};
const stat=(account:string|null,mode:string,skill:string,n=10,ok=5,sk=1,at=now)=>db.prepare('INSERT INTO skill_stats VALUES(?,?,?,?,?,?,?,?,?)').run(i++,'v',account,mode,skill,n,ok,sk,at);
event('a','sprint','p',[{n:1,skill:'C7',outcome:'wrong'},{n:2,skill:'C7',outcome:'correct'}]);
event('a','sprint','p',[{n:1,skill:'C7',outcome:'wrong'},{n:2,skill:'C7',outcome:'correct'}],now-1);
stat('a','sprint','C7',100,0,0); // overlaps detailed source, never added
stat('a','blitz','M5');stat('b','zen','C1',300,0,0);stat(null,'zen','C1',300,0,0);
stat('a','zen','D1',2,2,2);stat('a','blitz','unknown');stat('a','versus','C1');stat('a','blitz','C1',10,0,0,now-31*DAY);stat('a','blitz','C2',10,0,0,now+DAY);
event('a','zen','bad',[null,{n:3,skill:'C1',outcome:'unknown'},{n:4,skill:'no',outcome:'wrong'}]);
db.prepare('INSERT INTO runs VALUES(?,?,?)').run('a','zen',now-100*DAY);
event(null,'zen','guest',[{n:1,skill:'C4',outcome:'skip'}],now,'guest-v','g:cookie');
event(null,'blitz','unowned',[{n:1,skill:'C1',outcome:'wrong'}],now,'v');
const before=db.prepare('SELECT total_changes() n').get()!.n;
const a=readPracticeHistory(db,'a',null,now);
assert.deepEqual(new Set(a.knownModes),new Set(['sprint','blitz','zen']));assert.equal(a.suggestions.length,2);
const sprint=a.suggestions.find(g=>g.mode==='sprint')!;assert.equal(sprint.n,2);assert.equal(sprint.wrong,1);assert.equal(sprint.source,'questions');
const blitz=a.suggestions.find(g=>g.mode==='blitz')!;assert.equal(blitz.n,10);assert.equal(blitz.unclassified,4);assert.equal(blitz.wrong,0,'aggregate missing outcomes never labeled wrong or timeout');
assert.equal(readPracticeHistory(db,'b',null,now).suggestions[0].n,300);assert.equal(readPracticeHistory(db,null,null,now).suggestions.length,0);
assert.equal(readPracticeHistory(db,null,'other-cookie',now).suggestions.length,0);
assert.equal(readPracticeHistory(db,null,'cookie',now).suggestions[0].skipped,1);
assert.equal(db.prepare('SELECT total_changes() n').get()!.n,before,'history reads leave scores/runs/storage untouched');
db.prepare('INSERT INTO guest_tickets VALUES(?,?,?,?,?)').run('cookie','blitz',now,null,JSON.stringify({mode:'blitz',log:[{skill:'M5',correct:false},{skill:'M5',correct:true}]}));
assert.equal(readPracticeHistory(db,null,'cookie',now).suggestions.find(s=>s.mode==='blitz')!.source,'verified');
db.prepare('INSERT INTO versus_aliases VALUES(?,?)').run('g:cookie','u:a');
assert.equal(readPracticeHistory(db,null,'cookie',now).suggestions.length,0,'claimed guest cookie cannot expose account after logout');
assert.equal(readPracticeHistory(db,'a',null,now).suggestions.length,3,'account gets securely claimed guest observations');
// Counts cannot become local Attempts, independent mastery or timing. Six fresh distinct observations retire the old prompt.
const c=sampleContext('C7');const fresh=Array.from({length:6},(_,j)=>({...c,id:'a'+j,session:'new',q:`${40+j} − 23`,answer:17+j,typed:17+j,status:'correct' as const,at:now+1,source:'focus' as const,mixed:false}));
assert(historySuggestions(a,[], 'sprint',now).length===1);assert.equal(historySuggestions(a,fresh,'sprint',now+2).length,0);
assert.equal(historySuggestions(a,fresh.map(r=>({...r,hint:true})),'sprint',now+2).length,1);
assert.equal(historySuggestions(a,fresh.map(r=>({...r,q:'40 − 23'})),'sprint',now+2).length,1);
assert.equal(historySuggestions(a,[],'sprint',now+31*DAY).length,0);
db.close();
// Real HTTP ownership guard + old aggregate data through the existing tracking endpoint.
const base=(process.env.TEST_SERVER_URL??'ws://127.0.0.1:39159').replace(/^ws/,'http')+'/api/';
function client(){let cookie='';return async(path:string,data?:unknown)=>{const r=await fetch(base+path,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',...(cookie?{Cookie:cookie}:{})},body:data===undefined?undefined:JSON.stringify(data)});if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie')!.split(';')[0];return{status:r.status,cache:r.headers.get('cache-control'),data:await r.json() as any};};}
async function main(){
 const x=client(),y=client(),guest=client(),suffix=Date.now().toString(36),password='test-history-password';
 const user=await x('register',{username:'hist_a_'+suffix,name:'History test',password,email:'hist-a-'+suffix+'@example.com'}),other=await y('register',{username:'hist_b_'+suffix,name:'History test B',password,email:'hist-b-'+suffix+'@example.com'});
 assert.equal(user.status,200);assert.equal(other.status,200);const account=user.data.user.id;
 assert.equal((await x('track',{visitor:'a'.repeat(32),type:'skills',mode:'blitz',skills:{M5:{n:10,ok:4,sk:2,ms:[]}}})).status,200);
 const h=await x('practice/history',{account});assert.equal(h.status,200);assert.equal(h.cache,'no-store');assert.equal(h.data.suggestions[0].unclassified,4);
 assert.equal((await y('practice/history',{account:other.data.user.id,visitor:'a'.repeat(32),userId:account})).data.suggestions.length,0);
 assert.equal((await x('practice/history',{account:other.data.user.id})).status,409);
 assert.equal((await guest('practice/history',{account})).status,409);
 assert.equal((await guest('practice/history',{account:null,visitor:'a'.repeat(32)})).data.suggestions.length,0);
 await x('delete-account',{password,confirmation:'XOA TAI KHOAN'});assert.equal((await x('practice/history',{account})).status,409);
 console.log('PASS practice history: owned summaries/questions, overlap/duplicate suppression, corruption/age/unknown modes, secure guest claims, read-only counts, confirmation supersession, real HTTP account isolation/no-store/session guard.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
