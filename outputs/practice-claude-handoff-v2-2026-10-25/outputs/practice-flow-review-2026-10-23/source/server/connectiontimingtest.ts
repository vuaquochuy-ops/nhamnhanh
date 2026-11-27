import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:http';
const dir=mkdtempSync(join(tmpdir(),'nham-connection-'));
process.env.DB_PATH=join(dir,'test.sqlite');
const {accountApi,closeStorage}=await import('./accounts');
const server=createServer((req,res)=>{void accountApi(req,res);});
await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
const base=`http://127.0.0.1:${(server.address() as {port:number}).port}/api/`;
const logs:string[]=[],original=console.info;console.info=(v:unknown)=>logs.push(String(v));
try{
 const id='cfixture-12345678',previous={id:'cprevious-12345678',at:Date.now(),elapsedMs:8001,phase:'headers',outcome:'API_TIMEOUT',cookie:'do-not-log'};
 const headers={'Content-Type':'application/json','X-Nham-Client':'1','X-Nham-Request-Id':id,'X-Nham-Previous-Request':JSON.stringify(previous)};
 let r=await fetch(base+'me',{headers});assert.equal(r.status,200);assert.equal(r.headers.get('x-nham-request-id'),id);assert.match(r.headers.get('server-timing')??'',/session;dur=/);assert.equal(r.headers.get('cache-control'),'no-store');await r.json();
 r=await fetch(base+'register',{method:'POST',headers,body:JSON.stringify({username:'connection_fixture',name:'Private fixture',password:'test-connection-password',email:'timing@example.com'})});assert.equal(r.status,200);const cookie=r.headers.get('set-cookie')!.split(';')[0];await r.json();
 r=await fetch(base+'me',{headers:{...headers,Cookie:cookie}});assert.equal(r.status,200);assert.match(r.headers.get('server-timing')??'',/records;dur=/);assert.match(r.headers.get('server-timing')??'',/rating;dur=/);const profile=await r.json() as {user:{name:string}};assert.equal(profile.user.name,'Private fixture');
 r=await fetch(base+'me',{headers:{...headers,'X-Nham-Request-Id':'unsafe value','X-Nham-Previous-Request':JSON.stringify({...previous,id:'invalid id'})}});await r.json();assert.match(r.headers.get('x-nham-request-id')??'',/^s[a-f0-9]{16}$/);
 r=await fetch(base+'me',{method:'OPTIONS',headers:{Origin:'https://nham-nhanh.vercel.app'}});assert.match(r.headers.get('access-control-allow-headers')??'',/X-Nham-Previous-Request/);assert.match(r.headers.get('access-control-expose-headers')??'',/Server-Timing/);
 assert(logs.some(s=>JSON.parse(s).event==='account_client_failure'));assert(logs.some(s=>JSON.parse(s).stages?.rating!==undefined));
 const text=logs.join('\n');for(const forbidden of ['Private fixture','timing@example.com','do-not-log','nham_session','connection_fixture','invalid id'])assert(!text.includes(forbidden),`Diagnostics must not contain ${forbidden}`);
 assert.equal(logs.filter(s=>JSON.parse(s).event==='account_client_failure').length,2,'invalid diagnostics are ignored');
}finally{console.info=original;server.closeAllConnections();await new Promise<void>(r=>server.close(()=>r()));closeStorage();rmSync(dir,{recursive:true,force:true});}
console.log('PASS real account HTTP timings: guest and authenticated profile, request correlation, cache prohibition, CORS, bounded failure reports and no personal data in diagnostic logs.');
