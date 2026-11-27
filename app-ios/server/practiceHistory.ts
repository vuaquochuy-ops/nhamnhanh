import type {DatabaseSync} from 'node:sqlite';
import {SKILLS} from '../src/engine/skills';
import type {ModeId} from '../src/engine/modes';
import {emptyHistory,type HistorySuggestion,type PracticeHistory} from '../src/net/practiceHistory';
import {aliases} from './versusPairStudy';
import {resolveVersusOwner} from './versusHistory';
const DAY=86400000,modes=new Set(['sprint','blitz','zen']),skills=new Set(SKILLS.map(s=>s.id));
export function initPracticeHistory(db:DatabaseSync){
 db.exec(`CREATE INDEX IF NOT EXISTS practice_research_owner ON research_events(user_id,occurred);
 CREATE INDEX IF NOT EXISTS practice_skill_owner ON skill_stats(user_id,created);
 CREATE INDEX IF NOT EXISTS practice_runs_owner ON runs(user_id,mode);
 CREATE INDEX IF NOT EXISTS practice_guest_owner ON guest_tickets(owner,started);
 CREATE INDEX IF NOT EXISTS practice_guest_claimed ON guest_tickets(claimed_user,started);`);
}
/** Bounded read only. A visitor id is never an authorization credential. */
export function readPracticeHistory(db:DatabaseSync,account:string|null,guest:string|null,now=Date.now()):PracticeHistory{
 const out=emptyHistory(account),since=now-30*DAY,known=new Set<ModeId>(),groups=new Map<string,HistorySuggestion>();
 const validMode=(m:unknown):m is ModeId=>typeof m==='string'&&modes.has(m);
 const addKnown=(m:unknown)=>{if(validMode(m))known.add(m);};
 const validRow=(mode:unknown,skill:unknown)=>validMode(mode)&&typeof skill==='string'&&skills.has(skill);
 const add=(mode:ModeId,skill:string,counts:Pick<HistorySuggestion,'n'|'correct'|'wrong'|'skipped'|'timedOut'|'unclassified'>,at:number,source:HistorySuggestion['source'])=>{
  const k=mode+':'+skill,g=groups.get(k)??{mode,skill,n:0,correct:0,wrong:0,skipped:0,timedOut:0,unclassified:0,latest:0,source};
  for(const f of ['n','correct','wrong','skipped','timedOut','unclassified'] as const)g[f]+=counts[f];if(counts.wrong+counts.skipped+counts.timedOut+counts.unclassified>0)g.latest=Math.max(g.latest,at);groups.set(k,g);addKnown(mode);
 };
 const actor=account?'u:'+account:guest&&!resolveVersusOwner(db,'g:'+guest).startsWith('u:')?'g:'+guest:null;
 if(!actor)return out;
 // Summaries tell us someone has played, even when detailed observations were never retained.
 if(account)for(const mode of modes){if(db.prepare('SELECT 1 FROM runs WHERE user_id=? AND mode=? LIMIT 1').get(account,mode))addKnown(mode);}
 else for(const r of db.prepare('SELECT mode FROM guest_tickets WHERE owner=? AND claimed_user IS NULL AND result IS NOT NULL LIMIT 200').all(guest!))addKnown(r.mode);
 const events=account?db.prepare('SELECT event,visitor,play,mode,occurred,data FROM research_events WHERE user_id=? AND occurred BETWEEN ? AND ? AND length(data)<=65536 ORDER BY occurred DESC,event DESC LIMIT 500').all(account,since,now):[];
 // Authenticated claims of guest cookies are the only bridge. Never join by an arbitrary visitor string.
 // Keep the bounded owner event set outermost; otherwise SQLite can scan all
 // guest telemetry and rescan the owner set for each event, blocking the server.
 for(const owner of aliases(db,actor).slice(0,10)){if(events.length>=1000)break;events.push(...db.prepare(`SELECT e.event,e.visitor,e.play,e.mode,e.occurred,e.data FROM (SELECT event FROM versus_study_event_owners WHERE owner=? ORDER BY rowid DESC LIMIT 1000) o CROSS JOIN research_events e ON e.event=o.event WHERE e.user_id IS NULL AND e.occurred BETWEEN ? AND ? AND length(e.data)<=65536 ORDER BY e.occurred DESC,e.event DESC LIMIT 500`).all(owner,since,now));}
 const seen=new Set<string>();
 for(const e of events.sort((a,b)=>Number(b.occurred)-Number(a.occurred)).slice(0,1000)){
  if(!validMode(e.mode)||typeof e.play!=='string'||!e.play)continue;
  let data:any;try{data=JSON.parse(String(e.data));}catch{continue;}if(!Array.isArray(data?.questions))continue;
  for(const q of data.questions.slice(0,40)){
   if(!q||!validRow(e.mode,q.skill)||!Number.isSafeInteger(q.n)||q.n<0||!['correct','wrong','skip','timeout'].includes(q.outcome))continue;
   const k=String(e.visitor)+':'+e.play+':'+q.n;if(seen.has(k))continue;seen.add(k);
   add(e.mode,q.skill,{n:1,correct:Number(q.outcome==='correct'),wrong:Number(q.outcome==='wrong'),skipped:Number(q.outcome==='skip'),timedOut:Number(q.outcome==='timeout'),unclassified:0},Number(e.occurred),'questions');
  }
 }
 // Some guest results retained a server-verified answer log. Use it only as another
 // historical signal, and only where questions telemetry has no observations.
 const observed=new Set(groups.keys());
 const saved=account?db.prepare('SELECT mode,started,result FROM guest_tickets WHERE claimed_user=? AND started BETWEEN ? AND ? AND result IS NOT NULL AND length(result)<=262144 ORDER BY started DESC LIMIT 40').all(account,since,now):db.prepare('SELECT mode,started,result FROM guest_tickets WHERE owner=? AND claimed_user IS NULL AND started BETWEEN ? AND ? AND result IS NOT NULL AND length(result)<=262144 ORDER BY started DESC LIMIT 40').all(guest!,since,now);
 let restored=0;
 for(const run of saved){
  if(restored>=1000)break;
  if(!validMode(run.mode))continue;let result:any;try{result=JSON.parse(String(run.result));}catch{continue;}
  if(result?.mode!==run.mode||!Array.isArray(result.log))continue;
  for(const q of result.log.slice(0,1000-restored)){
   restored++;
   if(!q||!validRow(run.mode,q.skill)||typeof q.correct!=='boolean'||q.skipped&&q.timedOut||observed.has(run.mode+':'+q.skill))continue;
   add(run.mode,q.skill,{n:1,correct:Number(q.correct&&!q.skipped&&!q.timedOut),wrong:Number(!q.correct&&!q.skipped&&!q.timedOut),skipped:Number(!!q.skipped),timedOut:Number(!!q.timedOut),unclassified:0},Number(run.started),'verified');
  }
 }
 // skill_stats overlaps questions telemetry; fallback per mode/skill, never sum both sources.
 const detailed=new Set(groups.keys());
 if(account)for(const r of db.prepare('SELECT mode,skill,n,ok,sk,created FROM skill_stats WHERE user_id=? AND created BETWEEN ? AND ? ORDER BY created DESC,id DESC LIMIT 600').all(account,since,now)){
  if(!validRow(r.mode,r.skill)||detailed.has(r.mode+':'+r.skill))continue;
  const n=Number(r.n),correct=Number(r.ok),skipped=Number(r.sk);
  if(![n,correct,skipped].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=500)||n<1||correct+skipped>n)continue;
  add(r.mode as ModeId,String(r.skill),{n,correct,skipped,wrong:0,timedOut:0,unclassified:n-correct-skipped},Number(r.created),'summary');
 }
 out.knownModes=[...known];out.suggestions=[...groups.values()].filter(g=>g.wrong+g.skipped+g.timedOut+g.unclassified>0)
  .sort((a,b)=>(b.wrong+b.skipped+b.timedOut+b.unclassified)/b.n-(a.wrong+a.skipped+a.timedOut+a.unclassified)/a.n||b.latest-a.latest).slice(0,30);
 return out;
}
