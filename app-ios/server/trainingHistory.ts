import type {DatabaseSync} from 'node:sqlite';
import type {RunResult} from '../src/engine/modes';
import {RULESET} from '../src/engine/modes';
import {wilson90,BLITZ_SELECTION_POLICY,BLITZ_NEED_THRESHOLD} from './trainingNeed';
import {MASTERY_VERSION} from '../src/engine/sprintMastery';
import type {Suggestion} from '../src/training/types';
import {libraryCourseFor,libraryGoalKey,type LibraryOwner} from './trainingLibrary';
import {catalog} from './trainingEngine';
import {operationGoalKey,operationGoalCutoffs} from './trainingOperationGoals';
import {resolveOperationScope} from './trainingOperationBlueprints';
import {towerReplayResult,type TowerReplay} from './towerReplay';

export const HISTORY_POLICY='practice-history-20261027-v1';
const DAY=86400000;
const exists=(db:DatabaseSync,name:string)=>!!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(name);
const hasColumns=(db:DatabaseSync,table:string,names:string[])=>{const columns=new Set(db.prepare(`PRAGMA table_info(${table})`).all().map(c=>String(c.name)));return names.every(n=>columns.has(n));};
const parse=(s:unknown):any=>{try{return JSON.parse(String(s));}catch{return null;}};
const initialized=new WeakSet<DatabaseSync>();
const refreshed=new WeakMap<DatabaseSync,Map<string,number>>();
export function initTrainingHistory(db:DatabaseSync){
 if(initialized.has(db))return;
 db.exec(`CREATE TABLE IF NOT EXISTS training_history_sources(id TEXT PRIMARY KEY,owner TEXT NOT NULL,source TEXT NOT NULL,started INTEGER NOT NULL,observed INTEGER NOT NULL,policy TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS training_history_owner ON training_history_sources(owner,observed);`);
 if(exists(db,'tower_streams'))db.exec('CREATE INDEX IF NOT EXISTS training_tower_owner ON tower_streams(user_id,ticket)');
 initialized.add(db);
}
/** Only server-established aliases authorize guest history, never visitor ids. */
function ownerAliases(db:DatabaseSync,owner:string){
 if(!/^[ug]:/.test(owner))return [];
 if(exists(db,'versus_aliases')){
  const claimed=db.prepare('SELECT owner FROM versus_aliases WHERE alias=?').get(owner);
  if(claimed&&claimed.owner!==owner)return [];
  return [owner,...db.prepare('SELECT alias FROM versus_aliases WHERE owner=? LIMIT 10').all(owner).map(r=>String(r.alias))];
 }
 return [owner];
}
export function historicalStartedAt(db:DatabaseSync,id:string){
 if(!exists(db,'training_history_sources'))return null;
 const row=db.prepare('SELECT started FROM training_history_sources WHERE id=? AND policy=?').get(id,HISTORY_POLICY);
 return row?Number(row.started):null;
}
export function invalidateTrainingHistory(db:DatabaseSync,...owners:string[]){for(const owner of owners)refreshed.get(db)?.delete(owner);}
/** Lazy, bounded, idempotent import of already server-verified logs. Never replay
 * a summary into a fictional answer log, refresh old timestamps, or grant Master. */
