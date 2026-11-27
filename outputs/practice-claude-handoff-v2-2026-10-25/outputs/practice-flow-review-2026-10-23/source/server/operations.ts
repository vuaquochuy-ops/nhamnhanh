import type {DatabaseSync} from 'node:sqlite';
import {statfsSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {monitorEventLoopDelay} from 'node:perf_hooks';
import {createBackup,backupStatus} from './backup';
export function operations(db:DatabaseSync|null,path:string){
 let checked=0,writable=false,error:string|null=null,freeBytes:number|null=null;
 try{db?.exec('CREATE TABLE IF NOT EXISTS operations_health(id INTEGER PRIMARY KEY CHECK(id=1),checked INTEGER NOT NULL)');}catch{error='storage_unavailable';}
 const probe=()=>{if(Date.now()-checked<30000)return;checked=Date.now();try{
  if(!db)throw Error();db.prepare('INSERT INTO operations_health VALUES(1,?) ON CONFLICT(id) DO UPDATE SET checked=excluded.checked').run(checked);
  const s=statfsSync(dirname(resolve(path)));freeBytes=s.bavail*s.bsize;writable=freeBytes>=32*1024*1024;error=writable?null:'disk_low';
 }catch{writable=false;error='storage_unavailable';}};
 const lag=monitorEventLoopDelay({resolution:20});lag.enable();
 const checkTimer=setInterval(probe,30000);checkTimer.unref();probe();
 let backing=false;const backupTimer=setInterval(()=>{
  if(backing||!path||process.env.NODE_ENV!=='production')return;backing=true;
  void createBackup(path).catch(()=>console.error('Sao lưu tự động chưa hoàn tất.')).finally(()=>{backing=false;});
 },24*3600000);backupTimer.unref();
 return {health:()=>{probe();const memory=process.memoryUsage();return {ready:!!db&&writable,checkedAt:checked,writable,freeBytes,error,backup:path?backupStatus(path):null,eventLoopMaxMs:Math.round(lag.max/1e6),heapBytes:memory.heapUsed};},
 close:()=>{clearInterval(checkTimer);clearInterval(backupTimer);lag.disable();}};
}
