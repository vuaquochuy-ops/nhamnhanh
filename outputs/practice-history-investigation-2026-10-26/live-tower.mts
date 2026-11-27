import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const {createTower,towerQuestion,loseTowerHeart}=await import(pathToFileURL(resolve(process.cwd(),'src/engine/tower.ts')).href);
const base='https://nham-nhanh.vercel.app';let cookie='',requests=0;
const call=async(path:string,body?:unknown)=>{
 requests++;
 const r=await fetch(base+'/api/'+path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-nham-client':'1',origin:base,cookie},...(body?{body:JSON.stringify(body)}:{})});
 const set=r.headers.getSetCookie();if(set.length)cookie=set.map(c=>c.split(';')[0]).join('; ');
 const data:any=await r.json();assert.equal(r.status,200,JSON.stringify({path,status:r.status,error:data.error}));return data;
};
const initial=await call('training?hub=1');assert.equal(initial.environment,'production');assert.equal(initial.libraryHome.directions.length,0);assert.equal(initial.fixture,undefined);
const ticket=await call('start',{mode:'zen',rules:'t4'}),tower=createTower(ticket.seed,'t4'),log=[];
for(let i=0;i<2;i++){const q=towerQuestion(tower);log.push({q:q.text,typed:99999999,correct:true,t:(i+1)*100,ms:100});loseTowerHeart(tower);}
const chunk={ticket:ticket.id,seq:0,log,trainingQuestionTiming:[true,false]};await call('tower-chunk',chunk);await call('tower-chunk',chunk);
const after=await call('training?hub=1');assert.equal(after.operationSuggestions.zen.length,1);assert.equal(after.operationSuggestions.zen[0].need.errors,2);assert.equal(after.libraryHome.directions.length,1);assert.deepEqual(after.libraryV2.completion,{});
const stranger=await fetch(base+'/api/training?hub=1');const isolated:any=await stranger.json();assert.equal(stranger.status,200);assert.equal(isolated.libraryHome.directions.length,0);
for(const [path,body] of [['training-fixtures',undefined],['training-fixtures',{action:'reset'}]] as const){const r=await fetch(base+'/api/'+path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-nham-client':'1',origin:base,cookie},...(body?{body:JSON.stringify(body)}:{})});assert.equal(r.status,404);requests++;}
const h=await fetch('https://nham-nhanh-giai-doan-1-production.up.railway.app/health'),health:any=await h.json();assert.equal(h.status,200);assert.equal(health.ok,true);assert.equal(health.environment,'production');
console.log(JSON.stringify({timeUtc:new Date().toISOString(),status:'PASS',base,requests:requests+2,checks:['production Tower chunk creates immediate need','server replay corrects synthetic false client correctness','duplicate chunk idempotency','new guest isolation','no inferred Master','fixture reset closed','health ready'],syntheticGuestOnly:true,rankedResultSubmitted:false,browserDeviceAcceptance:false},null,2));
