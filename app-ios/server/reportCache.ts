import type {ReportStore} from './reportStore';
import {createHash} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';

export const REPORT_REFRESH_MS=300000;
export type ResearchRequest={since:number;until:number|null;afterDistribution:boolean;filters:Record<string,string>};
export type ResearchSnapshot={value:unknown;snapshotAt:number;completedAt:number;through:number;errors?:Record<string,string>};
type Entry={revision:string;requestedAt:number;result?:ResearchSnapshot;pending:boolean;error?:string;retryAt?:number;partial?:ResearchSnapshot;partCount?:number};
const filterKeys=['mode','device','browser','app','auth','layout','source','audience','channelSince','channelUntil'];

// Cache bodies are process-local, so the account-removal epoch is process-local too.
// Adding an account cannot change the historical snapshot already being computed.
// Removing an account must revoke it even when another account was added meanwhile.
const accountRevisions=new WeakMap<DatabaseSync,{ids:Set<string>;epoch:number}>();
function accountRemovalRevision(db:DatabaseSync){
 const ids=new Set(db.prepare('SELECT id FROM users').all().map(row=>String(row.id)));
 const previous=accountRevisions.get(db);
 const removed=previous&&[...previous.ids].some(id=>!ids.has(id));
 const epoch=(previous?.epoch??0)+(removed?1:0);
 accountRevisions.set(db,{ids,epoch});return epoch;
}

/** Persist the deletion boundary across restarts. */
export function initReportRevision(db:DatabaseSync){
 db.exec(`CREATE TABLE IF NOT EXISTS admin_report_epoch (id INTEGER PRIMARY KEY CHECK(id=1), value TEXT NOT NULL);
 INSERT OR IGNORE INTO admin_report_epoch VALUES (1,lower(hex(randomblob(16))));
 CREATE TRIGGER IF NOT EXISTS admin_report_user_deleted AFTER DELETE ON users BEGIN
 UPDATE admin_report_epoch SET value=lower(hex(randomblob(16))) WHERE id=1;
 END;`);
}

/** Small control tables only. New telemetry may lag by the displayed refresh interval;
 * test flags, identity merges, account deletion and source edits must never reuse an old result. */
