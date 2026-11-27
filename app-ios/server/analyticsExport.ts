import {DatabaseSync} from 'node:sqlite';
import {chmodSync} from 'node:fs';

// Explicit column allowlist: adding a production table/column never exposes it automatically.
export const ANALYTICS_TABLES:Record<string,string[]>={
 escape_redemptions:'id source_visitor destination_visitor in_app created redeemed'.split(' '),
 training_library_events:'id owner visitor visit attempt created data'.split(' '),
 // Completed-save correlation only; omit live tickets, streams and seeds.
 tower_receipts:'user_id play finished rules ranked duration floor correct'.split(' '),
 tower_rollouts:'version activated'.split(' '),
 research_events:'event visitor user_id session play type mode occurred received version source device data'.split(' '),
 events:'id visitor user_id type mode created device ms score correct floor level wrong'.split(' '),
 research_links:'code community kind message campaign post_url created destination distributed_at note'.split(' '),
 research_arrivals:'id code created'.split(' '),
 research_surveys:'visitor version user_id seen_count last_day last_session submitted age motive'.split(' '),
 research_survey_manual:'id visitor session user_id mode device opened submitted first_response age motive fun difficulty input replay note'.split(' '),
 research_return_surveys:'id version visitor user_id session activation_session play mode return_day prior_play prior_at source opened seen skipped submitted reason note choice_order'.split(' '),
 research_feedback:'id visitor user_id session mode message created'.split(' '),
 research_flags:'identity is_test note updated'.split(' '),
 runs:'id user_id mode value score correct duration floor created rules ranked sprint_tier mastery_version'.split(' '),
 // Ticket references support matching results; no seeds, guest cookies or auth sessions.
 sprint_mastery_attempts:'ticket owner tier version issued activated duration passed status promoted_to completed_now finished_at before_state after_state'.split(' '),
 sprint_mastery_state:'owner tier completed'.split(' '),
 sprint_mastery_completions:'owner version'.split(' '),
 sprint_mastery_meta:'key value'.split(' '),
 ratings:'user_id rho n updated'.split(' '),
 rating_history:'id user_id run_id rho n version created mode'.split(' '),
 skill_stats:'id visitor user_id mode skill n ok sk ms created'.split(' '),
 versus_aliases:'alias owner'.split(' '),
 versus_matches:'seq id a b winner cause duration created rules headline replayed_at'.split(' '),
 versus_observations:'id started created rules arm experiment cause duration players'.split(' '),
 versus_study_plans:'id phase started enroll_until mde sample recruit_days rationale'.split(' '),
 versus_study_devices:'owner visitor first_seen last_seen'.split(' '),
 versus_study_exposures:'owner first_seen source'.split(' '),
 versus_study_assignments:'id wave pair_key a b arm rules assigned snapshot'.split(' '),
 versus_study_encounters:'id assignment joined closed cause'.split(' '),
 versus_study_matches:'id assignment encounter scheduled ended cause inputs'.split(' '),
 versus_study_event_owners:'event owner'.split(' '),
 versus_study_meta:'key value'.split(' '),
 group_bouts:'id summary updated'.split(' '),
 group_rounds:'id bout result created'.split(' '),
};
const quote=(name:string)=>'"'+name.replaceAll('"','""')+'"';
export function exportAnalytics(sourcePath:string,destination:string){
 const source=new DatabaseSync(sourcePath,{readOnly:true}),target=new DatabaseSync(destination);
 chmodSync(destination,0o600);
 try{
  source.exec('PRAGMA busy_timeout=5000; BEGIN');
  // Establish the read snapshot before recording its wall-clock upper bound.
  const latest=source.prepare('SELECT MAX(received) lastReceivedAt FROM research_events').get()?.lastReceivedAt??null;
  const snapshotAt=Date.now(),counts:Record<string,number>={},missing:string[]=[];
  target.exec('BEGIN');
  for(const [table,allowed] of Object.entries(ANALYTICS_TABLES)){
   const columns=source.prepare('PRAGMA table_info('+quote(table)+')').all() as {name:string,type:string}[];
   if(!columns.length){missing.push(table);continue;}
   // Fail closed on schema drift; do not silently give an incomplete, misleading table.
   if(allowed.some(name=>!columns.some(c=>c.name===name)))throw Error('Analytics schema changed');
   const names=allowed.map(quote).join(',');
   target.exec('CREATE TABLE '+quote(table)+'('+allowed.map(name=>quote(name)+' '+(columns.find(c=>c.name===name)!.type==='INTEGER'?'INTEGER':columns.find(c=>c.name===name)!.type==='REAL'?'REAL':'TEXT')).join(',')+')');
   const insert=target.prepare('INSERT INTO '+quote(table)+' VALUES('+allowed.map(()=>'?').join(',')+')');let n=0;
   for(const row of source.prepare('SELECT '+names+' FROM '+quote(table)).iterate()){
    insert.run(...allowed.map(name=>row[name]));n++;
   }
   counts[table]=n;
  }
  // Guest results are needed to verify completions in all solo modes. Exclude live tickets/seeds.
  target.exec('CREATE TABLE guest_results(id TEXT,owner TEXT,mode TEXT,started INTEGER,rules TEXT,ranked INTEGER,result TEXT,claimed_user TEXT)');
  const guestInsert=target.prepare('INSERT INTO guest_results VALUES(?,?,?,?,?,?,?,?)');let guestCount=0;
  for(const r of source.prepare('SELECT id,owner,mode,started,rules,ranked,result,claimed_user FROM guest_tickets WHERE result IS NOT NULL').iterate()){
   guestInsert.run(r.id,r.owner,r.mode,r.started,r.rules,r.ranked,r.result,r.claimed_user);guestCount++;
  }
  counts.guest_results=guestCount;
  target.exec('CREATE INDEX analytics_visitor ON research_events(visitor,occurred); CREATE INDEX analytics_play ON research_events(visitor,play,type); CREATE INDEX analytics_received ON research_events(received);');
  const manifest={version:'analytics-v1',snapshotAt,lastReceivedAt:latest,counts,missing,scope:'analytics:read',notes:'Telemetry and gameplay only; no account credentials/contact tables/live room state. Free-text feedback may contain personal information. This is an analysis export, not a restorable backup.'};
  target.exec('CREATE TABLE analytics_manifest(json TEXT NOT NULL)');target.prepare('INSERT INTO analytics_manifest VALUES(?)').run(JSON.stringify(manifest));
  target.exec('COMMIT');source.exec('COMMIT');
  if(target.prepare('PRAGMA quick_check').get()?.quick_check!=='ok')throw Error('Analytics integrity failed');
  return manifest;
 }finally{try{source.close();}finally{target.close();}}
}
