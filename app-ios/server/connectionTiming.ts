import type {IncomingMessage,ServerResponse} from 'node:http';
import {randomBytes} from 'node:crypto';

// Only operational timings: never log cookies, IPs, accounts or request/profile payloads.
export function connectionTiming(req:IncomingMessage,res:ServerResponse,kind:'account'|'training'='account'){
 const started=performance.now(),at=Date.now();
 const supplied=req.headers['x-nham-request-id'];
 const id=typeof supplied==='string'&&/^c[a-z0-9-]{8,64}$/.test(supplied)?supplied:`s${randomBytes(8).toString('hex')}`;
 const stages:Record<string,number>={};let last=started,finished=false;
 res.setHeader('X-Nham-Request-Id',id);
 const prior=req.headers['x-nham-previous-request'];
 if(typeof prior==='string'&&prior.length<300)try{
  const p=JSON.parse(prior);
  if(/^c[a-z0-9-]{8,64}$/.test(p.id)&&Number.isFinite(p.at)&&Math.abs(Date.now()-p.at)<86400000&&Number.isFinite(p.elapsedMs)&&p.elapsedMs>=0&&p.elapsedMs<3600000&&['headers','body','complete'].includes(p.phase)&&/^(API_TIMEOUT|API_TRANSPORT|API_RESPONSE|HTTP_[0-9]{3})$/.test(p.outcome))
   console.info(JSON.stringify({event:kind+'_client_failure',requestId:p.id,at:p.at,elapsedMs:Math.round(p.elapsedMs),phase:p.phase,outcome:p.outcome,reportedBy:id}));
 }catch{}
 const log=(outcome:string)=>{if(finished)return;finished=true;console.info(JSON.stringify({event:kind+'_request',requestId:id,at,status:res.statusCode,outcome,totalMs:Math.round((performance.now()-started)*100)/100,stages}));};
 res.once('finish',()=>log('finished'));res.once('close',()=>log(res.writableFinished?'finished':'closed'));
 return {
  mark(name:string){const now=performance.now();stages[name]=Math.round((now-last)*100)/100;last=now;},
  headers(){res.setHeader('Server-Timing',[...Object.entries(stages).map(([name,ms])=>`${name};dur=${ms}`),`total;dur=${(performance.now()-started).toFixed(2)}`].join(', '));}
 };
}
