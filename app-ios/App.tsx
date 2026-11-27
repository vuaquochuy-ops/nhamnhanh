import {FairPlayNotice} from './src/safety/FairPlayNotice';
import {AppUpdateGate} from './src/update/AppUpdateGate';
import {initMonetization, maybeAskAtt, markLinkArrival, noteSoloCompleted, pregameAd, type Placement} from './src/monetization/store';
import {onFairPlayLockDetected} from './src/account/api';
import {HocHanhEntry} from './src/hocHanh/HocHanhEntry';
import {hocHanhEnabled} from './src/hocHanh/featureFlag';
import {Suspense} from 'react';
import {hocHanhScreenComponent} from './src/hocHanh/lazyScreen';
import {SixSevenNative} from './src/effects/SixSevenNative';
import {bufferedFeedbackAvailable} from './src/audio/bufferedFeedback';
import {pencilAvailable} from './src/pencil/native';
import {AndroidBackContext, useAndroidBack} from './src/native/useAndroidBack';
import {practiceVisit, type PracticeEntry, type PracticeReturn} from './src/training/practiceJourney';
import {reviewFor, type Match} from './src/practice/model';
import {currentResultPlay, linkPracticePlay, trackPractice, trackEngagement, captureEntry, captureLinkEntry, initTracking, setTrackingAccount, trackInteraction, trackScreen, setPlayIntent, trackResultView, trackResultAction} from './src/account/track';
import {NativePracticeScreen} from './src/training/NativePracticeScreen';
import {Pressable, View, AppState, Platform, ScrollView, Linking, useWindowDimensions} from 'react-native';
import {Text} from './src/i18n/ui';
import {readGroupInvite, groupInviteCode} from './src/group/invite';
import {useAppLinks} from './src/links/useAppLinks';
import {AppLinkPrompt} from './src/links/AppLinkPrompt';
import {useShortcuts} from './src/components/useKeyboardKeys';
import {SprintMasteryCard} from './src/components/SprintMasteryCard';
import {loadMastery, cacheMastery, readCachedMastery} from './src/account/sprintMastery';
import {MASTERY_VERSION, emptyMastery, type SprintMasteryState, type MasteryPlayContext} from './src/engine/sprintMastery';

import {useEffect, useRef, useState} from 'react';

import {versusInviteCode, removeVersusInvite} from './src/versus/invite';
import {HomescreenGate, HomescreenGuide} from './src/components/HomescreenInstall';
import {completeHomescreenRound, refreshHomescreenSnapshot, pendingInstallResume, isStandalone} from './src/account/homescreen';
import {BrowserEscapeGate} from './src/components/BrowserEscapeGate';
import {warmSoloCount, recordSoloCompletion} from './src/account/accountPrompt';
import {LibraryEntryObserver} from './src/training/LibraryEntryObserver';
import {TrainingScreen} from './src/training/TrainingScreen';
import {trainingLibraryEnabled} from './src/training/featureFlag';
import {measureId, peekPracticeTransfer, readPracticeTransfer, recordPracticeTransfer, practiceEvent, type PracticeTransfer} from './src/practice/telemetry';

import {usePracticePreload} from './src/practice/usePracticePreload';
import {cancelHistoryRequests, invalidateHistory} from './src/practice/historyCache';
import {PracticeScreen} from './src/screens/PracticeScreen';

import {recordMatch} from './src/practice/storage';





import {loadSprintBoard} from './src/account/sprintLeaderboard';
import {rankedSprintTier} from './src/engine/sprintLeaderboard';




import {AccountProvider, useAccount} from './src/account/AccountProvider';
import {LanguageLifecycle, useLanguage} from './src/i18n/store';
import {api, type StartTicket} from './src/account/api';
import {type SaveOutcome} from './src/account/runQueue';

import {PasswordResetScreen} from './src/screens/PasswordResetScreen';
import {readPasswordResetFromLocation} from './src/account/passwordReset';
import {AccountScreen} from './src/screens/AccountScreen';
import {LeaderboardScreen} from './src/screens/LeaderboardScreen';
import {colors} from './src/theme';
import {StatusBar} from 'expo-status-bar';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {MenuScreen} from './src/screens/MenuScreen';
import {GameScreen} from './src/screens/GameScreen';
import {ResultScreen} from './src/screens/ResultScreen';
import {ModeId, RunResult, RULESET} from './src/engine/modes';
import {getBest, getBestTitle, submitRun} from './src/engine/records';
import {buildScoreInsight, scoreResultMeasure, resultScope, type ScoreInsight} from './src/engine/soloResult';
import {titleIndexFor, computeRating} from './src/engine/rank';
import {type RecalledField, recallField, rememberField} from './src/engine/sprintFieldStore';
import {type SprintHistory, sprintResultMeasure, buildSprintInsight, type SprintInsight} from './src/engine/sprintResult';
import {positionFor} from './src/engine/sprintField';


import {loadSprintHistory, saveSprintHistory} from './src/engine/sprintHistoryStore';
import {newTempleRecord, templeRecordFor, type TempleRecord} from './src/engine/temple';
import {applyLocalRun} from './src/engine/localRating';
import {type RatingView} from './src/engine/rating';
import {GroupScreen} from './src/screens/GroupScreen';
import {VersusFlow} from './src/screens/versus/VersusFlow';
import {initSounds, prepareGameSounds} from './src/audio/sounds';
import {FeedbackReady} from './src/audio/FeedbackReady';
import {initMusic, setMusicScene, resumeMusic, suspendMusic} from './src/audio/music';
import {ReturnSurvey} from './src/components/ReturnSurvey';
import {RecoveryEmailPrompt} from './src/components/RecoveryEmailPrompt';
import {DebugHud} from './src/components/DebugHud';
import {debugEnabled} from './src/debug';
import {DesktopShell, NavTarget, useIsDesktop} from './src/components/layout';
import {ChallengeScreen} from './src/screens/ChallengeScreen';
import {useScreenHistory} from './src/components/useScreenHistory';
import {Challenge, readChallengeFromLocation} from './src/engine/challenge';
import {readEntryMode} from './src/engine/research';
import {NativeHomeScreen} from './src/native/NativeHomeScreen';
import {NativeFriendsScreen} from './src/native/NativeFriendsScreen';
import {NativeTempleScreen} from './src/native/NativeTempleScreen';
import {NativeTabs} from './src/native/NativeChrome';
import {RankedFlow} from './src/screens/ranked/RankedFlow';