export function restoreTrainingHistory(db:DatabaseSync,owner:string,now:number){
 const aliases=ownerAliases(db,owner);if(!aliases.length)return;
 initTrainingHistory(db);
 let cache=refreshed.get(db);if(!cache)refreshed.set(db,cache=new Map());
 const prior=cache.get(owner);if(prior!==undefined&&now>=prior&&now-prior<30000)return;
 const user=owner.startsWith('u:')?owner.slice(2):null,guests=aliases.filter(a=>a.startsWith('g:')).map(a=>a.slice(2));
 const put=(id:string,r:RunResult,start:number,source:string)=>{
  if(!['sprint','blitz','zen'].includes(r?.mode)||r.rules!==RULESET[r.mode]||!Array.isArray(r.log)||!r.log.length||r.log.length>10000||!Number.isFinite(start)||start<1||start>now||!Number.isFinite(r.durationMs)||r.durationMs<=0||r.durationMs>DAY)return;
  const at=start+r.durationMs;if(at>now||at<now-30*DAY)return;
  if(r.log.some(q=>!q||typeof q.q!=='string'||q.q.length>200||typeof q.correct!=='boolean'))return;
  // These historical clocks lack certified interruption metadata. Old per-row
  // flags, where actually retained, are preserved for Tower's existing checks.
  const result={...r,trainingQuestionTiming:undefined,log:r.log.map(q=>source==='verified-guest'?{...q,trainingTimingValid:undefined}:q)};
  db.exec('SAVEPOINT training_history_import');
  try{
   const inserted=db.prepare('INSERT OR IGNORE INTO training_game_evidence VALUES(?,?,?,?,?)').run(id,owner,JSON.stringify(result),0,at);
   if(inserted.changes)db.prepare('INSERT INTO training_history_sources VALUES(?,?,?,?,?,?)').run(id,owner,source,start,at,HISTORY_POLICY);
   db.exec('RELEASE training_history_import');
  }catch(e){db.exec('ROLLBACK TO training_history_import; RELEASE training_history_import');throw e;}
 };
 if(hasColumns(db,'guest_tickets',['id','mode','rules','owner','claimed_user','started','result','ranked'])){
  const clauses:string[]=[],args:(string|number)[]=[];
  if(user){clauses.push('claimed_user=?');args.push(user);}
  for(const guest of guests){clauses.push('(owner=? AND claimed_user IS NULL)');args.push(guest);}
  if(clauses.length)for(const row of db.prepare(`SELECT id,mode,rules,started,result FROM guest_tickets WHERE (${clauses.join(' OR ')}) AND started BETWEEN ? AND ? AND result IS NOT NULL AND length(result)<=2097152 AND (mode!='zen' OR ranked=1) ORDER BY started DESC LIMIT 30`).all(...args,now-30*DAY,now)){
   const r=parse(row.result);if(r?.mode===row.mode&&r.rules===row.rules)put(String(row.id),r,Number(row.started),'verified-guest');
  }
 }
 if(exists(db,'tower_streams')&&exists(db,'tower_chunks')&&exists(db,'tickets')){
  const clauses:string[]=[],args:(string|number)[]=[];
  if(user){clauses.push('s.user_id=?');args.push(user);}
  for(const guest of guests){clauses.push('(g.owner=? AND g.claimed_user IS NULL)');args.push(guest);}
  if(user){clauses.push('g.claimed_user=?');args.push(user);}
  if(clauses.length){
   const hasRuns=exists(db,'runs'),hasReceipts=exists(db,'tower_receipts');
   const start=`COALESCE(t.started,g.started${hasRuns?',r.created-r.duration':''}${hasReceipts?',p.finished-p.duration':''})`;
   const ranked=`COALESCE(t.ranked,g.ranked${hasRuns?',r.ranked':''}${hasReceipts?',p.ranked':''},0)`;
   const sql=`SELECT s.ticket,s.state,s.final_duration,${start} started FROM tower_streams s LEFT JOIN tickets t ON t.id=s.ticket LEFT JOIN guest_tickets g ON g.id=s.ticket ${hasRuns?'LEFT JOIN runs r ON r.id=s.ticket':''} ${hasReceipts?'LEFT JOIN tower_receipts p ON p.ticket=s.ticket':''} WHERE (${clauses.join(' OR ')}) AND ${start} BETWEEN ? AND ? AND ${ranked}=1 AND s.ticket NOT LIKE 'local:%' ORDER BY ${start} DESC LIMIT 5`;
   for(const row of db.prepare(sql).all(...args,now-30*DAY,now)){
    if(db.prepare('SELECT 1 FROM training_game_evidence WHERE id=?').get(row.ticket))continue;
    const state=parse(row.state) as TowerReplay|null;if(!state||!Number.isFinite(state.previousAt))continue;
    const chunks=db.prepare('SELECT seq,log FROM tower_chunks WHERE ticket=? AND length(log)<=262144 ORDER BY seq LIMIT 100').all(row.ticket);
    const log:RunResult['log']=[];let contiguous=true;
    for(const [i,chunk] of chunks.entries()){const rows=parse(chunk.log);if(Number(chunk.seq)!==i||!Array.isArray(rows)){contiguous=false;break;}log.push(...rows);}
    if(!contiguous||!log.length||log.length>10000)continue;
    const duration=Number(row.final_duration??state.previousAt);if(!Number.isSafeInteger(duration)||duration<1)continue;
    try{put(String(row.ticket),towerReplayResult(state,duration,log),Number(row.started),'verified-tower');}catch{/* A malformed old checkpoint cannot block the hub. */}
   }
  }
 }
 cache.set(owner,now);if(cache.size>1000)cache.delete(cache.keys().next().value!);
}

type LegacyRun={key:string;mode:'sprint'|'blitz';at:number;started:number;tier?:number;version?:string;rows:Map<string,{skill:string;bad:boolean}>};
/** Legacy telemetry has no expression. It can identify an accuracy need only
 * when the authored source maps to exactly one course. It never certifies speed,
 * method credits, a made-up question, or an assessment completion. */
