import {fork} from 'node:child_process';
import {dirname,join,resolve} from 'node:path';
import {readFileSync,statSync} from 'node:fs';
export function backupDirectory(dbPath:string){return process.env.BACKUP_DIR||join(dirname(resolve(dbPath)),'backups');}
export function backupStatus(dbPath:string){try{return JSON.parse(readFileSync(join(backupDirectory(dbPath),'status.json'),'utf8')) as {lastSuccessAt:number;bytes:number;file:string};}catch{return null;}}
/** Một snapshot nhất quán trong tiến trình riêng; không sao chép file WAL đang ghi. */
const active=new Map<string,Promise<void>>();
export function backupFile(dbPath:string){
 const status=backupStatus(dbPath);
 if(!status||!/^nham-backup-\d{8}T\d{9}Z\.sqlite\.gz$/.test(status.file))throw Object.assign(Error('Chưa có bản sao lưu hoàn tất.'),{status:404});
 const file=join(backupDirectory(dbPath),status.file),bytes=statSync(file).size;
 return {file,name:status.file,bytes};
}
export function createBackup(dbPath:string,timeoutMs=120000){
 const key=resolve(dbPath),old=active.get(key);if(old)return old;
 const job=new Promise<void>((resolveJob,reject)=>{
 const child=fork(new URL('./backupWorker.ts',import.meta.url),[],{execArgv:['--import','tsx'],stdio:['ignore','ignore','ignore','ipc'],env:{...process.env,BACKUP_SOURCE:resolve(dbPath),BACKUP_DESTINATION:backupDirectory(dbPath)}});
 let done=false;const finish=(ok:boolean)=>{if(done)return;done=true;clearTimeout(timer);child.kill();ok?resolveJob():reject(new Error('Chưa tạo được bản sao lưu nhất quán.'));};
 const timer=setTimeout(()=>finish(false),timeoutMs);child.once('message',(m:any)=>finish(m?.ok===true));child.once('error',()=>finish(false));child.once('exit',()=>finish(false));
 }).finally(()=>active.delete(key));active.set(key,job);return job;
}
