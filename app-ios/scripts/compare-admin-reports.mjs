/** Compare complete report bytes on a read-only database. Never prints rows/bindings. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import {parseArgs} from 'node:util';
const {values:v}=parseArgs({options:{worker:{type:'boolean'},source:{type:'string'},before:{type:'string'},after:{type:'string'},database:{type:'string'},cases:{type:'string'},output:{type:'string'}}});
const digest=x=>createHash('sha256').update(x).digest('hex');
if(v.worker){
 const db=new DatabaseSync(path.resolve(v.database),{readOnly:true});db.exec('PRAGMA query_only=ON; BEGIN');
 const changes=db.prepare('SELECT total_changes() n').get().n;
 const {researchReport}=await import(pathToFileURL(path.join(path.resolve(v.source),'server/research.ts')));
 const cases=JSON.parse(fs.readFileSync(v.cases,'utf8'));
 try{for(const c of cases){global.gc?.();const t=performance.now();
  const result=researchReport(db,c.since,c.until,c.afterDistribution??false,c.filters??{});
  const ms=Math.round(performance.now()-t),json=JSON.stringify(result);
  console.log(JSON.stringify({case:c.name,ms,bytes:Buffer.byteLength(json),sha256:digest(json),sections:Object.fromEntries(Object.entries(result).map(([key,value])=>[key,digest(JSON.stringify(value))])),noWrites:db.prepare('SELECT total_changes() n').get().n===changes}));
 }}finally{db.exec('ROLLBACK');db.close();}
}else{
 for(const k of ['before','after','database','cases','output'])if(!v[k])throw Error('Missing --'+k);
 const fileHash=async file=>{const h=createHash('sha256');for await(const chunk of fs.createReadStream(file))h.update(chunk);return h.digest('hex');};
 const beforeDbHash=await fileHash(v.database),results={};
 const run=(side,source)=>new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,['--max-old-space-size=2048','--expose-gc','--import',path.join(path.resolve(source),'server/node_modules/tsx/dist/loader.mjs'),fileURLToPath(import.meta.url),'--worker','--source',source,'--database',v.database,'--cases',v.cases],{stdio:['ignore','pipe','pipe']});
  let pending='',stderr='';const rows=[];
  child.stdout.on('data',chunk=>{pending+=chunk;let n;while((n=pending.indexOf('\n'))>=0){const line=pending.slice(0,n);pending=pending.slice(n+1);if(!line)continue;try{const row=JSON.parse(line);rows.push(row);console.log(JSON.stringify({side,case:row.case,ms:row.ms,bytes:row.bytes}));}catch{reject(Error('Unexpected worker output'));child.kill();}}});
  child.stderr.on('data',c=>{stderr=(stderr+c).slice(-4000);});
  child.once('error',reject);child.once('exit',code=>{if(code!==0)reject(Error('Report worker failed on '+side+'; code '+code+'\n'+stderr));else{results[side]=rows;resolve();}});
 });
 // Serial workers bound memory and give useful independent timing measurements.
 await run('before',v.before);await run('after',v.after);
 const afterDbHash=await fileHash(v.database),expected=JSON.parse(fs.readFileSync(v.cases,'utf8'));
 const comparisons=expected.map(c=>{const a=results.before.find(x=>x.case===c.name),b=results.after.find(x=>x.case===c.name);return {case:c.name,equal:!!a&&!!b&&a.sha256===b.sha256&&a.bytes===b.bytes,noWrites:a?.noWrites&&b?.noWrites,beforeMs:a?.ms,afterMs:b?.ms,bytes:a?.bytes,sha256:a?.sha256,differentSections:Object.keys(a?.sections??{}).filter(k=>a.sections[k]!==b?.sections[k])};});
 const summary={node:process.version,databaseUnchanged:beforeDbHash===afterDbHash,databaseSha256:afterDbHash,cases:comparisons,pass:beforeDbHash===afterDbHash&&comparisons.every(c=>c.equal&&c.noWrites)&&results.before.length===expected.length&&results.after.length===expected.length};
 fs.writeFileSync(v.output,JSON.stringify(summary,null,2)+'\n',{mode:0o600});
 console.log(JSON.stringify({pass:summary.pass,cases:comparisons.length,databaseUnchanged:summary.databaseUnchanged}));
 if(!summary.pass)process.exitCode=1;
}
