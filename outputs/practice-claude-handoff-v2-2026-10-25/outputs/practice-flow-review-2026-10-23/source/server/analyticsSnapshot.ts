import {fork,type ChildProcess} from 'node:child_process';
import {mkdtempSync,rmSync,statSync,statfsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';

let active:ChildProcess|null=null,closed=false;
export function closeAnalytics(){closed=true;active?.kill();}
export async function analyticsSnapshot(dbPath:string){
 if(active||closed)throw Object.assign(Error('Xuất dữ liệu đang bận. Hãy thử lại sau.'),{status:503});
 const dir=mkdtempSync(join(tmpdir(),'nham-analytics-')),file=join(dir,'analytics.sqlite');
 const cleanup=()=>rmSync(dir,{recursive:true,force:true});
 try{
  const space=statfsSync(dir);
  if(space.bavail*space.bsize<Math.max(64*1024*1024,statSync(dbPath).size*2))throw Error('Thiếu dung lượng tạm');
  const child=fork(new URL('./analyticsWorker.ts',import.meta.url),[],{execArgv:['--max-old-space-size=256','--import','tsx'],stdio:['ignore','ignore','ignore','ipc'],env:{...process.env,ANALYTICS_SOURCE:resolve(dbPath),ANALYTICS_OUTPUT:file}});
  active=child;
  const manifest=await new Promise<any>((resolveJob,reject)=>{
   let value:any=null,timedOut=false;
   const timer=setTimeout(()=>{timedOut=true;child.kill();},120000);
   child.once('message',(m:any)=>{if(m?.ok)value=m.manifest;});
   child.once('error',()=>{clearTimeout(timer);reject(Error('Analytics worker failed'));});
   child.once('close',(code)=>{clearTimeout(timer);active=null;!timedOut&&code===0&&value?resolveJob(value):reject(Error('Analytics export failed'));});
  });
  return {file:file+'.gz',bytes:statSync(file+'.gz').size,manifest,cleanup};
 }catch{cleanup();throw Object.assign(Error('Chưa xuất được dữ liệu phân tích. Hãy thử lại sau.'),{status:503});}
}
