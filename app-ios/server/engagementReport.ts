import { ENGAGEMENT_VERSION } from '../src/engine/engagement';
import { vietnamDay } from '../src/engine/research';
export interface EngagementFilter {channelSince?:string;channelUntil?:string;mode?:string;device?:string;browser?:string;app?:string;auth?:string;layout?:string;source?:string;audience?:string;}
const median=(a:number[])=>{const xs=a.filter(Number.isFinite).sort((a,b)=>a-b);return xs.length?(xs[Math.floor((xs.length-1)/2)]+xs[Math.floor(xs.length/2)])/2:null;};
const sourceOf=(e:any)=>e.source.link||e.source.source||'direct';
/** Chỉ đọc đo bổ sung; không biến trường thiếu trong lịch sử thành số 0. */
export function engagementReport(people:any[],until:number,filters:EngagementFilter={}){
 // Dùng chung sự kiện đã giải mã; sao chép mỗi sự kiện làm vượt heap trên production.
 const firstByVisitor=new Map<string,number>(people.map(p=>[p.visitor,p.first]));
 const audienceOf=(e:any)=>firstByVisitor.get(e.visitor)!<Date.parse(vietnamDay(e.occurred)+'T00:00:00+07:00')?'returning':'new';
 const all=people.flatMap(p=>p.events);
 // One payload read per event for all option columns. Separate column scans
 // would repeatedly decode the entire history after bounded-cache eviction.
 const optionKeys=['mode','device','browser','app','auth','layout','source','audience'];
 const optionValues=optionKeys.map(()=>new Set<any>()),measured:any[]=[];
 for(const e of all){const data=e.data;if(data.schema!==ENGAGEMENT_VERSION)continue;measured.push(e);
  optionKeys.forEach((key,index)=>{const value=key==='source'?sourceOf(e):key==='audience'?audienceOf(e):key in e?e[key]:data[key];if(value)optionValues[index].add(value);});
 }
 const options=Object.fromEntries(optionKeys.map((key,index)=>[key,[...optionValues[index]].sort()]));
 const sessionsWithMode=new Set(measured.filter(e=>e.mode===filters.mode).map(e=>e.visitor+':'+e.session));
 const matches=(e:any)=>Object.entries(filters).every(([k,v])=>!v||(k==='mode'&&!e.mode?sessionsWithMode.has(e.visitor+':'+e.session):(k==='source'?sourceOf(e):k==='audience'?audienceOf(e):k in e?e[k]:e.data[k])===v));
 const es=measured.filter(matches),unique=(rows:any[])=>new Set(rows.map(e=>e.visitor)).size;
 // Lập chỉ mục một lần: báo cáo nhiều ván không quét toàn bộ sự kiện lại cho từng ván.
 const eventsByType=new Map<string,any[]>();for(const e of es){const rows=eventsByType.get(e.type)??[];rows.push(e);eventsByType.set(e.type,rows);}
 const count=(type:string)=>eventsByType.get(type)??[];
 const byPlay=new Map<string,any[]>();for(const e of es){if(e.play){const key=e.visitor+':'+e.play;const a=byPlay.get(key)??[];a.push(e);byPlay.set(key,a);}}
 const runs:any[]=[];
 for(const rows of byPlay.values()){
  const start=rows.find(e=>e.type==='start');if(!start)continue;
  const end=rows.find(e=>e.type==='finish'||e.type==='quit'),exit=rows.find(e=>e.type==='page_exit'),latest=rows.at(-1);
  const state=end?.type==='finish'?'finished':end?.type==='quit'?(end.data.reason==='restart'?'restarted':['leave','navigation'].includes(end.data.reason)?'left':'interrupted'):exit?'page_exit':until-latest.occurred<=60000?'recent':'lost';
  const ordered=rows.slice().sort((a,b)=>a.occurred-b.occurred||(a.data.questionNo??0)-(b.data.questionNo??0)||Number(['finish','quit'].includes(a.type))-Number(['finish','quit'].includes(b.type)));
  // Merge in the same event/key order without allocating a filtered object per event.
  const data:Record<string,any>={};
  for(const e of ordered)for(const [key,value] of Object.entries(e.data))if(value!=null){
   // Object.assign's legacy __proto__ setter must not become an output field.
   if(key==='__proto__')Object.assign(data,{[key]:value});else data[key]=value;
  }
  const questions=new Map<number,any>();for(const e of rows)for(const q of e.data.questions??[])questions.set(q.n,q);
  runs.push({start,end,exit,latest,state,data,questions:[...questions.values()]});
 }
 const ends=['finished','restarted','left','interrupted','page_exit','lost','recent'].map(state=>({state,count:runs.filter(r=>r.state===state).length}));
 const steps=['visit','screen_view','mode_select','play_ready','first_input','first_submit','finish','result_view'].map(type=>({type,devices:unique(count(type)),events:count(type).length,medianMs:median(count(type).map(e=>type==='first_input'?e.data.firstInputMs:type==='first_submit'?e.data.firstSubmitMs:NaN))}));
 const paths=['manual','automatic','restart'].map(entry=>({entry,started:runs.filter(r=>r.start.data.entry===entry).length,entered:runs.filter(r=>r.start.data.entry===entry&&r.data.firstInputMs!=null).length,submitted:runs.filter(r=>r.start.data.entry===entry&&r.data.firstSubmitMs!=null).length,finished:runs.filter(r=>r.start.data.entry===entry&&r.state==='finished').length}));
 const questionGroups=new Map<string,any>();
 for(const r of runs)for(const q of r.questions){const key=(q.skill??'unclassified')+'|'+(q.level??'unknown');let g=questionGroups.get(key);if(!g){g={skill:q.skill??null,level:q.level??null,n:0,correct:0,wrong:0,skip:0,timeout:0,times:[]};questionGroups.set(key,g);}g.n++;g[q.outcome]++;g.times.push(q.ms);}
 const questions=[...questionGroups.values()].map(({times,...g})=>({...g,medianMs:median(times)}));
 const drops=runs.filter(r=>!['finished','recent'].includes(r.state));
 const dropGroups=new Map<string,any>();for(const r of drops){const n=r.data.questionNo??0,progress=n===0?'Chưa nộp':n<=3?'1–3':n<=10?'4–10':n<=20?'11–20':'21+',skill=r.data.skill??'Chưa phân loại',level=r.data.questionLevel??'Chưa ghi',outcome=r.data.lastOutcome??'Chưa nộp',streak=r.data.wrongStreak??0,key=[r.state,progress,skill,level,outcome,streak].join('|');const g=dropGroups.get(key)??{state:r.state,progress,skill,level,outcome,streak,n:0,times:[]};g.n++;g.times.push(r.data.ms);dropGroups.set(key,g);}
 const auth=new Map<string,number>();for(const e of count('auth_flow')){const key=e.data.action+'|'+e.data.status;auth.set(key,(auth.get(key)??0)+1);}
 const viewedPlays=new Set(count('result_view').map(e=>JSON.stringify([e.visitor,e.play])));
 const resultRuns=runs.filter(r=>viewedPlays.has(JSON.stringify([r.start.visitor,r.start.play])));
 const replayStarts=new Map<string,number>();for(const r of runs){const previous=r.start.data.previousPlay;if(typeof previous!=='string')continue;const key=JSON.stringify([r.start.visitor,previous]);replayStarts.set(key,Math.max(replayStarts.get(key)??-Infinity,r.start.occurred));}
 const replay=resultRuns.filter(r=>(replayStarts.get(JSON.stringify([r.start.visitor,r.start.play]))??-Infinity)>r.start.occurred).length;
 const retain=new Map<string,any>();
 for(const p of people){const starts=p.events.filter((e:any)=>e.type==='start');const first=starts[0];if(!first||first.data.schema!==ENGAGEMENT_VERSION||!matches({...first,audience:'new'}))continue;const day=vietnamDay(first.occurred),mid=Date.parse(day+'T00:00:00+07:00'),g=retain.get(day)??{day,devices:0,d1Eligible:0,d1Returned:0,d7Eligible:0,d7Returned:0};g.devices++;for(const n of [1,7]){if(until>=mid+(n+1)*86400000){g['d'+n+'Eligible']++;if(starts.some((e:any)=>vietnamDay(e.occurred)===vietnamDay(mid+n*86400000)))g['d'+n+'Returned']++;}}retain.set(day,g);}
 const sessionGroups=new Map<string,any[]>();for(const e of es){const key=e.visitor+':'+e.session;const rows=sessionGroups.get(key)??[];rows.push(e);sessionGroups.set(key,rows);}
 const sessionRows=[...sessionGroups.values()].map(rows=>{const selected=rows.find(e=>e.type==='mode_select'),ready=rows.find(e=>e.type==='play_ready'),screens=rows.filter(e=>e.type==='screen_view');return {screen:screens.at(-1)?.data.screen??rows.at(-1)?.data.screen??'unknown',started:rows.some(e=>e.type==='start'),selected:!!selected,closed:rows.some(e=>e.type==='session_end'),recent:until-rows.at(-1)!.occurred<=60000,prepareMs:selected&&ready?Math.max(0,ready.occurred-selected.occurred):null};});
 const prePlay=[...new Set(sessionRows.filter(s=>!s.started).map(s=>s.screen))].map(screen=>{const rows=sessionRows.filter(s=>!s.started&&s.screen===screen);return {screen,sessions:rows.length,selected:rows.filter(s=>s.selected).length,closed:rows.filter(s=>s.closed).length,recent:rows.filter(s=>s.recent&&!s.closed).length};});
 // Phễu mở → đổi → bắt đầu ván: đúng thiết bị, cùng phiên và đúng thứ tự.
 const keyboardSessions=new Map<string,{opened:boolean;changedLayout?:string}>();
 const changedAfterOpen=new Set<string>(),playedAfterChange=new Set<string>();
 for(const e of es){const key=e.visitor+':'+e.session;const state=keyboardSessions.get(key)??{opened:false};
  if(e.type==='layout_open'){state.opened=true;keyboardSessions.set(key,state);}
  else if(e.type==='layout_change'&&state.opened){state.changedLayout=e.data.layout;changedAfterOpen.add(e.visitor);}
  else if(e.type==='start'&&state.changedLayout&&e.data.layout===state.changedLayout)playedAfterChange.add(e.visitor);
 }
 const byMode=['zen','blitz','sprint','versus','group'].map(mode=>({mode,starts:runs.filter(r=>r.start.mode===mode).length,finished:runs.filter(r=>r.start.mode===mode&&r.state==='finished').length,results:resultRuns.filter(r=>r.start.mode===mode).length}));
 const groupEvents=es.filter(e=>e.type==='group_flow'&&e.data.groupMeasure==='group-session-v1');
 const groupActions=[...new Set(groupEvents.map(e=>e.data.groupAction))].map(action=>{const rows=groupEvents.filter(e=>e.data.groupAction===action);return {action,events:rows.length,devices:unique(rows)};});
 return {group:{version:'group-session-v1',events:groupEvents.length,devices:unique(groupEvents),actions:groupActions},version:ENGAGEMENT_VERSION,firstMeasured:measured.length?measured.reduce((n,e)=>Math.min(n,e.occurred),Infinity):null,options,filters,devices:unique(es),events:es.length,sessions:{total:sessionRows.length,started:sessionRows.filter(s=>s.started).length,prepareMedianMs:median(sessionRows.map(s=>s.prepareMs??NaN)),prePlay},legacyEvents:all.length-measured.length,steps,paths,ends,byMode,questions,
  screens:[...new Set(count('screen_view').map(e=>e.data.screen))].map(screen=>({screen,devices:unique(count('screen_view').filter(e=>e.data.screen===screen)),views:count('screen_view').filter(e=>e.data.screen===screen).length})),
  drops:[...dropGroups.values()].map(({times,...g})=>({...g,medianMs:median(times)})),
  auth:[...auth].map(([key,n])=>({action:key.split('|')[0],status:key.split('|')[1],n})),
  restarts:{requested:runs.filter(r=>r.state==='restarted').length,started:runs.filter(r=>r.start.data.entry==='restart').length,linked:runs.filter(r=>r.state==='restarted'&&(replayStarts.get(JSON.stringify([r.start.visitor,r.start.play]))??-Infinity)>r.start.occurred).length},
  results:{viewed:resultRuns.length,replayed:replay,actions:['retry','menu','account','leave','ready','leaderboard'].map(action=>({action,n:count('result_action').filter(e=>e.data.action===action).length}))},
  keyboard:{openedDevices:unique(count('layout_open')),opens:count('layout_open').length,changedAfterOpenDevices:changedAfterOpen.size,playedAfterChangeDevices:playedAfterChange.size,devices:unique(es),players:unique(count('start')),changedDevices:unique(count('layout_change')),changes:count('layout_change').length,layouts:['calculator','phone'].map(layout=>({layout,changedDevices:unique(count('layout_change').filter(e=>e.data.layout===layout)),changes:count('layout_change').filter(e=>e.data.layout===layout).length,players:unique(count('start').filter(e=>e.data.layout===layout)),runs:count('start').filter(e=>e.data.layout===layout).length}))},
  input:{runs:runs.length,accepted:runs.reduce((n,r)=>n+(r.data.acceptedInputs??0),0),stale:runs.reduce((n,r)=>n+(r.data.staleInputs??0),0),duplicates:runs.reduce((n,r)=>n+(r.data.duplicatePointers??0),0),clientErrors:count('client_error').length},
  retention:[...retain.values()].sort((a,b)=>a.day.localeCompare(b.day))};
}
