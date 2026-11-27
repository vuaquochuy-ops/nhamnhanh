import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {initResearch,createLink,redirectLink} from './research';
const db=new DatabaseSync(':memory:');initResearch(db);
for(const destination of ['menu','sprint']){
 const key='native_'+destination;createLink(db,{code:key,community:'Local test',kind:'game',message:'Local',campaign:'test',destination});
 const call=(method:string,path='/api/link-entry/'+key)=>{let status=0,body='';const headers:Record<string,string>={};assert(redirectLink(db,{url:path,method} as any,{setHeader:(k:string,v:string)=>headers[k]=v,writeHead:(code:number,h={})=>{status=code;Object.assign(headers,h)},end:(value='')=>body=value} as any));return{status,body,headers}};
 const before=Number(db.prepare('SELECT count(*) n FROM research_arrivals').get()!.n);
 const out=call('GET');assert.equal(out.status,200);assert.equal(out.headers['Cache-Control'],'no-store');assert.match(out.headers['Content-Type'],/application\/json/);
 const data=JSON.parse(out.body);assert.deepEqual(Object.keys(data),['search']);const p=new URLSearchParams(data.search);assert.equal(p.get('ref'),key);assert.match(p.get('arrival')!,/^[a-f0-9]{32}$/);assert.equal(p.get('mode'),destination==='sprint'?'sprint':null);
 assert.equal(Number(db.prepare('SELECT count(*) n FROM research_arrivals').get()!.n),before+1);assert.equal(call('HEAD').status,200);assert.equal(Number(db.prepare('SELECT count(*) n FROM research_arrivals').get()!.n),before+1);assert.equal(call('POST').status,405);
 assert.equal(call('GET','/api/link-entry/unknown_code').status,404);assert.equal(call('GET','/api/link-entry/%2Fsecret').status,404);
 const web=call('GET','/r/'+key);assert.equal(web.status,302);assert.equal(new URL(web.headers.Location).origin,'https://nham-nhanh.vercel.app');assert.equal(new URL(web.headers.Location).searchParams.get('mode'),p.get('mode'));
}
console.log('PASS: native distribution resolution retains ref/destination/real arrival, GET vs HEAD semantics, invalid codes and original web redirect behavior.');
