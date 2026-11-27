import {cleanUpdateLaunch} from '../src/engine/updateLaunch';
import {channelReport} from './channelReport';
import {initHandoffMeasure} from './handoffMeasure';
import {INVITE_ACTIONS,INVITE_ERRORS} from '../src/engine/channelTracking';
import {HOMESCREEN_ACTIONS} from '../src/engine/homescreen';
import {IN_APP_BROWSERS,ESCAPE_ACTIONS} from '../src/engine/escapeFlow';
import { cleanSprintResultMeasure } from '../src/engine/sprintResultTracking';
import {libraryReport} from './libraryReport';
import {reportEvents} from './reportEvents';
import {cleanLibraryMeasure} from '../src/engine/libraryMeasure';
const researchSite=()=>process.env.APP_ENV==='staging'?(process.env.STAGING_PUBLIC_URL||(process.env.RAILWAY_PUBLIC_DOMAIN?'https://'+process.env.RAILWAY_PUBLIC_DOMAIN:'http://localhost:'+(process.env.PORT??4318))):'https://nham-nhanh.vercel.app';
import {practiceReport} from './practiceReport';
import {cleanPracticeMeasure} from '../src/engine/practiceMeasure';
import {towerReport} from './towerReport';
import {resolveVersusOwner as resolveStudyOwner} from './versusHistory';
import {pairStudyReport} from './versusPairReport';
import {versusMetrics} from './versusMetrics';
import {isMasteryVersion} from '../src/engine/sprintMastery';
import {activateMastery,initSprintMastery} from './sprintMastery';
import {sprintMasteryReport} from './sprintMasteryReport';
import {groupSessionReport} from './groupSessionReport';
import {initReturnSurvey,returnSurveyReport} from './returnSurvey';
import {retentionMotives} from './retentionMotives';
import {ACTIVATION_VERSION} from '../src/engine/activation';
import {activationReport} from './activationReport';
import { engagementReport, type EngagementFilter } from './engagementReport';
import { ENGAGEMENT_EVENTS, ENGAGEMENT_VERSION, APP_VERSION, APP_NATIVE_RELEASE } from '../src/engine/engagement';
import { feelReport } from './feelReport';
import { COMBO_STEPS, FEEL_VERSION } from '../src/engine/feel';
import type { DatabaseSync } from 'node:sqlite';
import { randomBytes } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { TRACKING_VERSION, vietnamDay } from '../src/engine/research';
import { initSurvey, surveyFeedbackReport } from './survey';
export { surveyState, surveyAction } from './survey';
const hex = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{32}$/.test(v);
const code = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9_-]{3,40}$/.test(v);
const text = (v: unknown, max = 120) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const number = (v: unknown, max: number) => Number.isFinite(v) && (v as number) >= 0 && (v as number) <= max ? Math.round(v as number) : null;
const modes = ['zen', 'blitz', 'sprint', 'versus', 'group'];
const types = ['visit', 'start', 'finish', 'quit', 'heartbeat', 'room_create', 'room_join', 'share', 'session_end', 'interaction', 'first_input', 'combo_reach',...ENGAGEMENT_EVENTS];
function towerMeta(q:any){
 if(!q||!Number.isSafeInteger(q.floor)||q.floor<1||q.floor>1000000||!Number.isInteger(q.slot)||q.slot<1||q.slot>9||!Number.isSafeInteger(q.attempt)||q.attempt<0||q.attempt>1000||!Number.isInteger(q.band)||q.band<0||q.band>7||!Number.isFinite(q.budgetMs)||q.budgetMs<1000||q.budgetMs>120000||typeof q.profile!=='string'||!/^[-a-z0-9]{1,30}$/.test(q.profile))return undefined;
 return {...(typeof q.variant==='string'&&/^[a-f0-9]{8}$/.test(q.variant)?{variant:q.variant}:{}),floor:q.floor,slot:q.slot,attempt:q.attempt,band:q.band,budgetMs:Math.round(q.budgetMs),profile:q.profile,task:text(q.task,20),role:text(q.role,15),features:text(q.features,220)};
}
export function initResearch(db: DatabaseSync) {
  initHandoffMeasure(db);
  initSprintMastery(db);
  db.exec(`
  CREATE TABLE IF NOT EXISTS research_events(
   event TEXT PRIMARY KEY, visitor TEXT NOT NULL, user_id TEXT, session TEXT NOT NULL,
   play TEXT, type TEXT NOT NULL, mode TEXT, occurred INTEGER NOT NULL, received INTEGER NOT NULL,
   version TEXT NOT NULL, source TEXT NOT NULL, device TEXT, data TEXT NOT NULL);
  CREATE INDEX IF NOT EXISTS research_visitor ON research_events(visitor,occurred);
  CREATE INDEX IF NOT EXISTS research_play ON research_events(visitor,play,type);
  CREATE UNIQUE INDEX IF NOT EXISTS research_play_terminal ON research_events(visitor,play)
   WHERE play IS NOT NULL AND type IN ('finish','quit');
  CREATE UNIQUE INDEX IF NOT EXISTS research_play_start ON research_events(visitor,play) WHERE type='start';
  CREATE UNIQUE INDEX IF NOT EXISTS research_first_input ON research_events(visitor,play) WHERE type='first_input';
  CREATE UNIQUE INDEX IF NOT EXISTS research_interaction ON research_events(visitor,session) WHERE type='interaction';
  CREATE UNIQUE INDEX IF NOT EXISTS research_engagement_once ON research_events(visitor,play,type) WHERE play IS NOT NULL AND type IN ('play_ready','first_submit','result_view');
  CREATE TABLE IF NOT EXISTS research_links(code TEXT PRIMARY KEY, community TEXT NOT NULL,
   kind TEXT NOT NULL, message TEXT NOT NULL, campaign TEXT NOT NULL, post_url TEXT NOT NULL, created INTEGER NOT NULL,
   destination TEXT NOT NULL DEFAULT 'menu' CHECK(destination IN ('menu','sprint')), distributed_at INTEGER);
  CREATE TABLE IF NOT EXISTS research_arrivals(id TEXT PRIMARY KEY, code TEXT NOT NULL, created INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS research_arrival_code ON research_arrivals(code,created);
  CREATE TABLE IF NOT EXISTS research_surveys(visitor TEXT NOT NULL, version TEXT NOT NULL, user_id TEXT,
   seen_count INTEGER NOT NULL DEFAULT 0, last_day TEXT, last_session TEXT, submitted INTEGER,
   age TEXT, motive TEXT, PRIMARY KEY(visitor,version));
  CREATE TABLE IF NOT EXISTS research_flags(identity TEXT PRIMARY KEY, is_test INTEGER NOT NULL DEFAULT 0,
   note TEXT NOT NULL DEFAULT '', updated INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS research_feedback(id TEXT PRIMARY KEY, visitor TEXT NOT NULL, user_id TEXT,
   session TEXT NOT NULL, mode TEXT, message TEXT NOT NULL, created INTEGER NOT NULL);
 `);
  initSurvey(db);
  initReturnSurvey(db);
  // Link đã phát hành tiếp tục về màn chính; chỉ link mới chọn Nước Rút.
  const columns = db.prepare('PRAGMA table_info(research_links)').all() as { name: string }[];
  if (!columns.some(c => c.name === 'destination'))
    db.exec("ALTER TABLE research_links ADD COLUMN destination TEXT NOT NULL DEFAULT 'menu' CHECK(destination IN ('menu','sprint'))");
  if (!columns.some(c => c.name === 'distributed_at')) db.exec('ALTER TABLE research_links ADD COLUMN distributed_at INTEGER');
  if (!columns.some(c => c.name === 'note')) db.exec("ALTER TABLE research_links ADD COLUMN note TEXT NOT NULL DEFAULT ''");
}
/** Chống trùng khi gửi lại sau mất mạng; bảng cũ vẫn nhận sự kiện để báo cáo trước đây hoạt động. */
export function ingestEvents(db: DatabaseSync, input: unknown, user: string | null, now = Date.now(), guestOwner:string|null=null) {
  if (!Array.isArray(input) || input.length > 40)
    throw new Error('Sự kiện không hợp lệ.');
  const insert = db.prepare('INSERT OR IGNORE INTO research_events VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)');
  const studyEnabled=!!db.prepare("SELECT 1 FROM sqlite_master WHERE name='versus_study_event_owners'").get();
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const e of input) {
      if (!e || !hex(e.event) || !hex(e.visitor) || !hex(e.session) || (e.play != null && !hex(e.play)) ||
        !types.includes(e.type) || (e.mode != null && !modes.includes(e.mode)) || e.version !== TRACKING_VERSION ||
        !Number.isInteger(e.occurred) || e.occurred < now - 7 * 86400000 || e.occurred > now + 60000 ||
        (['start', 'finish', 'quit', 'heartbeat', 'first_input', 'combo_reach','play_ready','first_submit','page_exit'].includes(e.type) && (!e.play || !e.mode)))
        throw new Error('Sự kiện không hợp lệ.');
      const source: Record<string, string> = {};
      for (const key of ['link', 'arrival', 'source', 'medium', 'campaign', 'content']) {
        const value = text(e.source?.[key]);
        if (value)
          source[key] = value;
      }
      if (source.link && (!code(source.link) || !db.prepare('SELECT 1 FROM research_links WHERE code=?').get(source.link)))
        delete source.link;
      if (source.arrival && (!hex(source.arrival) || !db.prepare('SELECT 1 FROM research_arrivals WHERE id=? AND code=?').get(source.arrival, source.link ?? '')))
        delete source.arrival;
      const data: Record<string, any> = {};
      for (const key of ['ms', 'activeMs', 'score', 'correct', 'floor', 'level', 'wrong'])
        data[key] = number(e.data?.[key], key.includes('Ms') || key === 'ms' ? 6 * 3600000 : 10000000);
      for (const key of ['egg67','egg67Discarded','egg67SinceMs','combo','maxCombo','breaks','maxLostCombo','errors','firstErrorAt','answeredAfterError'])
        if (e.data?.[key] != null) data[key] = number(e.data[key],key==='firstErrorAt'||key==='egg67SinceMs'?6*3600000:100000);
      if(e.data?.schema===ENGAGEMENT_VERSION){
        data.schema=ENGAGEMENT_VERSION;
        if(e.type==='prompt_suppressed'&&['escape_prompt','homescreen_sheet','return_survey','survey_a'].includes(e.data.promptSuppressed)&&
          ['budget','escape_arrival','standalone_first','invite_same_screen','seen_today_source'].includes(e.data.suppressReason)){
          data.promptSuppressed=e.data.promptSuppressed;
          data.suppressReason=e.data.suppressReason;
        }
        if(e.type==='escape_flow'&&e.data.action==='prompt_shown'&&e.data.promptAutomatic===1)data.promptAutomatic=1;
        if(e.data.inApp===null)data.inApp=null;
        const practice=cleanPracticeMeasure(e.data.practice);if(practice)data.practice=practice;
        const library=cleanLibraryMeasure(e.data.library);if(library)data.library=library;
        if(e.data.versusMeasure==='versus-combat-v1'){
          data.versusMeasure=e.data.versusMeasure;
          if(['control','combat','legacy','unassigned','preview'].includes(e.data.versusArm))data.versusArm=e.data.versusArm;
          if(typeof e.data.versusMatch==='string'&&/^[a-f0-9-]{36}$/.test(e.data.versusMatch))data.versusMatch=e.data.versusMatch;
          for(const key of ['versusHp','versusDamage','versusSelfDamage','versusHealed','versusDangerMs','versusEscapes','versusDeficit'])if(number(e.data[key],key==='versusDangerMs'?6*3600000:10000000)!==null)data[key]=number(e.data[key],key==='versusDangerMs'?6*3600000:10000000);
        }
        if(e.data.groupMeasure==='group-session-v1'){
          data.groupMeasure=e.data.groupMeasure;
          if(e.data.groupThroneVersion==='group-throne-v1')data.groupThroneVersion=e.data.groupThroneVersion;
          if(typeof e.data.groupFinal==='string'&&/^[a-f0-9]{32}:final$/.test(e.data.groupFinal))data.groupFinal=e.data.groupFinal;
          if(['invite_copy_failed','invite_landing_view','invite_landing_join','invite_landing_create','invite_landing_closed','safari_note_shown','safari_note_open','safari_note_copy','safari_note_later','invite_open','invite_copy','invite_share','invite_shared','invite_cancel','invite_failed','join_attempt','joined','watch','queue','sit_out','ready','unready','reconnect','resumed','reconnect_failed','result','details','archive','reset_vote','reset','close_vote','close_cancel','finalized','throne_seen','throne_impact','throne_skip','throne_share','throne_share_success','throne_share_cancel','throne_share_failed','throne_share_download','throne_share_opened'].includes(e.data.groupAction))data.groupAction=e.data.groupAction;
          if(hex(e.data.groupSession))data.groupSession=e.data.groupSession;
          if(typeof e.data.groupRound==='string'&&/^[a-f0-9]{32}:\d{10,16}$/.test(e.data.groupRound))data.groupRound=e.data.groupRound;
          for(const k of ['groupRoundNo','groupPlace','groupAward','groupTotal','groupParticipants'])if(number(e.data[k],10000000)!==null)data[k]=number(e.data[k],10000000);
          if(typeof e.data.groupCopy==='string'&&/^[a-z_]+(?::\d+)?$/.test(e.data.groupCopy)&&e.data.groupCopy.length<40)data.groupCopy=e.data.groupCopy;
          if(['participant','spectator'].includes(e.data.groupView))data.groupView=e.data.groupView;
        }
        if(isMasteryVersion(e.data.masteryVersion)){data.masteryVersion=e.data.masteryVersion;if(hex(e.data.masteryTicket))data.masteryTicket=e.data.masteryTicket;for(const k of ['sprintTier','masteryPasses','masteryCompleted'])if(Number.isInteger(e.data[k])&&e.data[k]>=0&&e.data[k]<=(k==='sprintTier'?5:3))data[k]=e.data[k];}
        if(e.data.masteryMeasure==='mastery-measure-v1'){
          data.masteryMeasure=e.data.masteryMeasure;
          db.prepare("INSERT INTO sprint_mastery_meta(key,value) VALUES('measure:client:mastery-measure-v1',?) ON CONFLICT DO NOTHING").run(String(e.occurred));
          for(const k of ['masteryPassesBefore','masteryPassesAfter','masteryTierBefore','masteryTierAfter'])if(Number.isInteger(e.data[k])&&e.data[k]>=0&&e.data[k]<=(k.includes('Tier')?5:3))data[k]=e.data[k];
          for(const k of ['masteryVerified','masteryPassed','masteryPromoted','masteryCompletedBefore'])if(e.data[k]===0||e.data[k]===1)data[k]=e.data[k];
          if(Number.isSafeInteger(e.data.masteryFinishedAt)&&e.data.masteryFinishedAt>0&&e.data.masteryFinishedAt<=now+60000)data.masteryFinishedAt=e.data.masteryFinishedAt;
        }
        if(e.data.playTimeMeasure==='play-time-v1'&&number(e.data.inputActiveMs,6*3600000)!==null){data.playTimeMeasure=e.data.playTimeMeasure;data.inputActiveMs=Math.min(e.data.inputActiveMs,data.activeMs??0);}
        for(const k of ['skipped','penalty'])if(e.data[k]!=null)data[k]=number(e.data[k],100000000);
        const allowed:Record<string,string[]>={installPlatform:['ios','android','other'],escapeMethod:['auto','prompt'],browserContext:['inapp-ios','inapp-android','safari','chrome-android','standalone','other'],hsRounds:['0','1','2','3-4','5+'],skipReason:['from_app','prompted','closed'],guideStage:['loading','ready','error','payload'],hintReason:['hidden','blur','tap','timeout'],pairTotal:['0','1','2-4','5-9','10+'],joinVia:['link','code'],inviteError:[...INVITE_ERRORS],homescreenRules:['v2'],displayMode:['browser','standalone'],guideKind:['ios18','ios26','generic','android'],source:['card','sheet','account'],restoreReason:['used','expired','missing','network','payload','storage'],inApp:[...IN_APP_BROWSERS],sourceInApp:[...IN_APP_BROWSERS],escapeAction:[...ESCAPE_ACTIONS],authDefault:['register','login'],authFrom:['register','login'],authReason:['button','email_taken','login_failed'],authField:['identifier','name','email','password','phone'],authRule:['required','spaces','diacritics','characters','min_length','max_length','email_at','email_domain','phone_format'],authChoice:['forgot','register'],inviteSurface:['ticket','card','slot','desktop_panel','qr_modal'],inviteKind:['link','code','message'],noteSurface:['lobby','result'],app:[APP_VERSION,APP_NATIVE_RELEASE,'2026-11-04-app-1.0.1','2026-11-04-result-prompt-budget-v1','2026-11-03-homescreen-v2','2026-11-02-homescreen-v1','2026-11-02-auth-flow-v1','2026-11-02-inapp-escape-v1','2026-11-01-sprint-leaderboard-v1','2026-11-01-solo-results-v1','2026-10-31-sixseven-web-v1','2026-10-31-sprint-result','2026-10-27-library-measure-v1','2026-10-20-practice-measure-v1','2026-10-20-practice-v1','2026-10-19-tower-measure-v2','2026-10-19-tower-contract','2026-10-17-sprint-direct-entry','2026-10-16-group-throne','2026-10-16-shared-question-size','2026-10-16-versus-pairs','2026-10-16-versus-feedback','2026-10-16-versus-combat','2026-10-16-group-session','2026-10-16-release-hardening','2026-10-16-mastery-measure','2026-10-16-unique-questions','2026-10-16-mastery-v3','2026-10-16-mastery-v2','2026-10-16-solo-restart','2026-10-16-sprint-mastery','2026-10-15-return-survey','2026-10-15-keyboard-discovery','2026-10-15-dual-recovery','2026-10-15-manual-recovery','2026-10-15-activation','2026-10-14-versus-results','2026-10-14-color-tiers','2026-10-14-gold-chime','2026-10-14-mobile-combo','2026-10-14-engagement-layout'],browser:['safari','chrome','firefox','edge','native','other'],auth:['account','guest'],layout:['calculator','phone'],
          recordScope:['all_rules','mastery'],resultCopy:['draw','combat-comeback','combat-close','combat-dominant','combat-win','current','cancelled','leave','disconnect','catching-up','comeback','tied','reversal','lead-1','lead-2','lead-3','lead-4','lead-5-9','lead-10'],resultCause:['finish','leave','disconnect','cancelled'],
          screen:['practice','sprint-ready','menu','entry','game','result','account','password-reset','leaderboard','versus','group','challenge'],origin:['practice','sprint-ready','menu','entry','game','result','account','leaderboard','versus','group','challenge'],entry:['manual','automatic','restart'],
          action:['safari_note_shown','safari_note_open','safari_note_copy','safari_note_later',...INVITE_ACTIONS,...HOMESCREEN_ACTIONS,...ESCAPE_ACTIONS,'open','switch','validation','login_failed_choice','resend','zalo_copy','account_prompt','share_up','share_detail','practice','review','login','register','restore','session','forgot','reset','mail','support','retry','menu','account','leave','ready','leaderboard'],status:['shown','click','later','mail_unavailable','open','attempt','success','accepted','guest','expired','credentials','rate_limited','server','invalid','network','runtime','provider_accepted','failed','unavailable','received'],lastOutcome:['correct','wrong','skip','timeout']};
        for(const key of ['fromApp','remembered','hasUsername','hasNote','hasPhone'])if(e.data[key]===0||e.data[key]===1)data[key]=e.data[key];
        for(const key of ['escapeCompleted','escapePb','escapeElapsedMs'])if(Number.isFinite(e.data[key])&&e.data[key]>=0&&e.data[key]<=1e12)data[key]=e.data[key];
        for(const [key,values] of Object.entries(allowed))if(values.includes(e.data[key]))data[key]=e.data[key];
        if(e.type==='visit'&&e.data.browser==='native'&&typeof e.data.fontScale==='number'&&Number.isFinite(e.data.fontScale)&&e.data.fontScale>=.5&&e.data.fontScale<=5)data.fontScale=Math.round(e.data.fontScale*100)/100;
        if(e.type==='visit'&&e.data.browser==='native')Object.assign(data,cleanUpdateLaunch(e.data));
        if(e.data.activation===ACTIVATION_VERSION){
          data.activation=ACTIVATION_VERSION;
          for(const key of ['activationSession','activationFirstSession','pageId'])if(hex(e.data[key]))data[key]=e.data[key];
          for(const key of ['activationFirstAt','activationActiveAt'])if(Number.isSafeInteger(e.data[key])&&e.data[key]>0&&e.data[key]<=e.occurred)data[key]=e.data[key];
          if(Number.isSafeInteger(e.data.activationSeq)&&e.data.activationSeq>0&&e.data.activationSeq<=1000000000)data.activationSeq=e.data.activationSeq;
          if(e.data.activationEligible===0||e.data.activationEligible===1)data.activationEligible=e.data.activationEligible;
          if(['persistent','memory'].includes(e.data.activationStorage))data.activationStorage=e.data.activationStorage;
          if(['trusted','accepted_input','native_input'].includes(e.data.interactionEvidence))data.interactionEvidence=e.data.interactionEvidence;
          if(['first','improved','none'].includes(e.data.recordStatus))data.recordStatus=e.data.recordStatus;
        }
        if(e.type==='result_view'&&['sprint','blitz','zen'].includes(e.mode))Object.assign(data,cleanSprintResultMeasure(e.data));
        if(e.data.resultWon===0||e.data.resultWon===1)data.resultWon=e.data.resultWon;
        if(Number.isInteger(e.data.h2hGap)&&Math.abs(e.data.h2hGap)<=1000000)data.h2hGap=e.data.h2hGap;
        for(const key of ['recordBefore','resultValue','firstInputMs','firstSubmitMs','acceptedInputs','staleInputs','duplicatePointers','questionNo','questionLevel','wrongStreak'])if(e.data[key]!=null)data[key]=number(e.data[key],['recordBefore','resultValue'].includes(key)?100000000:key.endsWith('Ms')?6*3600000:1000000);
        if(typeof e.data.questionD==='number'&&Number.isFinite(e.data.questionD)&&e.data.questionD>=0&&e.data.questionD<=100)data.questionD=e.data.questionD;
        if(typeof e.data.skill==='string'&&/^[A-Za-z0-9_-]{1,24}$/.test(e.data.skill))data.skill=e.data.skill;
        if(hex(e.data.previousPlay))data.previousPlay=e.data.previousPlay;
        if(Array.isArray(e.data.questions))data.questions=e.data.questions.slice(0,40).filter((q:any)=>q&&number(q.n,1000000)!==null&&number(q.ms,6*3600000)!==null&&['correct','wrong','skip','timeout'].includes(q.outcome)).map((q:any)=>({...((['tower-measure-v1','tower-measure-v2'].includes(e.data.towerMeasure)&&towerMeta(q.tower))?{tower:towerMeta(q.tower)}:{}),...((e.data.towerMeasure==='tower-measure-v2'&&Number.isSafeInteger(q.observedAt)&&q.observedAt>0&&q.observedAt<=e.occurred&&q.observedAt>=e.occurred-7*86400000)?{observedAt:q.observedAt}:{}),n:number(q.n,1000000),ms:number(q.ms,6*3600000),outcome:q.outcome,...(typeof q.skill==='string'&&/^[A-Za-z0-9_-]{1,24}$/.test(q.skill)?{skill:q.skill}:{}),...(number(q.level,100)!==null?{level:number(q.level,100)}:{}),...(typeof q.d==='number'&&Number.isFinite(q.d)&&q.d>=0&&q.d<=100?{d:q.d}:{})}));
      }
      if(e.data?.schema===ENGAGEMENT_VERSION&&['tower-measure-v1','tower-measure-v2'].includes(e.data.towerMeasure)){
       data.towerMeasure=e.data.towerMeasure;
       if(['queued','attempt','confirmed','pending','rejected','local'].includes(e.data.towerSaveState))data.towerSaveState=e.data.towerSaveState;
       if(['queue','local','chunk','finish'].includes(e.data.towerSaveStage))data.towerSaveStage=e.data.towerSaveStage;
       if(Number.isInteger(e.data.towerSaveCode)&&e.data.towerSaveCode>=0&&e.data.towerSaveCode<=599)data.towerSaveCode=e.data.towerSaveCode;
       if(e.data.towerSaveRanked===0||e.data.towerSaveRanked===1)data.towerSaveRanked=e.data.towerSaveRanked;
       data.towerContent=text(e.data.towerContent,40);
       if(['hearts','manual'].includes(e.data.towerEnd))data.towerEnd=e.data.towerEnd;
       const current=towerMeta(e.data.towerCurrent);if(current)data.towerCurrent=current;
       if(Array.isArray(e.data.towerPresented))data.towerPresented=e.data.towerPresented.slice(0,40).map(towerMeta).filter(Boolean);
      }
      if (e.data?.feel === FEEL_VERSION) data.feel = FEEL_VERSION;
      if (e.type === 'combo_reach' && !COMBO_STEPS.some(step=>step===data.combo)) throw new Error('Mốc combo không hợp lệ.');
      if (typeof data.activeMs === 'number' && typeof data.ms === 'number')
        data.activeMs = Math.min(data.activeMs, data.ms);
      if (e.data?.reason)
        data.reason = text(e.data.reason);
      if (e.data?.match)
        data.match = text(e.data.match);
      if (e.data?.rules)
        data.rules = text(e.data.rules);
      // Không gắn sự kiện khách trong hàng đợi vào tài khoản vừa đăng nhập sau đó.
      const owner = e.account === user ? user : null;
      const changed = insert.run(e.event, e.visitor, owner, e.session, e.play ?? null, e.type, e.mode ?? null, e.occurred, now, TRACKING_VERSION, JSON.stringify(source), e.device === 'mobile' ? 'mobile' : 'desktop', JSON.stringify(data)).changes;
      if(changed&&studyEnabled){
        // Tài khoản đã có user_id xác minh trên research_events; chỉ khách cần mapping bổ sung.
        const measuredOwner=!user&&e.account==null&&guestOwner?'g:'+guestOwner:null;
        if(measuredOwner)db.prepare('INSERT OR IGNORE INTO versus_study_event_owners VALUES(?,?)').run(e.event,resolveStudyOwner(db,measuredOwner));
      }
      if(changed&&e.type==='start'&&data.masteryTicket){try{activateMastery(db,data.masteryTicket,user?'u:'+user:'g:'+(guestOwner??''),e.occurred);}catch{/* Không nhận ticket khác chủ; sự kiện đo không mở bậc. */}}
      if (changed && ['visit', 'start', 'finish', 'quit'].includes(e.type))
        db.prepare('INSERT INTO events(visitor,user_id,type,mode,created,device,ms,score,correct,floor,level,wrong) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').run(e.visitor, owner, e.type, e.mode ?? null, e.occurred, e.device ?? null, data.ms as number | null, data.score as number | null, data.correct as number | null, data.floor as number | null, data.level as number | null, data.wrong as number | null);
    }
    db.exec('COMMIT');
  }
  catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  if(process.env.APP_ENV==='staging')try{
    // Read back only this acknowledged batch. Log safe enum/count aggregates for staging QA;
    // never event/visitor IDs, raw payloads, codes, links or player names.
    const rows=db.prepare('SELECT type,data FROM research_events WHERE event IN ('+input.map(()=>'?').join(',')+')').all(...input.map(e=>e.event));
    const counts=new Map<string,number>();
    for(const r of rows)if(['homescreen_flow','escape_flow','versus_invite','room_join','room_view'].includes(String(r.type))){
      const d=JSON.parse(String(r.data)),fields:Record<string,unknown>={type:r.type};
      for(const key of ['action','fromApp','browserContext','hsRounds','joinVia','pairTotal','inviteError'])if(d[key]!==undefined)fields[key]=d[key];
      const key=JSON.stringify(fields);counts.set(key,(counts.get(key)??0)+1);
    }
    if(counts.size)console.info('channel_tracking_staging_db '+JSON.stringify([...counts].map(([fields,events])=>({...JSON.parse(fields),events}))));
  }catch{/* Diagnostic read-back never changes the accepted transaction. */}
  return { ok: true };
}
export function saveFeedback(db: DatabaseSync, b: any, user: string | null) {
  if (!hex(b.id) || !hex(b.visitor) || !hex(b.session) || !text(b.message, 1000) || (b.mode != null && !modes.includes(b.mode)))
    throw new Error('Góp ý không hợp lệ.');
  db.prepare('INSERT OR IGNORE INTO research_feedback VALUES(?,?,?,?,?,?,?)').run(b.id, b.visitor, user, b.session, b.mode ?? null, text(b.message, 1000), Date.now());
  return { ok: true };
}
/** Ghi yêu cầu tới link, không lưu IP hay suy đoán danh tính người bấm. */
export function redirectLink(db: DatabaseSync | null, req: IncomingMessage, res: ServerResponse): boolean {
  const url = new URL(req.url ?? '/', 'http://server');
  const native=url.pathname.startsWith('/api/link-entry/');
  if (!native&&!url.pathname.startsWith('/r/'))
    return false;
  const key = url.pathname.slice(native?16:3);
  res.setHeader('Cache-Control', 'no-store');
  const link = db && code(key) ? db.prepare('SELECT destination FROM research_links WHERE code=?').get(key) as { destination: string } | undefined : undefined;
  if (!db || !link) {
    res.writeHead(404,{'Content-Type':native?'application/json; charset=utf-8':'text/plain; charset=utf-8'});
    res.end(native?JSON.stringify({error:'Link không tồn tại.'}):'Link không tồn tại.');
    return true;
  }
  const arrival = randomBytes(16).toString('hex');
  // HEAD từ công cụ xem trước không được ghi như một lần bấm GET.
  if (req.method === 'GET')
    db.prepare('INSERT INTO research_arrivals VALUES(?,?,?)').run(arrival, key, Date.now());
  else if (req.method !== 'HEAD') {
    res.writeHead(405);
    res.end();
    return true;
  }
  const target = new URL(researchSite());
  target.searchParams.set('ref', key);
  if (link.destination === 'sprint') target.searchParams.set('mode', 'sprint');
  if (req.method === 'GET')
    target.searchParams.set('arrival', arrival);
  if(native){res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify({search:target.search}));return true;}
  res.writeHead(302, { Location: target.toString() });
  res.end();
  return true;
}
function distributionTime(value: unknown) {
  if (value == null) return null;
  if (!Number.isSafeInteger(value) || (value as number) < 0 || (value as number) > Date.parse('9999-12-31T23:59:59+07:00'))
    throw new Error('Mốc distribute chưa đúng định dạng.');
  return value as number;
}
/** Đổi mốc quan sát, giữ nguyên mọi sự kiện và điểm đến của link. */
export function setLinkDistribution(db: DatabaseSync, b: any) {
  if (!code(b.code)) throw new Error('Mã link không hợp lệ.');
  const at = distributionTime(b.distributed_at);
  if (!db.prepare('UPDATE research_links SET distributed_at=? WHERE code=?').run(at,b.code).changes)
    throw new Error('Link không tồn tại.');
  return { ok: true };
}
function linkPost(value:unknown){
  if(value==null)return '';
  if(typeof value!=='string'||value.trim().length>500)throw Error('Link bài đăng tối đa 500 ký tự.');
  const post=value.trim();if(!post)return '';
  try{const url=new URL(post);if(!['http:','https:'].includes(url.protocol)||!url.hostname||url.username||url.password||/[\s\u0000-\u001f]/.test(post))throw Error();}
  catch{throw Error('Link bài đăng cần là địa chỉ http:// hoặc https:// hợp lệ.');}
  return post;
}
function linkNote(value:unknown){
  if(value==null)return '';
  if(typeof value!=='string'||value.trim().length>2000)throw Error('Ghi chú tối đa 2.000 ký tự.');
  return value.trim();
}
/** Chỉ sửa thông tin bài đăng; mã tracking và lịch sử vẫn giữ nguyên. */
export function setLinkDetails(db:DatabaseSync,b:any){
  if(!code(b?.code))throw Error('Mã link không hợp lệ.');
  if(typeof b.post_url!=='string'||typeof b.note!=='string')throw Error('Cần gửi đủ link bài đăng và ghi chú.');
  const post_url=linkPost(b.post_url),note=linkNote(b.note);
  if(!db.prepare('UPDATE research_links SET post_url=?,note=? WHERE code=?').run(post_url,note,b.code).changes)
    throw Error('Link không tồn tại.');
  return {ok:true,code:b.code,post_url,note};
}
export function createLink(db: DatabaseSync, b: any) {
  const key = text(b.code, 200).toLowerCase();
  if (!code(key)) throw new Error('Mã cần 3–40 chữ không dấu, số, _ hoặc -, không có khoảng trắng.');
  if (!text(b.community)) throw new Error('Bạn cần điền Tên group.');
  if (!['game', 'math', 'other'].includes(b.kind)) throw new Error('Chọn loại cộng đồng Game, Toán hoặc Khác.');
  if (!text(b.message)) throw new Error('Bạn cần điền Thông điệp.');
  const destination = b.destination ?? 'menu';
  if (!['menu','sprint'].includes(destination)) throw new Error('Chọn điểm đến Màn hình chính hoặc Nước Rút.');
  const post = linkPost(b.post_url),note=linkNote(b.note);
  const existing = db.prepare('SELECT * FROM research_links WHERE code=?').get(key) as any;
  const metadata = { community: text(b.community), kind: b.kind, message: text(b.message), campaign: text(b.campaign), post_url: post, note, destination, distributed_at: distributionTime(b.distributed_at) };
  if (existing) {
    // Gửi lại cùng yêu cầu sau mất mạng vẫn trả về link đã tạo, không tạo thêm mã nguồn.
    if (Object.entries(metadata).every(([field, value]) => existing[field] === value))
      return { ok: true, reused: true, url: researchSite()+'/r/' + key };
    throw new Error('Mã này đã dùng cho một bài khác. Chọn mã mới hoặc lấy link trong bảng Link để đăng.');
  }
  db.prepare('INSERT INTO research_links(code,community,kind,message,campaign,post_url,created,destination,distributed_at,note) VALUES(?,?,?,?,?,?,?,?,?,?)').run(key, metadata.community, metadata.kind, metadata.message, metadata.campaign, post, Date.now(), destination, metadata.distributed_at,note);
  return { ok: true, reused: false, url: researchSite()+'/r/' + key };
}
export function setResearchFlag(db: DatabaseSync, b: any) {
  if (!hex(b.identity))
    throw new Error('Mã thiết bị/tài khoản không hợp lệ.');
  db.prepare(`INSERT INTO research_flags VALUES(?,?,?,?) ON CONFLICT(identity) DO UPDATE SET is_test=excluded.is_test,note=excluded.note,updated=excluded.updated`)
    .run(b.identity, b.is_test ? 1 : 0, text(b.note, 1000), Date.now());
  return { ok: true };
}
const decode = (r: any) => ({ ...r, source: JSON.parse(r.source), data: JSON.parse(r.data) });
export function researchTimeline(db: DatabaseSync, visitor: string, before?:string) {
  if (!hex(visitor))
    throw new Error('Mã thiết bị không hợp lệ.');
  let cursor:{occurred:number;event:string}|null=null;
  if(before){try{cursor=JSON.parse(before);}catch{throw new Error('Mốc lịch sử không hợp lệ.');}
    if(!cursor||!Number.isSafeInteger(cursor.occurred)||cursor.occurred<0||typeof cursor.event!=='string'||cursor.event.length>200)throw new Error('Mốc lịch sử không hợp lệ.');}
  const rows=db.prepare('SELECT * FROM research_events WHERE visitor=? AND (occurred<? OR (occurred=? AND event<?)) ORDER BY occurred DESC,event DESC LIMIT 501')
    .all(visitor,cursor?.occurred??Number.MAX_SAFE_INTEGER,cursor?.occurred??Number.MAX_SAFE_INTEGER,cursor?.event??'') as any[];
  const page=rows.slice(0,500),last=page.at(-1);
  return { events:page.map(decode),nextCursor:rows.length>500?JSON.stringify({occurred:last.occurred,event:last.event}):null,
    feedback: db.prepare('SELECT * FROM research_feedback WHERE visitor=? ORDER BY created DESC').all(visitor),
    flag: db.prepare('SELECT * FROM research_flags WHERE identity=?').get(visitor) ?? null };
}
/** Báo cáo chỉ dùng phiên bản đo mới, loại thiết bị thử và mọi thiết bị từng gắn tài khoản thử. */
export function* researchReportParts(db: DatabaseSync, since = 0, until = Date.now(), afterDistribution = false, options:EngagementFilter={}) {
  const {channelSince,channelUntil,...engagementFilters}=options;
  const measuredSince=channelSince&&Number.isFinite(Number(channelSince))?Math.min(until,Math.max(0,Number(channelSince))):since;
  const measuredUntil=channelUntil&&Number.isFinite(Number(channelUntil))?Math.max(measuredSince,Math.min(until,Number(channelUntil))):until;
  const excluded = new Set((db.prepare(`SELECT DISTINCT e.visitor FROM research_flags f CROSS JOIN research_events e
  ON (f.identity=e.visitor OR f.identity=e.user_id) WHERE f.is_test=1`).all() as any[]).map(r => r.visitor));
  // Giữ metadata lịch sử; JSON payload được đọc qua cache có giới hạn.
  const events: any[] = [];
  for (const event of reportEvents(db,until)) events.push(event);
  const profiles = db.prepare('SELECT * FROM research_surveys WHERE submitted IS NOT NULL AND submitted<=?').all(until) as any[];
  const profilesByVisitor=new Map<string,number[]>(),profilesByAccount=new Map<string,number[]>();
  const addProfile=(index:Map<string,number[]>,key:string,row:number)=>{
    const rows=index.get(key);
    if(rows)rows.push(row);else index.set(key,[row]);
  };
  profiles.forEach((row,index)=>{
    addProfile(profilesByVisitor,row.visitor,index);
    if(row.user_id)addProfile(profilesByAccount,row.user_id,index);
  });
  const flags = db.prepare('SELECT * FROM research_flags').all() as any[];
  const people = new Map<string, any>();
  for (const e of events) {
    if (excluded.has(e.visitor))
      continue;
    let p = people.get(e.visitor);
    if (!p) {
      p = { visitor: e.visitor, first: e.occurred, source: {}, visits: 0, plays: new Map(), users: new Set(), events: [], days: new Set(), profile: null };
      people.set(e.visitor, p);
    }
    p.events.push(e);
    if (e.user_id)
      p.users.add(e.user_id);
    if (e.type === 'visit') {
      if (!p.visits)
        p.source = e.source;
      p.visits++;
    }
    if (e.play) {
      let play = p.plays.get(e.play);
      if (!play) {
        play = { id: e.play, mode: e.mode, start: null, finish: null, quit: null, activeMs: 0, ms: 0 };
        p.plays.set(e.play, play);
      }
      if (e.type === 'start') {
        play.start = e.occurred;
        p.days.add(vietnamDay(e.occurred));
      }
      if (e.type === 'finish')
        play.finish = e.occurred;
      if (e.type === 'quit')
        play.quit = e.occurred;
      const data=e.data;
      play.activeMs = Math.max(play.activeMs, data.activeMs ?? 0);
      play.ms = Math.max(play.ms, data.ms ?? 0);
    }
  }
  const cohort = [...people.values()].filter(p => p.first >= since && p.first <= until);
  for (const p of cohort) {
    const matchedRows=new Set(profilesByVisitor.get(p.visitor));
    for(const user of p.users)for(const row of profilesByAccount.get(user)??[])matchedRows.add(row);
    const matched=[...matchedRows].sort((a,b)=>profiles[b].submitted-profiles[a].submitted||a-b).map(index=>profiles[index]);
    p.profile = matched.length ? { ...matched[0], age: matched.find(r => r.age)?.age ?? null, motive: matched.find(r => r.motive)?.motive ?? null } : null;
    p.plays = [...p.plays.values()].filter((r: any) => r.start !== null).sort((a: any, b: any) => a.start - b.start);
    p.starts = p.plays.length;
    p.finishes = p.plays.filter((r: any) => r.finish !== null).length;
    p.returned = p.days.size >= 2;
    const firstPlay = p.plays[0]?.start;
    const firstDay = firstPlay ? Date.parse(vietnamDay(firstPlay) + 'T00:00:00+07:00') : null;
    p.mature = firstDay !== null && until >= firstDay + 7 * 86400000;
    p.threeDays = p.mature && [...p.days].filter((day: any) => { const delta = Date.parse(day + 'T00:00:00+07:00') - firstDay!; return delta >= 0 && delta < 7 * 86400000; }).length >= 3;
    const firstFinish = p.plays.find((r: any) => r.finish !== null)?.finish;
    p.replayed = firstFinish !== undefined && p.plays.some((r: any) => r.start > firstFinish);
    const byMode = new Map<string, number>();
    for (const play of p.plays)
      byMode.set(play.mode, (byMode.get(play.mode) ?? 0) + play.activeMs);
    p.main = [...byMode].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';
  }
  const summarize = (ps: any[]) => ({ interacted: ps.filter(p => p.events.some((e: any) => e.type === 'interaction')).length,
    entered: ps.filter(p => p.events.some((e: any) => e.type === 'first_input')).length, visitors: ps.length, loaded: ps.filter(p => p.visits > 0).length, started: ps.filter(p => p.starts > 0).length,
    finished: ps.filter(p => p.finishes > 0).length, answered: ps.filter(p => p.profile).length, replayed: ps.filter(p => p.replayed).length,
    returned: ps.filter(p => p.returned).length, mature: ps.filter(p => p.mature).length, threeDays: ps.filter(p => p.threeDays).length,
    modes: modes.map(mode => ({ mode, plays: ps.reduce((n, p) => n + p.plays.filter((r: any) => r.mode === mode).length, 0),
      seconds: Math.round(ps.reduce((n, p) => n + p.plays.filter((r: any) => r.mode === mode).reduce((s: number, r: any) => s + r.activeMs, 0), 0) / 1000) })) });
  const excludedArrivals = new Set(events.filter(e => excluded.has(e.visitor) && e.source.arrival).map(e => e.source.arrival));
  const visitsByLink=new Map<string,any[]>();
  for(const event of events){
    const code=event.source.link;
    if(!code||event.type!=='visit'||event.occurred<since||excluded.has(event.visitor))continue;
    const visits=visitsByLink.get(code);
    if(visits)visits.push(event);else visitsByLink.set(code,[event]);
  }
  const links = (db.prepare('SELECT * FROM research_links ORDER BY created DESC').all() as any[]).map(link => {
    const lower = Math.max(since, afterDistribution ? link.distributed_at ?? 0 : 0);
    const visits = visitsByLink.get(link.code)??[];
    const arrivals = (db.prepare('SELECT id,created FROM research_arrivals WHERE code=? AND created BETWEEN ? AND ?').all(link.code, since, until) as { id: string; created: number }[]).filter(r => !excludedArrivals.has(r.id));
    const loaded = visits.filter(e => e.occurred >= lower);
    const before = link.distributed_at === null ? null : visits.filter(e => e.occurred < link.distributed_at);
    return { ...link, readFrom: lower,
      requests: arrivals.filter(r => r.created >= lower).length,
      loads: loaded.length, visitDevices: new Set(loaded.map(e => e.visitor)).size,
      beforeDistribution: before === null ? null : { requests: arrivals.filter(r => r.created < link.distributed_at).length, loads: before.length, devices: new Set(before.map(e => e.visitor)).size },
      ...summarize(cohort.filter(p => p.source.link === link.code && p.first >= lower)) };
  });
  const groups = new Map<string, any[]>();
  for (const p of cohort) {
    const key = p.profile ? (p.profile.age ?? 'unanswered') + '|' + (p.profile.motive ?? 'unanswered') : 'unanswered';
    const ps = groups.get(key) ?? [];
    ps.push(p);
    groups.set(key, ps);
  }
  const sessions = new Map<string, any>();
  for (const p of cohort)
    for (const e of p.events) {
      const key = p.visitor + e.session;
      let s = sessions.get(key);
      if (!s) {
        s = { visitor: p.visitor, session: e.session, first: e.occurred, last: e.occurred, lastMode: null, lastPlay: null, closed: false };
        sessions.set(key, s);
      }
      s.last = Math.max(s.last, e.occurred);
      if (e.type === 'start') {
        s.lastMode = e.mode;
        s.lastPlay = e.play;
      }
      if (e.type === 'session_end')
        s.closed = true;
      if (e.type === 'visit')
        s.closed = false;
    }
  const lastModes = modes.map(mode => ({ mode, sessions: [...sessions.values()].filter(s => s.lastMode === mode && (s.closed || until - s.last > 30 * 60000)).length }));
  const feedback = (db.prepare('SELECT * FROM research_feedback WHERE created BETWEEN ? AND ? ORDER BY created DESC LIMIT 200').all(since, until) as any[]).filter(r => !excluded.has(r.visitor));
  const accounts = new Map<string, any>();
  const cohortVisitors = new Set(cohort.map(p => p.visitor));
  for (const e of events) {
    if (!e.user_id || excluded.has(e.visitor) || !cohortVisitors.has(e.visitor))
      continue;
    let a = accounts.get(e.user_id);
    if (!a) {
      a = { user: e.user_id, devices: new Set(), starts: new Set(), finishes: new Set() };
      accounts.set(e.user_id, a);
    }
    a.devices.add(e.visitor);
    if (e.type === 'start')
      a.starts.add(e.play);
    if (e.type === 'finish')
      a.finishes.add(e.play);
  }
  yield {id:'overview' as const,run:()=>({afterDistribution, version: TRACKING_VERSION, since, until, excluded: excluded.size, totals: summarize(cohort), links,
    profiles: [...groups].map(([key, ps]) => ({ key, ...summarize(ps) })), lastModes, feedback,
    survey: { feedback: surveyFeedbackReport(db, cohort, since, until), seen: cohort.filter(p => p.events.some((e: any) => e.type === 'survey_seen')).length,
      skipped: cohort.filter(p => p.events.some((e: any) => e.type === 'survey_skip')).length, submitted: cohort.filter(p => p.profile).length }})};
  yield {id:'retention' as const,run:()=>({returnSurvey:returnSurveyReport(db,cohort,since,until),retentionMotives:retentionMotives(cohort,until,profiles)})};
  yield {id:'versus' as const,run:()=>({pairStudy:pairStudyReport(db,[...people.values()],until),versus:versusMetrics(db,[...people.values()],since,until,engagementFilters,afterDistribution?new Map(links.map(l=>[l.code,l.distributed_at??0])):undefined),groupSession:groupSessionReport(db,since,until)})};
  yield {id:'tower' as const,run:()=>({tower:towerReport(db,[...people.values()],since,until,engagementFilters,afterDistribution?new Map(links.map(l=>[l.code,l.distributed_at??0])):undefined)})};
  yield {id:'mastery' as const,run:()=>({sprintMastery:sprintMasteryReport(db,[...people.values()],since,until,engagementFilters)})};
  yield {id:'engagement' as const,run:()=>({activation:activationReport([...people.values()],since,until,engagementFilters),engagement:engagementReport(cohort,until,engagementFilters)})};
  yield {id:'practice' as const,run:()=>({practiceDetails:{practice:practiceReport([...people.values()],since,until,engagementFilters),library:libraryReport(db,[...people.values()],since,until,engagementFilters)}})};
  yield {id:'feel' as const,run:()=>({feel:feelReport(cohort,until)})};
  yield {id:'channels' as const,run:()=>({channelFlow:channelReport(db,[...people.values()],measuredSince,measuredUntil,engagementFilters,excluded),promptSuppressions:countPromptSuppressions(people.values(),measuredSince,measuredUntil)})};
  yield {id:'details' as const,run:()=>({accounts: [...accounts.values()].map(a => ({ user: a.user, devices: a.devices.size, starts: a.starts.size, finishes: a.finishes.size })),    visitors: cohort.map(p => ({ visitor: p.visitor, users: [...p.users], first: p.first, last: p.events.at(-1)?.occurred, source: p.source,
      currentSource: p.events.filter((e: any) => e.type === 'visit').at(-1)?.source, interacted: p.events.some((e: any) => e.type === 'interaction'), entered: p.events.some((e: any) => e.type === 'first_input'), starts: p.starts, finishes: p.finishes, days: p.days.size,
      mature: p.mature, threeDays: p.threeDays, main: p.main, profile: p.profile, flag: flags.find(f => f.identity === p.visitor) ?? null })), flags})};
}

