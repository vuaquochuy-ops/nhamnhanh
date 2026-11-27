import {channelTracking} from '../engine/channelTracking';
import {installState, warmHomescreen} from './homescreenState';
import {inAppBrowser} from '../engine/escapeFlow';
import {cleanPracticeMeasure} from '../engine/practiceMeasure';
import {cleanLibraryMeasure, type LibraryMeasure} from '../engine/libraryMeasure';
import {type TowerSaveObserver} from './towerSaveMeasure';
import {PlayClock, PLAY_TIME_MEASURE} from '../engine/playClock';
import {ACTIVATION_VERSION, GAME_SCREENS} from '../engine/activation';
import {activationSession, currentActivationSession, touchActivation, saveActivationSession, resetActivationSession} from './activationSession';
import {getLanguage} from '../i18n/core';
import {trackingContext} from '../monetization/context';
import {APP_VERSION, APP_NATIVE_RELEASE, ENGAGEMENT_VERSION, EngagementMetrics, setInputDiagnostics, type EngagementData, type EngagementEvent, type QuestionMeasure} from '../engine/engagement';
import {getKeyboardLayout} from '../keyboardLayout';
import {FeelMetrics} from '../engine/feelMetrics';
import {AppState, Platform} from 'react-native';
import {visitFontScale} from './fontScaleMetadata';
import {visitUpdateMetadata} from './updateMetadata';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {api, ApiError} from './api';
import {GROUP_RULESET, VERSUS_RULESET, RULESET, type AnswerLog} from '../engine/modes';

