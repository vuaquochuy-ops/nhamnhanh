// Actual HTTP handler + temporary SQLite + test-server clock. No machine clock change.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';import {randomBytes} from 'node:crypto';
const folder=mkdtempSync(join(tmpdir(),'nn-web-daily-http-'));process.env.DB_PATH=join(folder,'test.sqlite');
const repo=resolve('work/web-release-20261105');
const {accountApi,storageReady,closeStorage}=await import(repo+'/server/accounts.ts');await storageReady;
const server=createServer((req,res)=>void accountApi(req,res));await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${(server.address() as any).port}/api/`,id=()=>randomBytes(16).toString('hex'),visitor=id();
const realNow=Date.now;let clock=Date.parse('2026-11-05T23:59:00+07:00');Date.now=()=>clock;
const rows:any[]=[];
async function api(route:string,data:any){const r=await fetch(base+route,{method:'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1'},body:JSON.stringify(data)});assert.equal(r.status,200);return r.json() as any;}
async function finish(session:string,at=clock){const play=id();await api('research/events',{events:[{event:id(),visitor,session,play,type:'finish',mode:'sprint',occurred:at,version:'distribution-v1',source:{campaign:'qa-web-release-local'},device:'desktop',data:{correct:1}}]});return play;}
const action=(session:string,extra:any)=>api('research/return-survey',{version:'return-v1',visitor,session,...extra});
try{
 await finish(id(),clock-86400000);
 let session=id(),play=await finish(session);let claim=await action(session,{action:'open',play});assert.equal(claim.eligible,true);await action(session,{action:'seen',id:claim.id});await action(session,{action:'skip',id:claim.id});rows.push({case:'23:59 VN popup seen then skipped',pass:true});
 session=id();play=await finish(session);assert.deepEqual(await action(session,{action:'open',play}),{eligible:false,suppressReason:'seen_today'});rows.push({case:'new tab same VN day suppressed',pass:true});
 clock=Date.parse('2026-11-06T00:01:00+07:00');session=id();play=await finish(session);claim=await action(session,{action:'open',play});assert.equal(claim.eligible,true);rows.push({case:'00:01 next VN day eligible (test server clock only)',pass:true});
 writeFileSync('outputs/web-release-2026-11-05/qa/survey-http.json',JSON.stringify({actualHttp:true,temporaryDB:true,machineClockChanged:false,results:rows},null,2)+'\n');console.log(JSON.stringify(rows));
}finally{Date.now=realNow;await new Promise<void>(r=>server.close(()=>r()));closeStorage();rmSync(folder,{recursive:true,force:true});}