type Screen =
  | {name:"hoc-hanh"}
  | {name:"sprint-ready";game:Extract<Screen,{name:"game"}>;mastery:SprintMasteryState}
  | { name: "entry"; mode: "sprint" | "blitz" }
  | { name: "menu" }
  | { name: "friends" }
  | { name: "ranked" }
  | { name: "practice";entry:PracticeEntry;returnTo?:Extract<Screen,{name:"result"}>;fromRanked?:boolean }
  | { name: "account";initialForm?:'login'|'register';claim?:{mode:ModeId;pb:number} }
  | { name: "password-reset"; token: string }
  | { name: "leaderboard"; personal?:boolean; ranked?:boolean }
  | { name: "versus"; joinCode?:string;inviteCode?:string }
  | { name: "group"; inviteCode?:string }
  | { name: "challenge"; challenge: Challenge }
  | {
      name: "game";
      owner:string|null;ownerEpoch:number;
      mode: ModeId;
      key: number;
      seed?: number;
      ticket?: StartTicket;
      mastery?: MasteryPlayContext;
      skipRules?: boolean;
      challenge?: Challenge | null;
      /** Kỷ lục điểm cần phá khi bắt đầu ván (null nếu chưa có) — để hiện hiệu ứng "VÃI" đúng lúc phá kỷ lục */
      best?: number | null;
      practiceLink?:PracticeTransfer;
      resultContext?: { recalled: Omit<RecalledField,'fieldSource'> & { fieldSource: RecalledField['fieldSource'] | 'ticket' }; history: SprintHistory };
    }
  | {
      name: "result";
      reviewOwner:string|null;
      result: RunResult;
      record: { isNew: boolean; previous: number | null };
      challenge?: Challenge | null;
      /** NQ sau ván này (Blitz): từ server nếu ván được lưu, ước tính trên máy nếu là khách */
      rating?: RatingView | null;
      /** Đang chờ server tính NQ */
      ratingPending?: boolean;
      saved?: SaveOutcome;
      /** Vị trí/câu khịa Nước Rút, tính trên máy lúc kết thúc ván */
      sprint?: SprintInsight;
      solo?: ScoreInsight;
    };

function mapResult(screen:Screen,update:(result:Extract<Screen,{name:'result'}>)=>Extract<Screen,{name:'result'}>):Screen {
  if(screen.name==='result')return update(screen);
  if(screen.name==='practice'&&screen.returnTo)return {...screen,returnTo:update(screen.returnTo)};
  return screen;
}

import {KeyboardRoot} from './src/native/KeyboardRoot';

export default function App() {
  return (
    <KeyboardRoot><BrowserEscapeGate><HomescreenGate><AccountProvider>
      <LanguageLifecycle />
      <GameApp />
      <FairPlayAccountGate />
      {Platform.OS!=='web'&&<AppUpdateGate />}
    </AccountProvider></HomescreenGate></BrowserEscapeGate></KeyboardRoot>
  );
}

// Khoá tạm tài khoản (port web 9fa5801): thông báo + khiếu nại; lỗi 423 FAIRPLAY_LOCKED từ ván đang mở sẽ làm mới hồ sơ để hiện thông báo.
function FairPlayAccountGate(){
  const a=useAccount();
  useEffect(()=>onFairPlayLockDetected(()=>{if(a.user)void a.refresh(false).catch(()=>{});}),[a.user?.id]);
  return <FairPlayNotice userId={a.user?.id??null} locked={!!a.fairPlay?.locked} cases={a.fairPlay?.cases} onRefresh={()=>a.refresh(false)} onLogout={a.logout}/>;
}

