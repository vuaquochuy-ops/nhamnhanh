import type {DatabaseSync} from 'node:sqlite';

const payloadRow=Symbol('report payload row');
const payloadStore=Symbol('report payload store');
type Entry={row:number;value:any;bytes:number;previous?:Entry;next?:Entry};

/** Payloads stay in the read snapshot. A bounded job-local LRU replaces keeping
 * every decoded JSON tree alive for the lifetime of a full-history report.
 * No fields/history are projected out, and eviction never changes the output. */
export class ReportPayloads {
 private rows=new Map<number,Entry>();
 private bytes=0;
 private first?:Entry;
 private last?:Entry;
 private lookup;
 private arrays=false;
 constructor(db:DatabaseSync,private budget=32*1024*1024,private maxEntries=8192){
  this.lookup=db.prepare('SELECT data FROM research_events WHERE rowid=?');
  // Avoid constructing a named-column object on every payload lookup. Keep the
  // object path for older runtimes and read-only statement wrappers.
  if(typeof this.lookup.setReturnArrays==='function'){this.lookup.setReturnArrays(true);this.arrays=true;}
 }
 get(row:number){
  const hit=this.rows.get(row);
  if(hit){if(hit!==this.last){this.unlink(hit);this.append(hit);}return hit.value;}
  const record=this.lookup.get(row)!;
  const raw=String(this.arrays?(record as unknown as unknown[])[0]:record.data),value=JSON.parse(raw);
  // Conservative accounting for decoded strings/objects as well as map entries.
  const bytes=raw.length*4+256;
  if(bytes<=this.budget){
   while(this.rows.size&&(this.bytes+bytes>this.budget||this.rows.size>=this.maxEntries)){
    const first=this.first!;this.unlink(first);
    this.bytes-=first.bytes;this.rows.delete(first.row);
   }
   const entry={row,value,bytes};this.rows.set(row,entry);this.append(entry);this.bytes+=bytes;
  }
  return value;
 }
 private unlink(entry:Entry){
  if(entry.previous)entry.previous.next=entry.next;else this.first=entry.next;
  if(entry.next)entry.next.previous=entry.previous;else this.last=entry.previous;
 }
 private append(entry:Entry){
  entry.previous=this.last;entry.next=undefined;
  if(this.last)this.last.next=entry;else this.first=entry;
  this.last=entry;
 }
}
function data(this:any){return this[payloadStore].get(this[payloadRow]);}

export function* reportEvents(db:DatabaseSync,until:number):Generator<any>{
 const store=new ReportPayloads(db),runStore=new ReportPayloads(db,640*1024*1024,131072),sources=new Map<string,any>();
 const strings=new Map<string,string>();
 const intern=(value:any)=>{
  if(typeof value!=='string')return value;
  const old=strings.get(value);if(old!==undefined)return old;
  if(strings.size<131072)strings.set(value,value);
  return value;
 };
 // Excluding data also prevents SQLite's chronological sort from copying every
 // large payload. rowid lookups remain on this same connection/read transaction.
 for(const row of db.prepare('SELECT rowid AS payloadRow,event,visitor,user_id,session,play,type,mode,occurred,received,version,source,device FROM research_events WHERE occurred<=? ORDER BY occurred,event').iterate(until)){
  const raw=String(row.source);let source=sources.get(raw);
  if(!source){source=JSON.parse(raw);if(sources.size<8192)sources.set(raw,source);}
  const event:any={event:row.event,visitor:intern(row.visitor),user_id:intern(row.user_id),
   session:intern(row.session),play:intern(row.play),type:intern(row.type),mode:intern(row.mode),
   occurred:row.occurred,received:row.received,version:intern(row.version),source,device:intern(row.device)};
  Object.defineProperties(event,{
   data:{get:data,enumerable:true},
   [payloadRow]:{value:Number(row.payloadRow)},
   // Start/terminal payloads are revisited throughout the mastery/retention
   // metrics. Isolate their bounded cache so telemetry scans cannot evict them.
   [payloadStore]:{value:['start','finish','quit'].includes(String(row.type))?runStore:store},
  });
  yield event;
 }
}
