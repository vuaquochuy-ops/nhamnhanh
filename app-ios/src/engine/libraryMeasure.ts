/** Additive library analytics. Never carries typed digits, expressions, search text or credentials. */
export const LIBRARY_MEASURE = 'practice-library-measure-v1';
export const LIBRARY_IDLE_MS = 60000;
export const LIBRARY_ACTIONS = ['entry_visible','open','view','cards','select','filter','first_input','checkpoint','exit','background','foreground','help_open','help_close','load','retry','error'] as const;
export const LIBRARY_TIMES = ['elapsedMs','visibleMs','activeMs','learnMs','practiceMs','examMs','browseMs','helpMs','waitMs','pauseMs'] as const;
export type LibraryAction = typeof LIBRARY_ACTIONS[number];
export interface LibraryMeasure {
 version:typeof LIBRARY_MEASURE; action:LibraryAction; visit:string; seq:number;
 course?:string; attempt?:string; phase?:'learn'|'practice'|'exam'; page?:'loading'|'hub'|'catalog'|'prep'|'run'|'learnDone'|'practiceDone'|'result';
 filter?:'group'|'unmastered'|'search'|'review'; option?:'all'|'recall'|'procedure'|'construct'|'coordinate'|'yes'|'no'|'nonempty'|'empty';source?:'menu'|'result'|'internal'; origin?:'guided'|'free'|'resume'|'unknown'; sourcePlay?:string;
 state?:'start'|'success'|'error'|'cancelled'|'empty'|'ready'; operation?:'load'|'command'; loadId?:string;
 durationMs?:number;count?:number; position?:number; index?:number; status?:number; elapsedMs?:number; visibleMs?:number; activeMs?:number;
 learnMs?:number; practiceMs?:number; examMs?:number; browseMs?:number; helpMs?:number; waitMs?:number; pauseMs?:number;
 cards?:{course:string;position:number;mode?:'sprint'|'blitz'|'zen'}[];
}
export const libraryId=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v);
const code=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(v);
export function cleanLibraryMeasure(v:any):LibraryMeasure|undefined {
 if(!v||v.version!==LIBRARY_MEASURE||!LIBRARY_ACTIONS.includes(v.action)||!libraryId(v.visit)||!Number.isSafeInteger(v.seq)||v.seq<0||v.seq>1000000)return;
 const p:LibraryMeasure={version:LIBRARY_MEASURE,action:v.action,visit:v.visit,seq:v.seq};
 if(code(v.course))p.course=v.course;
 for(const k of ['attempt','sourcePlay','loadId'] as const)if(libraryId(v[k]))p[k]=v[k];
 const enums={filter:['group','unmastered','search','review'],option:['all','recall','procedure','construct','coordinate','yes','no','nonempty','empty'],phase:['learn','practice','exam'],page:['loading','hub','catalog','prep','run','learnDone','practiceDone','result'],source:['menu','result','internal'],origin:['guided','free','resume','unknown'],state:['start','success','error','cancelled','empty','ready'],operation:['load','command']} as const;
 for(const [k,values] of Object.entries(enums))if((values as readonly unknown[]).includes(v[k]))(p as any)[k]=v[k];
 for(const k of [...LIBRARY_TIMES,'durationMs','count','position','index','status'] as const)if(Number.isSafeInteger(v[k])&&v[k]>=0&&v[k]<=(k.endsWith('Ms')?21600000:100000))p[k]=v[k];
 // Impressions are bounded and contain identifiers only. Mode is not invented for free practice.
 if(Array.isArray(v.cards))p.cards=v.cards.slice(0,32).flatMap((x:any)=>code(x?.course)&&Number.isInteger(x.position)&&x.position>=0&&x.position<1000?[{course:x.course,position:x.position,...(['sprint','blitz','zen'].includes(x.mode)?{mode:x.mode}:{})}]:[]);
 if(p.visibleMs!==undefined&&p.elapsedMs!==undefined)p.visibleMs=Math.min(p.visibleMs,p.elapsedMs);
 if(p.activeMs!==undefined&&p.visibleMs!==undefined)p.activeMs=Math.min(p.activeMs,p.visibleMs);
 return p;
}

/** Integrates intervals before changing context. Active is a 60s interaction estimate, not attention. */
export class LibraryClock {
 times=Object.fromEntries(LIBRARY_TIMES.map(k=>[k,0])) as Record<typeof LIBRARY_TIMES[number],number>;
 private last:number;private activeUntil:number;private shown:boolean;
 phase:string|undefined;running=false;help=false;waiting=false;paused=false;
 constructor(now:number,shown:boolean){this.last=now;this.activeUntil=now;this.shown=shown;}
 sample(now:number,shown=this.shown){
  now=Math.max(this.last,now);const dt=now-this.last;this.times.elapsedMs+=dt;
  if(this.shown){
   this.times.visibleMs+=dt;
   if(this.waiting)this.times.waitMs+=dt;
   else if(this.paused)this.times.pauseMs+=dt;
   else {
    const active=Math.max(0,Math.min(now,this.activeUntil)-this.last);this.times.activeMs+=active;
    const field=this.help?'helpMs':this.running&&this.phase?`${this.phase}Ms`:'browseMs';
    if(field in this.times)this.times[field as keyof typeof this.times]+=active;
   }
  }
  this.last=now;this.shown=shown;if(!shown)this.activeUntil=now;
 }
 interact(now:number){this.sample(now);if(this.shown)this.activeUntil=now+LIBRARY_IDLE_MS;}
 snapshot(){return Object.fromEntries(Object.entries(this.times).map(([k,v])=>[k,Math.min(21600000,Math.round(v))]));}
}
