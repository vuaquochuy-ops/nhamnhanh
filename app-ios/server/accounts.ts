import {roomPair} from './versusHistory';
import {measureReused,measureRoomCreated,measureRoomPaired} from './handoffMeasure';
import {resolve as resolveReportPath} from 'node:path';
import {ReportStore} from './reportStore';
import {initHomescreen,homescreenReady,resolveGuestOwner,createHomescreen,refreshHomescreen,redeemHomescreen,homescreenInstalled,scheduleHomescreenCleanup} from './homescreenHandoff';
import {escapeHandoffs} from './escapeHandoff';
import {initAccountMail,accountMailStatus} from './mail';
import {initRecoveryPhones,registrationRecoveryPhone,saveRegistrationPhone} from './recoveryPhones';
import {initScoreField,scoreField} from './sprintField';
import {initTraining,trainingRequest,recordTrainingPartial} from './training';
import {trainingEnabled} from './trainingFeature';
import {initTrainingFixtures,fixtureImportAuthorized,importTrainingFixtures,fixtureTraining,selectTrainingFixture,fixtureAudit} from './trainingFixtures';
import {connectionTiming} from './connectionTiming';
import {initPracticeHistory,readPracticeHistory} from './practiceHistory';
import {requirePublicName} from '../src/engine/publicName';
import {initSafety,closeSafety,registerSafetySubject,safetyStatus,safetyAction,safetyAdmin,resolveSafetyReport,publicBoardSafety,issueSafetyTicket,supportRequest,supportReply,markSupportResolved} from './safety';
import {initPairStudy,recoverPairStudy,retirePairStudy,studyStoppedAt,bindStudyDevice,enrollPair,startStudyMatch,inputStudyMatch,endStudyMatch,closeStudyEncounter,startMainStudy,currentStudyPlan,PAIR_STUDY,type StudyPlayer} from './versusPairStudy';
import {initVersusExperiment,isVersusPreviewOwner,recordVersusObservation,type VersusObservation} from './versusExperiment';
import { initGroupStore } from './groupStore';
import {returnSurveyAction} from './returnSurvey';
import {initManualRecovery,submitRecoveryRequest,listRecoveryRequests,findRecoveryAccounts,issueRecoveryPassword,finishRecoveryRequest} from './manualRecovery';
import { initVersusHistory,issueVersusCredential,consumeVersusIdentity,recordVersusMatch,readVersusHistory,claimVersusGuest,resolveVersusOwner,markVersusReplay,latestVersusResult } from './versusHistory';
import { DatabaseSync } from "node:sqlite";
import { mkdirSync,createReadStream } from "node:fs";
import { dirname } from "node:path";
import { randomBytes, timingSafeEqual, createHash } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { adminStats } from "./stats";
import { ReportProcess } from './reportProcess';
import {ResearchReportCache,initReportRevision,reportRevision,type ResearchSnapshot} from './reportCache';
import {initAnalyticsAccess,issueAnalyticsKey,analyticsKey,analyticsKeys,revokeAnalyticsKey} from './analyticsAccess';
import {analyticsSnapshot,closeAnalytics} from './analyticsSnapshot';
import {databasePath} from './databasePath';
import {operations} from './operations';
import {deleteAccount} from './deleteAccount';
import {createBackup,backupStatus,backupFile} from './backup';
import { initContacts, normalizeContacts, ownContacts, feedbackContacts, saveFeedbackEmailConsent } from "./contacts";
import { ENGAGEMENT_VERSION, APP_VERSION } from '../src/engine/engagement';
import { TRACKING_VERSION } from '../src/engine/research';
import { initResearch, ingestEvents, surveyAction, saveFeedback, redirectLink, researchReport, researchTimeline, createLink, setResearchFlag, setLinkDistribution, setLinkDetails } from "./research";
import { currentRating, initRatings, nqLeaderboard } from "./ratings";
import { masteryState, activateMastery } from './sprintMastery';
import { initRunStorage, startTicket, saveTicket, claimGuestRuns, guestRunCount, importLocalRun,appendTowerChunk,finishTowerRun,startLocalTower } from "./runStorage";
import { accountRecords, modeLeaderboard } from "./leaderboard";
import { parseSprintBoardTier, sprintTierLeaderboard } from './sprintLeaderboard';
import { RULESET } from "../src/engine/modes";
import type { RunResult } from "../src/engine/modes";
import { SKILL_IDS } from "../src/engine/skills";

import { initRecovery, recoveryProfile, recoveryEmail, checkNewEmail, rememberRegistrationEmail, saveRecoveryEmail, claimRecoveryPrompt, requestPasswordEmail } from './recovery';
import { initPasswordReset, derivePassword, createPasswordReset, passwordResetInfo, resetPassword } from './passwordReset';

