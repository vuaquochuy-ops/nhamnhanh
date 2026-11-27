import type {DatabaseSync} from 'node:sqlite';
import {LIBRARY_MEASURE,LIBRARY_TIMES,cleanLibraryMeasure} from '../src/engine/libraryMeasure';
import {vietnamDay} from '../src/engine/research';
import type {EngagementFilter} from './engagementReport';
import raw from './practiceLibrary/learning-library.json';
const titles=new Map(raw.courses.map(c=>[c.id,c.title]));
const median=(xs:number[])=>{const a=xs.sort((a,b)=>a-b);return a.length?(a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2:null;};
const dayStart=(at:number)=>Date.parse(vietnamDay(at)+'T00:00:00+07:00');
export function libraryReport(db:DatabaseSync,people:any[],since:number,until:number,filters:EngagementFilter={}){
 const drops=new Map<string,any>(),filtersUsed=new Map<string,any>();
 const courseTimes=new Map<string,any>(),stepCounts=new Map<string,any>();
 const visits=new Map<string,any>(),byVisit=new Map<string,any>(),engagedDays=new Map<string,Set<string>>(),accountDays=new Map<string,Set<string>>();
 const firstDeviceDay=new Map<string,number>(),firstAccountDay=new Map<string,number>();
 const firstDay=(map:Map<string,number>,key:string,at:number)=>map.set(key,Math.min(map.get(key)??Infinity,dayStart(at)));
 const devices=new Set<string>(),accounts=new Set<string>(),guestDevices=new Set<string>();
 const actions=new Map<string,number>(),impressions=new Map<string,any>(),loads=new Map<string,any>(),sources=new Map<string,any>();
 let firstMeasured:number|null=null,clientEvents=0;const entryDevices=new Set<string>();
 const modeVisits=new Set<string>();
 if(filters.mode){for(const person of people)for(const e of person.events)if(e.type==='library_flow'&&e.mode===filters.mode)modeVisits.add(e.data?.library?.visit);
 if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='training_library_events'").get())for(const r of db.prepare("SELECT DISTINCT visit FROM training_library_events WHERE created<=? AND json_extract(data,'$.goal')=?").iterate(until,filters.mode))if(r.visit)modeVisits.add(String(r.visit));}
 const matches=(e:any,person:any)=>Object.entries(filters).every(([k,v])=>!v||(k==='mode'?(modeVisits.has(e.data?.library?.visit)?v:null):k==='source'?(e.source?.link||e.source?.source||'direct'):k==='audience'?(person.first<dayStart(e.occurred)?'returning':'new'):k in e?e[k]:e.data?.[k])===v);
 const addDay=(map:Map<string,Set<string>>,key:string,at:number)=>{const d=map.get(key)??new Set<string>();d.add(vietnamDay(at));map.set(key,d);};
 const allPeople=new Map(people.map(p=>[p.visitor,p]));
 // Sequential cumulative snapshots; no summing heartbeats or counting resend twice.
 for(const person of people){
  const es=person.events.filter((e:any)=>e.type==='library_flow'&&e.data?.library?.version===LIBRARY_MEASURE).slice().sort((a:any,b:any)=>a.occurred-b.occurred||a.data.library.seq-b.data.library.seq);
  for(const e of es){
   const p=cleanLibraryMeasure(e.data.library);if(!p||e.occurred>until)continue;
   if(p.action==='first_input'){firstDay(firstDeviceDay,e.visitor,e.occurred);if(e.user_id)firstDay(firstAccountDay,e.user_id,e.occurred);}
   if(!matches(e,person))continue;
   firstMeasured=firstMeasured===null?e.occurred:Math.min(firstMeasured,e.occurred);
   if(p.action==='entry_visible'){if(e.occurred>=since){entryDevices.add(e.visitor);clientEvents++;actions.set(p.action,(actions.get(p.action)??0)+1);}continue;}
   const owner=e.user_id?'u:'+e.user_id:'v:'+e.visitor,k=[owner,e.visitor,p.visit].join('|');
   let v=visits.get(k);if(!v){v={id:p.visit,visitor:e.visitor,owner,open:false,engaged:false,selected:false,exit:false,source:p.source??'internal',lastAt:0,lastSeq:-1,last:null,attempts:new Set<string>(),questions:new Set<string>(),times:Object.fromEntries(LIBRARY_TIMES.map(k=>[k,0]))};visits.set(k,v);}
   if(p.seq<=v.lastSeq)continue;
   const inWindow=e.occurred>=since;
   if(inWindow){
    clientEvents++;devices.add(e.visitor);if(e.user_id)accounts.add(e.user_id);else guestDevices.add(e.visitor);
    actions.set(p.action,(actions.get(p.action)??0)+1);
    const factor=v.lastAt&&v.lastAt<since&&e.occurred>v.lastAt?(e.occurred-since)/(e.occurred-v.lastAt):1;
    const currentCourse=v.last?.course??p.course;let ct=courseTimes.get(currentCourse);if(currentCourse&&!ct){ct={course:currentCourse,title:titles.get(currentCourse)??currentCourse,visits:new Map(),times:Object.fromEntries(LIBRARY_TIMES.map(k=>[k,0]))};courseTimes.set(currentCourse,ct);}
    for(const field of LIBRARY_TIMES){const delta=Math.max(0,(p[field]??v.last?.[field]??0)-(v.last?.[field]??0));const amount=Math.round(delta*factor);v.times[field]+=amount;if(ct){ct.times[field]+=amount;if(field==='activeMs')ct.visits.set(k,(ct.visits.get(k)??0)+amount);}}
    if(p.action==='open')v.open=true;if(p.action==='select')v.selected=true;if(p.action==='exit')v.exit=true;
    if(p.action==='first_input'){v.engaged=true;addDay(engagedDays,e.visitor,e.occurred);if(e.user_id)addDay(accountDays,e.user_id,e.occurred);}
    if(p.action==='cards')for(const c of p.cards??[]){const key=c.course+'|'+(p.origin??'unknown'),i=impressions.get(key)??{course:c.course,title:titles.get(c.course)??c.course,origin:p.origin,visits:new Set(),selected:new Set()};i.visits.add(k);impressions.set(key,i);}
    if(p.action==='select'&&p.course){const i=impressions.get(p.course+'|'+(p.origin??'unknown'));if(i?.visits.has(k))i.selected.add(k);}
    if(p.action==='filter'&&p.filter){const fk=p.filter+'|'+p.option,f=filtersUsed.get(fk)??{filter:p.filter,option:p.option,n:0,empty:0};f.n++;f.empty+=+(p.filter==='search'&&p.count===0);filtersUsed.set(fk,f);}
    if(p.action==='exit'){const dk=[p.course,p.phase,p.page,p.index].join('|'),d=drops.get(dk)??{course:p.course,title:titles.get(p.course??'')??p.course??'Chưa chọn bài',phase:p.phase,page:p.page,index:p.index,n:0};d.n++;drops.set(dk,d);}
    if(p.action==='load'&&p.loadId){const key=k+'|'+p.loadId,old=loads.get(key);if(!old||old.seq<p.seq)loads.set(key,p);}
   }else if(p.action==='first_input'){addDay(engagedDays,e.visitor,e.occurred);if(e.user_id)addDay(accountDays,e.user_id,e.occurred);}
   // A malformed lower snapshot must not make the next checkpoint count old time again.
   for(const field of LIBRARY_TIMES)if(v.last?.[field]!==undefined)p[field]=Math.max(p[field]??0,v.last[field]);
   v.lastSeq=p.seq;v.last=p;v.lastAt=e.occurred;
   byVisit.set([e.visitor,e.user_id??'guest',p.visit].join('|'),{e,person,v});
  }
 }
 const exists=db.prepare("SELECT 1 FROM sqlite_master WHERE name='training_library_events'").get();
 const flags=new Set<string>(db.prepare("SELECT identity FROM research_flags WHERE is_test=1").all().map(x=>String(x.identity)));
 const excludedVisitors=new Set(db.prepare('SELECT DISTINCT e.visitor FROM research_flags f CROSS JOIN research_events e ON (f.identity=e.visitor OR f.identity=e.user_id) WHERE f.is_test=1').all().map(r=>String(r.visitor)));
 const attempts=new Map<string,any>(),courses=new Map<string,any>(),serverVisits=new Set<string>();let serverEvents=0,unlinked=0,answers=0;
 if(exists)for(const row of db.prepare('SELECT * FROM training_library_events WHERE created<=? ORDER BY created,rowid').iterate(until) as Iterable<any>){
  const account=String(row.owner).startsWith('u:')?String(row.owner).slice(2):null;
  if(flags.has(row.owner)||flags.has(row.visitor)||account&&flags.has(account))continue;
  const link=byVisit.get([row.visitor,account??'guest',row.visit].join('|')),person=allPeople.get(row.visitor);
  // Do not attach a receipt to a different authenticated identity's visit.
  const validLink=link&&link.e.visitor===row.visitor&&(account?link.e.user_id===account:!link.e.user_id);
  if(excludedVisitors.has(row.visitor))continue;
  let p:any;try{p=JSON.parse(row.data)}catch{continue}if(p.version!==LIBRARY_MEASURE)continue;
  if(['SUBMIT','CHOOSE','CHOOSE_MULTIPLE'].includes(p.action)&&p.kind){if(row.visitor)firstDay(firstDeviceDay,row.visitor,row.created);if(account)firstDay(firstAccountDay,account,row.created);}
  if(filters.mode&&p.goal!==filters.mode)continue;
  if(Object.values(filters).some(Boolean)&&(!validLink||!matches(link.e,link.person)))continue;
  firstMeasured=firstMeasured===null?row.created:Math.min(firstMeasured,row.created);
  if(['SUBMIT','CHOOSE','CHOOSE_MULTIPLE'].includes(p.action)&&p.kind){if(row.visitor)addDay(engagedDays,row.visitor,row.created);if(account)addDay(accountDays,account,row.created);}
  if(row.created<since)continue;
  serverEvents++;if(!validLink)unlinked++;
  const key=row.attempt;if(!key)continue;
  if(validLink&&(p.action==='START'||p.action==='RESUME_RUN'&&p.resumed||p.kind))link.v.attempts.add(key);
  const a=attempts.get(key)??{id:key,course:p.course,phase:p.phase,origin:p.origin,contentVersion:p.contentVersion,assessmentPolicy:p.assessmentPolicy,start:false,terminal:false,answered:new Map(),submissions:0,help:0,visit:row.visit,visitor:row.visitor,owner:row.owner};
  if(p.action==='START'){a.start=true;if(row.visit)serverVisits.add(row.visit);}
  if(p.replacedAttempt){const old=attempts.get(p.replacedAttempt);if(old)old.replaced=true;}
  if(p.action==='PREP')a.left=true;if(p.action==='RESUME_RUN'&&p.resumed)a.resumed=true;
  if(['HINT','MICRO','EXPAND','EXPLORE_MODEL'].includes(p.action))a.help++;
  if(p.kind){const submitted=['SUBMIT','CHOOSE','CHOOSE_MULTIPLE'].includes(p.action);a.submissions+=+submitted;answers+=+submitted;if(p.step){const sk=[p.course,p.phase,p.step].join('|'),st=stepCounts.get(sk)??{course:p.course,title:titles.get(p.course)??p.course,phase:p.phase,step:p.step,role:p.role,submissions:0,wrong:0,help:0};st.submissions+=+submitted;st.wrong+=+(p.kind==='wrong');stepCounts.set(sk,st);}
   const qkey=p.index;const q=a.answered.get(qkey)??{index:p.index,submissions:0,mistakes:0,kind:null};q.submissions++;if(p.kind==='wrong')q.mistakes++;
   if(['qualified','wrong','slow','assisted','interrupted','timeout'].includes(p.kind)&&a.phase==='exam'&&!q.kind)q.kind=p.kind;
   a.answered.set(qkey,q);if(validLink){link.v.questions.add(key+':'+qkey);if(submitted)link.v.engaged=true;}
  }
  if(p.terminal){a.terminal=true;a.passed=p.passed;a.firstMaster=p.firstMaster;a.endedEarly=p.endedEarly;a.qualified=p.qualified;a.planned=p.planned;a.minimum=p.minimum;a.answeredCount=p.answered;}
  attempts.set(key,a);
 }
 for(const a of attempts.values()){
  const k=[a.course,a.phase,a.origin,a.contentVersion,a.assessmentPolicy].join('|');const c=courses.get(k)??{course:a.course,title:titles.get(a.course)??a.course,phase:a.phase,origin:a.origin,contentVersion:a.contentVersion,assessmentPolicy:a.assessmentPolicy,starts:0,completed:0,passed:0,firstMaster:0,endedEarly:0,submissions:0,help:0,questions:0,wrongSubmissions:0,wrong:0,qualified:0,slow:0,assisted:0,interrupted:0,timeout:0};
  c.starts+=+a.start;c.completed+=+a.terminal;c.passed+=+(a.terminal&&a.passed);c.firstMaster+=+(a.terminal&&a.firstMaster);c.endedEarly+=+(a.terminal&&a.endedEarly);c.submissions+=a.submissions;c.help+=a.help;c.questions+=a.answered.size;
  for(const q of a.answered.values()){c.wrongSubmissions+=q.mistakes;if(q.kind&&q.kind in c)c[q.kind]++;}
  courses.set(k,c);
 }
 const rows=[...visits.values()].filter(v=>v.lastAt>=since),opened=rows.filter(v=>v.open),durations=rows.map(v=>v.times.activeMs),totals=Object.fromEntries(LIBRARY_TIMES.map(k=>[k,rows.reduce((n,v)=>n+v.times[k],0)]));
 for(const v of rows){const s=sources.get(v.source)??{source:v.source,visits:0,selected:0,engaged:0,started:0};s.visits+=+v.open;s.selected+=+(v.open&&v.selected);s.engaged+=+v.engaged;s.started+=+(v.open&&serverVisits.has(v.id));sources.set(v.source,s);}
 const retention=(days:Map<string,Set<string>>,firstDays:Map<string,number>)=>[1,7].map(day=>{let eligible=0,returned=0,pending=0;for(const [key,ds] of days){const at=firstDays.get(key);if(at===undefined||at<dayStart(since)||at>until||!ds.has(vietnamDay(at)))continue;if(until<at+(day+1)*86400000){pending++;continue;}eligible++;if(ds.has(vietnamDay(at+day*86400000)))returned++;}return {day,eligible,returned,pending};});
 const as=[...attempts.values()];
 const activeRows=rows.filter(v=>v.engaged),daysDistribution=new Map<number,number>(),daily=new Map<string,any>();
 for(const [visitor,days] of engagedDays){const windowDays=[...days].filter(day=>{const t=Date.parse(day+'T00:00:00+07:00');return t>=dayStart(since)&&t<=until});if(windowDays.length)daysDistribution.set(windowDays.length,(daysDistribution.get(windowDays.length)??0)+1);for(const day of windowDays){const d=daily.get(day)??{day,devices:0,accounts:0};d.devices++;daily.set(day,d);}}
 for(const days of accountDays.values())for(const day of days){const t=Date.parse(day+'T00:00:00+07:00');if(t>=dayStart(since)&&t<=until){const d=daily.get(day)??{day,devices:0,accounts:0};d.accounts++;daily.set(day,d);}}
 return {version:LIBRARY_MEASURE,available:clientEvents+serverEvents>0,firstMeasured,clientEvents,serverEvents,unlinkedServerEvents:unlinked,entryDevices:entryDevices.size,devices:devices.size,accounts:accounts.size,guestDevices:guestDevices.size,
  visits:opened.length,selectedVisits:opened.filter(v=>v.selected).length,startedVisits:opened.filter(v=>serverVisits.has(v.id)).length,engagedVisits:rows.filter(v=>v.engaged).length,
  continuedVisits:activeRows.filter(v=>v.attempts.size>=2).length,medianAttemptsPerEngagedVisit:median(activeRows.map(v=>v.attempts.size)),medianQuestionsPerEngagedVisit:median(activeRows.map(v=>v.questions.size)),daily:[...daily.values()].sort((a,b)=>a.day.localeCompare(b.day)),daysDistribution:[...daysDistribution].map(([days,devices])=>({days,devices})),starts:as.filter(a=>a.start).length,completed:as.filter(a=>a.terminal).length,passed:as.filter(a=>a.terminal&&a.passed).length,firstMaster:as.filter(a=>a.firstMaster).length,endedEarly:as.filter(a=>a.endedEarly).length,resumed:as.filter(a=>a.resumed).length,
  unfinished:as.filter(a=>a.start&&!a.terminal).length,submissions:answers,totalTimes:totals,medianActiveMs:median(durations),p75ActiveMs:durations.length?durations.slice().sort((a,b)=>a-b)[Math.min(durations.length-1,Math.floor(durations.length*.75))]:null,
  drops:[...drops.values()],filters:[...filtersUsed.values()],steps:[...stepCounts.values()],retention:retention(engagedDays,firstDeviceDay),accountRetention:retention(accountDays,firstAccountDay),courses:[...courses.values()],courseTimes:[...courseTimes.values()].map(({visits,...x})=>({...x,visits:visits.size,medianActiveMs:median([...visits.values()])})),sources:[...sources.values()],actions:[...actions].map(([action,n])=>({action,n})),
  cards:[...impressions.values()].map(({visits,selected,...x})=>({...x,visibleVisits:visits.size,selectedVisits:selected.size})),loads:[...loads.values()].reduce((a:any[],p)=>{let x=a.find(x=>x.operation===p.operation&&x.state===p.state);if(!x){x={operation:p.operation,state:p.state,n:0,durations:[]};a.push(x)}x.n++;if(p.durationMs!==undefined)x.durations.push(p.durationMs);return a},[]).map(({durations,...x})=>({...x,medianMs:median(durations)}))};
}