function GameApp() {
  useLanguage();
  const account = useAccount();
  const appOwner=useRef({id:account.user?.id??null,epoch:0});
  if(appOwner.current.id!==(account.user?.id??null))appOwner.current={id:account.user?.id??null,epoch:appOwner.current.epoch+1};
  const [mastery,setMastery]=useState<SprintMasteryState>(emptyMastery);
  const [masteryLoaded,setMasteryLoaded]=useState(false);
  const [masteryRefresh,setMasteryRefresh]=useState(0);
  const [masteryOwner,setMasteryOwner]=useState<string|null|undefined>(undefined);
  const [cachedMastery,setCachedMastery]=useState<{owner:string|null;state:SprintMasteryState}|null>(null);
  const displayOwner=account.user?.id??account.displayProfile?.user.id??null;
  useEffect(()=>{let alive=true;void readCachedMastery(displayOwner).then(state=>{if(alive)setCachedMastery({owner:displayOwner,state});});return()=>{alive=false;};},[displayOwner]);
  useEffect(()=>{
    if(account.sessionState!=='ready')return;
    let alive=true;
    let request=0;
    const owner=account.user?.id??null;
    const reload=()=>{const current=++request;void loadMastery(owner,()=>alive&&current===request).then(s=>{if(alive&&current===request){setMastery(s);setMasteryOwner(owner);setMasteryLoaded(true);}});};
    reload();
    // A game saved on another device changes mastery without changing this tab's account or queue.
    const onVisible=()=>{if(!document.hidden)reload();};
    if(Platform.OS==='web'){document.addEventListener('visibilitychange',onVisible);window.addEventListener('focus',onVisible);}
    return()=>{alive=false;if(Platform.OS==='web'){document.removeEventListener('visibilitychange',onVisible);window.removeEventListener('focus',onVisible);}};
  },[account.user?.id,account.sessionState,account.queuedRuns.length,masteryRefresh]);
  const native=Platform.OS!=='web';
  // 1.0.3: App Store, /app-config.json, quyền "đã mua" (chỉ iOS; web/Android luôn tắt).
  const [moneyReady,setMoneyReady]=useState(false);
  useEffect(()=>{if(native)void initMonetization().finally(()=>setMoneyReady(true));},[]);
  // Đấu hạng tự báo khi nào được hiện thanh tab (ẩn khi tìm trận, đấu, xem kết quả).
  const [rankedTabs,setRankedTabs]=useState(true);
  useEffect(()=>{
    if(Platform.OS==='android'&&process.env.EXPO_PUBLIC_AUDIO_LATENCY_LOG==='1')
      console.info('[android-capabilities]',JSON.stringify({bufferedFeedbackAvailable,pencilAvailable}));
  },[]);
  const appLinks=useAppLinks();
  useEffect(()=>{if(appLinks.incoming)markLinkArrival();},[appLinks.incoming]);
  const [entryRequest,setEntryRequest]=useState(0);
  const shownMastery=masteryLoaded&&masteryOwner===(account.user?.id??null)?mastery:undefined;
  const menuMastery=masteryLoaded&&masteryOwner===displayOwner?mastery:cachedMastery?.owner===displayOwner?cachedMastery.state:undefined;
  useEffect(()=>{void warmSoloCount();},[]);
  const templeTier=rankedSprintTier(menuMastery),templeBest=JSON.stringify(menuMastery?.best??{});
  useEffect(()=>{if(account.sessionState!=='ready'||!menuMastery)return;void loadSprintBoard(account.user?.id??null,templeTier).catch(()=>{});},[account.user?.id,account.sessionState,templeTier,templeBest]);
  const [notice, setNotice] = useState("");
  const [starting, setStarting] = useState(false);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 5000);
    return () => clearTimeout(timer);
  }, [notice]);
  const [accountReturn, setAccountReturn] = useState<Screen | null>(null);
  const [lastMode, setLastMode] = useState<ModeId>(Platform.OS==='web'?"blitz":"sprint");
  const templeRecord = useRef<TempleRecord | null>(null);
  // Mở từ link thách đấu thì vào thẳng màn hình thách đấu
  const [screen, setScreen] = useState<Screen>(() => {
    const reset = readPasswordResetFromLocation();
    if (reset !== null) return { name: 'password-reset', token: reset };
    captureEntry();
    if(isStandalone()||pendingInstallResume())return {name:'menu'};
    const group=readGroupInvite();
    if(group)return {name:"group",inviteCode:group};
    const duel=Platform.OS==='web'&&typeof location!=='undefined'?versusInviteCode(location.href):null;
    if(duel){removeVersusInvite();return {name:"versus",inviteCode:duel};}
    if(Platform.OS==='web'&&typeof window!=='undefined'){
      try{if(window.history.state?.nhamScreen==='group'&&/^\d{6}$/.test(window.localStorage.getItem('group:room:v1')??''))return {name:'group'};}catch{/* Storage bị chặn vẫn mở game bình thường. */}
    }
    const c = readChallengeFromLocation();
    const mode = typeof window !== 'undefined' && window.location ? readEntryMode(window.location.search) : null;
    return c ? { name: "challenge", challenge: c } : mode ? { name: "entry", mode } : { name: "menu" };
  });

  // Mở link mới trong cùng tab cũng phải chuyển đúng tài khoản, không giữ mã link trước.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const openReset = () => { const token = readPasswordResetFromLocation(); if (token !== null) setScreen({ name: 'password-reset', token }); };
    window.addEventListener('hashchange', openReset);
    return () => window.removeEventListener('hashchange', openReset);
  }, []);

  const screenRef = useRef(screen); screenRef.current = screen;
  // ATT một lần, lúc vừa mở app ở Home (spec 2.9); store tự kiểm nước/nhóm/5 ván/popup/đã hỏi.
  const attTried=useRef(false);
  useEffect(()=>{if(!native||!moneyReady||attTried.current||screen.name!=='menu')return;const id=setTimeout(()=>{attTried.current=true;void maybeAskAtt();},1200);return()=>clearTimeout(id);},[moneyReady,screen.name]);
  useEffect(()=>{if(screenRef.current.name==='practice'&&screenRef.current.entry.owner!==appOwner.current.id)setScreen({name:'menu'});},[account.user?.id]);
  const entryStarted = useRef(false);
  const linkNeedsConfirmation=['game','group','versus'].includes(screen.name);
  const openIncomingLink=()=>{
    const incoming=appLinks.incoming;if(!incoming||starting)return;
    // Never pass the URL, reset token or challenge payload to tracking.
    captureLinkEntry(incoming.source);
    entryStarted.current=false;setEntryRequest(value=>value+1);
    setAccountReturn(null);setNotice('');setScreen(incoming.screen);appLinks.dismiss();
  };
  useEffect(()=>{
    if(!native||!appLinks.incoming||starting||account.sessionState==='checking'||linkNeedsConfirmation)return;
    openIncomingLink();
  },[appLinks.incoming,starting,account.sessionState,linkNeedsConfirmation]);
  useScreenHistory<Screen>(screen.name === 'entry' ? { name: 'menu' } : screen, setScreen, { name: "menu" });
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location || (!readEntryMode(window.location.search)&&!readGroupInvite())) return;
    const url = new URL(window.location.href); url.searchParams.delete('mode');url.searchParams.delete('group');
    // Giữ nguồn cho tracking, bỏ lệnh mở để reload sau khi rời phòng không tự vào lại.
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
  }, []);

  useEffect(() => { setTrackingAccount(account.user?.id ?? null); }, [account.user?.id]);
  useEffect(()=>{queueMicrotask(()=>{trackScreen(screen.name,screen.name==='game'||screen.name==='entry'?screen.mode:screen.name==='result'?screen.result.mode:screen.name==='group'||screen.name==='versus'?screen.name:undefined);if(screen.name==='result')trackResultView(screen.result.mode,{rules:screen.result.rules,sprintTier:screen.result.sprintTier,masteryVersion:screen.result.masteryVersion,recordScope:(screen.result.sprintTier??1)>1?'mastery':'all_rules',recordBefore:screen.record.previous??undefined,resultValue:screen.result.mode==='sprint'?screen.result.durationMs:screen.result.score,recordStatus:screen.record.isNew?(screen.record.previous===null?'first':'improved'):'none',...(screen.sprint?sprintResultMeasure(screen.result,screen.sprint,mastery,screen.saved?.mastery):screen.solo?scoreResultMeasure(screen.result,screen.solo):{})});});},[screen.name,screen.name==='game'?screen.key:screen.name==='result'?screen.result.seed:null]);
  const desktop = useIsDesktop();
  const hocHanhDesktop=useWindowDimensions().width>=1024;
  const openHocHanh=(origin:"home_tile"|"desktop_nav"="home_tile")=>{trackEngagement("hoc_hanh_open",undefined,{hocOrigin:origin});setScreen({name:"hoc-hanh"});};
  useShortcuts({enter:()=>{if(screen.name==='sprint-ready')setScreen(screen.game);},escape:()=>setScreen({name:'menu'})},desktop&&screen.name==='sprint-ready');
  const saveId = screen.name === "result" ? screen.saved?.id : screen.name==='practice'?screen.returnTo?.saved?.id:undefined;
  useEffect(() => {
    if (!saveId) return;
    const receipt = account.receiptFor(saveId);
    const queued = account.queuedRuns.find(r => r.id === saveId);
    if(receipt?.mastery)setMastery(receipt.mastery.state);
    setScreen(current => mapResult(current,s => {
      if (s.name !== "result" || s.saved?.id !== saveId || s.saved.status === "account") return s;
      if (receipt?.status === "account" && account.user) return { ...s, ratingPending: false,
        rating: receipt.ranked ? account.rating ?? receipt.rating : s.rating,
        saved: { mastery:receipt.mastery, id: saveId, status: "account", ranked: receipt.ranked, rating: receipt.ranked ? account.rating ?? null : null,
          message: receipt.ranked ? "Đã lưu vào tài khoản và bảng kỷ lục. NQ xếp hạng khi đủ 60 câu." : "Đã lưu tiến trình và thành tích vào hồ sơ riêng." } };
      if (native&&receipt?.status==='guest'&&!account.user&&s.saved.status!=='guest')return {...s,ratingPending:false,
        saved:{mastery:receipt.mastery,id:saveId,status:'guest',ranked:receipt.ranked,rating:null,message:'Đã giữ ván khách. Đăng ký hoặc đăng nhập để chuyển thành tích vào tài khoản.'}};
      if (queued?.status === "rejected" && s.saved.status !== "rejected") return { ...s, ratingPending: false,
        saved: { ...s.saved, status: "rejected", message: `Chưa được xếp hạng: ${queued.reason}. Nhật ký vẫn giữ trên máy.` } };
      return s;
    }));
  }, [saveId, account.queuedRuns, account.user?.id, account.rating]);

  useEffect(() => {
    const viewport = typeof window !== 'undefined' ? window.visualViewport : null;
    const resize = () => {
      if (typeof document !== 'undefined' && viewport) document.documentElement.style.setProperty('--app-height', `${viewport.height}px`);
    };
    resize(); viewport?.addEventListener('resize', resize);
    const dispose = initTracking(screenRef.current.name);
    void initSounds().catch(() => {});
    if(Platform.OS!=='web')void prepareGameSounds().catch(()=>{});
    let audioMounted = true;
    void initMusic().then(() => { if(audioMounted)setMusicScene("menu"); }).catch(() => {});
    return () => { audioMounted=false;dispose();setMusicScene('off');viewport?.removeEventListener('resize', resize); };
  }, []);

  useEffect(()=>{
    if(Platform.OS==='web')return;
    const subscription=AppState.addEventListener('change',state=>{
      if(state==='active')resumeMusic();
      else if(state==='background')suspendMusic();
    });
    return()=>subscription.remove();
  },[]);

  const play = async (mode: ModeId, challenge?: Challenge | null, restart = false, practiceLink?:PracticeReturn, via?:'home'|'card') => {
    if (starting) return;
    const originScreen=screenRef.current,owner=appOwner.current.id,ownerEpoch=appOwner.current.epoch;
    const stillCurrent=()=>screenRef.current===originScreen&&appOwner.current.epoch===ownerEpoch;
    const origin = originScreen.name;
    const directEntry = origin === 'entry' && mode === 'sprint' && !challenge;
    const fallbackMastery=Platform.OS==='web'?mastery:(shownMastery??{...emptyMastery(),verified:false});
    setPlayIntent(mode,origin,restart?'restart':origin==='entry'?'automatic':'manual');
    if(practiceLink)linkPracticePlay(mode,{version:'practice-measure-v1',action:'return_start',...practiceLink});
    setStarting(true);
    cancelHistoryRequests();setStarting(true);
    setNotice("");
    try {
      // 1.0.3 "ván tiếp theo có giá": quảng cáo (nếu đủ luật) hiện TRƯỚC khi lấy vé, đóng là vào ván ngay.
      // Chỉ Play again ở kết quả, nút Chơi/thẻ chế độ ở Home; mọi lối khác (link, Luyện tập, thách đấu…) bị chặn.
      if(native){
        const placement:Placement|null=challenge||practiceLink||restart?null:origin==='result'?'pregame_retry':origin==='menu'&&via?(via==='card'?'pregame_card':'pregame_home'):null;
        await pregameAd(mode,placement,{before:suspendMusic,after:resumeMusic});
        if(!stillCurrent())return;
      }
      let ticket: StartTicket | undefined;
      try { ticket = await api<StartTicket>("start", { mode, ...(mode==='zen'?{rules:RULESET.zen}:{}), ...(!challenge&&mode==='sprint'?{masteryVersion:MASTERY_VERSION}:{}), ...(challenge ? { challengeSeed: challenge.seed } : {}) }, { timeoutMs: 2500 }); }
      catch (e) {
        if (!stillCurrent()) return;
        setNotice("Chưa xác nhận được ván với máy chủ. Bạn vẫn có thể chơi; ván này sẽ được giữ trong hồ sơ riêng.");
      }
      if (!stillCurrent()) return;
      setLastMode(mode);
      if(ticket&&mode==='sprint'&&!challenge&&(!ticket.mastery||ticket.masteryVersion!==MASTERY_VERSION))throw new Error('Server đang cập nhật hành trình. Thử lại sau một chút nhé.');
      rememberField(ticket?.field,account.user?.id ?? null);
      if (ticket && (ticket.rules !== RULESET[mode] || typeof ticket.ranked !== "boolean" || ticket.userId === undefined))
        throw new Error('Luật chơi đã đổi. Tải lại trang rồi bắt đầu ván mới nhé.');
      // Kỷ lục điểm cần phá (cùng nguồn với màn hình kết quả: tài khoản nếu đã đăng nhập, không thì trên máy)
      const best =
        mode === "sprint"
          ? null
          : account.user && !challenge
            ? (account.records.find((r) => r.mode === mode)?.value ?? null)
            : await getBest(mode);
      if (screenRef.current.name !== origin) return;
      // Read offline distribution and local history before countdown, never at result time.
      let resultContext: Extract<Screen,{name:'game'}>['resultContext'];
      if (!challenge && (mode === 'blitz' || mode === 'zen')) {
        const [recalled, history] = await Promise.all([
          ticket?.field ? Promise.resolve({ field: ticket.field, fieldSource: 'ticket' as const }) : recallField(RULESET[mode],0,account.user?.id ?? null),
          loadSprintHistory(account.user?.id ?? null,resultScope(mode)),
        ]);
        if (screenRef.current.name !== origin) return;
        resultContext = { recalled, history };
      }
      const game:Extract<Screen,{name:"game"}>={
        name: "game",owner,ownerEpoch,
        mode,
        key: Date.now(),
        seed: ticket?.seed,
        ticket,
        skipRules: Platform.OS==='web'||directEntry||restart||origin==='result',
        challenge: challenge ?? null,
        best,resultContext,
        ...(!challenge&&mode==='sprint'?{mastery:{tier:ticket?.sprintTier??fallbackMastery.tier,ticket:ticket?.id,passes:ticket?.mastery?.passes??fallbackMastery.passes,completed:ticket?.mastery?.completed??fallbackMastery.completed,verified:!!ticket?.mastery?.verified}}:{}),
      };
      if(practiceLink)trackPractice({version:'practice-measure-v1',action:'return_start',...practiceLink},mode,owner);
      if(!challenge&&mode==='sprint'){const current=ticket?.mastery??{...fallbackMastery,verified:false};setMastery(current);setMasteryOwner(account.user?.id??null);setMasteryLoaded(true);void cacheMastery(account.user?.id??null,current);setScreen(game);}
      else setScreen(game);
      if (challenge && account.user)
        setNotice("Ván thách đấu dùng đề riêng, được giữ trong hồ sơ và tách khỏi bảng kỷ lục.");
    } catch (e) {
      if (stillCurrent()) {setNotice(e instanceof Error ? e.message : "Không thể bắt đầu ván.");if(restart)setScreen({name:"menu"});}
    } finally {
      setStarting(false);
    }
  };

  useEffect(() => {
    if (screen.name !== 'entry' || entryStarted.current) return;
    entryStarted.current = true;
    void play(screen.mode);
  }, [screen.name,entryRequest]);

  const finish = async (result: RunResult, challenge: Challenge | null | undefined, game:Extract<Screen,{name:"game"}>) => {
    const owner=game.owner,ownerEpoch=game.ownerEpoch;
    const activeGame=()=>screenRef.current.name==='game'&&screenRef.current.key===game.key;
    if(appOwner.current.epoch!==ownerEpoch||!activeGame())return;
    const review=reviewFor(result);
    result.trainingTimingValid=!!review?.rows.length&&review.rows.every(r=>!r.interrupted&&!r.speedExcluded&&Number.isFinite(r.ms));
    const deviceRecord = await submitRun(result,owner);
    if(appOwner.current.epoch!==ownerEpoch)return;
    void recordSoloCompletion(game.ticket?.id??result.telemetryPlay??`${result.mode}:${result.seed}:${Date.now()}`);
    noteSoloCompleted(Math.min(Number.isFinite(result.durationMs)?result.durationMs:Infinity,Date.now()-game.key));
    const priorValues = [account.records.find(r => r.mode === result.mode)?.value,
      ...account.queuedRuns.filter(r => r.userId === account.user?.id && r.ranked && r.status !== 'rejected' && r.result.mode === result.mode && (result.mode!=='zen'||r.result.rules===result.rules) && (result.mode !== 'sprint' || r.result.correct >= 20))
        .map(r => result.mode === 'sprint' ? r.result.durationMs : r.result.score)].filter((v): v is number => v !== undefined && Number.isFinite(v));
    const previous = priorValues.length ? result.mode === 'sprint' ? Math.min(...priorValues) : Math.max(...priorValues) : null;
    const value = result.mode === "sprint" ? result.durationMs : result.score;
    const ticket = game.ticket;
    const masteryPrevious=ticket?.mastery?.best[String(result.sprintTier??1)];
    const record = result.mode==='sprint'&&!challenge&&ticket?.masteryVersion===MASTERY_VERSION?{previous:masteryPrevious??null,isNew:masteryPrevious==null||value<masteryPrevious}:(result.sprintTier??1)>1&&masteryPrevious!=null?{previous:masteryPrevious,isNew:value<masteryPrevious}:account.user && ticket?.ranked && !challenge
      ? {
          previous,
          isNew:
            previous === null ||
            (result.mode === "sprint" ? value < previous : value > previous),
        }
      : deviceRecord;
    // NQ (mọi chế độ chơi một mình): ván lưu lên tài khoản thì server tính; còn lại là ước tính trên máy
    const localRating = !account.user && (result.sprintTier??1)===1 ? await applyLocalRun(result) : null;
    // Vị trí và câu khịa tính từ dữ liệu đã có trên máy; không gọi mạng trước khi hiện kết quả.
    let sprint: SprintInsight | undefined;
    if (result.mode === 'sprint' && result.masteryVersion && !challenge) {
      const owner = account.user?.id ?? null, tier = result.sprintTier ?? 1;
      const insightStart = performance.now();
      const [recalled, history, bestTitle] = await Promise.all([ticket?.field ? Promise.resolve({ field: ticket.field, fieldSource: 'ticket' as const }) : recallField(result.masteryVersion, tier), loadSprintHistory(owner), getBestTitle('sprint')]);
      sprint = buildSprintInsight(result, { position: positionFor(recalled.field, tier, result.durationMs), history, bestTitle, record, hadMastery: Object.keys(mastery.best ?? {}).length > 0 });
      sprint.fieldSource = recalled.fieldSource;
      sprint.fieldAgeMs = recalled.field ? Math.max(0, Date.now() - recalled.field.at) : undefined;
      sprint.insightMs = performance.now() - insightStart;
      saveSprintHistory(owner, history, tier, result.durationMs, record.isNew || sprint.titleUp);
    }
    let solo: ScoreInsight | undefined;
    const context = game.resultContext;
    if (!challenge && context && (result.mode === 'blitz' || result.mode === 'zen')) {
      const insightStart = performance.now();
      solo = buildScoreInsight(result,{ field: context.recalled.field, history: context.history, bestTitle: context.history.bestTitle ?? null, record });
      solo.fieldSource = context.recalled.fieldSource;
      solo.fieldAgeMs = context.recalled.field ? Math.max(0,Date.now()-context.recalled.field.at) : undefined;
      solo.insightMs = performance.now()-insightStart;
      const rating = computeRating(result);
      saveSprintHistory(account.user?.id ?? null,context.history,0,result.score,record.isNew || solo.titleUp,resultScope(result.mode),rating === null ? undefined : titleIndexFor(rating));
    }
    const masteryRanked=result.mode==='sprint'&&!!ticket?.masteryVersion;
    const fresh = challenge ? null : newTempleRecord(result, record, { id: ticket?.id ?? `${result.mode}:${result.seed}:${Date.now()}`, owner: account.user?.id ?? null,
      source: account.user && (ticket?.ranked||masteryRanked) ? 'account' : 'device', ranked: ticket?.ranked||masteryRanked });
    if(appOwner.current.epoch!==ownerEpoch)return;
    if (fresh) templeRecord.current = fresh;
    if(activeGame())setScreen({
      name: "result",reviewOwner:owner,
      result,
      record,
      challenge: challenge ?? null,
      rating: localRating,
      ratingPending: !!account.user && !!ticket?.ranked,
      sprint,solo,
      saved: { id:ticket?.id, status: "pending", ranked: ticket?.ranked ?? false, rating: null, message: "Đang giữ nhật ký và lưu thành tích…" },
    });
    try {
      const out = await account.save(ticket ?? null, result);
      invalidateHistory(account.user?.id??null);
      if (fresh && templeRecord.current?.id === fresh.id)
        templeRecord.current = { ...templeRecord.current, status: out.status, ranked: out.ranked };
      if(appOwner.current.epoch!==ownerEpoch)return;
      if(out.mastery){void loadSprintBoard(owner,rankedSprintTier(out.mastery.state),true).catch(()=>{});setMastery(out.mastery.state);void cacheMastery(account.user?.id??null,out.mastery.state);if(out.mastery.promoted||out.mastery.completedNow)trackEngagement('mastery_promote','sprint',{masteryVersion:MASTERY_VERSION,sprintTier:out.mastery.state.tier,masteryCompleted:+out.mastery.state.completed});}
      setNotice("");
      setScreen(current=>mapResult(current,s=>s.result===result?{...s,saved:out,rating:out.rating??localRating,ratingPending:false}:s));
    } catch {
      void refreshHomescreenSnapshot(account.user?.username);
      if (fresh && templeRecord.current?.id === fresh.id) templeRecord.current = { ...templeRecord.current, status: 'local', ranked: false };
      const saved: SaveOutcome = { status: "local", ranked: false, rating: null, message: "Chưa đồng bộ được. Kỷ lục trên thiết bị vẫn được giữ." };
      if(appOwner.current.epoch===ownerEpoch)setScreen(current=>mapResult(current,s=>s.result===result?{...s,saved,ratingPending:false}:s));
    }
  };

  const openPractice=(_initial?:string,_scope?:string)=>{
    const current=screenRef.current,owner=appOwner.current.id;
    const result=current.name==='result'&&current.reviewOwner===owner?current:undefined;
    setNotice('');setScreen({name:'practice',entry:{visit:practiceVisit(),owner,source:result?'result':'menu',mode:result?.result.mode??lastMode,sourcePlay:result?currentResultPlay(result.result.mode):undefined},returnTo:result});
  };

  const openAccount = () => {if(screen.name==='result')trackResultAction(screen.result.mode,'account'); setAccountReturn(screen.name === "result" || screen.name === "leaderboard" || (native&&(screen.name==='friends'||screen.name==='ranked')) ? screen : null); setNotice(""); setScreen({ name: "account" }); };
  const closeAccount = () => {
    if (accountReturn?.name === "result" && account.user) {
      const receipt = accountReturn.saved?.id ? account.receiptFor(accountReturn.saved.id) : undefined;
      const saved = receipt?.status === "account";
      setScreen({ ...accountReturn, rating: account.rating ?? accountReturn.rating, ratingPending: false,
        saved: saved ? { id: accountReturn.saved?.id, status: "account", ranked: receipt.ranked, rating: receipt.ranked ? account.rating ?? null : null, message: receipt.ranked ? "Đã chuyển thành tích vào tài khoản và bảng kỷ lục." : "Đã chuyển ván thách đấu vào hồ sơ riêng." } : accountReturn.saved });
    } else setScreen(accountReturn ?? { name: "menu" });
    setAccountReturn(null);
  };

  const goHome = () => {setNotice(''); setScreen({name:'menu'});};
  const closePractice = () => {if(screen.name==='practice')setScreen(screen.fromRanked?{name:'ranked'}:screen.entry.owner===appOwner.current.id&&screen.returnTo?screen.returnTo:{name:'menu'});};
  const resultMenu = () => {if(screen.name==='result')trackResultAction(screen.result.mode,'menu');goHome();};
  const androidBack = useAndroidBack(screen.name, () => {
    if(screen.name==='account')closeAccount();
    else if(screen.name==='practice')closePractice();
    else if(screen.name==='result')resultMenu();
    else goHome();
  });

  const content = (
    <>
      {!!(notice || starting) && (
        <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 12, right: 12, zIndex: 100, padding: 10, borderRadius: 10, backgroundColor: colors.highlighter }}>
          <Text accessibilityRole="alert" style={{ color: colors.ink }}>
            {starting ? "Đang chuẩn bị ván…" : notice}
          </Text>
        </View>
      )}
      <HomescreenGuide active={screen.name==='menu'||screen.name==='result'||screen.name==='account'} onAccount={openAccount}/>
      {screen.name === 'password-reset' && <PasswordResetScreen key={screen.token} token={screen.token} onReset={account.clearSession}
        onBack={() => setScreen({ name: 'menu' })}
        onLogin={() => setScreen({ name: 'account' })} />}
      {screen.name === "entry" && <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <Text style={{ fontSize: 32, fontWeight: '900', color: colors.ink }}>Nước Rút</Text>
        <Text style={{ color: colors.inkSoft }}>{starting ? 'Đang chuẩn bị ván…' : notice || 'Đang mở màn chơi…'}</Text>
        <Pressable accessibilityRole="button" onPress={() => { setNotice(''); setScreen({ name: 'menu' }); }} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: colors.ink }}>← Về màn hình chính</Text></Pressable>
      </View>}
      {screen.name === "account" && (
        <AccountScreen initialForm={screen.initialForm} claim={screen.claim} onBack={closeAccount} onSynced={()=>setMasteryRefresh(n=>n+1)} onDeleted={()=>{setAccountReturn(null);setNotice('Đã xóa tài khoản. Bạn có thể tiếp tục chơi khách.');setScreen({name:'menu'});}} />
      )}
      {screen.name === "leaderboard" && (
        native ? <NativeTempleScreen key={`${account.user?.id??'guest'}:${screen.ranked?'ranked':'modes'}`} onRanked={()=>setScreen({name:'ranked'})} mastery={shownMastery} initialMode={screen.ranked?'ranked':lastMode} initialPersonal={screen.personal}
          onAccount={openAccount} onPlay={play}
          celebration={templeRecordFor(templeRecord.current,account.user?.id??null)}
          onCelebrated={id=>{if(templeRecord.current?.id===id)templeRecord.current=null;}}/> :
        <LeaderboardScreen
          key={account.user?.id??'guest'}
          mastery={menuMastery}
          onBack={() => setScreen({ name: "menu" })}
          onAccount={openAccount}
          initialMode={lastMode}
          celebration={templeRecordFor(templeRecord.current, account.user?.id ?? null)}
          onCelebrated={id => { if (templeRecord.current?.id === id) templeRecord.current = null; }}
          onPlay={play}
        />
      )}
      {screen.name === "menu" && (
        native ? <NativeHomeScreen mastery={menuMastery} mode={lastMode} starting={starting} onSelect={setLastMode}
          onPlay={(m,via)=>void play(m,null,false,undefined,via)} onAccount={openAccount} onFriends={()=>setScreen({name:'friends'})} onPractice={openPractice} learnSlot={hocHanhEnabled?<HocHanhEntry owner={account.user?.id??null} onPress={()=>openHocHanh("home_tile")} onPractice={openPractice}/>:undefined}/> :
        <MenuScreen
          onPractice={()=>openPractice("hub")}
          onHocHanh={hocHanhEnabled?()=>openHocHanh("home_tile"):undefined}
          mastery={menuMastery}
          onAccount={openAccount}
          onLeaderboard={() => setScreen({ name: "leaderboard" })}
          onPlay={play}
          onVersus={() => { setScreen({ name: "versus" }); }}
          onGroup={() => { setScreen({ name: "group" }); }}
        />
      )}
      {screen.name === "hoc-hanh" && hocHanhEnabled && <Suspense fallback={<View style={{flex:1,justifyContent:"center",alignItems:"center"}}><Text>Đang mở Học Hành…</Text></View>}>{(()=>{const HocHanhScreenView=hocHanhScreenComponent();return <HocHanhScreenView key={account.user?.id??"guest"} owner={account.user?.id??null} name={account.user?.name??null} onBack={()=>setScreen({name:"menu"})} onAccount={openAccount}/>;})()}</Suspense>}
      {screen.name==='practice'&&<NativePracticeScreen key={`${screen.entry.visit}:${account.user?.id??'guest'}`} entry={screen.entry} onBack={closePractice} onPlay={(mode,link)=>{if(screen.entry.owner===appOwner.current.id)void play(mode,null,false,link);}}/>}
      {native&&screen.name==='ranked'&&<RankedFlow tabbed onTabsVisible={setRankedTabs} onLogin={openAccount} onLeaderboard={()=>setScreen({name:'leaderboard',ranked:true})}
        onExit={()=>setScreen({name:'menu'})} onAccount={openAccount}
        onRematch={code=>setScreen(code?{name:'versus',joinCode:code}:{name:'versus'})}
        onTemple={()=>setScreen({name:'leaderboard'})}
        onPractice={(skill,resultId)=>{const owner=appOwner.current.id,visit=practiceVisit();/* Nối Đấu hạng → luyện (17/11): practiceVisit trùng mã visit của luyện tập. */trackEngagement('ranked_result_action','versus',{rankedAction:'practice',skill,practiceVisit:visit,...(resultId?{rankedMatch:resultId}:{})});setNotice('');setScreen({name:'practice',entry:{visit,owner,source:'menu',mode:lastMode},fromRanked:true});}}/>}
      {native&&screen.name==='friends'&&<NativeFriendsScreen onAccount={openAccount}
        onGroup={()=>setScreen({name:'group'})} onVersus={()=>setScreen({name:'versus'})}
        onJoin={(kind,code)=>setScreen(kind==='versus'?{name:'versus',joinCode:code}:{name:'group',inviteCode:code})}/>}
      {screen.name === "group" && (
        <FeedbackReady onBack={()=>setScreen({name:'menu'})}>
        <GroupScreen key={screen.inviteCode??'group'} inviteCode={screen.inviteCode} onExit={() => setScreen({ name: "menu" })} />
        </FeedbackReady>
      )}
      {screen.name === "versus" && (
        <FeedbackReady onBack={()=>setScreen({name:'menu'})}>
        <VersusFlow key={screen.inviteCode??screen.joinCode??'versus'} inviteCode={screen.inviteCode} joinCode={screen.joinCode} onExit={() => setScreen({ name: "menu" })} />
        </FeedbackReady>
      )}
      {screen.name === "challenge" && (
        <ChallengeScreen
          challenge={screen.challenge}
          onAccept={() => play(screen.challenge.mode, screen.challenge)}
          onLater={() => setScreen({ name: "menu" })}
        />
      )}
      {screen.name === "game" && (
        <FeedbackReady onBack={()=>setScreen({name:'menu'})}>
        <GameScreen
          key={screen.key}
          mode={screen.mode}
          mastery={screen.mastery}
          skipRules={screen.skipRules}
          seed={screen.seed}
          challenge={screen.challenge}
          best={screen.best}
          onFinish={(r) => finish(r, screen.challenge, screen)}
          onAbandon={!screen.challenge&&screen.ticket?(result)=>{if(appOwner.current.epoch===screen.ownerEpoch)void api('training-game',{ticket:screen.ticket!.id,result},{keepalive:true}).catch(()=>{});}:undefined}
          onRestart={() => {void play(screen.mode,screen.challenge,true);}}
          onQuit={(reason) => {setScreen({ name: "menu" });setNotice(reason==='background'?'Ván đã dừng khi bạn rời ứng dụng. Bắt đầu ván mới để chơi.':'');}}
        />
        </FeedbackReady>
      )}
      {screen.name === "result" && (
        <ResultScreen
          key={`${screen.result.seed}:${screen.result.durationMs}`}
          result={screen.result}
          mastery={screen.result.masteryVersion?mastery:undefined}
          record={screen.record}
          challenge={screen.challenge}
          rating={screen.rating}
          ratingPending={screen.ratingPending}
          saved={screen.saved}
          onPractice={!screen.challenge&&screen.reviewOwner===(account.user?.id??null)?openPractice:undefined}
          sprint={screen.sprint}
          solo={screen.solo}
          onAccount={openAccount}
          onLeaderboard={() => {if(screen.name==='result')trackResultAction(screen.result.mode,'leaderboard');setScreen({ name: 'leaderboard', personal:false });}}
          onRetry={() => {trackResultAction(screen.result.mode,'retry');void play(screen.result.mode, screen.challenge);}}
          onMenu={resultMenu}
        />
      )}
      {native&&(screen.name==='menu'||screen.name==='friends'||screen.name==='leaderboard'||screen.name==='ranked'&&rankedTabs)&&<NativeTabs
        active={screen.name==='leaderboard'?'temple':screen.name==='friends'?'friends':screen.name==='ranked'?'ranked':'play'} dark={screen.name==='leaderboard'||screen.name==='ranked'}
        onSelect={tab=>{setNotice('');setScreen(tab==='temple'?{name:'leaderboard'}:tab==='friends'?{name:'friends'}:tab==='ranked'?{name:'ranked'}:{name:'menu'});}}/>}
    </>
  );

  return (
    <AndroidBackContext.Provider value={androidBack}><SafeAreaProvider onTouchStart={Platform.OS === 'web' ? undefined : trackInteraction}>
      <SixSevenNative/>
      <StatusBar style={native&&screen.name==='leaderboard'?'light':'dark'} />
      <DesktopShell
          enabled={desktop&&(screen.name!=="hoc-hanh"||hocHanhDesktop)}
          hocHanh={hocHanhEnabled}
          active={
            screen.name === "hoc-hanh"?"hoc-hanh":screen.name === "versus"
              ? "versus"
              : screen.name === "group"
                ? "group"
                : (screen.name === "account" || screen.name === "password-reset")
                  ? "account"
                  : screen.name === "leaderboard"
                    ? "leaderboard"
                    : "solo"
          }
          accountLabel={account.user?.name ?? account.displayProfile?.user.name ?? (account.sessionState === 'ready' ? 'Đăng nhập' : 'Tài khoản')}
          onNavigate={(t: NavTarget) => {
            setNotice("");
            if(t==="hoc-hanh")openHocHanh("desktop_nav");
            else if (t === "account") openAccount();
            else setScreen({ name: t === "solo" ? "menu" : t } as Screen);
          }}
        >
          {content}
        </DesktopShell>
      <ReturnSurvey />
      {native&&<AppLinkPrompt visible={!!appLinks.incoming&&linkNeedsConfirmation&&!starting} failed={appLinks.failed} onOpen={openIncomingLink} onClose={appLinks.dismiss} onRetry={appLinks.retry}/>}
      <RecoveryEmailPrompt allowed={screen.name === "menu" || screen.name === "account"} />
      {__DEV__ && debugEnabled() && <DebugHud />}
    </SafeAreaProvider></AndroidBackContext.Provider>
  );
}
