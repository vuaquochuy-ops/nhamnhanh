import type {DatabaseSync} from 'node:sqlite';
import {vietnamDay} from '../src/engine/research';
import type {EngagementFilter} from './engagementReport';
import {handoffCounters} from './handoffMeasure';
const types=new Set(['homescreen_flow','escape_flow','versus_invite','room_join','room_view']);
const platform=(d:any)=>d.installPlatform==='ios'?'iPhone':d.installPlatform==='android'?'Android':d.browserContext==='safari'||d.browserContext==='inapp-ios'?'iPhone':d.browserContext==='chrome-android'||d.browserContext==='inapp-android'?'Android':'unknown';
/** Reuse the report's test-filtered people. Skip unrelated payloads, no new full JSON scan. */
export function channelReport(db:DatabaseSync,people:any[],since:number,until:number,filters:EngagementFilter,excluded:Set<string>){
 const home=new Map<string,any>(),escape=new Map<string,any>(),invite=new Map<string,any>(),days=new Map<string,any>();
 const matches=(e:any,d:any,p:any)=>Object.entries(filters).every(([key,value])=>!value||(key==='source'?(e.source?.link||e.source?.source||'direct'):key==='audience'?(p.first<Date.parse(vietnamDay(e.occurred)+'T00:00:00+07:00')?'returning':'new'):key in e?e[key]:d[key])===value);
 const add=(map:Map<string,any>,fields:Record<string,unknown>,visitor:string)=>{const key=JSON.stringify(fields),row=map.get(key)??{...fields,events:0,visitors:new Set<string>()};row.events++;row.visitors.add(visitor);map.set(key,row);};
 const out=(map:Map<string,any>)=>[...map.values()].map(({visitors,...row})=>({...row,devices:visitors.size})).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
 const retention={installed:{devices:0,d1Eligible:0,d1Returned:0,d7Eligible:0,d7Returned:0},notInstalled:{devices:0,d1Eligible:0,d1Returned:0,d7Eligible:0,d7Returned:0}};
 let matchedDevices=new Set<string>();
 for(const p of people){
  const relevant=p.events.filter((e:any)=>types.has(e.type)&&e.occurred<=until),autos=new Set<string>();
  for(const e of relevant)if(e.type==='escape_flow'&&e.data.action==='auto_attempt')autos.add(e.session);
  let installed:number|null=null,card:number|null=null;
  for(const e of relevant){const d=e.data;if(!matches(e,d,p))continue;
   if(e.type==='homescreen_flow'&&['installed','standalone_first_open'].includes(d.action))installed=installed===null?e.occurred:Math.min(installed,e.occurred);
   if(e.type==='homescreen_flow'&&d.action==='card_shown')card=card===null?e.occurred:Math.min(card,e.occurred);
   if(e.occurred<since)continue;
   const day=vietnamDay(e.occurred);matchedDevices.add(p.visitor);
   add(days,{day,event:e.type},p.visitor);
   if(e.type==='homescreen_flow')add(home,{day,action:d.action,fromApp:d.fromApp===0||d.fromApp===1?String(d.fromApp):'unknown',platform:platform(d),source:d.source??'—',reason:d.skipReason??d.restoreReason??d.hintReason??d.guideStage??'—'},p.visitor);
   if(e.type==='escape_flow')add(escape,{day,action:d.action,sourceInApp:d.sourceInApp??d.inApp??'unknown',mechanism:d.escapeMethod??(autos.has(e.session)?'auto':'unknown')},p.visitor);
   if(e.type==='versus_invite'||e.type==='room_join'||e.type==='room_view')add(invite,{day,event:e.type,action:d.action??e.type,joinVia:d.joinVia??'—',pairTotal:d.pairTotal??'—',inviteError:d.inviteError??'—'},p.visitor);
  }
  const group=installed!==null?retention.installed:retention.notInstalled,anchor=installed??card;
  if(anchor===null||anchor<since||anchor>until)continue;
  group.devices++;const day=Date.parse(vietnamDay(anchor)+'T00:00:00+07:00');
  const played=new Set<number>();
  for(const e of p.events)if(e.type==='start'&&e.occurred<=until){const d=e.data;if(matches(e,d,p)&&(installed===null||d.displayMode==='standalone'))played.add(Date.parse(vietnamDay(e.occurred)+'T00:00:00+07:00'));}
  for(const offset of [1,7] as const)if(until>=day+(offset+1)*86400000){const eligible=offset===1?'d1Eligible':'d7Eligible',returned=offset===1?'d1Returned':'d7Returned';group[eligible]++;if(played.has(day+offset*86400000))group[returned]++;}
 }
 return {version:'channel-flow-v1',since,until,devices:matchedDevices.size,days:out(days),homescreen:out(home),escape:out(escape),invite:out(invite),server:handoffCounters(db,since,until,excluded),retention,unit:'Thiết bị = visitor; lượt = event. Ngày và D1/D7 theo giờ Việt Nam. Không backfill field thiếu. So sánh quay lại là quan sát, không phải nhân quả.'};
}