function legacyRuns(db:DatabaseSync,owner:string,now:number){
 const aliases=ownerAliases(db,owner);if(!aliases.length||!exists(db,'research_events'))return [];
 const events:any[]=[];
 if(owner.startsWith('u:'))for(const mode of ['sprint','blitz'])events.push(...db.prepare('SELECT event,visitor,play,mode,occurred,data FROM research_events WHERE user_id=? AND mode=? AND occurred BETWEEN ? AND ? AND length(data)<=65536 ORDER BY occurred DESC,event DESC LIMIT 500').all(owner.slice(2),mode,now-30*DAY,now));
 // Keep the bounded owner event set outermost; otherwise SQLite can scan all
 // guest telemetry and rescan the owner set for each event, blocking the server.
 if(exists(db,'versus_study_event_owners'))for(const alias of aliases){
  if(events.length>=1000)break;
  events.push(...db.prepare(`SELECT e.event,e.visitor,e.play,e.mode,e.occurred,e.data FROM (SELECT event FROM versus_study_event_owners WHERE owner=? ORDER BY rowid DESC LIMIT 500) o CROSS JOIN research_events e ON e.event=o.event WHERE e.user_id IS NULL AND e.mode IN ('sprint','blitz') AND e.occurred BETWEEN ? AND ? AND length(e.data)<=65536 ORDER BY e.occurred DESC,e.event DESC LIMIT 500`).all(alias,now-30*DAY,now));
 }
 const runs=new Map<string,LegacyRun>();
 for(const e of events.sort((a,b)=>Number(b.occurred)-Number(a.occurred)).slice(0,1000)){
  if(!['sprint','blitz'].includes(e.mode)||typeof e.play!=='string'||!e.play)continue;
  const d=parse(e.data);if(!d||d.rules!==RULESET[e.mode as 'blitz']||!Array.isArray(d.questions))continue;
  if(e.mode==='sprint'&&(d.masteryVersion!==MASTERY_VERSION||!Number.isInteger(d.sprintTier)||d.sprintTier<1||d.sprintTier>5))continue;
  // Without a run start we cannot respect a completed goal's boundary.
  if(!Number.isFinite(d.ms)||d.ms<0||d.ms>DAY)continue;
  const started=Number(e.occurred)-d.ms;if(started<1||started>now)continue;
  const key=JSON.stringify([e.visitor,e.play]);
  const run=runs.get(key)??{key,mode:e.mode,at:Number(e.occurred),started,tier:d.sprintTier,version:d.masteryVersion,rows:new Map()};
  if(run.mode!==e.mode||run.tier!==d.sprintTier||run.version!==d.masteryVersion)continue;
  run.started=Math.min(run.started,started);
  for(const q of d.questions.slice(0,40)){
   if(!q||!Number.isSafeInteger(q.n)||q.n<1||typeof q.skill!=='string'||!['correct','wrong','skip'].includes(q.outcome)||run.rows.has(String(q.n)))continue;
   run.rows.set(String(q.n),{skill:q.skill,bad:q.outcome!=='correct'});
  }
  if(run.rows.size)runs.set(key,run);
 }
 return [...runs.values()];
}
export type HistorySelection=Record<'sprint'|'blitz',{ids:string[];legacy:LegacyRun[];covered:Set<string>}>;
/** Choose the five most recent compatible plays across sources before routing.
 * A full log supersedes overlapping telemetry for the same play interval. */