const production = process.env.NODE_ENV === "production";
const path = databasePath();
let db: DatabaseSync | null = null;
if (path) {
  mkdirSync(dirname(path), { recursive: true });
  db = new DatabaseSync(path);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, name TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS tickets(id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), mode TEXT NOT NULL, seed INTEGER NOT NULL, started INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), mode TEXT NOT NULL, value REAL NOT NULL, score INTEGER NOT NULL, correct INTEGER NOT NULL, duration REAL NOT NULL, floor INTEGER, created INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY AUTOINCREMENT, visitor TEXT NOT NULL, user_id TEXT, type TEXT NOT NULL, mode TEXT, created INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS event_visitor ON events(visitor, created);
    CREATE INDEX IF NOT EXISTS event_day ON events(created);
    CREATE TABLE IF NOT EXISTS skill_stats(id INTEGER PRIMARY KEY AUTOINCREMENT, visitor TEXT NOT NULL, user_id TEXT, mode TEXT, skill TEXT NOT NULL, n INTEGER NOT NULL, ok INTEGER NOT NULL, sk INTEGER NOT NULL, ms TEXT NOT NULL, created INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS skill_idx ON skill_stats(skill, created);
    CREATE INDEX IF NOT EXISTS run_leaders ON runs(mode, value, user_id);
    CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires);
    CREATE INDEX IF NOT EXISTS tickets_user ON tickets(user_id);
    CREATE INDEX IF NOT EXISTS events_user_type_time ON events(user_id,type,created);`);
  initRunStorage(db);
  initSafety(db);
  initVersusHistory(db);
  initVersusExperiment(db);
  initRatings(db);
  initResearch(db);
  initPairStudy(db);recoverPairStudy(db);retirePairStudy(db);
  initPracticeHistory(db);
  initTraining(db);
  initGroupStore(db);
  initContacts(db);
  initPasswordReset(db);
  initRecovery(db);
  initAccountMail(db);
  initRecoveryPhones(db);
  initHomescreen(db);
  initManualRecovery(db);
  initAnalyticsAccess(db);
  db.exec("CREATE TABLE IF NOT EXISTS account_preferences(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, language TEXT NOT NULL DEFAULT 'vi' CHECK(language IN ('auto','vi','en')))");
  db.prepare("UPDATE account_preferences SET language='vi' WHERE language='auto'").run();
  initTrainingFixtures(db);
}
// Cột số liệu thêm sau (bảng cũ chưa có): thêm nếu thiếu
for (const col of ["device TEXT", "ms INTEGER", "score INTEGER", "correct INTEGER", "floor INTEGER", "level INTEGER", "wrong INTEGER"])
  try { db?.exec(`ALTER TABLE events ADD COLUMN ${col}`); } catch { /* đã có */ }
// Phiên bản luật của mỗi ván ('v1' = các ván từ trước khi có cột này). Bảng xếp hạng và kỷ lục chỉ tính
// ván cùng phiên bản với luật hiện tại (RULESET) — đổi luật là bắt đầu lại mà không xoá dữ liệu cũ.
try { db?.exec("ALTER TABLE runs ADD COLUMN rules TEXT NOT NULL DEFAULT 'v1'"); } catch { /* đã có */ }
// Ticket giữ luật tại lúc bắt đầu để deploy giữa ván không trộn kết quả.
try { db?.exec("ALTER TABLE tickets ADD COLUMN rules TEXT"); } catch { /* đã có */ }
db?.exec(`CREATE INDEX IF NOT EXISTS runs_user_ranked_mode ON runs(user_id,ranked,mode);
  CREATE INDEX IF NOT EXISTS runs_board_cover ON runs(mode,ranked,user_id,rules,value)`);
if(db){initScoreField(db);scoreField(db,'blitz',RULESET.blitz,'');scoreField(db,'zen',RULESET.zen,'');}
const runtime=operations(db,path);
export const healthStatus=()=>({...runtime.health(),reports:reportCache?.health()??null});
export const versusStudyHealth=()=>db?{version:PAIR_STUDY,phase:studyStoppedAt(db)!==null?'stopped':currentStudyPlan(db).phase,started:currentStudyPlan(db).started,stoppedAt:studyStoppedAt(db),rules:'vs6'}:null;
const stopHomescreen=db?scheduleHomescreenCleanup(db):()=>{};
export const closeStorage=()=>{stopHomescreen();stopReports();closeAnalytics();runtime.close();closeSafety();db?.close();};
export const storageReady = !!db;
const reports = path && path!==':memory:' ? new ReportProcess(path) : null;
if(db)initReportRevision(db);
const reportCache=db?new ResearchReportCache(async (request,publish)=>{
 const until=request.until??Date.now();
 if(reports)return await reports.run({...request,until,kind:'research-cache'},publish) as ResearchSnapshot;
 const snapshotAt=Date.now(),value=researchReport(db!,request.since,until,request.afterDistribution,request.filters);
 return {value,snapshotAt,completedAt:Date.now(),through:until};
},()=>reportRevision(db!),Date.now,reports?new ReportStore(resolveReportPath(path+'.report-cache')):undefined):null;
// Warm the common view once per server start. No recurring compute when nobody is viewing.
const reportWarmup=setTimeout(()=>{try{reportCache?.poll({since:0,until:null,afterDistribution:false,filters:{}});}catch{/* Next authenticated poll retries. */}},1000);reportWarmup.unref();
export const stopReports = () => {clearTimeout(reportWarmup);reportCache?.close();reports?.close();};
export const versusIdentity=(token:unknown)=>db?consumeVersusIdentity(db,token):null;
export const enrollVersusPair=(ps:StudyPlayer[],preview:boolean,encounter:string)=>db?enrollPair(db,ps,preview,encounter):null;
export const startVersusStudy=(id:string,assignment:string,encounter:string,scheduled:number)=>{if(db)startStudyMatch(db,id,assignment,encounter,scheduled);};
export const inputVersusStudy=(id:string,owner:string|null)=>{if(db)inputStudyMatch(db,id,owner);};
export const endVersusStudy=(id:string,cause:string)=>{if(db)endStudyMatch(db,id,cause);};
export const closeVersusStudy=(id:string,cause:string)=>{if(db)closeStudyEncounter(db,id,cause);};
export const sameVersusOwner=(a:string|null,b:string|null)=>!!db&&!!a&&!!b&&resolveVersusOwner(db,a)===resolveVersusOwner(db,b);
export const measureInviteRoom=(owner:string|null,visitor:unknown)=>measureRoomCreated(db,owner,visitor);
export const measureInvitePair=(id:string|undefined,via:'link'|'code',owner:string|null,visitor:unknown)=>measureRoomPaired(db,id,via,owner,visitor);
export const versusRoomPair=(players:Parameters<typeof roomPair>[1],rules:string)=>db?roomPair(db,players,rules):undefined;
export const previousVersusResult=(owners:[string,string])=>db?latestVersusResult(db,owners):undefined;
export const recordVersusReplay=(id:string,owners:[string,string],now:number)=>{if(db)markVersusReplay(db,id,owners,now);};
export const persistVersusObservation=(o:VersusObservation)=>{if(db)recordVersusObservation(db,o);};
export const resolveLiveVersusOwner=(owner:string|null)=>db&&owner?resolveVersusOwner(db,owner):owner;
export const versusPreviewOwner=(owner:string|null)=>!!db&&isVersusPreviewOwner(db,owner);
export const persistVersusMatch=(o:Parameters<typeof recordVersusMatch>[1])=>db?recordVersusMatch(db,o):null;
export const researchRedirect = (req: IncomingMessage, res: ServerResponse) => redirectLink(db,req,res);
const hashToken = (s: string) => createHash("sha256").update(s).digest("hex");
const derive = derivePassword;
const limits = new Map<string, { count: number; until: number }>();
let sweptLimits=0;
function limited(key: string, max: number, period: number) {
  const now = Date.now();
  if(now-sweptLimits>60000){for (const [k, v] of limits) if (v.until < now) limits.delete(k);sweptLimits=now;}
  let v = limits.get(key);
  if (!v || v.until < now) {
    v = { count: 0, until: now + period };
    limits.set(key, v);
  }
  return ++v.count > max;
}
function cookie(res: ServerResponse, token: string, expire = false, name = "nham_session") {
  const previous = res.getHeader("Set-Cookie");
  const all = previous ? (Array.isArray(previous) ? previous : [String(previous)]) : [];
  res.setHeader(
    "Set-Cookie",
    [...all, `${name}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${expire ? 0 : 2592000}${production ? "; Secure" : ""}`],
  );
}
async function body(req: IncomingMessage) {
  if (!req.headers["content-type"]?.startsWith("application/json"))
    throw new Error("Yêu cầu không hợp lệ.");
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1500000) throw new Error("Ván chơi quá lớn.");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}
const publicUser = (u: any) => ({
  id: u.id,
  username: u.username,
  name: u.name,
});
function records(user: string, towerRules?:string) { return accountRecords(db!, user,'current',towerRules); }
/** Hồ sơ gửi cho app: tài khoản, kỷ lục và NQ hiện tại */
function profile(u: any,towerRules?:string,timing?:ReturnType<typeof connectionTiming>) {
  const language = (db!.prepare('SELECT language FROM account_preferences WHERE user_id=?').get(u.id) as {language:string}|undefined)?.language ?? 'vi';
  const feedbackContact=ownContacts(db!,u.id),recovery=recoveryProfile(db!,u.id);timing?.mark('preferences');
  const current=records(u.id,towerRules),practiceRecords=accountRecords(db!,u.id,'practice',towerRules),archivedRecords=accountRecords(db!,u.id,'archive');timing?.mark('records');
  const rating=currentRating(db!,u.id);timing?.mark('rating');
  return {language,user:publicUser(u),feedbackContact,recovery,records:current,practiceRecords,archivedRecords,rating};
}
export async function accountApi(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url!, "http://server");
  const timing=(req.method==='GET'&&url.pathname==='/api/me'||url.pathname==='/api/training')?connectionTiming(req,res,url.pathname==='/api/training'?'training':'account'):undefined;
  const send = (status: number, data: unknown) => {
    const body=JSON.stringify(data);timing?.mark('serialize');
    timing?.headers();
    res.writeHead(status, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(body);
  };
  if (!db) {
    send(503, {
      error: "Chưa kết nối vùng lưu dữ liệu. Bạn vẫn có thể chơi khách.",
    });
    return;
  }
  const towerRules=req.headers['x-nham-tower-rules']===RULESET.zen?RULESET.zen:undefined;
  const origin = req.headers.origin;
  // Quản trị chạy ngay trên Railway: POST cùng host vẫn cần bearer ADMIN_TOKEN bên dưới.
  const ownAdmin = url.pathname.startsWith('/api/admin/') && !!origin && origin === `https://${req.headers.host}`;
  const allowed = ownAdmin ||
    (process.env.APP_ENV==='staging' && !!origin && origin===`https://${req.headers.host}`) ||
    (process.env.APP_ENV!=='staging' && origin === "https://nham-nhanh.vercel.app") ||
    (!production &&
      !!origin &&
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
  if (allowed && origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Expose-Headers", "X-Nham-Request-Id, Server-Timing");
  }
  if (req.method === "OPTIONS") {
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, X-Nham-Client, X-Nham-Tower-Rules, X-Nham-Request-Id, X-Nham-Previous-Request",
    );
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    send(204, null);
    return;
  }
  if (
    req.method !== "GET" &&
    ((!allowed && origin) || req.headers["x-nham-client"] !== "1")
  ) {
    send(403, { error: "Yêu cầu không hợp lệ." });
    return;
  }
  const ip = String(
    req.headers["x-forwarded-for"] || req.socket.remoteAddress,
  ).split(",")[0];
  // Separate read credential and request budget; never interpreted as a player/admin session.
  if(url.pathname.startsWith('/api/analytics/')){
    try{
      if(limited('analytics-auth:'+ip,120,600000)){send(429,{error:'Hãy thử lại sau.'});return;}
      const key=analyticsKey(db,req.headers.authorization);
      if(!key){send(401,{error:'Kết nối phân tích hết hạn, đã thu hồi hoặc không hợp lệ.'});return;}
      if(req.method!=='GET'){send(405,{error:'Kết nối này chỉ có quyền đọc.'});return;}
      if(url.pathname!=='/api/analytics/snapshot'||url.search){send(404,{error:'Không tìm thấy.'});return;}
      if(limited('analytics-export:'+key,6,600000)){res.setHeader('Retry-After','600');send(429,{error:'Tối đa 6 lần kéo dữ liệu trong 10 phút.'});return;}
      const copy=await analyticsSnapshot(path);
      // Recheck revocation/expiry after a potentially long export.
      if(res.destroyed||!analyticsKey(db,req.headers.authorization)){
        copy.cleanup();if(!res.destroyed)send(401,{error:'Kết nối phân tích đã hết hiệu lực.'});return;
      }
      res.writeHead(200,{'Content-Type':'application/gzip','Content-Length':copy.bytes,'Content-Disposition':'attachment; filename="nham-analytics.sqlite.gz"','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Analytics-Version':'analytics-v1','X-Analytics-Snapshot-At':String(copy.manifest.snapshotAt)});
      const stream=createReadStream(copy.file);
      stream.once('error',()=>res.destroy());stream.once('close',copy.cleanup);
      res.once('close',()=>stream.destroy());stream.pipe(res);
    }catch{if(!res.headersSent){res.setHeader('Retry-After','10');send(503,{error:'Chưa xuất được dữ liệu phân tích hoặc đang có lượt xuất khác. Hãy thử lại sau.'});}else res.destroy();}
    return;
  }
  const token = /(?:^|;\s*)nham_session=([a-f0-9]{64})(?:;|$)/.exec(
    req.headers.cookie || "",
  )?.[1];
  const user: any = token
    ? db
        .prepare(
          "SELECT u.* FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token=? AND s.expires>?",
        )
        .get(hashToken(token), Date.now())
    : null;
  timing?.mark('session');
  const guestToken = /(?:^|;\s*)nham_guest=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || "")?.[1];
  const guestOwner = guestToken ? resolveGuestOwner(db,hashToken(guestToken)) : null;
  // Tracking có ngân sách riêng: nhóm người chung Wi-Fi không chiếm hạn mức lưu ván.
  const telemetry = ['/api/research/events','/api/track'].includes(url.pathname);
  const owner = user?.id ?? guestOwner;
  const training=trainingEnabled()&&url.pathname==='/api/training';
  const bucket = telemetry?'telemetry':training?'training':'game';
  if (limited(`${bucket}:ip:${ip}`,telemetry?6000:3000,60000) ||
      owner && limited(`${bucket}:owner:${owner}`,telemetry?600:training?600:240,60000)) {
    res.setHeader('Retry-After','60');
    send(429,{error:'Bạn thao tác quá nhanh. Hãy thử lại sau một phút.'});return;
  }
  // Không dùng danh tính đã bị thu hồi trong lúc chờ đọc HTTP body.
  const readBody=async()=>{
    const value=await body(req);
    if(user&&!db!.prepare('SELECT 1 FROM sessions WHERE token=? AND user_id=? AND expires>?').get(hashToken(token!),user.id,Date.now()))
      throw Object.assign(new Error('Phiên đã hết hạn. Hãy đăng nhập lại.'),{status:401});
    return value;
  };
  const safetyActor=()=>user?'u:'+user.id:guestOwner&&!resolveVersusOwner(db!, 'g:'+guestOwner).startsWith('u:')?'g:'+guestOwner:null;
  const ensureSafetyActor=()=>{const known=safetyActor();if(known)return known;const guest=randomBytes(32).toString('hex');cookie(res,guest,false,'nham_guest');return 'g:'+hashToken(guest);};
  try {
    if(url.pathname==='/api/homescreen/manifest'&&req.method==='GET') {
      const start=url.searchParams.get('start')??'/?src=homescreen';
      let target:URL;try{target=new URL(start,'https://homescreen.invalid');}catch{send(400,{error:'invalid_manifest'});return;}
      if(start.length>4096||target.origin!=='https://homescreen.invalid'||target.pathname!=='/'||!/^[-\w]{32}$/.test(target.searchParams.get('hs')??'')){send(400,{error:'invalid_manifest'});return;}
      target.searchParams.set('src','homescreen');
      res.writeHead(200,{'Content-Type':'application/manifest+json; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});
      res.end(JSON.stringify({id:'/',name:'Nhẩm Nhanh',short_name:'Nhẩm Nhanh',lang:'vi',start_url:target.pathname+target.search+target.hash,scope:'/',display:'standalone',background_color:'#EEF2F7',theme_color:'#EEF2F7',icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'}]}));return;
    }
    if(url.pathname==='/api/homescreen/status'&&req.method==='GET') {send(200,{installed:homescreenInstalled(db,guestOwner)});return;}
    if(url.pathname==='/api/homescreen/create'&&req.method==='POST') {
      if(limited('homescreen-create:'+ip,60,600000)){send(429,{error:'homescreen_busy'});return;}
      const b=await readBody(),guest=guestToken??randomBytes(32).toString('hex');
      if(!guestToken)cookie(res,guest,false,'nham_guest');
      try{send(200,createHomescreen(db,resolveGuestOwner(db,hashToken(guest)),user?{}:b.snapshot,Date.now(),user?.username??null,b.visitor,user?'u:'+user.id:undefined));}
      catch(e){if(e instanceof Error&&e.message==='homescreen_busy')send(503,{error:e.message});else throw e;}return;
    }
    if(url.pathname==='/api/homescreen/refresh'&&req.method==='POST') {
      const b=await readBody();try{send(200,refreshHomescreen(db,b.code,guestOwner,user?{}:b.snapshot,Date.now(),user?.username??null));}
      catch(e){if(e instanceof Error&&e.message.startsWith('homescreen_'))send((e as any).status??410,{error:e.message});else throw e;}return;
    }
    if(url.pathname==='/api/homescreen/ready'&&req.method==='POST') {
      const b=await readBody();try{send(200,homescreenReady(db,b.code,guestOwner));}
      catch(e){if(e instanceof Error&&e.message.startsWith('homescreen_'))send((e as any).status??410,{error:e.message});else throw e;}return;
    }
    if(url.pathname==='/api/homescreen/redeem'&&req.method==='POST') {
      if(limited('homescreen-redeem:'+ip,120,600000)){send(429,{error:'homescreen_busy'});return;}
      const b=await readBody();try{
        const {guestToken:carried,...result}=redeemHomescreen(db,b.code,guestOwner,user?.id??null);
        if(carried)cookie(res,carried,false,'nham_guest');send(200,result);
      }catch(e){if(e instanceof Error&&e.message.startsWith('homescreen_')){measureReused(db,'homescreen',b.code);send((e as any).status??410,{error:e.message});}else throw e;}return;
    }
    if(req.method==='POST' && url.pathname==='/api/escape/create') {
      if(limited('escape-create:'+ip,60,600000)){send(429,{error:'handoff_busy'});return;}
      const b=await readBody();
      // Account sessions are deliberately excluded from a browser handoff.
      const guest=user?null:guestToken??randomBytes(32).toString('hex');
      if(guest)cookie(res,guest,false,'nham_guest');
      send(200,escapeHandoffs.create(b,guest,Date.now(),db,user?'u:'+user.id:guest?'g:'+resolveGuestOwner(db,hashToken(guest)):null));return;
    }
    if(req.method==='POST' && url.pathname==='/api/escape/redeem') {
      if(limited('escape-redeem:'+ip,120,600000)){send(429,{error:'handoff_busy'});return;}
      const b=await readBody();
      try {
        const {guestToken:carried,...result}=escapeHandoffs.redeem(db,b.code,guestToken??null,user?.id??null,b.visitor,Date.now(),b.session);
        if(carried)cookie(res,carried,false,'nham_guest');
        send(200,result);
      } catch(e) {if(e instanceof Error && e.message==='handoff_expired'){measureReused(db,'escape',b.code);send(410,{error:'handoff_expired'});}else throw e;}
      return;
    }
    if(url.pathname==='/api/training-fixtures/import'&&req.method==='POST'){
      if(!fixtureImportAuthorized(req.headers.authorization)){send(404,{error:'Không có tính năng này.'});return;}
      if(limited('fixture-import:'+ip,5,3600000)){send(429,{error:'Hãy thử lại sau.'});return;}
      send(200,await importTrainingFixtures(db,await readBody()));return;
    }
    if(url.pathname==='/api/training-fixtures'&&['GET','POST'].includes(req.method??'')){
      if(process.env.APP_ENV!=='staging'||!user){send(404,{error:'Không có tính năng này.'});return;}
      const actor='u:'+user.id;
      send(200,req.method==='POST'?selectTrainingFixture(db,actor,await readBody()):fixtureAudit(db,actor));return;
    }
    if(url.pathname==='/api/training-game'&&req.method==='POST'&&trainingEnabled()){const actor=safetyActor();if(!actor){send(401,{error:'Cần phiên chơi hợp lệ.'});return;}send(200,recordTrainingPartial(db,actor,await readBody()));return;}
    if(url.pathname==='/api/training' && ['GET','POST'].includes(req.method??'')){
      if(!trainingEnabled()){send(404,{error:'Không có tính năng này.'});return;}
      const actor=ensureSafetyActor();timing?.mark('auth');
      const body=req.method==='POST'?await readBody():null,hub=url.searchParams.get('hub')==='1',now=Date.now();timing?.mark('body');
      send(200,process.env.APP_ENV==='staging'?fixtureTraining(db,actor,body,now,hub):trainingRequest(db,actor,body,now,hub,now,{compact:hub&&url.searchParams.get('view')==='library-v2',timing}));return;
    }
    if(req.method==='GET'&&url.pathname==='/api/safety'){send(200,safetyStatus(safetyActor()));return;}
    if(req.method==='POST'&&url.pathname==='/api/safety/socket-ticket'){await readBody();send(200,{ticket:issueSafetyTicket(ensureSafetyActor())});return;}
    if(req.method==='POST'&&url.pathname==='/api/safety/action'){
      const actor=ensureSafetyActor();if(limited('safety:'+actor,30,3600000)){send(429,{error:'Quá nhiều yêu cầu. Hãy thử lại sau.'});return;}
      send(200,safetyAction(actor,await readBody()));return;
    }
    if(req.method==='POST'&&url.pathname==='/api/support/status'){send(200,supportReply(await readBody()));return;}
    if(req.method==='POST'&&url.pathname==='/api/support'){
      if(limited('support:'+ip,5,3600000)){send(429,{error:'Quá nhiều yêu cầu. Hãy thử lại sau.'});return;}
      send(200,supportRequest(await readBody(),user?.id??null));return;
    }
    if (req.method === 'POST' && url.pathname === '/api/versus/identity') {
      const context=await readBody();
      let guest=guestToken;
      if(!user&&(!guest||resolveVersusOwner(db,'g:'+resolveGuestOwner(db,hashToken(guest))).startsWith('u:'))){guest=randomBytes(32).toString('hex');cookie(res,guest,false,'nham_guest');}
      if(user)claimVersusGuest(db,guestOwner,user.id);
      const owner=user?'u:'+user.id:'g:'+resolveGuestOwner(db,hashToken(guest!));
      const visitor=typeof context.visitor==='string'&&/^[a-f0-9]{32}$/.test(context.visitor)?context.visitor:null;
      bindStudyDevice(db,owner,visitor);
      send(200,{token:issueVersusCredential(db,owner,Date.now(),visitor),scope:user?'account':'guest',safetyTicket:issueSafetyTicket(owner)});return;
    }
    if (req.method === 'GET' && url.pathname === '/api/versus/history') {
      const viewer=user?'u:'+user.id:guestOwner?'g:'+guestOwner:null;
      if(!viewer||!user&&resolveVersusOwner(db,viewer).startsWith('u:')){send(404,{error:'Không tìm thấy lịch sử đối đầu.'});return;}
      const pair=url.searchParams.get('pair')??'',cursor=url.searchParams.get('before');
      if(!/^[a-f0-9]{64}$/.test(pair)||cursor!==null&&(!/^\d+$/.test(cursor)||!Number.isSafeInteger(Number(cursor))||Number(cursor)<1)){send(400,{error:'Mã lịch sử không hợp lệ.'});return;}
      try{const history=readVersusHistory(db,pair,viewer,cursor===null?undefined:Number(cursor));send(200,url.searchParams.get('draw')==='1'?history:{...history,rows:history.rows.filter(r=>r.winner!==null)});}catch{send(404,{error:'Không tìm thấy lịch sử đối đầu.'});}return;
    }
    if(req.method==='POST'&&url.pathname==='/api/practice/history'){
      const request=await readBody();
      if(request?.account!==(user?.id??null)){send(409,{error:'Phiên đã thay đổi. Hãy đăng nhập lại.'});return;}
      if(limited('practice-history:'+(owner??ip),20,60000)){res.setHeader('Retry-After','60');send(429,{error:'Quá nhiều yêu cầu. Hãy thử lại sau.'});return;}
      send(200,readPracticeHistory(db,user?.id??null,guestOwner));return;
    }
    if (req.method === "GET" && url.pathname === "/api/me") {
      send(200, user ? profile(user,towerRules,timing) : { user: null, records: [], rating: null, guestRuns: guestRunCount(db, guestOwner) });
      return;
    }
    if (req.method === 'POST' && url.pathname === '/api/account-language') {
      if (!user) { send(401, {error:'Bạn cần đăng nhập.'}); return; }
      if (limited('language:'+user.id,60,600000)) { send(429,{error:'Quá nhiều lần thử. Hãy thử lại sau.'}); return; }
      const body = await readBody();
      if(body?.account!==user.id){send(409,{error:'Phiên đã thay đổi. Hãy đăng nhập lại.'});return;}
      if (!['auto','vi','en'].includes(body?.language)) { send(400,{error:'Ngôn ngữ không hợp lệ.'}); return; }
      db.prepare('INSERT INTO account_preferences(user_id,language) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET language=excluded.language').run(user.id,body.language === 'en' ? 'en' : 'vi');
      send(200,{language:body.language === 'en' ? 'en' : 'vi'}); return;
    }
    if (req.method === "GET" && url.pathname === "/api/leaderboard") {
      const mode = url.searchParams.get("mode");
      if (mode === "nq") {
        send(200, publicBoardSafety(nqLeaderboard(db, user?.id),safetyActor()));
        return;
      }
      if (!["zen", "blitz", "sprint"].includes(mode || "")) {
        send(400, { error: "Chế độ không hợp lệ." });
        return;
      }
      if(mode==='sprint'&&url.searchParams.has('tier')){
        let tier;try{tier=parseSprintBoardTier(url.searchParams.get('tier')!);}catch{send(400,{error:'Bậc Nước Rút không hợp lệ.'});return;}
        send(200,publicBoardSafety(sprintTierLeaderboard(db,user?.id??null,tier),safetyActor()));return;
      }
      send(200, publicBoardSafety(modeLeaderboard(db, mode as keyof typeof RULESET, user?.id ?? null, url.searchParams.get("rules")??(mode==='zen'?towerRules:undefined)),safetyActor()));
      return;
    }
    if (url.pathname.startsWith("/api/admin/")) {
      const secret = process.env.ADMIN_TOKEN;
      const given = /^Bearer (.+)$/.exec(req.headers.authorization || "")?.[1] || "";
      if (!secret || limited("admin:" + ip, 120, 600000) || !timingSafeEqual(Buffer.from(hashToken(given)), Buffer.from(hashToken(secret)))) {
        send(404, { error: "Không tìm thấy." });
        return;
      }
      if(req.method==='GET'&&url.pathname==='/api/admin/safety')send(200,safetyAdmin());
      else if(req.method==='POST'&&url.pathname==='/api/admin/safety/resolve')send(200,resolveSafetyReport(await readBody()));
      else if(req.method==='POST'&&url.pathname==='/api/admin/support/resolve')send(200,markSupportResolved(await readBody()));
      else if(req.method==='GET'&&url.pathname==='/api/admin/analytics-keys')send(200,{keys:analyticsKeys(db)});
      else if(req.method==='POST'&&url.pathname==='/api/admin/analytics-keys'){await readBody();send(200,issueAnalyticsKey(db));}
      else if(req.method==='POST'&&url.pathname==='/api/admin/analytics-keys/revoke')send(200,revokeAnalyticsKey(db,await readBody()));
      else if(req.method==='POST'&&url.pathname==='/api/admin/versus-study/start'){
        send(200,startMainStudy(db,await readBody()));
      }else if(req.method==='POST'&&url.pathname==='/api/admin/backup'){
        await readBody();await createBackup(path);send(200,{ok:true,...backupStatus(path)});
      }else if(req.method==='GET'&&url.pathname==='/api/admin/backup/download'){
        const copy=backupFile(path);res.writeHead(200,{'Content-Type':'application/gzip','Content-Length':copy.bytes,'Content-Disposition':`attachment; filename="${copy.name}"`,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
        createReadStream(copy.file).on('error',()=>res.destroy()).pipe(res);
      }else if(req.method==='GET'&&url.pathname==='/api/admin/mail-status')send(200,accountMailStatus());
      else if (req.method === 'GET' && url.pathname === '/api/admin/contacts') send(200,{ contacts: feedbackContacts(db) });
      else if (req.method === 'GET' && url.pathname === '/api/admin/account-recovery-requests') send(200,listRecoveryRequests(db,url.searchParams.get('status')??'open',url.searchParams.get('before')));
      else if (req.method === 'GET' && url.pathname === '/api/admin/account-recovery-lookup') send(200,findRecoveryAccounts(db,url.searchParams.get('query')??''));
      else if (req.method === 'POST' && url.pathname === '/api/admin/account-recovery-password') send(200,await issueRecoveryPassword(db,await readBody()));
      else if (req.method === 'POST' && url.pathname === '/api/admin/account-recovery-done') send(200,finishRecoveryRequest(db,await readBody()));
      else if (req.method === 'GET' && url.pathname === '/api/admin/recovery-emails') send(200, { mailReady: recoveryProfile(db, '').mailReady, accounts: db.prepare('SELECT u.username,u.name,e.email,e.created FROM users u LEFT JOIN recovery_emails e ON e.user_id=u.id ORDER BY u.username').all() });
      else if (req.method === 'GET' && url.pathname === '/api/admin/stats') send(200, reports ? await reports.run({kind:'stats'}) : adminStats(db));
      else if(req.method==='GET'&&url.pathname==='/api/admin/research-links')send(200,{links:db.prepare('SELECT * FROM research_links ORDER BY created DESC').all()});
      else if (req.method === 'GET' && url.pathname === '/api/admin/research') {
        const background=url.searchParams.get('async')==='1',live=background&&url.searchParams.get('until')==='live';
        const since = Number(url.searchParams.get('since') ?? 0), until = live?Date.now():Number(url.searchParams.get('until') ?? Date.now());
        if (!Number.isFinite(since) || !Number.isFinite(until) || since < 0 || until < since || until > Date.now()+60000) throw new Error('Khoảng ngày không hợp lệ.');
        const afterDistribution=url.searchParams.get('afterDistribution') === '1', filters=Object.fromEntries(['mode','device','browser','app','auth','layout','source','audience','channelSince','channelUntil'].map(key=>[key,url.searchParams.get('eng_'+key)??'']));
        if(background)send(200,reportCache!.poll({since,until:live?null:until,afterDistribution,filters},url.searchParams.get('refresh')==='1',url.searchParams.get('known')??'',url.searchParams.get('progressive')==='1'));
        else send(200,reports ? await reports.run({kind:'research',since,until,afterDistribution,filters}) : researchReport(db,since,until,afterDistribution,filters));
      } else if (req.method === 'GET' && url.pathname === '/api/admin/timeline') send(200,researchTimeline(db,url.searchParams.get('visitor') ?? '',url.searchParams.get('before')??undefined));
      else if (req.method === 'POST' && url.pathname === '/api/admin/password-reset') send(200,createPasswordReset(db,await readBody()));
      else if (req.method === 'POST' && url.pathname === '/api/admin/link') send(200,createLink(db,await readBody()));
      else if (req.method === 'POST' && url.pathname === '/api/admin/link-distribution') send(200,setLinkDistribution(db,await readBody()));
      else if (req.method === 'POST' && url.pathname === '/api/admin/link-details') send(200,setLinkDetails(db,await readBody()));
      else if (req.method === 'POST' && url.pathname === '/api/admin/flag'){
        const result=setResearchFlag(db,await readBody());
        reportCache?.refreshRevision();
        send(200,result);
      }
      else send(404,{error:'Không tìm thấy.'});
      return;
    }
    if(req.method==='GET'&&url.pathname==='/api/sprint-mastery'){send(200,masteryState(db,user?'u:'+user.id:guestOwner?'g:'+guestOwner:'unassigned'));return;}
    if (req.method !== "POST") {
      send(404, { error: "Không tìm thấy." });
      return;
    }
    if (url.pathname === '/api/password-reset-info' || url.pathname === '/api/reset-password') {
      if (limited('reset:' + ip, 30, 600000)) { send(429, { error: 'Quá nhiều lần thử. Hãy thử lại sau 10 phút.' }); return; }
      const b = await readBody();
      if (url.pathname === '/api/password-reset-info') send(200, passwordResetInfo(db, b?.token));
      else {
        const result = await resetPassword(db, b);
        cookie(res, '', true);
        send(200, result);
      }
      return;
    }
    if (url.pathname === '/api/account-recovery-request') {send(200,submitRecoveryRequest(db,await readBody(),ip));return;}
    if (url.pathname === '/api/forgot-password') {
      if (limited('forgot:' + ip, 10, 3600000)) { send(429, { error: 'Quá nhiều yêu cầu. Hãy thử lại sau.' }); return; }
      const b=await readBody();send(200,requestPasswordEmail(db,b,status=>{
        const context=b?.telemetry;if(!context)return;
        try{ingestEvents(db,[{event:randomBytes(16).toString('hex'),visitor:context.visitor,session:context.session,play:null,type:'auth_flow',mode:null,occurred:Date.now(),version:TRACKING_VERSION,account:null,source:{},device:context.device,data:{schema:ENGAGEMENT_VERSION,app:APP_VERSION,action:'mail',status}}],null);}catch{/* Đo lỗi không ảnh hưởng yêu cầu lấy lại tài khoản. */}
      }, /^en(?:[-,;]|$)/i.test(String(req.headers['accept-language']??''))?'en':'vi')); return;
    }
    if(url.pathname==='/api/feedback-consent'&&req.method==='POST'){
      if(!user){send(401,{error:'Bạn cần đăng nhập để lưu lựa chọn.'});return;}
      const b=await readBody();if(b.account!==user.id){send(409,{error:'Tài khoản đã thay đổi. Hãy tải lại rồi thử lại.'});return;}
      send(200,saveFeedbackEmailConsent(db,user.id,b.enabled));return;
    }
    if (['/api/recovery-email', '/api/email-prompt'].includes(url.pathname)) {
      if (!user) { send(401, { error: 'Đăng nhập để giữ email cho đúng tài khoản nhé.' }); return; }
      if (limited('email:' + user.id, 30, 600000)) { send(429, { error: 'Quá nhiều lần thử. Hãy thử lại sau.' }); return; }
      const b = await readBody();
      if (url.pathname === '/api/email-prompt') send(200, claimRecoveryPrompt(db, user.id));
      else {
        saveRecoveryEmail(db, user.id, b?.email);
        send(200, profile(user,towerRules));
      }
      return;
    }
    if (url.pathname === "/api/login" || url.pathname === "/api/register") {
      if (limited("auth:" + ip, 10, 600000)) {
        send(429, { error: "Quá nhiều lần thử. Hãy thử lại sau 10 phút." });
        return;
      }
      const b = await readBody();
      const identifier = typeof b.username === 'string' ? b.username.trim().toLowerCase() : '';
      const registering = url.pathname === '/api/register';
      const username = registering && !identifier ? 'nn_' + randomBytes(8).toString('hex') : identifier;
      const password = typeof b.password === "string" ? b.password : "";
      if (
        !(registering ? /^[a-z0-9_]{3,24}$/.test(username) : /^[a-z0-9_]{3,24}$/.test(username) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username)) || username.length > 254 ||
        password.length < 8 ||
        password.length > 128
      ) {
        send(400, {
          error:
            "Nhập email hoặc tên đăng nhập và mật khẩu từ 8 đến 128 ký tự.",
        });
        return;
      }
      let u: any = username.includes('@')
        ? db.prepare('SELECT u.* FROM users u JOIN recovery_emails e ON e.user_id=u.id WHERE e.email=?').get(username)
        : db.prepare('SELECT * FROM users WHERE username=?').get(username);
      if (url.pathname === "/api/register") {
        const name = typeof b.name === "string" ? b.name.trim() : "";
        requirePublicName(name);
        if (!name || name.length > 16) {
          send(400, { error: "Tên hiển thị cần 1–16 ký tự." });
          return;
        }
        if (u) {
          send(409, { error: "Tên đăng nhập đã được sử dụng." });
          return;
        }
        const email = recoveryEmail(b.email);
        checkNewEmail(db, email);
        const recoveryPhone = registrationRecoveryPhone(b.recoveryPhone);
        const contact = normalizeContacts({ email: b.feedbackConsent === true ? b.email : undefined, phone: b.phone });
        const salt = randomBytes(16).toString("hex");
        const hash = (await derive(password, salt)).toString("hex");
        u = { id: randomBytes(16).toString("hex"), username, name, salt, hash };
        db.exec('BEGIN IMMEDIATE');
        try {
          checkNewEmail(db, email);
          db.prepare("INSERT INTO users(id,username,name,salt,hash) VALUES(?,?,?,?,?)").run(u.id,username,name,salt,hash);
          if (contact.email || contact.phone)
            db.prepare("INSERT INTO feedback_contacts(user_id,email,phone,created) VALUES(?,?,?,?)").run(u.id,contact.email,contact.phone,Date.now());
          if(['auto','vi','en'].includes(b.language))db.prepare('INSERT INTO account_preferences(user_id,language) VALUES(?,?)').run(u.id,b.language === 'en' ? 'en' : 'vi');
          rememberRegistrationEmail(db, u.id, email);
          saveRegistrationPhone(db, u.id, recoveryPhone);
          db.exec('COMMIT');
        } catch (e) { db.exec('ROLLBACK'); throw e; }
      } else {
        const derived = await derive(
          password,
          u?.salt || "00000000000000000000000000000000",
        );
        if (!u || !timingSafeEqual(derived, Buffer.from(u.hash, "hex"))) {
          send(401, { error: "Email, tên đăng nhập hoặc mật khẩu chưa đúng." });
          return;
        }
      }
      const session = randomBytes(32).toString("hex");
      db.prepare("DELETE FROM sessions WHERE expires<?").run(Date.now());
      db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
        hashToken(session),
        u.id,
        Date.now() + 2592000000,
      );
      cookie(res, session);
      const claimed = claimGuestRuns(db, guestOwner, u.id);
      try{claimVersusGuest(db,guestOwner,u.id);}catch{console.warn('Chưa liên kết lịch sử 1v1; thử lại khi vào phòng.');}
      send(200, { ...profile(u,towerRules), claimed });
      return;
    }
    if (url.pathname === "/api/track") {
      // Ghi lượt đến / bắt đầu / chơi xong, cả khách lẫn tài khoản. Không lưu IP.
      if (limited("track:" + ip, 6000, 60000)) {
        send(429, { error: "Quá nhanh." });
        return;
      }
      const b = await readBody();
      if (
        typeof b.visitor !== "string" ||
        !/^[a-f0-9]{32}$/.test(b.visitor) ||
        !["visit", "start", "finish", "quit", "skills"].includes(b.type) ||
        (b.mode != null &&
          !["zen", "blitz", "sprint", "versus", "group"].includes(b.mode)) ||
        (b.device != null && !["mobile", "desktop"].includes(b.device))
      ) {
        send(400, { error: "Yêu cầu không hợp lệ." });
        return;
      }
      // Số liệu phải là số nguyên hợp lý, nếu không bỏ qua (không làm hỏng sự kiện)
      const int = (v: unknown, max: number) =>
        Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max ? (v as number) : null;
      if (b.type === "skills") {
        // Thống kê theo dạng câu của một ván: {mã: {n, ok, sk, ms[]}}. Bỏ qua mục nào sai định dạng.
        const entries =
          b.skills && typeof b.skills === "object" ? Object.entries(b.skills as Record<string, any>) : [];
        const insert = db.prepare(
          "INSERT INTO skill_stats(visitor,user_id,mode,skill,n,ok,sk,ms,created) VALUES(?,?,?,?,?,?,?,?,?)",
        );
        const now = Date.now();
        db.exec("BEGIN");
        try {
          for (const [skill, v] of entries.slice(0, 80)) {
            const n = int(v?.n, 500), ok = int(v?.ok, 500), sk = int(v?.sk, 500);
            if (!SKILL_IDS.has(skill) || n === null || ok === null || sk === null || ok > n || sk > n) continue;
            const ms = (Array.isArray(v.ms) ? v.ms : [])
              .slice(0, 20)
              .filter((x: unknown) => int(x, 600000) !== null);
            insert.run(b.visitor, user?.id ?? null, b.mode ?? null, skill, n, ok, sk, JSON.stringify(ms), now);
          }
          db.exec("COMMIT");
        } catch (e) {
          db.exec("ROLLBACK");
          throw e;
        }
        send(200, { ok: true });
        return;
      }
      db.prepare(
        "INSERT INTO events(visitor,user_id,type,mode,created,device,ms,score,correct,floor,level,wrong) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
      ).run(
        b.visitor,
        user?.id ?? null,
        b.type,
        b.mode ?? null,
        Date.now(),
        b.device ?? null,
        int(b.ms, 6 * 3600000),
        int(b.score, 10000000),
        int(b.correct, 100000),
        int(b.floor, 1000),
        int(b.level, 1000),
        int(b.wrong, 100000),
      );
      send(200, { ok: true });
      return;
    }
    if (url.pathname === '/api/research/events') { send(200,ingestEvents(db,(await readBody()).events,user?.id ?? null,Date.now(),guestOwner)); return; }
    if (req.method==='POST' && url.pathname === '/api/research/return-survey') {send(200,returnSurveyAction(db,await readBody(),user?.id??null));return;}
    if (url.pathname === '/api/research/survey') { send(200,surveyAction(db,await readBody(),user?.id ?? null)); return; }
    if (url.pathname === '/api/research/feedback') { send(200,saveFeedback(db,await readBody(),user?.id ?? null)); return; }
    if (url.pathname === "/api/logout") {
      if (token)
        db.prepare("DELETE FROM sessions WHERE token=?").run(hashToken(token));
      cookie(res, "", true);
      cookie(res, "", true, "nham_guest");
      send(200, { ok: true });
      return;
    }
    if(url.pathname==='/api/delete-account'){
      if(!user||!token){send(401,{error:'Đăng nhập trước khi xóa tài khoản.'});return;}
      if(limited('delete:'+user.id,3,600000)){send(429,{error:'Hãy chờ vài phút rồi thử lại.'});return;}
      const result=await deleteAccount(db,user.id,hashToken(token),await readBody());reportCache?.refreshRevision();cookie(res,'',true);cookie(res,'',true,'nham_guest');send(200,result);return;
    }
    if(url.pathname==='/api/sprint-mastery-activate'){const b=await readBody();if(typeof b.ticket!=='string')throw new Error('Thiếu mã ván.');send(200,activateMastery(db,b.ticket,user?'u:'+user.id:'g:'+(guestOwner??'')));return;}
    if (url.pathname === "/api/start") {
      const b = await readBody();
      if (!["zen", "blitz", "sprint"].includes(b.mode)) throw new Error("Chế độ không hợp lệ.");
      if (b.challengeSeed !== undefined && (!Number.isInteger(b.challengeSeed) || b.challengeSeed < 0 || b.challengeSeed > 0xffffffff))
        throw new Error("Bộ đề thách đấu không hợp lệ.");
      const guest = guestToken ?? randomBytes(32).toString("hex");
      if (!user) cookie(res, guest, false, "nham_guest");
      send(200, startTicket(db, user?.id ?? null, resolveGuestOwner(db,hashToken(guest)), b.mode, b.challengeSeed,b.masteryVersion,b.rules));
      return;
    }
    if(url.pathname==='/api/tower-chunk'){
      const b=await readBody();send(200,appendTowerChunk(db,user?.id??null,guestOwner,b.ticket,b.seq,b.log,b.trainingQuestionTiming));return;
    }
    if(url.pathname==='/api/tower-finish'){
      const b=await readBody();send(200,{ok:true,...finishTowerRun(db,user?.id??null,guestOwner,b.ticket,b.seq,b.durationMs,b.play),records:user?records(user.id,towerRules):[],guestRuns:guestRunCount(db,guestOwner)});return;
    }
    if(url.pathname==='/api/tower-local-start'){
      if(!user){send(401,{error:'Đăng nhập để đồng bộ ván trên máy.'});return;}
      const b=await readBody();send(200,startLocalTower(db,user.id,b.id,b.seed,b.durationMs));return;
    }
    if (url.pathname === "/api/runs") {
      const b = await readBody();
      const result = saveTicket(db, user?.id ?? null, guestOwner, b.ticket, b.result as RunResult);
      send(200, { ok: true, ...result, records: user ? records(user.id,towerRules) : [], guestRuns: guestRunCount(db, guestOwner) });
      return;
    }
    if (!user) { send(401, { error: "Bạn cần đăng nhập để lưu thành tích." }); return; }
    if (url.pathname === "/api/local-runs") {
      const b = await readBody();
      send(200, { ok: true, ...importLocalRun(db, user.id, b.id, b.result) });
      return;
    }
    send(404, { error: "Không tìm thấy." });
  } catch (e) {
    if (/SQLITE_BUSY|SQLITE_FULL|SQLITE_IOERR|SQLITE_READONLY|database is locked|disk is full|disk I\/O|readonly database|database disk image|no such (table|column)/i.test(e instanceof Error?e.message:'')) {
      console.error('Lưu trữ tạm thời chưa sẵn sàng.');
      send(503,{error:'Máy chủ chưa lưu được. Nhật ký vẫn giữ trên máy và sẽ tự đồng bộ lại.'});return;
    }
    if (e instanceof ReferenceError || e instanceof TypeError) {
      console.error('Lỗi xử lý thành tích:', e);
      send(500, { error: 'Máy chủ chưa lưu được. Ván sẽ tự đồng bộ lại.' });
      return;
    }
    send((e as { status?: number })?.status ?? 400, {
      ...(['email_taken','mail_unavailable','phone_invalid'].includes((e as {code?:string})?.code??'')?{code:(e as {code:string}).code}:{}),
      error:
        e instanceof Error && !/SQLITE|UNIQUE|constraint/i.test(e.message)
          ? e.message
          : "Không thể xử lý yêu cầu. Hãy thử lại.",
    });
  }
}
