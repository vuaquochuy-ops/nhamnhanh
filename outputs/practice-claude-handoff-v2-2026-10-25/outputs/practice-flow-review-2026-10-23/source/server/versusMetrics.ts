import type {DatabaseSync} from 'node:sqlite';
import type {EngagementFilter} from './engagementReport';
import {vietnamDay} from '../src/engine/research';
import {VERSUS_EXPERIMENT} from '../src/engine/versusCombat';
const stat=(xs:number[])=>{const a=xs.filter(Number.isFinite).sort((a,b)=>a-b);return {n:a.length,mean:a.length?a.reduce((s,n)=>s+n,0)/a.length:null,p50:a.length?a[Math.floor((a.length-1)/2)]:null,p90:a.length?a[Math.ceil(a.length*.9)-1]:null};};
const armOf=(e:any)=>e.data.versusMeasure===VERSUS_EXPERIMENT?e.data.versusArm??'unassigned':'historical';
const valid=(e:any)=>e.mode==='versus'&&['vs6','vs7','vs5'].includes(e.data.rules);
/** Ván lọc theo start; retention dùng lịch sử đầy đủ, không biến cohort cũ thành người mới. */
export function versusMetrics(db:DatabaseSync,people:any[],since:number,until:number,filters:EngagementFilter={},distribution?:Map<string,number>){
 const rows:any[]=[],cohorts:any[]=[];
 for(const person of people){
  const all=person.events.filter((e:any)=>e.occurred<=until),byPlay=new Map<string,any[]>();
  const startedPlays=new Set(all.filter((e:any)=>e.type==='start').map((e:any)=>e.play));
  for(const e of all)if(e.play){const a=byPlay.get(e.play)??[];a.push(e);byPlay.set(e.play,a);}
  const plays:any[]=[];
  for(const es of byPlay.values()){
   const start=es.find(e=>e.type==='start'&&valid(e));if(!start)continue;
   const input=es.find(e=>e.type==='first_input'),terminal=es.find(e=>e.type==='finish'||e.type==='quit');
   const samples=es.filter(e=>e.occurred<=until&&['heartbeat','finish','quit','page_exit'].includes(e.type));
   const active=samples.filter(e=>Number.isFinite(e.data.inputActiveMs));
   plays.push({start,input,end:terminal,es,arm:armOf(start),visible:Math.max(0,...samples.map(e=>e.data.activeMs??0)),inputMs:active.length?Math.max(...active.map(e=>e.data.inputActiveMs)):null});
  }
  plays.sort((a,b)=>a.start.occurred-b.start.occurred);
  const exp=plays.filter(p=>p.input&&['control','combat','preview'].includes(p.arm));
  const exposure=exp[0],mixed=new Set(exp.map(p=>p.arm)).size>1;
  const matches=(e:any)=>(!distribution||e.occurred>= (distribution.get(e.source?.link)??0))&&Object.entries(filters).every(([k,v])=>!v||(k==='source'?(e.source?.link||e.source?.source||'direct'):k==='audience'?(person.first<Date.parse(vietnamDay(e.occurred)+'T00:00:00+07:00')?'returning':'new'):k in e?e[k]:e.data[k])===v);
  for(const p of plays){
   if(p.start.occurred<since||!matches(p.start))continue;
   const viewed=p.es.find((e:any)=>e.type==='result_view'),ready=p.es.some((e:any)=>e.type==='result_action'&&e.data.action==='ready');
   const next=plays.find(q=>q.input&&q.start.occurred>(viewed?.occurred??Infinity)&&q.start.occurred<=(viewed?.occurred??0)+30000&&q.start.session===p.start.session);
   const eligible=!!viewed&&viewed.occurred+30000<=until;
   rows.push({...p,visitor:person.visitor,mixed,ready,eligible,replay:eligible&&!!next,session:person.visitor+':'+p.start.session});
  }
  if(exposure&&exposure.start.occurred>=since&&matches(exposure.start)){
   const midnight=Date.parse(vietnamDay(exposure.input.occurred)+'T00:00:00+07:00');
   const retention:any={arm:exposure.arm,mixed};
   for(const n of [1,7]){retention['d'+n+'Eligible']=until>=midnight+(n+1)*86400000;retention['d'+n+'Return']=retention['d'+n+'Eligible']&&plays.some(p=>p.input&&vietnamDay(p.input.occurred)===vietnamDay(midnight+n*86400000));retention['d'+n+'Game']=retention['d'+n+'Eligible']&&all.some((e:any)=>e.type==='first_input'&&startedPlays.has(e.play)&&vietnamDay(e.occurred)===vietnamDay(midnight+n*86400000));}
   cohorts.push(retention);
  }
 }
 const groups=['control','combat','preview','legacy','unassigned','historical'].map(arm=>{
  const ps=rows.filter(r=>r.arm===arm),entered=ps.filter(r=>r.input),cohort=cohorts.filter(r=>r.arm===arm);
  const sessions=new Map<string,{plays:number;input:number;visible:number;missing:number}>(),days=new Map<string,{ms:number;missing:boolean}>();
  for(const p of entered){const s=sessions.get(p.session)??{plays:0,input:0,visible:0,missing:0};s.plays++;s.visible+=p.visible;if(p.inputMs===null)s.missing++;else s.input+=p.inputMs;sessions.set(p.session,s);const key=p.visitor+':'+vietnamDay(p.start.occurred);const d=days.get(key)??{ms:0,missing:false};d.ms+=p.inputMs??0;d.missing||=p.inputMs===null;days.set(key,d);}
  const complete=ps.filter(p=>p.end?.type==='finish');
  return {arm,devices:new Set(entered.map(p=>p.visitor)).size,starts:ps.length,entered:entered.length,finished:complete.length,quit:ps.filter(p=>p.end?.type==='quit').length,missingTerminal:ps.filter(p=>!p.end).length,mixedDevices:new Set(entered.filter(p=>p.mixed).map(p=>p.visitor)).size,
   sessions:sessions.size,playsPerSession:stat([...sessions.values()].map(s=>s.plays)),inputMinutesPerSession:stat([...sessions.values()].filter(s=>!s.missing).map(s=>s.input/60000)),visibleMinutesPerSession:stat([...sessions.values()].map(s=>s.visible/60000)),inputMinutesPerDeviceDay:stat([...days.values()].filter(d=>!d.missing).map(d=>d.ms/60000)),missingInputTime:entered.filter(p=>p.inputMs===null).length,
   durationSeconds:stat(complete.map(p=>p.end.data.ms/1000)),over90:complete.filter(p=>p.end.data.ms>90000).length,
   viewed:ps.filter(p=>p.es.some((e:any)=>e.type==='result_view')).length,ready:ps.filter(p=>p.ready).length,replayEligible:ps.filter(p=>p.eligible).length,replayed:ps.filter(p=>p.replay).length,replayPending:ps.filter(p=>p.es.some((e:any)=>e.type==='result_view')&&!p.eligible).length,
   combo15:ps.filter(p=>p.es.some((e:any)=>e.data.maxCombo>=15||e.data.combo>=15)).length,escaped:complete.filter(p=>p.end.data.versusEscapes>0).length,comeback:complete.filter(p=>p.end.data.versusHp>0&&p.end.data.versusDeficit>=40).length,
   d1Eligible:cohort.filter(p=>p.d1Eligible).length,d1Returned:cohort.filter(p=>p.d1Return).length,d1Game:cohort.filter(p=>p.d1Game).length,d7Eligible:cohort.filter(p=>p.d7Eligible).length,d7Returned:cohort.filter(p=>p.d7Return).length,d7Game:cohort.filter(p=>p.d7Game).length,retentionPendingD1:cohort.filter(p=>!p.d1Eligible).length,retentionPendingD7:cohort.filter(p=>!p.d7Eligible).length};
 });
 const server:any[]=[];
 if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='versus_observations'").get()){
  for(const r of db.prepare('SELECT arm,rules,cause,duration,players FROM versus_observations WHERE started BETWEEN ? AND ? AND created<=?').iterate(since,until,until)){
   let g=server.find(g=>g.arm===r.arm);if(!g){g={arm:r.arm,matches:0,finished:0,quit:0,durations:[],pairs:new Set(),damage:0,selfDamage:0,healed:0};server.push(g);}g.matches++;if(r.cause==='finish')g.finished++;else g.quit++;g.durations.push(Number(r.duration)/1000);
   const participants=JSON.parse(String(r.players));if(participants.every((p:any)=>p.owner))g.pairs.add(participants.map((p:any)=>p.owner).sort().join('\0'));
   for(const p of participants)if(p.combat){g.damage+=p.combat.damage;g.selfDamage+=p.combat.selfDamage;g.healed+=p.combat.healed;}
  }
 }
 return {version:VERSUS_EXPERIMENT,since,until,filters,groups,server:server.map(({durations,pairs,...g})=>({...g,pairs:pairs.size,durationSeconds:stat(durations)})),unit:'Cặp danh tính phân nhánh ổn định 50/50; hành vi theo thiết bị. Đổi đối thủ có thể tiếp xúc cả hai nhánh, báo mixed riêng. Không suy nhân quả từ bảng lịch sử hoặc dữ liệu lẫn nhánh.',time:'inputActiveMs là thời gian hiện màn trong 30 giây sau thao tác; không phải phép đo chú ý. Phiên và ngày chỉ tính phần thuộc cửa sổ lọc. D1/D7 theo ngày Việt Nam từ lần nhập đầu ở thí nghiệm, giữ nhánh tiếp xúc đầu; người lẫn nhánh vẫn nằm mẫu số và được báo riêng.'};
}