function countPromptSuppressions(people:Iterable<any>,since:number,until:number){
  const counts=new Map<string,{invite:string;reason:string;events:number}>();
  for(const person of people)for(const event of person.events){
    if(event.type!=='prompt_suppressed'||event.occurred<since||event.occurred>until)continue;
    const {promptSuppressed:invite,suppressReason:reason}=event.data;
    if(!invite||!reason)continue;
    const key=invite+':'+reason;
    const row=counts.get(key)??{invite,reason,events:0};
    row.events++;
    counts.set(key,row);
  }
  return [...counts.values()];
}
export const RESEARCH_FIELDS=['tower','pairStudy','versus','groupSession','sprintMastery','returnSurvey','retentionMotives','activation','engagement','feel','afterDistribution','accounts','version','since','until','excluded','totals','links','profiles','lastModes','feedback','survey','visitors','flags','channelFlow','promptSuppressions'];
export function assembleResearchReport(parts:Record<string,unknown>){
 const result=Object.fromEntries(RESEARCH_FIELDS.filter(key=>key in parts).map(key=>[key,parts[key]]));
 if(parts.practiceDetails)result.engagement={...(parts.engagement as object),...(parts.practiceDetails as object)};
 return result;
}
type ReportPart = ReturnType<ReturnType<typeof researchReportParts> extends Generator<infer Part> ? Part extends {run:infer Run extends ()=>object} ? Run : never : never>;
type UnionKeys<T> = T extends unknown ? keyof T : never;
type ReportFields = {[Key in UnionKeys<ReportPart>]: ReportPart extends infer Part ? Part extends Record<Key,infer Value> ? Value : never : never};
type FullResearchReport=Omit<ReportFields,'practiceDetails'|'engagement'>&{engagement:ReportFields['engagement']&ReportFields['practiceDetails']};
/** Legacy full output preserves every field and its serialized order. */
export function researchReport(db:DatabaseSync,since=0,until=Date.now(),afterDistribution=false,filters:EngagementFilter={}){
 const out:Record<string,any>={};for(const part of researchReportParts(db,since,until,afterDistribution,filters))Object.assign(out,part.run());return assembleResearchReport(out) as FullResearchReport;
}
