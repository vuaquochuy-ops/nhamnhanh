import assert from 'node:assert/strict';
import {randomBytes,createHash} from 'node:crypto';
import {writeFileSync,readFileSync,readdirSync} from 'node:fs';
import {createRun,applyAnswer} from '../../work/sprint-result-20261031/src/engine/run';
import {mergeSnapshot} from '../../work/sprint-result-20261031/src/engine/escapeFlow';
import {MASTERY_VERSION} from '../../work/sprint-result-20261031/src/engine/sprintMastery';
const base='https://nham-practice-web-staging.up.railway.app';
class Guest {
 jar=new Map<string,string>();
 async request(path:string,data?:unknown){const r=await fetch(base+'/api/'+path,{method:data===undefined?'GET':'POST',headers:{'X-Nham-Client':'1','Content-Type':'application/json',Origin:base,Cookie:[...this.jar].map(([k,v])=>k+'='+v).join('; ')},body:data===undefined?undefined:JSON.stringify(data)});for(const c of r.headers.getSetCookie()){const[k,v]=c.split(';')[0].split('=');this.jar.set(k,v);}return {status:r.status,data:await r.json()};}
 async api(path:string,data?:unknown){const r=await this.request(path,data);assert.equal(r.status,200,JSON.stringify(r.data));return r.data;}
}
async function replay(g:Guest){const t=await g.api('start',{mode:'sprint',masteryVersion:MASTERY_VERSION});await g.api('sprint-mastery-activate',{ticket:t.id});const run=createRun(t.seed,'sprint',t.sprintTier,t.masteryVersion),log:any[]=[];let at=0;for(let i=0;i<20;i++){const q=run.question;at+=100;applyAnswer(run,String(q.answer),100);log.push({q:q.text,typed:q.answer,correct:true,ms:100,t:at});}await new Promise(r=>setTimeout(r,2100));const receipt=await g.api('runs',{ticket:t.id,result:{mode:'sprint',seed:t.seed,rules:t.rules,sprintTier:t.sprintTier,masteryVersion:t.masteryVersion,durationMs:at,correct:20,wrong:0,skipped:0,penalty:0,bestCombo:run.bestCombo,score:run.score,maxLevel:run.maxLevel,log}});assert.equal(receipt.status,'guest');return {tier:t.sprintTier,saved:receipt.status};}
const source=new Guest(),destination=new Guest(),games=[];games.push(await replay(source));games.push(await replay(source));games.push(await replay(destination));
const sourceMastery=await source.api('sprint-mastery'),before=await destination.api('sprint-mastery');assert.equal(sourceMastery.tier,2);assert.equal(before.tier,1);
const sourceVisitor=randomBytes(16).toString('hex'),destinationVisitor=randomBytes(16).toString('hex');
const capsule=await source.api('escape/create',{inApp:'threads',visitor:sourceVisitor,mode:'sprint',pb:2000,completed:2,snapshot:{'pb:s7:sprint':'2000'}});assert.match(capsule.code,/^[\w-]{32}$/);assert(capsule.expires>Date.now());
const cookie=source.jar.get('nham_guest'),moved=await destination.api('escape/redeem',{code:capsule.code,visitor:destinationVisitor});assert.equal(destination.jar.get('nham_guest'),cookie);assert.equal(moved.sourceInApp,'threads');assert.equal(moved.snapshot['pb:s7:sprint'],'2000');assert.equal(mergeSnapshot({'pb:s7:sprint':'1500'},moved.snapshot)['pb:s7:sprint'],'1500');
const after=await destination.api('sprint-mastery'),me=await destination.api('me');assert.equal(after.tier,2);assert.equal(me.guestRuns,3);const repeated=await destination.request('escape/redeem',{code:capsule.code,visitor:destinationVisitor});assert.equal(repeated.status,410);
const html=await fetch(base+'/').then(r=>r.text()),bundlePath=html.match(/src="([^\"]*\/index-[^\"]+\.js)"/)?.[1];assert(bundlePath);const response=await fetch(new URL(bundlePath,base)),bundle=Buffer.from(await response.arrayBuffer());assert.equal(response.status,200);assert(bundle.includes(Buffer.from('2026-11-02-inapp-escape-v1')));
const localPath=new URL('../../work/sprint-result-20261031/dist-escape/_expo/static/js/web/',import.meta.url),localFile=readdirSync(localPath).find(x=>x.startsWith('index-')&&x.endsWith('.js'))!,local=readFileSync(new URL(localFile,localPath));
const healthResponse=await fetch(base+'/health'),health=await healthResponse.json();assert.equal(healthResponse.status,200);
const evidence={atVN:new Date().toLocaleString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}),scope:'staging only; three synthetic guest runs, no existing player mutation',games,masteryBefore:{source:sourceMastery.tier,destination:before.tier},masteryAfter:after.tier,guestHistoriesAfter:me.guestRuns,sameGuestOwner:true,reuseStatus:repeated.status,sourceInApp:moved.sourceInApp,elapsedMs:moved.elapsedMs,localStrongerPbRetained:true,bundle:{path:bundlePath,status:response.status,appVersion:'2026-11-02-inapp-escape-v1',sha256:createHash('sha256').update(bundle).digest('hex'),matchesLocal:bundle.equals(local)},health:{status:healthResponse.status,database:health.database}};
writeFileSync(new URL('staging-handoff-qa.json',import.meta.url),JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify(evidence));
