/** Additive measurement schema. No expressions, answers, keystrokes or personal information. */
export const PRACTICE_MEASURE='practice-measure-v1';
export const PRACTICE_ACTIONS=['open','view','cards','select','filter','expand','pace','review','typo','start','input','checkpoint','help_open','help_close','help_steps','similar','pause','resume','background','pagehide','complete','exit','foundation','return_target','return_select','return_start','transfer','error','load'] as const;
export type PracticeAction=typeof PRACTICE_ACTIONS[number];
export interface PracticeGroup {group:string;skill:string;mode:'sprint'|'blitz'|'zen';rules:string;timing:string;targetMs:number;budgetMs:number;}
export interface PracticeQuestionMeasure extends PracticeGroup {n:number;slot:number;outcome:'correct'|'wrong'|'skipped'|'timedOut'|'assisted'|'unanswered';ms?:number;tries:number;inputError:number;assisted:number;corrected:number;independent:number;speedEligible:number;fast:number;mixed:number;}
export interface PracticeAggregate extends PracticeGroup {n:number;correct:number;wrong:number;skipped:number;timedOut:number;assisted:number;fast:number;timed:number;meanMs?:number;}
export interface PracticeMeasure {
 version:typeof PRACTICE_MEASURE;action:PracticeAction;id:string;visit?:string;parent?:string;sourcePlay?:string;gamePlay?:string;
 source?:'menu'|'result'|'internal';initial?:'hub'|'review'|'weak';page?:'hub'|'review'|'choose'|'play'|'summary';scope?:'all'|'sprint'|'blitz'|'zen';
 location?:'recommendation'|'encountered'|'new'|'mixed'|'review'|'summary'|'foundation';kind?:'focus'|'mixed'|'foundation';pace?:'train'|'target';
 reason?:'manual'|'navigation'|'replaced'|'owner_change'|'background'|'pagehide'|'create'|'storage'|'network'|'invalid'|'timeout'|'session'|'unmount';
 loadSource?:'memory'|'disk'|'network'|'local';loadState?:'start'|'success'|'error'|'cancelled'|'hit';loadOrigin?:'hub'|'preload';
 status?:'empty'|'ready'|'unavailable'|'loading';filter?:'all'|'wrong'|'skipped'|'timedOut'|'slow'|'unanswered'|'assisted';
 current?:PracticeGroup;group?:PracticeGroup;groups?:PracticeGroup[];cards?:Array<PracticeGroup&{position:number;recommended:number;historical:number;errors:number}>;
 rows?:PracticeQuestionMeasure[];before?:PracticeAggregate[];after?:PracticeAggregate[];
 seq?:number;planned?:number;answered?:number;index?:number;ms?:number;activeMs?:number;helpMs?:number;elapsedMs?:number;cacheAgeMs?:number;bytes?:number;count?:number;flag?:number;familiarization?:number;completed?:number;
}
const hex=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v);
const token=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{16}$/.test(v);
const num=(v:unknown,max=21600000)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=max;
function group(v:any):PracticeGroup|undefined {
 if(!v||!token(v.group)||!token(v.timing)||!['sprint','blitz','zen'].includes(v.mode)||!/^[-a-zA-Z0-9_]{1,24}$/.test(v.skill)||!/^[-a-zA-Z0-9_]{1,24}$/.test(v.rules)||!num(v.targetMs,120000)||!num(v.budgetMs,120000))return;
 return {group:v.group,timing:v.timing,mode:v.mode,skill:v.skill,rules:v.rules,targetMs:Math.round(v.targetMs),budgetMs:Math.round(v.budgetMs)};
}
export function cleanPracticeMeasure(v:any):PracticeMeasure|undefined {
 if(!v||v.version!==PRACTICE_MEASURE||!PRACTICE_ACTIONS.includes(v.action)||!hex(v.id))return;
 const p:PracticeMeasure={version:PRACTICE_MEASURE,action:v.action,id:v.id};
 for(const k of ['visit','parent','sourcePlay','gamePlay'] as const)if(hex(v[k]))p[k]=v[k];
 const enums={source:['menu','result','internal'],initial:['hub','review','weak'],page:['hub','review','choose','play','summary'],scope:['all','sprint','blitz','zen'],location:['recommendation','encountered','new','mixed','review','summary','foundation'],kind:['focus','mixed','foundation'],pace:['train','target'],reason:['manual','navigation','replaced','owner_change','background','pagehide','create','storage','network','invalid','timeout','session','unmount'],loadSource:['memory','disk','network','local'],loadState:['start','success','error','cancelled','hit'],loadOrigin:['hub','preload'],status:['empty','ready','unavailable','loading'],filter:['all','wrong','skipped','timedOut','slow','unanswered','assisted']} as const;
 for(const [k,values]of Object.entries(enums))if((values as readonly unknown[]).includes(v[k]))(p as any)[k]=v[k];
 for(const k of ['seq','planned','answered','index','ms','activeMs','helpMs','elapsedMs','cacheAgeMs','bytes','count','flag','familiarization','completed'] as const)if(num(v[k],k==='cacheAgeMs'?86400000:k==='bytes'?1500000:['ms','activeMs','helpMs','elapsedMs'].includes(k)?21600000:100000))p[k]=Math.round(v[k]);
 p.group=group(v.group);p.current=group(v.current);
 if(Array.isArray(v.groups))p.groups=v.groups.slice(0,8).map(group).filter((g:PracticeGroup|undefined):g is PracticeGroup=>!!g);
 if(Array.isArray(v.cards))p.cards=v.cards.slice(0,32).flatMap((c:any)=>{const g=group(c);return g&&num(c.position,100)&&[0,1].includes(c.recommended)&&[0,1].includes(c.historical)&&num(c.errors,100000)?[{...g,position:Math.round(c.position),recommended:c.recommended,historical:c.historical,errors:Math.round(c.errors)}]:[];});
 if(Array.isArray(v.rows))p.rows=v.rows.slice(0,32).flatMap((r:any)=>{const g=group(r);if(!g||!Number.isInteger(r.n)||r.n<1||r.n>10000||!Number.isInteger(r.slot)||r.slot<1||r.slot>8||!['correct','wrong','skipped','timedOut','assisted','unanswered'].includes(r.outcome)||!num(r.tries,10000)||!['assisted','corrected','independent','speedEligible','fast','mixed'].every(k=>[0,1].includes(r[k])))return [];return [{...g,n:r.n,slot:r.slot,outcome:r.outcome,...(num(r.ms)?{ms:Math.round(r.ms)}:{}),tries:Math.round(r.tries),inputError:r.inputError===1?1:0,assisted:r.assisted,corrected:r.corrected,independent:r.independent,speedEligible:r.speedEligible,fast:r.fast,mixed:r.mixed}];});
 for(const k of ['before','after'] as const)if(Array.isArray(v[k]))p[k]=v[k].slice(0,8).flatMap((a:any)=>{const g=group(a);if(!g||!['n','correct','wrong','skipped','timedOut','assisted','fast','timed'].every(k=>Number.isInteger(a[k])&&num(a[k],100000)))return [];return [{...g,n:a.n,correct:a.correct,wrong:a.wrong,skipped:a.skipped,timedOut:a.timedOut,assisted:a.assisted,fast:a.fast,timed:a.timed,...(num(a.meanMs)?{meanMs:Math.round(a.meanMs)}:{})}];});
 return p;
}
