import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {TRACKING_VERSION} from '../src/engine/research';
import {APP_VERSION,ENGAGEMENT_VERSION} from '../src/engine/engagement';
const folder=mkdtempSync(join(tmpdir(),'nn-homescreen-http-'));process.env.DB_PATH=join(folder,'test.sqlite');
const {accountApi,storageReady,closeStorage}=await import('./accounts');await storageReady;
const http=createServer((req,res)=>void accountApi(req,res));await new Promise<void>(r=>http.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${(http.address() as any).port}/api/`,db=new DatabaseSync(process.env.DB_PATH);
class Browser{
 cookies=new Map<string,string>();
 async call(path:string,data?:unknown){const res=await fetch(base+path,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',Cookie:[...this.cookies].map(([k,v])=>k+'='+v).join('; ')},body:data===undefined?undefined:JSON.stringify(data)});for(const c of res.headers.getSetCookie()){const[k,v]=c.split(';')[0].split('=');this.cookies.set(k,v);}return {status:res.status,headers:res.headers,data:await res.json()};}
}
const hash=(v:string)=>createHash('sha256').update(v).digest('hex');
try{
 const safari=new Browser(),icon=new Browser(),snapshot={'pb:s7:sprint':'42000','pb:b8:blitz':'300','pb:t4:zen':'90'};
 const cap=await safari.call('homescreen/create',{snapshot});assert.equal(cap.status,200);assert.equal((await safari.call('homescreen/ready',{code:cap.data.code})).status,200);assert.equal((await icon.call('homescreen/ready',{code:cap.data.code})).status,410);const source=safari.cookies.get('nham_guest')!;assert(source);assert(!JSON.stringify(cap.data).includes(source));
 db.prepare('INSERT INTO sprint_mastery_state(owner,tier,completed) VALUES(?,3,0)').run('g:'+hash(source));
 const second=await safari.call('homescreen/create',{snapshot:{...snapshot,'pb:s7:sprint':'40000'}});assert.equal(second.status,200);
 const targetBefore=await icon.call('start',{mode:'sprint',masteryVersion:'sprint-mastery-v3'});assert.equal(targetBefore.status,200);
 const dest=hash(icon.cookies.get('nham_guest')!);db.prepare('UPDATE sprint_mastery_state SET tier=5 WHERE owner=?').run('g:'+dest);
 const carried=await icon.call('homescreen/redeem',{code:cap.data.code});assert.equal(carried.status,200);assert.equal(carried.data.snapshot['pb:s7:sprint'],'40000');assert(!('guestToken' in carried.data));assert.notEqual(icon.cookies.get('nham_guest'),source);
 assert.equal((await icon.call('sprint-mastery')).data.tier,5);assert.equal((await safari.call('sprint-mastery')).data.tier,5);
 const next=await icon.call('start',{mode:'sprint',masteryVersion:'sprint-mastery-v3'});assert.equal(next.data.sprintTier,5);assert.equal(db.prepare('SELECT owner FROM guest_tickets WHERE id=?').get(next.data.id)!.owner,hash(source));
 assert.equal((await icon.call('homescreen/redeem',{code:cap.data.code})).status,410);assert.equal((await safari.call('homescreen/ready',{code:cap.data.code})).status,410);assert.equal((await safari.call('homescreen/status')).data.installed,true);
 const refreshed=await safari.call('homescreen/refresh',{code:second.data.code,snapshot});assert.equal(refreshed.status,200);const another=new Browser();assert.equal((await another.call('homescreen/refresh',{code:second.data.code,snapshot})).status,410);
 const manifest=await safari.call('homescreen/manifest?'+new URLSearchParams({start:'/?hs='+second.data.code+'&link=campaign&arrival=one'}));assert.equal(manifest.status,200);assert.match(manifest.headers.get('content-type')!,/application\/manifest/);assert.equal(manifest.data.id,'/');assert.equal(new URL(manifest.data.start_url,'https://stage.example').searchParams.get('arrival'),'one');assert.equal(manifest.headers.get('cache-control'),'no-store');
 assert.equal((await safari.call('homescreen/manifest?'+new URLSearchParams({start:'https://attacker.example/?hs='+second.data.code}))).status,400);
 const event='a'.repeat(32);await icon.call('research/events',{events:[{event,visitor:'b'.repeat(32),session:'c'.repeat(32),type:'homescreen_flow',mode:null,occurred:Date.now(),version:TRACKING_VERSION,source:{},device:'mobile',data:{schema:ENGAGEMENT_VERSION,app:APP_VERSION,action:'card_eligible',homescreenRules:'v2',displayMode:'standalone',restoreReason:'network',guideKind:'ios26',source:'account'}}]});
 const measured=JSON.parse(String(db.prepare('SELECT data FROM research_events WHERE event=?').get(event)!.data));assert.equal(measured.action,'card_eligible');assert.equal(measured.homescreenRules,'v2');assert.equal(measured.displayMode,'standalone');assert.equal(measured.guideKind,'ios26');assert.equal(measured.source,'account');
 const signed=new Browser(),registered=await signed.call('register',{username:'homescreen_qa',name:'QA Home',email:'homescreen-qa@example.com',password:'Only-test-password!'});assert.equal(registered.status,200);
 const signedCap=await signed.call('homescreen/create',{snapshot});assert.equal(signedCap.status,200);const separate=new Browser(),hint=await separate.call('homescreen/redeem',{code:signedCap.data.code});assert.equal(hint.status,200);assert.equal(hint.data.accountName,registered.data.user.username);assert.deepEqual(hint.data.snapshot,{});assert(!separate.cookies.has('nham_session'));assert(!separate.cookies.has('nham_guest'));assert.equal((await separate.call('me')).data.user,null);
 console.log('PASS homescreen HTTP: same guest via new cookie, stronger tier preserved, new tickets use canonical owner, one-use/independent codes/owner-only refresh, manifest/query/no redirect, tracking whitelist, R6 username hint without login or session transfer');
}finally{db.close();await new Promise<void>(r=>http.close(()=>r()));closeStorage();rmSync(folder,{recursive:true,force:true});}
