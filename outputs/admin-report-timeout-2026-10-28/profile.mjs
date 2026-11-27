import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const src=path.join(root,'work/practice-history-query-fix-20261027/server');
const privateDir=path.join(root,'work/private/admin-rootcause-20261028');
const require=createRequire(path.join(src,'package.json'));
const ts=require('typescript');
const variant=process.env.PROFILE_VARIANT??'baseline';
let code=fs.readFileSync(path.join(src,'research.ts'),'utf8').replace(/(from\s*['"])(\.[^'"]+)(['"])/g,(_,a,b,c)=>a+path.resolve(src,b)+c);
for(const [needle,label] of [['  const profiles =','events_decoded'],['  const cohort =','people_built'],['  const summarize =','cohort_enriched'],['  const links =','links_begin'],['  const lastModes =','summary_done']])code=code.replace(needle,"  __mark('"+label+"');\n"+needle);
if(variant.startsWith('candidate')){
 const rewrite=(text)=>text.replace(/(from\s*['"])(\.[^'"]+)(['"])/g,(_,a,b,c)=>a+path.resolve(src,b)+c);
 const oldFlags='SELECT DISTINCT e.visitor FROM research_events e JOIN research_flags f';
 const newFlags='SELECT DISTINCT e.visitor FROM research_flags f CROSS JOIN research_events e';
 code=code.replace(oldFlags,newFlags);
 let pair=rewrite(fs.readFileSync(path.join(src,'versusPairReport.ts'),'utf8'));
 pair=pair.replace("const eventOwner=db.prepare('SELECT owner FROM versus_study_event_owners WHERE event=?');", "const eventOwners=new Map<string,string>();for(const row of db.prepare('SELECT event,owner FROM versus_study_event_owners').iterate())eventOwners.set(String(row.event),String(row.owner));");
 pair=pair.replace('for(const p of people)for(const e of p.events){','for(const p of people)for(const e of p.events){if(e.occurred>until)continue;');
 pair=pair.replace("eventOwner.get(e.event)?.owner","eventOwners.get(e.event)");
 const pairPath=path.join(privateDir,'versusPairReport-candidate.ts');fs.writeFileSync(pairPath,pair,{mode:0o600});code=code.replace(path.resolve(src,'./versusPairReport'),pairPath);
 let engagement=rewrite(fs.readFileSync(path.join(src,'engagementReport.ts'),'utf8'));
 engagement=engagement.replace("const data=Object.assign({},...ordered.map(e=>Object.fromEntries(Object.entries(e.data).filter(([k,v])=>v!=null))));", "const data:Record<string,any>={};for(const e of ordered)for(const [k,v] of Object.entries(e.data))if(v!=null)data[k]=v;");
 const engagementPath=path.join(privateDir,'engagementReport-candidate.ts');fs.writeFileSync(engagementPath,engagement,{mode:0o600});code=code.replaceAll(path.resolve(src,'./engagementReport'),engagementPath);
 let library=rewrite(fs.readFileSync(path.join(src,'libraryReport.ts'),'utf8')).replace(oldFlags,newFlags);
 const libraryPath=path.join(privateDir,'libraryReport-candidate.ts');fs.writeFileSync(libraryPath,library,{mode:0o600});code=code.replace(path.resolve(src,'./libraryReport'),libraryPath);
}
const stages=new Set(['towerReport','pairStudyReport','versusMetrics','groupSessionReport','sprintMasteryReport','returnSurveyReport','retentionMotives','activationReport','engagementReport','practiceReport','libraryReport','feelReport','surveyFeedbackReport']);
const ast=ts.createSourceFile('research.ts',code,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
const transformed=ts.transform(ast,[ctx=>{const visit=node=>{const next=ts.visitEachChild(node,visit,ctx);if(ts.isCallExpression(next)&&ts.isIdentifier(next.expression)&&stages.has(next.expression.text))return ts.factory.createCallExpression(ts.factory.createIdentifier('__stage'),undefined,[ts.factory.createStringLiteral(next.expression.text),ts.factory.createArrowFunction(undefined,undefined,[],undefined,ts.factory.createToken(ts.SyntaxKind.EqualsGreaterThanToken),next)]);return next;};return node=>ts.visitNode(node,visit);}]);
const instrumentation=`
const __base=performance.now();
function __mark(stage:string){console.log(JSON.stringify({stage,elapsedMs:Math.round(performance.now()-__base),heapMiB:Math.round(process.memoryUsage().heapUsed/1048576)}));}
function __stage(name:string,fn:()=>any){__mark(name+':begin');const t=performance.now();const value=fn();console.log(JSON.stringify({stage:name+':end',ms:Math.round(performance.now()-t),elapsedMs:Math.round(performance.now()-__base)}));return value;}
`;
const generated=path.join(privateDir,'research-profile-'+variant+'.ts');
fs.writeFileSync(generated,instrumentation+ts.createPrinter().printFile(transformed.transformed[0]),{mode:0o600});
const db=new DatabaseSync(path.join(privateDir,process.env.PROFILE_DB??'indexed.sqlite'),{readOnly:true});
const manifest=JSON.parse(db.prepare('select json from analytics_manifest').get().json);
const queries=new Map();
const sqlDb={prepare(sql){const t=performance.now();const stmt=db.prepare(sql);let stat=queries.get(sql);if(!stat){stat={sql,prepare:0,calls:0,ms:0};queries.set(sql,stat);}stat.prepare++;stat.ms+=performance.now()-t;
const invoke=(name,args)=>{const t=performance.now();try{return stmt[name](...args);}finally{stat.calls++;stat.ms+=performance.now()-t;}};
return {get(...args){return invoke('get',args);},all(...args){return invoke('all',args);},*iterate(...args){const it=stmt.iterate(...args);for(;;){const t=performance.now();const next=it.next();stat.ms+=performance.now()-t;if(next.done)break;stat.calls++;yield next.value;}},run(){throw Error('Profiling database is read-only');}};
},exec(sql){if(!/^(PRAGMA|BEGIN|COMMIT|ROLLBACK)/i.test(sql.trim()))throw Error('Read-only profiling');return db.exec(sql);}};
const start=performance.now();
const {researchReport}=await import(pathToFileURL(generated));
try{const report=researchReport(sqlDb,0,manifest.snapshotAt,false,{});const computeMs=performance.now()-start;console.log(JSON.stringify({complete:true,variant,node:process.version,sqlite:db.prepare('select sqlite_version() version').get().version,computeMs:Math.round(computeMs),heapMiB:Math.round(process.memoryUsage().heapUsed/1048576)}));const payload=JSON.stringify(report);console.log(JSON.stringify({jsonBytes:Buffer.byteLength(payload),sha256:createHash('sha256').update(payload).digest('hex')}));}
catch(e){console.log(JSON.stringify({error:e.message,elapsedMs:Math.round(performance.now()-start)}));process.exitCode=1;}
finally{console.log(JSON.stringify({queries:[...queries.values()].sort((a,b)=>b.ms-a.ms).map(x=>({...x,ms:Math.round(x.ms)}))}));db.close();}