export function reportRevision(db:DatabaseSync){
 const hash=createHash('sha256');
 for(const [table,order,columns] of [['research_flags','identity','*'],['versus_aliases','alias','alias,owner'],['research_links','code','*'],['versus_study_meta','key','*']]){
  if(db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(table))hash.update(JSON.stringify(db.prepare(`SELECT ${columns} FROM ${table} ORDER BY ${order}`).all()));
 }
 const epoch=db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='admin_report_epoch'").get();
 if(epoch)hash.update(String(db.prepare('SELECT value FROM admin_report_epoch WHERE id=1').get()?.value));
 else if(db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='users'").get())hash.update('account-removal:'+accountRemovalRevision(db));
 return hash.digest('hex');
}

/** Authenticated requests poll this cache; no HTTP connection waits for a full-history job.
 * Complete snapshots are published atomically. Only one background job runs/queues here. */
export class ResearchReportCache{
 private entries=new Map<string,Entry>();
 private revision='';
 private generation=0;
 private active=false;
 private closed=false;
 private lastCompletedAt:number|null=null;
 private lastDurationMs:number|null=null;
 private lastFailureAt:number|null=null;
 private discardedJobs=0;
 private lastDiscardedAt:number|null=null;
 constructor(private compute:(request:ResearchRequest, publish:(part:string,snapshot:ResearchSnapshot)=>void)=>Promise<ResearchSnapshot>,private readRevision:()=>string,private now=()=>Date.now(),private store?:ReportStore){}
 invalidate(){this.entries.clear();this.generation++;}
 refreshRevision(){
  const revision=this.readRevision();
  if(revision!==this.revision){
   this.revision=revision;
   this.invalidate();
   this.store?.prune(revision);
  }
  return revision;
 }
 close(){this.closed=true;this.invalidate();}
 // Operational timing only: no filters, record counts, IDs or report bodies in public health.
 health(){return {active:this.active,cachedSnapshots:[...this.entries.values()].filter(e=>e.result).length,lastCompletedAt:this.lastCompletedAt,lastDurationMs:this.lastDurationMs,lastFailureAt:this.lastFailureAt,discardedJobs:this.discardedJobs,lastDiscardedAt:this.lastDiscardedAt};}
 poll(input:ResearchRequest,refresh=false,knownSnapshot='',progressive=false){
  if(this.closed)throw Object.assign(Error('Máy chủ báo cáo đang khởi động lại.'),{status:503});
  const revision=this.refreshRevision();
  const request={...input,filters:Object.fromEntries(filterKeys.map(k=>[k,input.filters[k]||'']))};
  const key=JSON.stringify(request),now=this.now();let entry=this.entries.get(key);
  if(!entry){
   // Bound memory without evicting a running job. Keep at most six scopes in memory.
   if(this.entries.size>=6){const victim=[...this.entries].find(([,v])=>!v.pending);if(victim)this.entries.delete(victim[0]);}
   entry={revision,requestedAt:now,pending:false,result:this.store?.read(key,revision)};this.entries.set(key,entry);
  }else{this.entries.delete(key);this.entries.set(key,entry);}
  const expired=!entry.result||now-entry.result.completedAt>=REPORT_REFRESH_MS;
  if(!entry.pending&&(refresh||expired)&&(!entry.retryAt||now>=entry.retryAt||refresh)&&!this.active){
   this.active=true;entry.pending=true;entry.partial=undefined;entry.partCount=0;entry.error=undefined;entry.requestedAt=now;
   const generation=this.generation,current=entry;
   // Freeze the live upper bound for this complete snapshot, including all report sections.
   void Promise.resolve().then(()=>this.compute({...request,until:request.until??now},(_part,snapshot)=>{
    if(this.closed||generation!==this.generation||revision!==this.readRevision())return;
    current.partCount=(current.partCount??0)+1;
    current.partial={...snapshot,value:{...(current.partial?.value as object),...(snapshot.value as object)}};
   })).then(result=>{
    if(!this.closed&&generation===this.generation&&revision===this.readRevision()){if(!current.result||!Object.keys(result.errors??{}).length)current.result=result;
     if(!Object.keys(result.errors??{}).length)this.store?.write(key,revision,result);
     else {current.error='Một số nhóm chưa cập nhật được.';current.retryAt=this.now()+60000;}
     this.lastCompletedAt=this.now();this.lastDurationMs=this.now()-current.requestedAt;}
    else if(!this.closed){this.discardedJobs++;this.lastDiscardedAt=this.now();console.warn('[report-cache]',JSON.stringify({event:'discarded',reason:'control-revision',elapsedMs:this.now()-current.requestedAt}));}
   }).catch((error:unknown)=>{
    if(!this.closed)this.lastFailureAt=this.now();
    if(generation===this.generation){current.error=error instanceof Error?error.message:'Không tạo được báo cáo.';current.retryAt=this.now()+30000;}
   }).finally(()=>{current.pending=false;this.active=false;});
  }
  // A control-table mutation during the computation discards the result; next poll restarts.
  if(entry.result)return {status:'ready' as const,revision,...entry.result,value:knownSnapshot===entry.result.snapshotAt+':'+entry.result.completedAt?undefined:entry.result.value,refreshing:entry.pending,waiting:expired&&!entry.pending&&!entry.error,error:entry.error,refreshAfterMs:REPORT_REFRESH_MS};
  if(progressive&&entry.partial){
   const token=entry.partial.snapshotAt+':'+entry.partCount;
   return {status:'partial' as const,revision,...entry.partial,token,value:knownSnapshot===token?undefined:entry.partial.value,refreshing:entry.pending,error:entry.error};
  }
  if(entry.error)return {status:'failed' as const,revision,error:entry.error,retryAt:entry.retryAt};
  return {status:'pending' as const,revision,requestedAt:entry.requestedAt,queued:!entry.pending,retryAfterMs:5000};
 }
}
