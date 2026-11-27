import type {DatabaseSync} from 'node:sqlite';
import {config} from './config';
import type {EngagementFilter} from '../engagementReport';
import {vietnamDay} from '../../src/engine/research';
const day=86400000;
const median=(xs:number[])=>{xs.sort((a,b)=>a-b);return xs.length?(xs[Math.floor((xs.length-1)/2)]+xs[Math.floor(xs.length/2)])/2:null;};
/** Runs only in the existing cached gameplay report job; never parses replay JSON. */
export function hocHanhReport(db:DatabaseSync,people:any[],since:number,until:number,filters:EngagementFilter={}){
 if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='hoc_hanh_attempts'").get())return {available:false};
 const byVisitor=new Map(people.map(p=>[p.visitor,p])),flags=new Set(db.prepare('SELECT identity FROM research_flags WHERE is_test=1').all().map(r=>String(r.identity)));
 const events=people.flatMap(p=>p.events.filter((e:any)=>e.type.startsWith('hoc_hanh_')&&e.occurred<=until));
 const fits=(r:any)=>{
  if(flags.has(r.visitor)||flags.has(r.owner.replace(/^[ug]:/,'')))return false;
  const p=byVisitor.get(r.visitor),e=p?.events.find((e:any)=>e.type==='hoc_hanh_start'&&e.data.ticketId===r.ticket_id)??p?.events[0];
  return Object.entries(filters).every(([k,v])=>!v||k==='channelSince'||k==='channelUntil'||(k==='mode'?v==='hoc-hanh':k==='device'?r.device===v:k==='auth'?(r.owner.startsWith('u:')?'account':'guest')===v:k==='source'?(e?.source?.link||e?.source?.source||'direct')===v:k==='audience'?(p&&p.first<Date.parse(vietnamDay(r.started_at)+'T00:00:00+07:00')?'returning':'new')===v:e?.data?.[k]===v));
 };
 const rows=(db.prepare('SELECT ticket_id,owner,level_no,started_at,finished_at,result,counted,score,visitor,device FROM hoc_hanh_attempts WHERE started_at IS NOT NULL AND started_at<=? ORDER BY started_at,ticket_id').all(until) as any[]).filter(fits);
 const range=rows.filter(r=>r.started_at>=since),last=new Map<string,number>(),histories=new Map<string,any[]>();
 for(const r of rows){last.set(r.owner,Math.max(last.get(r.owner)??0,r.started_at));const key=r.owner+'|'+r.level_no,history=histories.get(key)??[];if(r.result!=='hidden')history.push(r);histories.set(key,history);}
 const howtoByLevel=new Map<number,Set<string>>();for(const e of events)if(e.type==='hoc_hanh_howto'&&e.occurred>=since){const set=howtoByLevel.get(e.data.levelNo)??new Set<string>();set.add(e.visitor);howtoByLevel.set(e.data.levelNo,set);}
 const byLevel=new Map<number,any[]>(),byKind=new Map<string,any[]>();for(const r of range){const ls=byLevel.get(r.level_no)??[];ls.push(r);byLevel.set(r.level_no,ls);const kind=config.levels[r.level_no-1].kind,ks=byKind.get(kind)??[];ks.push(r);byKind.set(kind,ks);}

 const summary=(rs:any[])=>{
  const owners=new Set(rs.map(r=>r.owner)),closed=rs.filter(r=>r.result&&r.result!=='hidden'),completed=closed.filter(r=>r.result==='pass'||r.result==='fail'),attempts:number[]=[],firsts:any[]=[],drops=new Set<string>(),dropEligible=new Set<string>(),keys=new Set(rs.map(r=>r.owner+'|'+r.level_no)),howto=new Set<string>();
  for(const key of keys){const history=histories.get(key)??[],first=history.find(r=>r.result==='pass'),initial=history[0];if(!initial)continue;
   if(first&&first.started_at>=since)attempts.push(history.indexOf(first)+1);
   if(initial.started_at>=since)firsts.push(initial);
   if(until-initial.started_at>=7*day){dropEligible.add(initial.owner);if(!first&&until-(last.get(initial.owner)??until)>=7*day)drops.add(initial.owner);}
  }
  for(const r of rs)if(howtoByLevel.get(r.level_no)?.has(r.visitor))howto.add(r.visitor);

  return {starts:rs.length,accounts:[...owners].filter(x=>x.startsWith('u:')).length,guestOwners:[...owners].filter(x=>x.startsWith('g:')).length,devices:new Set(rs.map(r=>r.visitor).filter(Boolean)).size,completed:completed.length,passed:completed.filter(r=>r.result==='pass').length,passRate:completed.length?completed.filter(r=>r.result==='pass').length/completed.length:null,medianAttemptsToFirstPass:median(attempts),firstPassEligible:firsts.length,firstTryPassed:firsts.filter(r=>r.result==='pass').length,drop7d:drops.size,drop7dEligible:dropEligible.size,medianDurationMs:median(completed.map(r=>r.finished_at-r.started_at)),quit:closed.filter(r=>r.result==='quit'||r.result==='restart').length,hidden:rs.filter(r=>r.result==='hidden').length,unresolved:rs.filter(r=>!r.result).length,howtoDevices:howto.size};
 };
 const mastery=config.nac.slice(1).map((n,i)=>{
  const previous=config.nac[i],previousSpeed=config.levels.find(l=>l.nac===previous.id&&l.kind==='toc_do'),target=config.levels.find(l=>l.nac===n.id&&l.kind==='thanh_thao');
  if(!previousSpeed||!target)return null;
  const firsts=[...histories.values()].filter(h=>h[0]?.level_no===target.no).map(h=>h[0]);
  const bands=[8,9].map(band=>{const sample=firsts.filter(r=>{if(r.started_at<since)return false;const prior=histories.get(r.owner+'|'+previousSpeed.no)??[],best=Math.max(-1,...prior.filter(p=>p.result==='pass'&&p.finished_at<=r.started_at).map(p=>p.score));return band===9?best>=9:best===8;});return {previousScore:band===9?'≥9':'8',firstAttempts:sample.length,passed:sample.filter(r=>r.result==='pass').length,gapLevels:target.no-previousSpeed.no};});
  return {nac:n.id,previousNac:previous.id,bands};
 }).filter(Boolean);
 const hhVisitors=new Set(rows.map(r=>r.visitor)),firstByVisitor=new Map<string,number>();for(const r of rows)if(!firstByVisitor.has(r.visitor))firstByVisitor.set(r.visitor,r.started_at);
 const retention=(hh:boolean)=>[1,7].map(n=>{let eligible=0,returned=0;for(const p of people){if(hhVisitors.has(p.visitor)!==hh)continue;const first=hh?firstByVisitor.get(p.visitor):p.first;if(first==null||first<since)continue;const midnight=Date.parse(vietnamDay(first)+'T00:00:00+07:00');if(until<midnight+(n+1)*day)continue;eligible++;if(p.events.some((e:any)=>['first_input','finish','hoc_hanh_start'].includes(e.type)&&vietnamDay(e.occurred)===vietnamDay(midnight+n*day)))returned++;}return {day:n,eligible,returned};});
 return {available:true,configVersion:config.version,since,until,unit:'Lượt server; tài khoản, owner khách và thiết bị tách riêng. Tỷ lệ qua = pass/(pass+fail), không tính hidden/thoát.',total:summary(range),byLevel:config.levels.map(l=>({no:l.no,name:l.name,kind:l.title,...summary(byLevel.get(l.no)??[])})),byKind:[...new Set(config.levels.map(l=>l.kind))].map(kind=>({kind,...summary(byKind.get(kind)??[])})),mastery,funnel:[{step:'Mở Học Hành',devices:new Set(events.filter(e=>e.type==='hoc_hanh_open'&&e.occurred>=since).map(e=>e.visitor)).size},{step:'Bắt đầu màn 1',devices:new Set(range.filter(r=>r.level_no===1).map(r=>r.visitor)).size},...rGrades().map(grade=>({step:'Hết '+config.levels.find(l=>l.grade===grade)!.gradeLabel,owners:new Set(range.filter(r=>r.level_no===config.levels.filter(l=>l.grade===grade).at(-1)!.no&&r.result==='pass').map(r=>r.owner)).size}))],retention:{hocHanh:retention(true),other:retention(false),note:'So sánh quan sát theo thiết bị, không kết luận nhân quả.'}};
}
const rGrades=()=>Array.from({length:25},(_,i)=>i+1);
