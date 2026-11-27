import {ACTIVATION_VERSION,ACTIVATION_IDLE_MS,GAME_SCREENS} from '../src/engine/activation';
import {vietnamDay} from '../src/engine/research';
import type {EngagementFilter} from './engagementReport';
type Event=any;
const key=(e:Event)=>e.data.activationSession as string;
const sourceOf=(e:Event)=>e.source?.link||e.source?.source||'direct';
const order=(a:Event,b:Event)=>a.occurred-b.occurred||(a.data.pageId===b.data.pageId?(a.data.activationSeq??0)-(b.data.activationSeq??0):0)||(a.received??0)-(b.received??0)||String(a.event).localeCompare(String(b.event));
const atOrAfter=(a:Event,b:Event)=>order(a,b)>=0;
const isMeasured=(e:Event)=>e.data.activation===ACTIVATION_VERSION&&e.data.activationSession&&e.data.activationFirstSession&&e.data.pageId&&Number.isFinite(e.data.activationFirstAt);
const isGame=(e:Event)=>isMeasured(e)&&e.data.activationEligible===1&&GAME_SCREENS.has(e.data.screen);
const ratio=(n:number,d:number)=>d?n/d:null;
function retentionRow(rows:any[],until:number){
 const out={devices:rows.length,d1Eligible:0,d1Returned:0,d7Eligible:0,d7Returned:0};
 for(const r of rows){const first=r.inputs[0];if(!first)continue;const mid=Date.parse(vietnamDay(first.occurred)+'T00:00:00+07:00');
  for(const n of [1,7] as const)if(until>=mid+(n+1)*86400000){out[`d${n}Eligible`]++;if(r.inputDays.has(vietnamDay(mid+n*86400000)))out[`d${n}Returned`]++;}
 }
 return out;
}
/** Phễu mới chạy riêng, không thay cách tính hoặc mẫu số của các báo cáo đã có. */
export function activationReport(people:any[],since:number,until:number,filters:EngagementFilter={}){
 const coverage={legacy:0,existing:0,unknown:0,missingFirst:0,memoryOnly:0,recoveryOnly:0};
 const cohort:any[]=[];let firstMeasured:number|null=null;
 for(const p of people){
  const es:Event[]=p.events.filter((e:Event)=>e.occurred<=until).slice().sort(order);
  const measured=es.filter(isMeasured),visits=measured.filter(e=>isGame(e)&&e.type==='game_visit');
  if(!visits.length){if(p.first<since||p.first>until)continue;if(measured.some(isGame))coverage.missingFirst++;else if(es.some(e=>e.data.activation===ACTIVATION_VERSION&&e.data.screen==='password-reset'))coverage.recoveryOnly++;else if(p.first>=since&&p.first<=until)coverage.legacy++;continue;}
  const first=visits[0],firstAt=first.data.activationFirstAt as number;
  firstMeasured=firstMeasured===null?first.occurred:Math.min(firstMeasured,first.occurred);
  if(firstAt<since||firstAt>until)continue;
  const sid=first.data.activationFirstSession;
  if(key(first)!==sid){coverage.missingFirst++;continue;}
  if(first.data.activationStorage!=='persistent'){coverage.memoryOnly++;continue;}
  const prior=es.filter(e=>e.occurred<=first.occurred&&e.data.activation!==ACTIVATION_VERSION&&e.data.screen!=='password-reset');
  if(prior.some(e=>['start','first_input','finish','quit','combo_reach'].includes(e.type)||e.type==='screen_view'&&GAME_SCREENS.has(e.data.screen))){coverage.existing++;continue;}
  if(prior.some(e=>e.type==='visit'||e.type==='interaction')){coverage.unknown++;continue;}
  const game=measured.filter(isGame),firstSession=game.filter(e=>key(e)===sid&&atOrAfter(e,first));
  const declared=firstSession.find(e=>e.mode&&['mode_select','start','first_input'].includes(e.type));
  const matches=Object.entries(filters).every(([k,v])=>!v||(k==='source'?sourceOf(first):k==='mode'?declared?.mode:k==='audience'?'new':k in first?first[k]:first.data[k])===v);
  if(!matches)continue;
  // Kết thúc trong nền vẫn thuộc ván đã chơi thật; chỉ lượt mở/nhập/xem cần trang hiện.
  const runEvents=es.filter(e=>e.data.activation===ACTIVATION_VERSION&&GAME_SCREENS.has(e.data.screen));
  const starts=new Map<string,Event>();for(const e of runEvents)if(e.type==='start'&&e.play&&!starts.has(e.play))starts.set(e.play,e);
  const inputs=game.filter(e=>e.type==='first_input'&&e.play&&atOrAfter(e,first)&&starts.has(e.play)&&atOrAfter(e,starts.get(e.play)));
  const sessionInputs=inputs.filter(e=>key(e)===sid),played=sessionInputs[0];
  const interaction=firstSession.find(e=>e.type==='game_interaction');
  const orderedPlayed=played&&interaction&&atOrAfter(played,interaction)?played:null;
  const run=played?runEvents.filter(e=>e.play===played.play):[];
  const terminal=run.find(e=>['finish','quit'].includes(e.type)&&atOrAfter(e,played));
  const finish=terminal?.type==='finish'&&key(terminal)===sid?terminal:null;
  const result=finish?run.find(e=>e.type==='result_view'&&isGame(e)&&key(e)===sid&&atOrAfter(e,finish)):null;
  const second=result?sessionInputs.find(e=>e.play!==played.play&&atOrAfter(e,result)):null;
  const repeat=played?sessionInputs.find(e=>e.play!==played.play&&order(e,played)>0):null;
  const lastActive=firstSession.reduce((last,e)=>Math.max(last,Math.min(e.occurred,e.data.activationActiveAt??firstAt)),firstAt);
  const observed=until-lastActive>=ACTIVATION_IDLE_MS||visits.some(e=>key(e)!==sid&&order(e,first)>0);
  const combo=(step:number)=>!!played&&run.some(e=>e.type==='combo_reach'&&e.data.combo>=step&&key(e)===sid&&atOrAfter(e,played)&&(!terminal||order(e,terminal)<=0)&&(!repeat||order(e,repeat)<0));
  cohort.push({first,firstAt,sid,declared,inputs,inputDays:new Set(inputs.map(e=>vietnamDay(e.occurred))),played:orderedPlayed,interaction,finish:orderedPlayed?finish:null,result:orderedPlayed?result:null,second:orderedPlayed?second:null,repeat,observed,combo5:combo(5),combo10:combo(10),recordStatus:result?.data.recordStatus,terminal});
 }
 const observed=cohort.filter(r=>r.observed),pending=cohort.length-observed.length;
 const conditions=[['opened',()=>true],['interacted',(r:any)=>!!r.interaction],['played',(r:any)=>!!r.played],['finished',(r:any)=>!!r.finish],['result',(r:any)=>!!r.result],['second',(r:any)=>!!r.second]] as const;
 const steps=conditions.map(([id,test],i)=>{const n=observed.filter(test).length,previous=i?observed.filter(conditions[i-1][1]).length:observed.length;return {id,current:cohort.filter(test).length,n,eligible:observed.length,fromPrevious:ratio(n,previous),fromOpened:ratio(n,observed.length)};});
 const breakdown=(property:'mode'|'entry',values:string[])=>values.map(value=>{
  const rows=observed.filter(r=>(property==='mode'?r.declared?.mode:r.declared?.data.entry)===value);
  return {value,devices:rows.length,played:rows.filter(r=>r.played).length,finished:rows.filter(r=>r.finish).length,second:rows.filter(r=>r.second).length};
 });
 const retentionGroups=new Map<string,any[]>();
 for(const r of cohort)if(r.inputs.length){const day=vietnamDay(r.inputs[0].occurred),rows=retentionGroups.get(day)??[];rows.push(r);retentionGroups.set(day,rows);}
 const retention=[...retentionGroups].map(([day,rows])=>({day,...retentionRow(rows,until)})).sort((a,b)=>a.day.localeCompare(b.day));
 const aha=['combo5','combo10','finished','record'].map(id=>{
  const applicable=observed.filter(r=>r.played&&(id!=='record'||['first','improved','none'].includes(r.recordStatus)));
  const attained=(r:any)=>id==='finished'?!!r.finish:id==='record'?r.recordStatus==='improved':r[id];
  return {id,unmeasured:observed.filter(r=>r.played).length-applicable.length,groups:[true,false].map(reached=>{
   const rows=applicable.filter(r=>!!attained(r)===reached);return {reached,n:rows.length,replayed:rows.filter(r=>r.repeat).length,...retentionRow(rows,until)};
  })};
 });
 return {version:ACTIVATION_VERSION,firstMeasured,since,until,filters,coverage,devices:cohort.length,observed:observed.length,pending,steps,retention,aha,
  paths:breakdown('entry',['manual','automatic']),modes:breakdown('mode',['zen','blitz','sprint','versus','group']),
  diagnostics:{interactionMissing:observed.filter(r=>r.inputs.some((e:Event)=>key(e)===r.sid)&&!r.played).length,preparedNoInput:observed.filter(r=>r.declared&&!r.played).length,firstPlayQuit:observed.filter(r=>r.played&&r.terminal?.type==='quit').length,firstPlayUnresolved:observed.filter(r=>r.played&&!r.terminal).length},
 };
}