export function selectHistoryWindow(db:DatabaseSync,owner:string,now:number):HistorySelection|undefined{
 const legacy=legacyRuns(db,owner,now);if(!legacy.length)return;
 const mastery=exists(db,'sprint_mastery_state')?db.prepare('SELECT tier,completed FROM sprint_mastery_state WHERE owner=?').get(owner):null;
 const plan={} as HistorySelection;
 for(const mode of ['sprint','blitz'] as const){
  const tier=mastery?Number(mastery.tier):legacy.find(r=>r.mode==='sprint')?.tier;
  const full=db.prepare(`SELECT id,result,created FROM training_game_evidence WHERE owner=? AND created<=? AND json_extract(result,'$.mode')=? AND json_extract(result,'$.rules')=? AND json_array_length(result,'$.log')>0 AND id NOT IN(SELECT id FROM training_excluded_evidence) ${mode==='sprint'?"AND created>=? AND json_extract(result,'$.sprintTier')=? AND json_extract(result,'$.masteryVersion')=?":''} ORDER BY created DESC,id ASC LIMIT 5`).all(owner,now,mode,RULESET[mode],...(mode==='sprint'?[now-7*DAY,tier??0,MASTERY_VERSION]:[]));
  const logs=full.map(f=>{const r=parse(f.result);return {id:String(f.id),at:Number(f.created),started:historicalStartedAt(db,String(f.id))??Number(f.created)-(Number(r?.durationMs)||0),r};});
  const compatible=legacy.filter(r=>r.mode===mode&&(mode!=='sprint'||!mastery?.completed&&r.at>=now-7*DAY&&r.tier===tier&&r.version===MASTERY_VERSION));
  // Unknown exact ticket correlation is handled conservatively: overlapping
  // telemetry cannot add a second vote on top of a verified play. Five seconds
  // cover ticket countdown/transport differences in older completion timestamps.
  const distinct=compatible.filter(r=>!logs.some(f=>r.started<=f.at+5000&&r.at>=f.started-5000));
  const entries=[...logs.map(f=>({id:f.id,at:f.at,full:f,legacy:undefined as LegacyRun|undefined})),...distinct.map(r=>({id:r.key,at:r.at,full:undefined as typeof logs[number]|undefined,legacy:r}))].sort((a,b)=>b.at-a.at||Number(!!b.full)-Number(!!a.full)||a.id.localeCompare(b.id)).slice(0,5);
  const selected=entries.flatMap(e=>e.full?[e.full]:[]),covered=new Set<string>();for(const f of selected)for(const q of f.r?.log??[])if(q.skill)covered.add(q.skill);
  plan[mode]={ids:selected.map(f=>f.id),legacy:entries.flatMap(e=>e.legacy?[e.legacy]:[]),covered};
 }
 return plan;
}
export function historicalAccuracyNeeds(db:DatabaseSync,owner:string,state:LibraryOwner,now:number,primary:Partial<Record<'sprint'|'blitz',Suggestion[]>>,selection?:HistorySelection){
 if(!selection)return primary;
 const operationCutoffs=operationGoalCutoffs(state),out={...primary};
 for(const mode of ['sprint','blitz'] as const){
  const {covered,legacy:window}=selection[mode];
  const groups=new Map<string,{n:number;bad:number;at:number;plays:Set<string>;course:any}>();
  for(const run of window)for(const q of run.rows.values()){
   if(covered.has(q.skill))continue;
   const course=libraryCourseFor(q.skill);if(!course)continue;
   const scope=resolveOperationScope(q.skill,course.method);
   const cutoff=Math.max(state.libraryV2?.goalCutoffs?.[libraryGoalKey(mode,course.id)]??-Infinity,operationCutoffs[operationGoalKey(mode,scope.skill,course.method)]??-Infinity);
   if(run.started<=cutoff)continue;
   const g=groups.get(q.skill)??{n:0,bad:0,at:0,plays:new Set(),course};g.n++;g.bad+=+q.bad;g.at=Math.max(g.at,run.at);if(q.bad)g.plays.add(run.key);groups.set(q.skill,g);
  }
  const fallback:Suggestion[]=[];
  for(const [skill,g] of groups){
   const A=wilson90(g.bad,g.n);if(mode==='blitz'?A<BLITZ_NEED_THRESHOLD:g.plays.size<2)continue;
   const scope=resolveOperationScope(skill,g.course.method),item=catalog.find(c=>c.id===skill);
   fallback.push({selectionPolicyVersion:mode==='blitz'?BLITZ_SELECTION_POLICY:undefined,targetGame:mode,skill:scope.skill,operationSourceSkill:skill,operationMethodId:g.course.method,libraryCourseId:g.course.id,title:g.course.title,mode:'accuracy',reason:mode==='blitz'?`${g.bad}/${g.n} câu sai hoặc bỏ qua${g.n===1?' · Tín hiệu sớm':''}. Luyện để giữ điểm và combo.`:'Còn sai, nên mất thêm thời gian',meanMs:null,targetMs:null,milestones:[],stage:item?.stages[0]?.id??null,credits:[],evidenceQuality:'direct',historyEvidence:{policy:HISTORY_POLICY,source:'legacy-questions',timing:'unknown'},need:{accuracy:A,speed:0,score:A,questions:g.n,errors:g.bad,timed:0,overTarget:0,ngu:0,runs:g.plays.size}});
  }
  fallback.sort((a,b)=>b.need!.score-a.need!.score||b.need!.runs-a.need!.runs||b.need!.questions-a.need!.questions||a.skill.localeCompare(b.skill));
  const combined=[...(primary[mode]??[]),...fallback];
  if(mode==='blitz')combined.sort((a,b)=>(b.need?.score??0)-(a.need?.score??0));
  out[mode]=combined.filter((g,i)=>combined.findIndex(other=>(other.libraryCourseId??other.skill)===(g.libraryCourseId??g.skill))===i).slice(0,2);
 }
 return out;
}
