import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
const [repo,source,dest,scope='summary']=process.argv.slice(2);
const {researchReportParts,assembleResearchReport}=await import(repo+'/server/research.ts');
const db=new DatabaseSync(source,{readOnly:true});db.exec('PRAGMA query_only=ON; BEGIN');
const manifest=JSON.parse(String(db.prepare('SELECT json FROM analytics_manifest').get()!.json));
const start=performance.now(),parts:any={},steps:any[]=[];let previous=start;
for(const {id,run}of researchReportParts(db,0,manifest.snapshotAt,false,{},scope)){
 const ready=performance.now(),value=run(),end=performance.now();Object.assign(parts,value);
 const step={part:id,prepareMs:ready-previous,runMs:end-ready,elapsedMs:end-start,rss:process.memoryUsage().rss,heap:process.memoryUsage().heapUsed};steps.push(step);console.log(JSON.stringify(step));previous=end;
}
const json=JSON.stringify(assembleResearchReport(parts));db.exec('COMMIT');db.close();
const result={scope,snapshotAt:manifest.snapshotAt,events:manifest.counts.research_events,ms:performance.now()-start,steps,bytes:Buffer.byteLength(json),sha256:createHash('sha256').update(json).digest('hex'),rss:process.memoryUsage().rss,peakRssKiB:process.resourceUsage().maxRSS,heap:process.memoryUsage().heapUsed};writeFileSync(dest,JSON.stringify(result,null,2));console.log(JSON.stringify(result));
