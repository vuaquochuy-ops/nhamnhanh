import {PRACTICE_MEASURE,type PracticeMeasure,type PracticeQuestionMeasure} from '../src/engine/practiceMeasure';
import type {EngagementFilter} from './engagementReport';
const median=(xs:number[])=>{const a=xs.filter(Number.isFinite).sort((a,b)=>a-b);return a.length?a[Math.floor(a.length/2)]:null;};
/** One pass over existing decoded events. Practices never enter ranked start/finish metrics. */
export function practiceReport(people:any[],since:number,until:number,filters:EngagementFilter={}){
 type Run={start?:any;terminal?:any;latest:number;last?:any;rows:Map<number,PracticeQuestionMeasure&{seq:number}>;actions:Map<string,number>};
 const visits=new Map<string,{open?:any;actions:Set<string>;latest:number;started:boolean}>(),runs=new Map<string,Run>(),loads=new Map<string,any>();
 const hubStates=new Map<string,Set<string>>(),actions=new Map<string,number>(),cards=new Map<string,any>(),sources=new Map<string,{opens:number;visits:Set<string>;starts:Set<string>}>(),groups=new Map<string,any>(),transfers=new Map<string,any>(),returns=new Set<string>();let events=0;
 const key=(e:any,id:string)=>[e.visitor,e.user_id??'guest',id].join(':');
 // Keep visit denominators when a mode was selected after entering the all-modes hub.
 const modeVisits=new Set<string>();
 if(filters.mode)for(const person of people)for(const e of person.events){const p=e.data?.practice;if(e.type==='practice_flow'&&p?.version===PRACTICE_MEASURE&&(p.scope===filters.mode||p.group?.mode===filters.mode||p.groups?.some((g:any)=>g.mode===filters.mode)))modeVisits.add(key(e,p.visit??p.id));}
 for(const person of people)for(const e of person.events){
  if(e.occurred<since||e.occurred>until||e.type!=='practice_flow'||e.data.practice?.version!==PRACTICE_MEASURE)continue;
  if(!Object.entries(filters).every(([k,v])=>{
   if(!v)return true;if(k==='mode')return modeVisits.has(key(e,e.data.practice.visit??e.data.practice.id));
   const actual=k==='source'?(e.source.link||e.source.source||'direct'):k==='audience'?(person.first<Date.parse(new Date(e.occurred+7*3600000).toISOString().slice(0,10)+'T00:00:00+07:00')?'returning':'new'):k in e?e[k]:e.data[k];return actual===v;
  }))continue;
  const p=e.data.practice as PracticeMeasure;events++;actions.set(p.action,(actions.get(p.action)??0)+1);
  const k=key(e,p.id),visit=p.visit?key(e,p.visit):k;
  if(p.action==='load'){const old=loads.get(k);if(!old||old.occurred<=e.occurred)loads.set(k,e);continue;}
  const v=visits.get(visit)??{actions:new Set<string>(),latest:0,started:false};v.actions.add(p.action);v.latest=Math.max(v.latest,e.occurred);if(p.action==='open')v.open=e;visits.set(visit,v);
  if(p.action==='cards'&&p.status){const seen=hubStates.get(p.status)??new Set<string>();seen.add(visit);hubStates.set(p.status,seen);}
  if(p.action==='cards')for(const c of (p.cards??[]).filter(c=>!filters.mode||c.mode===filters.mode)){const ck=[c.group,c.mode].join(':'),g=cards.get(ck)??{group:c.group,skill:c.skill,mode:c.mode,recommended:0,historical:0,visits:new Set<string>(),selected:new Set<string>()};g.visits.add(visit);g.recommended=Math.max(g.recommended,c.recommended);g.historical=Math.max(g.historical,c.historical);cards.set(ck,g);}
  if(p.action==='select'&&p.group){const ck=[p.group.group,p.group.mode].join(':'),g=cards.get(ck);if(g?.visits.has(visit))g.selected.add(visit);}
  if(p.action==='return_start'){returns.add(k);continue;}
  if(p.action==='transfer'){
   if(p.gamePlay){const tk=key(e,p.id+':'+p.gamePlay);if(!transfers.has(tk))transfers.set(tk,e);}continue;
  }
  if(p.kind&&p.visit){const r:Run=runs.get(k)??{latest:0,rows:new Map(),actions:new Map()};if(!r.last||(p.seq??0)>=(r.last.data.practice.seq??0))r.last=e;r.latest=Math.max(r.latest,e.occurred);r.actions.set(p.action,(r.actions.get(p.action)??0)+1);if(p.action==='start'&&!r.start){r.start=e;v.started=true;}
   if(['complete','exit'].includes(p.action)&&(!r.terminal||p.seq!>r.terminal.data.practice.seq!))r.terminal=e;
   for(const row of p.rows??[]){const old=r.rows.get(row.n) as any;if(!old||p.seq!>old.seq)r.rows.set(row.n,{...row,seq:p.seq??0});}runs.set(k,r);
  }
 }
 const drops=new Map<string,any>();
 const states={completed:0,left:0,lost:0,recent:0},durations:number[]=[],helpTimes:number[]=[];let inputs=0,helped=0,questionCount=0,correct=0,assisted=0,wrong=0,skipped=0,fast=0;
 for(const [k,r]of runs){if(!r.start)continue;const p=r.start.data.practice as PracticeMeasure,terminal=r.terminal?.data.practice as PracticeMeasure|undefined;
  if(terminal?.action==='complete')states.completed++;else if(terminal?.action==='exit')states.left++;else if(until-r.latest>60000)states.lost++;else states.recent++;
  if(terminal?.action==='exit'||!terminal&&until-r.latest>60000){const last=r.last?.data.practice as PracticeMeasure,c=last?.current??last?.group,state=terminal?'left':'lost',dk=[state,last?.kind,c?.group,last?.index,last?.reason].join(':');const d=drops.get(dk)??{state,kind:last?.kind,mode:c?.mode,skill:c?.skill,group:c?.group,index:last?.index,reason:last?.reason,n:0};d.n++;drops.set(dk,d);}
  if(terminal?.activeMs!==undefined)durations.push(terminal.activeMs);if(terminal?.helpMs!==undefined)helpTimes.push(terminal.helpMs);
  if(r.actions.has('input'))inputs++;if(r.actions.has('help_open'))helped++;
  const source=visits.get(key(r.start,p.visit!))?.open?.data.practice.source??'unknown';const s=sources.get(source)??{opens:0,visits:new Set<string>(),starts:new Set<string>()};s.starts.add(k);sources.set(source,s);
  for(const row of r.rows.values()){if(filters.mode&&row.mode!==filters.mode)continue;
   questionCount++;if(row.assisted)assisted++;else if(row.outcome==='correct'&&row.independent)correct++;else if(row.outcome==='wrong'&&!row.inputError)wrong++;else if(row.outcome==='skipped')skipped++;if(row.fast)fast++;
   const gk=[row.group,row.timing].join(':'),g=groups.get(gk)??{skill:row.skill,mode:row.mode,rules:row.rules,group:row.group,timing:row.timing,targetMs:row.targetMs,n:0,independent:0,correct:0,wrong:0,skipped:0,assisted:0,fast:0};g.n++;g.independent+=row.independent;g.assisted+=row.assisted;if(row.outcome==='correct'&&row.independent)g.correct++;if(row.outcome==='wrong'&&!row.inputError)g.wrong++;if(row.outcome==='skipped')g.skipped++;g.fast+=row.fast;groups.set(gk,g);
  }
 }
 for(const [k,v]of visits)if(v.open){const source=v.open.data.practice.source??'unknown',s=sources.get(source)??{opens:0,visits:new Set<string>(),starts:new Set<string>()};s.opens++;s.visits.add(k);sources.set(source,s);}
 const loadGroups=new Map<string,any>();for(const e of loads.values()){const p=e.data.practice,k=[p.loadOrigin,p.loadSource,p.loadState].join(':'),g=loadGroups.get(k)??{origin:p.loadOrigin,source:p.loadSource,state:p.loadState,n:0,times:[]};g.n++;if(p.elapsedMs!==undefined)g.times.push(p.elapsedMs);loadGroups.set(k,g);}
 const paired=new Map<string,any>();let noOverlap=0;
 for(const e of transfers.values()){const p=e.data.practice as PracticeMeasure;let overlap=false;
  for(const after of p.after??[]){if(filters.mode&&after.mode!==filters.mode)continue;const before=p.before?.find(b=>b.timing===after.timing);if(!before||before.n<3||after.n<3)continue;overlap=true;
   const k=after.timing,g=paired.get(k)??{skill:after.skill,mode:after.mode,group:after.group,timing:after.timing,pairs:0,completedPairs:0,beforeN:0,beforeCorrect:0,afterN:0,afterCorrect:0,beforeTimed:0,afterTimed:0,beforeTime:0,afterTime:0};g.pairs++;g.completedPairs+=p.completed===1?1:0;g.beforeN+=before.n;g.beforeCorrect+=before.correct;g.afterN+=after.n;g.afterCorrect+=after.correct;if(before.timed&&after.timed){g.beforeTimed+=before.timed;g.afterTimed+=after.timed;g.beforeTime+=(before.meanMs??0)*before.timed;g.afterTime+=(after.meanMs??0)*after.timed;}paired.set(k,g);
  }if(!overlap)noOverlap++;
 }
 const visitsMap=visits;
 return {version:PRACTICE_MEASURE,available:events>0,events,visits:[...visits.values()].filter(v=>v.open).length,selectedVisits:[...visits.values()].filter(v=>v.open&&v.actions.has('select')).length,startedVisits:[...visits.values()].filter(v=>v.open&&v.started).length,starts:[...runs.values()].filter(r=>r.start).length,inputs,helped,...states,returnedPractices:returns.size,transferGames:transfers.size,noComparableGame:noOverlap,medianActiveMs:median(durations),medianHelpMs:median(helpTimes),questions:{n:questionCount,correct,wrong,skipped,assisted,fast},actions:[...actions].map(([action,n])=>({action,n})),hubStates:[...hubStates].map(([status,visits])=>({status,visits:visits.size,selectedGame:[...visits].filter(k=>visitsMap.get(k)?.actions.has('return_select')).length})),cards:[...cards.values()].map(({visits,selected,...g})=>({...g,renderedVisits:visits.size,selectedVisits:selected.size})),sources:[...sources].map(([source,s])=>({source,opens:s.opens,startedVisits:[...s.visits].filter(k=>visits.get(k)?.started).length,runs:s.starts.size})),groups:[...groups.values()],drops:[...drops.values()],loads:[...loadGroups.values()].map(({times,...g})=>({...g,medianMs:median(times)})),transfer:[...paired.values()].map(({beforeTime,afterTime,...g})=>({...g,beforeMeanMs:g.beforeTimed?Math.round(beforeTime/g.beforeTimed):null,afterMeanMs:g.afterTimed?Math.round(afterTime/g.afterTimed):null}))};
}
