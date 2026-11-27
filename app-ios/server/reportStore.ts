import {openSync, closeSync, readSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import type {ResearchSnapshot} from './reportCache';

const MAX_BYTES=24*1024*1024;

/** Disposable private cache, separate from the game database and its backups. */
export class ReportStore {
 constructor(private directory:string){}
 private file(key:string){return join(this.directory,createHash('sha256').update(key).digest('hex')+'.json');}
 read(key:string,revision:string):ResearchSnapshot|undefined {
  try {
   const file=this.file(key);
   if(statSync(file).size>MAX_BYTES)return;
   const saved=JSON.parse(readFileSync(file,'utf8'));
   if(saved.version===1&&saved.revision===revision&&Number.isFinite(saved.result?.completedAt))return saved.result;
   rmSync(file,{force:true});
  } catch { /* Cold cache or damaged cache file. */ }
 }
 prune(revision:string){
  try {
   for(const name of readdirSync(this.directory)){
    if(/^[a-f0-9]{64}\.json\.tmp$/.test(name)){rmSync(join(this.directory,name),{force:true});continue;}
    if(!/^[a-f0-9]{64}\.json$/.test(name))continue;
    const file=join(this.directory,name);
    // Revision is the first field after the version. Do not parse report bodies.
    const prefix=Buffer.alloc(96);
    const fd=openSync(file,'r');
    try{readSync(fd,prefix,0,prefix.length,0);}finally{closeSync(fd);}
    if(!prefix.toString().startsWith(JSON.stringify({version:1,revision}).slice(0,-1)+','))rmSync(file,{force:true});
   }
  } catch { /* Reading still checks revision independently. */ }
 }
 write(key:string,revision:string,result:ResearchSnapshot){
  const file=this.file(key),temp=file+'.tmp';
  try{
   const content=JSON.stringify({version:1,revision,result});
   if(Buffer.byteLength(content)>MAX_BYTES)return;
   mkdirSync(this.directory,{recursive:true,mode:0o700});
   writeFileSync(temp,content,{mode:0o600});
   renameSync(temp,file);
   const others=readdirSync(this.directory).filter(name=>/^[a-f0-9]{64}\.json$/.test(name)&&join(this.directory,name)!==file)
    .map(name=>join(this.directory,name)).sort((a,b)=>statSync(b).mtimeMs-statSync(a).mtimeMs);
   for(const old of others.slice(5))rmSync(old,{force:true});
  }catch{
   try{rmSync(temp,{force:true});}catch{/* Cache is optional. */}
   console.warn('[report-cache] Cannot persist snapshot');
  }
 }
}