import {Attribution, readAttribution, TRACKING_VERSION} from '../engine/research';
import {analyticsAllowed, analyticsConsentReady, analyticsRevision, subscribeAnalyticsConsent} from './analyticsConsent';
const KEY = 'visitor:v1', QUEUE_KEY = 'tracking:queue:v2';
const id = () => Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
let visitor: Promise<string> | null = null;
let voluntaryVisitor = id();
export function visitorId(): Promise<string> {
  // Voluntary feedback can still work without creating a persistent analytics identity.
  if (!analyticsAllowed()) return Promise.resolve(voluntaryVisitor);
  const token = analyticsRevision();
  visitor ??= (async () => {
    try {
      const old = await AsyncStorage.getItem(KEY);
      if (analyticsAllowed() && token === analyticsRevision() && old && /^[a-f0-9]{32}$/.test(old))
        return old;
    }
    catch { /* bộ nhớ không sẵn sàng */ }
    const v = id();
    try {
      if (analyticsAllowed() && token === analyticsRevision()) await AsyncStorage.setItem(KEY, v);
      if (!analyticsAllowed() || token !== analyticsRevision()) await AsyncStorage.removeItem(KEY);
    }
    catch { /* vẫn chơi được */ }
    return v;
  })();
  return visitor;
}
export async function optionalVisitorId() {
  if (!analyticsAllowed()) return undefined;
  const token = analyticsRevision(), value = await visitorId();
  return analyticsAllowed() && token === analyticsRevision() ? value : undefined;
}
export interface TrackData extends EngagementData {
  promptAutomatic?: 1;
  promptSuppressed?: string;
  suppressReason?: string;
  ms?: number;
  activeMs?: number;
  score?: number;
  correct?: number;
  floor?: number;
  level?: number;
  wrong?: number;
  reason?: string;
  match?: string;
  rules?: string;
  feel?: string; combo?: number; maxCombo?: number; breaks?: number; maxLostCombo?: number; errors?: number; firstErrorAt?: number; answeredAfterError?: number;
}
interface Event {
  event: string;
  visitor: string;
  session: string;
  play: string | null;
  type: string;
  mode: string | null;
  occurred: number;
  version: string;
  account: string | null;
  source: Attribution;
  device: string;
  data: TrackData;
}
let nextLinkSource:Attribution|null=null;
let source: Attribution | null = null, session = id(), lastActivity = Date.now(), account: string | null = null;
let interactionSession: string | null = null;
let unloading = false;
let screenName = 'menu';
const pageId=id(),activationVisits=new Set<string>(),activationInteractions=new Set<string>();let activationSeq=0;
let playIntent: {mode:string;origin:string;entry:string;practice?:import('../engine/practiceMeasure').PracticeMeasure}|null=null;
export interface ResultContext {play:string;mode:string}
const resultListeners=new Set<(result:ResultContext|null)=>void>();
export function subscribeResults(listener:(result:ResultContext|null)=>void){resultListeners.add(listener);return()=>{resultListeners.delete(listener);};}
const notifyResult=(result:ResultContext|null)=>resultListeners.forEach(listener=>listener(result));
const terminalPlays=new Map<string,string>(), terminalTickets=new Map<string,string>(), resultSeen=new Set<string>();
export function setPlayIntent(mode:string,origin:string,entry='manual'){playIntent={mode,origin,entry};trackEngagement('mode_select',mode,{origin,entry});}
export function linkPracticePlay(mode:string,practice:import('../engine/practiceMeasure').PracticeMeasure){if(playIntent?.mode===mode)playIntent.practice=practice;}
export function trackScreen(screen:string,mode?:string){screenName=screen;notifyResult(null);trackEngagement('screen_view',mode,{screen});}
export function trackEngagement(type:EngagementEvent,mode?:string,data:TrackData={}){void enqueue(type,mode,data).then(flushTracking).catch(()=>{});}
/** Practice has its own identities; never emits ranked start/finish or affects activation. */
export function trackPractice(practice:import('../engine/practiceMeasure').PracticeMeasure,mode?:string,owner?:string|null){
 const safe=cleanPracticeMeasure(practice);if(!safe)return;
 void enqueue('practice_flow',mode,{practice:safe,screen:'practice'},null,owner).catch(()=>{});
}
export function trackLibrary(library:LibraryMeasure,owner:string|null){
 const safe=cleanLibraryMeasure(library);if(!safe)return;
 void enqueue('library_flow',undefined,{library:safe,screen:'practice'},null,owner).catch(()=>{});
}
export function currentResultPlay(mode:string){return terminalPlays.get(mode);}
export function trackResultView(mode:string,data:TrackData={}){const play=terminalPlays.get(mode);if(!play||resultSeen.has(play))return;resultSeen.add(play);notifyResult({play,mode});if(resultSeen.size>100)resultSeen.delete(resultSeen.values().next().value!);void enqueue('result_view',mode,data,play).then(flushTracking).catch(()=>{});}
/** Gắn trạng thái thật đang hiện với đúng ván, kể cả lúc xác nhận đến chậm. */
export function trackMasteryView(data:TrackData){
 const play=data.origin==='result'&&data.masteryTicket&&terminalTickets.get('sprint')===data.masteryTicket?terminalPlays.get('sprint')??null:null;
 void enqueue('mastery_view','sprint',data,play).then(flushTracking).catch(()=>{});
}
export const trackTowerSave:TowerSaveObserver=(row,note)=>{
 const play=row.result.telemetryPlay;if(!play||!/^[a-f0-9]{32}$/.test(play))return;
 try{void enqueue('tower_save','zen',{rules:row.result.rules,towerMeasure:'tower-measure-v2',towerSaveState:note.state,towerSaveStage:note.stage,towerSaveCode:note.code,towerSaveRanked:note.ranked===undefined?undefined:+note.ranked},play).then(flushTracking).catch(()=>{});}catch{/* Measurement cannot change a save outcome. */}
};
export function trackResultAction(mode:string,action:string,data:TrackData={}){void enqueue('result_action',mode,{...data,action},terminalPlays.get(mode)??null).then(flushTracking).catch(()=>{});}
function browserGroup(){if(Platform.OS!=='web')return 'native';const ua=typeof navigator==='undefined'?'':navigator.userAgent;return /Edg\//.test(ua)?'edge':/Firefox\//.test(ua)?'firefox':/Chrome\/|CriOS\//.test(ua)?'chrome':/Safari\//.test(ua)?'safari':'other';}
let queue: Event[] = [], writing = Promise.resolve(), sending: Promise<void> | null = null;
const requests = new Set<AbortController>();
const checkpointKeys = new Set<string>();
const loaded = (async () => {
  await analyticsConsentReady;
  try {
    if (!analyticsAllowed()) { await AsyncStorage.removeItem(QUEUE_KEY); return; }
    const token = analyticsRevision();
    const raw = JSON.parse(await AsyncStorage.getItem(QUEUE_KEY) ?? '[]');
    if (analyticsAllowed() && token === analyticsRevision() && Array.isArray(raw))
      queue = raw.filter(e => e && typeof e === 'object' && typeof e.event === 'string' && Number.isFinite(e.occurred)).slice(-1000);
  }
  catch { /* bỏ bộ nhớ hỏng */ }
})();
let preparing: Promise<void> = loaded;
function persist() {
  const snapshot = JSON.stringify(queue);
  writing = writing.then(() => AsyncStorage.setItem(QUEUE_KEY, snapshot)).catch(() => { });
  return writing;
}
subscribeAnalyticsConsent(() => {
  if (analyticsAllowed()) return;
  for (const request of requests) request.abort();
  queue = []; visitor = null; voluntaryVisitor = id(); session = id();
  interactionSession = null; source = null; nextLinkSource = null; playIntent = null;
  terminalPlays.clear(); terminalTickets.clear(); resultSeen.clear();
  activationVisits.clear(); activationInteractions.clear(); setInputDiagnostics(null);
  const checkpoints=[...checkpointKeys];checkpointKeys.clear();
  // Serialize removal after any old snapshot write, including pre-upgrade queues.
  writing = writing.then(async () => {
    await AsyncStorage.removeItem(QUEUE_KEY);
    await AsyncStorage.removeItem(KEY);
    await resumeWriting;
    for(const key of checkpoints)await AsyncStorage.removeItem(key);
    await resetActivationSession();
  }).catch(() => {});
});
/** Chụp nguồn trước khi link thách đấu dọn thanh địa chỉ. */
export function captureEntry() {
  source ??= Platform.OS === 'web' && typeof window !== 'undefined' ? readAttribution(window.location.search) : {};
}
/** Native links carry only the same source allowlist as the web. */
export function captureLinkEntry(value:Attribution){
 const params=new URLSearchParams();
 for(const [key,part]of Object.entries({ref:value.link,arrival:value.arrival,utm_source:value.source,utm_medium:value.medium,utm_campaign:value.campaign,utm_content:value.content}))if(typeof part==='string')params.set(key,part);
 const next=readAttribution(params.toString());
 if(activePlay)nextLinkSource=next;else source=next;
}
export function setTrackingAccount(value: string | null) { account = value; }
export async function forgetTrackingAccount(user:string){
  account=null;nextLinkSource=null;await preparing;await writing;queue=queue.filter(e=>e.account!==user);await persist();
  visitor=null;session=id();source={};interactionSession=null;activationVisits.clear();activationInteractions.clear();
  await AsyncStorage.removeItem(KEY);await resetActivationSession();
}
export function trackingSession() { return session; }
export async function telemetryContext(){const visitor=await optionalVisitorId();return visitor?{visitor,session:trackingSession(),device:device()}:undefined;}
/** Loại thiết bị theo cùng quy tắc của sự kiện client; server Đấu hạng dùng để không ghi mặc định là máy tính. App native luôn 'mobile' (điện thoại/máy tính bảng). */
export const trackingDevice=()=>device() as 'mobile'|'desktop';
function device() { return Platform.OS !== 'web' || (typeof window !== 'undefined' && window.innerWidth < 900) ? 'mobile' : 'desktop'; }
function refreshSession() {
  const now = Date.now();
  if (now - lastActivity > 30 * 60000 && !activePlay) {
    session = id();
    source = {};
  }
}
function enqueue(type: string, mode?: string, data: TrackData = {}, play: string | null = null, owner?:string|null) {
  if (!analyticsAllowed()) return Promise.resolve();
  const token = analyticsRevision();
  captureEntry(); refreshSession();
  const now = Date.now(); lastActivity = now;
  const eligible=GAME_SCREENS.has(data.screen??screenName)&&visible();
  const activity=eligible&&(['visit','screen_view','interaction','game_interaction','first_input'].includes(type)||activePlay!==null);
  if(type==='homescreen_flow'||type==='escape_flow'||type==='versus_invite'||type==='room_view'||type==='room_join')warmHomescreen();
  const channel=['homescreen_flow','escape_flow','versus_invite','room_view','room_join'].includes(type)&&Platform.OS==='web'&&typeof navigator!=='undefined'&&typeof window!=='undefined'?channelTracking(navigator.userAgent,navigator.platform,navigator.maxTouchPoints,(navigator as Navigator&{standalone?:boolean}).standalone===true||!!window.matchMedia?.('(display-mode: standalone)').matches,installState().fromApp,installState().completed):{fromApp:0,browserContext:'other',hsRounds:'0'};
  const context = { event: id(), session, play, type, mode: mode ?? null, occurred: now,
    version: TRACKING_VERSION, account:owner===undefined?account:owner, source: source!, device: device(), data: { lang:getLanguage(), ...trackingContext(), ...data, ...(['homescreen_flow','escape_flow','versus_invite','room_view','room_join'].includes(type)?channel:{}), ...(type==='homescreen_flow'||type==='escape_flow'?{homescreenRules:'v2'}:{}), schema:ENGAGEMENT_VERSION,app:Platform.OS==='web'?APP_VERSION:APP_NATIVE_RELEASE,browser:browserGroup(),displayMode:Platform.OS==='web'&&typeof window!=='undefined'&&typeof navigator!=='undefined'&&((navigator as Navigator&{standalone?:boolean}).standalone===true||window.matchMedia?.('(display-mode: standalone)').matches)?'standalone':'browser',inApp:Platform.OS==='web'&&typeof navigator!=='undefined'?inAppBrowser(navigator.userAgent,navigator.platform,navigator.maxTouchPoints):null,auth:(owner===undefined?account:owner)?'account':'guest',layout:getKeyboardLayout(),screen:data.screen??screenName, rules: data.rules ?? (mode === 'group' ? GROUP_RULESET : mode === 'versus' ? VERSUS_RULESET : mode && mode in RULESET ? RULESET[mode as keyof typeof RULESET] : undefined) } };
  preparing = preparing.then(async () => {
    if (!analyticsAllowed() || token !== analyticsRevision()) return;
    const v=await visitorId(),as=await activationSession(now,activity);
    if (!analyticsAllowed() || token !== analyticsRevision()) return;
    const meta={activation:ACTIVATION_VERSION,pageId,activationEligible:eligible?1:0,...as};
    if(as&&eligible){
      const key=as.activationSession;
      if(!activationVisits.has(key)){activationVisits.add(key);queue.push({...context,event:id(),visitor:v,play:null,type:'game_visit',data:{...context.data,...meta,activationSeq:++activationSeq}});}
      if(type==='game_interaction'){if(activationInteractions.has(key))return;activationInteractions.add(key);}
    }else if(type==='game_interaction')return;
    queue.push({ ...context, visitor:v,data:{...context.data,...meta,...(type==='visit'?{...visitFontScale(),...visitUpdateMetadata()}:{}),activationSeq:++activationSeq} });
    // Giới hạn bộ nhớ: ưu tiên sự kiện đầu/cuối ván hơn nhịp đo thời gian.
    if (queue.length > 1000) {
      let i = queue.findIndex(e => e.type === 'heartbeat');
      if(i<0)i=queue.findIndex(e=>e.type==='library_flow'&&['checkpoint','cards','view'].includes(e.data.library?.action??''));
      if(i<0)i=queue.findIndex(e=>e.type==='practice_flow'&&['checkpoint','cards','view','load'].includes(e.data.practice?.action??''));
      queue.splice(i < 0 ? 0 : i, 1);
    }
    await persist();
  });
  return preparing;
}
export async function flushTracking(): Promise<void> {
  await preparing;
  if (sending)
    return sending;
  sending = (async () => {
    await preparing;
    await writing;
    queue = queue.filter(e => e.occurred >= Date.now() - 7 * 86400000);
    const token = analyticsRevision();
    while (queue.length && analyticsAllowed() && token === analyticsRevision()) {
      const batch = queue.slice(0, 40);
      const controller = new AbortController(); requests.add(controller);
      try {
        await api('research/events', { events: batch }, {signal:controller.signal,keepalive:unloading && JSON.stringify({events:batch}).length<15000});
      } catch (e) {
        if (!(e instanceof ApiError) || e.status === 404 || e.status === 429 || e.status >= 500 || (e.status === 400 && batch.some(row=>row.data.schema===ENGAGEMENT_VERSION)))
          break;
        // Sự kiện cũ sai định dạng không chặn mọi sự kiện mới.
      } finally { requests.delete(controller); }
      if (!analyticsAllowed() || token !== analyticsRevision()) break;
      const sent = new Set(batch.map(e => e.event));
      queue = queue.filter(e => !sent.has(e.event));
      await persist();
    }
  })().finally(() => { sending = null; });
  return sending;
}
/** Android escape can navigate before initTracking attaches pagehide. */
export function flushTrackingForNavigation(): Promise<void> {
  unloading = true;
  return flushTracking().finally(() => { unloading = false; });
}
export function track(type: 'visit' | 'start' | 'finish' | 'quit' | 'room_create' | 'room_join' | 'share' | 'session_end', mode?: string, data: TrackData = {}) {
  void enqueue(type, mode, data).then(flushTracking).catch(() => { });
}
/** Một tín hiệu chạm/gõ trong mỗi phiên; không lưu nội dung người dùng nhập. */
export function trackInteraction(input?:unknown) {
  if (!analyticsAllowed()) return;
  const evidence=typeof input==='string'&&['trusted','accepted_input','native_input'].includes(input)?input:Platform.OS!=='web'?'native_input':undefined;
  if(evidence&&GAME_SCREENS.has(screenName)&&visible()){
    touchActivation();const sid=currentActivationSession();
    if(!sid||!activationInteractions.has(sid))trackEngagement('game_interaction',undefined,{interactionEvidence:evidence});
  }
  refreshSession();
  if (interactionSession === session) return;
  interactionSession = session;
  void enqueue('interaction').then(flushTracking).catch(() => {});
}
export interface PlayTracking {
  playId?:string;
  present?: (meta:import('../engine/questions').TowerQuestionMeta)=>void;
  firstInput: () => void;
  answer: (ok: boolean, combo: number, previous: number, responded?: boolean, detail?: {outcome?:QuestionMeasure['outcome'];ms?:number;skill?:string;level?:number;d?:number;tower?:import('../engine/questions').TowerQuestionMeta}) => void;
  finish: (data?: TrackData) => void;
  quit: (reason?: string) => void;
}
let activePlay: {
  sample: () => void;
  exit: () => void;
} | null = null;
const visible = () => Platform.OS === 'web' && typeof document !== 'undefined' ? !document.hidden : AppState.currentState === 'active';
interface GroupCheckpoint {version:1;consentVersion:1;play:string;started:number;ended:boolean;entered:boolean;submitted:boolean;firstInputMs?:number;firstSubmitMs?:number;visibleMs:number;inputMs:number;feel:ReturnType<FeelMetrics['checkpoint']>;engagement:{acceptedInputs:number;staleInputs:number;duplicatePointers:number;questionNo:number;wrongStreak:number};}
let resumeWriting=Promise.resolve();
function saveGroupCheckpoint(key:string,value:GroupCheckpoint){
 const data=JSON.stringify(value);
 // Web ghi đồng bộ ở pagehide; không mất đoạn đo trước reload vì phải đợi promise storage.
 if(Platform.OS==='web'&&typeof window!=='undefined'){try{window.localStorage.setItem(key,data);return;}catch{}}
 resumeWriting=resumeWriting.then(()=>AsyncStorage.setItem(key,data)).catch(()=>{});
}
export async function beginGroupPlay(snapshot:()=>TrackData,match:string,key:string,existingOnly=false):Promise<PlayTracking|null>{
 if(!analyticsAllowed())return existingOnly?null:beginPlay('group',snapshot,match);
 const consentToken=analyticsRevision();checkpointKeys.add(key);
 let checkpoint:GroupCheckpoint|undefined;
 try{const value=JSON.parse(await AsyncStorage.getItem(key)??'null');
  const counters=['acceptedInputs','staleInputs','duplicatePointers','questionNo','wrongStreak'];
  const feelKeys=['maxCombo','breaks','maxLostCombo','errors','firstErrorAt','answeredAfterError'];
  if(value?.version===1&&value.consentVersion===1&&/^[a-f0-9]{32}$/.test(value.play)&&Number.isFinite(value.started)&&value.started<=Date.now()&&value.started>Date.now()-86400000&&
   ['ended','entered','submitted'].every(k=>typeof value[k]==='boolean')&&['visibleMs','inputMs'].every(k=>Number.isFinite(value[k])&&value[k]>=0)&&
   Array.isArray(value.feel?.seen)&&value.feel.seen.every((n:unknown)=>Number.isFinite(n))&&feelKeys.every(k=>Number.isFinite(value.feel?.data?.[k]))&&
   (value.feel.waitingAfterError===null||Number.isFinite(value.feel.waitingAfterError))&&counters.every(k=>Number.isSafeInteger(value.engagement?.[k])&&value.engagement[k]>=0))checkpoint=value;
 }catch{/* Storage hỏng không chặn chơi. */}
 if(!analyticsAllowed()||consentToken!==analyticsRevision())return existingOnly?null:{firstInput(){},answer(){},finish(){},quit(){}};
 if(existingOnly&&!checkpoint)return null;
 if(checkpoint?.ended){terminalPlays.set('group',checkpoint.play);return null;}
 return beginPlay('group',snapshot,match,{key,checkpoint});
}
/** Một mã ván từ lúc bắt đầu thật tới kết thúc; thời gian nhìn màn hình tách khỏi điểm/phạt. */
export function beginPlay(mode: string, snapshot: () => TrackData = () => ({}), match?: string,resume?:{key:string;checkpoint?:GroupCheckpoint}): PlayTracking {
  const token = analyticsRevision(), allowed = () => analyticsAllowed() && token === analyticsRevision();
  if (!allowed()) return {firstInput(){},answer(){},finish(){},quit(){}};
  if (Date.now() - lastActivity > 30 * 60000 && !activePlay)
    track('visit');
  notifyResult(null);
  const cp=resume?.checkpoint;
  const play=cp?.play??id(),started=cp?.started??Date.now(),feel=new FeelMetrics(),clock=new PlayClock(Date.now(),visible()),engagement=new EngagementMetrics(()=>clock.interact(Date.now(),visible()));
  if(cp){clock.visibleMs=Math.max(0,cp.visibleMs||0);clock.inputMs=Math.max(0,Math.min(cp.inputMs||0,clock.visibleMs));feel.restore(cp.feel);Object.assign(engagement,cp.engagement);}

  setInputDiagnostics(engagement);
  const intent=playIntent?.mode===mode?playIntent:{origin:screenName,entry:'manual',practice:undefined};playIntent=null;
  const previousPlay=terminalPlays.get(mode);
  let submitted=cp?.submitted??false,firstInputMs=cp?.firstInputMs,firstSubmitMs=cp?.firstSubmitMs;
  let ended = false, entered = cp?.entered??false;
  const sample = () => clock.sample(Date.now(),visible());
  const emit = (type: string, extra: TrackData = {}) => {
    if (!allowed()) return;
    sample();
    void enqueue(type, mode, { ...snapshot(), ...feel.snapshot(), ...engagement.take(), firstInputMs,firstSubmitMs,origin:intent.origin,entry:intent.entry,practice:intent.practice,previousPlay, ...extra, match, ms: Date.now() - started, activeMs:clock.visibleMs, inputActiveMs:clock.inputMs, playTimeMeasure:PLAY_TIME_MEASURE }, play).then(flushTracking).catch(() => { });
    if(resume)saveGroupCheckpoint(resume.key,{version:1,consentVersion:1,play,started,ended,entered,submitted,firstInputMs,firstSubmitMs,visibleMs:clock.visibleMs,inputMs:clock.inputMs,feel:feel.checkpoint(),engagement:{acceptedInputs:engagement.acceptedInputs,staleInputs:engagement.staleInputs,duplicatePointers:engagement.duplicatePointers,questionNo:engagement.questionNo,wrongStreak:engagement.wrongStreak}});
  };
  const current = { sample: () => { if (!ended)
      emit('heartbeat'); },exit:()=>{if(!ended)emit('page_exit',{reason:'pagehide'});} };
  activePlay = current;
  if(!cp){emit('start');emit('play_ready');}else emit('heartbeat');
  const timer = setInterval(() => emit('heartbeat'), 20000);
  const change = () => emit('heartbeat');
  const subscription = AppState.addEventListener('change', change);
  if (Platform.OS === 'web' && typeof document !== 'undefined')
    document.addEventListener('visibilitychange', change);
  const end = (type: string, extra: TrackData) => {
    if (ended)
      return;
    ended = true;
    clearInterval(timer);
    subscription.remove();
    if (typeof document !== 'undefined')
      document.removeEventListener('visibilitychange', change);
    while(allowed()&&(engagement.pending.length>40||engagement.presented.length>40))emit('heartbeat');
    if (!allowed()) { if(activePlay===current)activePlay=null; return; }
    emit(type, extra);terminalPlays.set(mode,play);
    const ticket=snapshot().masteryTicket;if(ticket)terminalTickets.set(mode,ticket);else terminalTickets.delete(mode);
    if (activePlay === current){activePlay = null;setInputDiagnostics(null);if(nextLinkSource){source=nextLinkSource;nextLinkSource=null;}}
  };
  return {playId:play,present:meta=>{if(!ended&&allowed())engagement.present(meta);}, firstInput: () => {
    if (ended || entered || !allowed()) return;
    entered = true; firstInputMs=Date.now()-started;trackInteraction(Platform.OS==='web'?'accepted_input':'native_input'); emit('first_input');
  }, answer: (ok, combo, previous, responded = true, detail = {}) => {
    if (ended || !allowed()) return;
    engagement.answer(detail.outcome??(ok?'correct':responded?'wrong':'timeout'),detail.ms,detail);
    if(responded&&detail.outcome!=='skip'&&!submitted){submitted=true;firstSubmitMs=Date.now()-started;emit('first_submit');}
    const reached = feel.answer(ok, combo, previous, Date.now() - started, responded);
    for (const step of reached) emit('combo_reach', { combo: step });
  }, finish: (data = {}) => end('finish', data), quit: (reason = 'navigation') => end('quit', { reason }) };
}
/** Các nhịp đo cuối được giữ trong hàng đợi; đóng tab chỉ là dấu kết thúc phiên, không suy đoán lý do. */
export function initTracking(initialScreen='menu') {
  screenName=initialScreen;captureEntry();
  track('visit');
  let lastAllowed=analyticsAllowed();
  const offConsent = subscribeAnalyticsConsent(() => {
    const allowed=analyticsAllowed();
    if (allowed&&!lastAllowed) { track('visit'); trackEngagement('screen_view', undefined, {screen:screenName}); }
    lastAllowed=allowed;
  });
  const timer = setInterval(() => void flushTracking(), 15000);
  const hide = () => {void saveActivationSession();unloading=true;activePlay?.sample();activePlay?.exit();track('session_end');};
  const online = () => void flushTracking();
  const interact = (event: globalThis.Event & { isTrusted?: boolean }) => { if (event.isTrusted) trackInteraction('trusted'); };
  const show = (event: PageTransitionEvent) => { unloading=false;if (event.persisted)
    track('visit'); };
  const activated=()=>{if(visible()&&GAME_SCREENS.has(screenName))trackEngagement('screen_view',undefined,{screen:screenName});};
  let errorCount=0;
  const clientError=()=>{if(errorCount++<5)trackEngagement('client_error',undefined,{status:'runtime'});};
  const nativeState=Platform.OS!=='web'?AppState.addEventListener('change',state=>{
    if(state==='active'){unloading=false;activated();void flushTracking();}
    else if(state==='background'){void saveActivationSession();activePlay?.sample();track('session_end');}
  }):null;
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.addEventListener('error',clientError);window.addEventListener('unhandledrejection',clientError);
    window.addEventListener('pagehide', hide);
    window.addEventListener('online', online);
    window.addEventListener('pageshow', show);document.addEventListener('visibilitychange',activated);
    window.addEventListener('pointerdown', interact, { capture: true, passive: true });
    window.addEventListener('keydown', interact, true);
    window.addEventListener('click', interact, true);
  }
  return () => { offConsent();clearInterval(timer);nativeState?.remove(); if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.removeEventListener('error',clientError);window.removeEventListener('unhandledrejection',clientError);
    window.removeEventListener('pagehide', hide);
    window.removeEventListener('online', online);
    window.removeEventListener('pageshow', show);document.removeEventListener('visibilitychange',activated);
    window.removeEventListener('pointerdown', interact, true);
    window.removeEventListener('keydown', interact, true);
    window.removeEventListener('click', interact, true);
  } };
}
/**
 * Gộp nhật ký ván chơi theo dạng câu (mã kỹ năng) rồi gửi một lần: số lần thử, số đúng, số bỏ qua và
 * thời gian của các câu đúng ngay lần đầu. Dùng để chỉnh độ khó của từng dạng câu bằng số liệu thật.
 * Các câu thuộc ngân hàng kỹ năng đều có mã. Đây là số liệu phân tích, không dùng để chấm điểm.
 */
export function trackSkills(mode: string, log: AnswerLog[]) {
  if (!analyticsAllowed()) return;
  const token = analyticsRevision();
  const agg: Record<string, {
    n: number;
    ok: number;
    sk: number;
    ms: number[];
  }> = {};
  for (const e of log) {
    if (!e.skill)
      continue;
    const a = (agg[e.skill] ??= { n: 0, ok: 0, sk: 0, ms: [] });
    a.n += 1;
    if (e.skipped)
      a.sk += 1;
    else if (e.correct) {
      a.ok += 1;
      if (e.ms !== undefined && a.ms.length < 20)
        a.ms.push(Math.round(e.ms));
    }
  }
  if (Object.keys(agg).length === 0)
    return;
  void visitorId()
    .then(async (v) => {
      if (!analyticsAllowed() || token !== analyticsRevision()) return;
      const controller = new AbortController(); requests.add(controller);
      try { await api('track', { visitor: v, type: 'skills', mode, skills: agg }, {signal:controller.signal}); }
      finally { requests.delete(controller); }
    })
    .catch(() => { });
}
