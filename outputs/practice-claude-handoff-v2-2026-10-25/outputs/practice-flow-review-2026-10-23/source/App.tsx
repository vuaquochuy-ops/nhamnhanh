import {TrainingScreen} from './src/training/TrainingScreen';
import {measureId,peekPracticeTransfer,readPracticeTransfer,recordPracticeTransfer,practiceEvent,type PracticeTransfer} from './src/practice/telemetry';
import {currentResultPlay,linkPracticePlay} from './src/account/track';
import {usePracticePreload} from './src/practice/usePracticePreload';
import {cancelHistoryRequests,invalidateHistory} from './src/practice/historyCache';
import {PracticeScreen} from './src/screens/PracticeScreen';
import {reviewFor,type Match} from './src/practice/model';
import {recordMatch} from './src/practice/storage';
import { Pressable, View } from 'react-native';
import { Text } from './src/i18n/ui';
import { readGroupInvite,groupInviteCode } from './src/group/invite';
import { Linking } from 'react-native';
import {readCachedMastery,loadMastery,cacheMastery} from './src/account/sprintMastery';
import {MASTERY_VERSION,emptyMastery,type SprintMasteryState,type MasteryPlayContext} from './src/engine/sprintMastery';
import {trackEngagement} from './src/account/track';
import { useEffect, useRef, useState } from "react";
import { Platform } from 'react-native';
import { AccountProvider, useAccount } from "./src/account/AccountProvider";
import {LanguageLifecycle,useLanguage} from './src/i18n/store';
import { api, type StartTicket } from "./src/account/api";
import type { SaveOutcome } from "./src/account/runQueue";
import { captureEntry, initTracking, setTrackingAccount, trackInteraction, trackScreen, setPlayIntent, trackResultView, trackResultAction } from "./src/account/track";
import { PasswordResetScreen } from "./src/screens/PasswordResetScreen";
import { readPasswordResetFromLocation } from "./src/account/passwordReset";
import { AccountScreen } from "./src/screens/AccountScreen";
import { LeaderboardScreen } from "./src/screens/LeaderboardScreen";
import { colors } from "./src/theme";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { MenuScreen } from "./src/screens/MenuScreen";
import { GameScreen } from "./src/screens/GameScreen";
import { ResultScreen } from "./src/screens/ResultScreen";
import { ModeId, RunResult, RULESET } from "./src/engine/modes";
import { getBest, submitRun } from "./src/engine/records";
import { newTempleRecord, templeRecordFor, type TempleRecord } from './src/engine/temple';
import { applyLocalRun } from "./src/engine/localRating";
import type { RatingView } from "./src/engine/rating";
import { GroupScreen } from "./src/screens/GroupScreen";
import { VersusFlow } from "./src/screens/versus/VersusFlow";
import { initSounds } from "./src/audio/sounds";
import { initMusic, setMusicScene } from "./src/audio/music";
import { ReturnSurvey } from './src/components/ReturnSurvey';
import { RecoveryEmailPrompt } from './src/components/RecoveryEmailPrompt';
import { DebugHud } from "./src/components/DebugHud";
import { debugEnabled } from "./src/debug";
import { DesktopShell, NavTarget, useIsDesktop } from "./src/components/layout";
import { ChallengeScreen } from "./src/screens/ChallengeScreen";
import { useScreenHistory } from './src/components/useScreenHistory';
import { Challenge, readChallengeFromLocation } from "./src/engine/challenge";
import { readEntryMode } from "./src/engine/research";

type Screen =
  | {name:"practice";measureVisit?:string;measureSource?:'menu'|'result'|'internal';sourcePlay?:string;initial:"hub"|"review"|"weak";scope:"all"|ModeId;owner?:string|null;match?:Match;returnTo?:Extract<Screen,{name:"result"}>}
  | { name: "entry"; mode: "sprint" }
  | { name: "menu" }
  | { name: "account" }
  | { name: "password-reset"; token: string }
  | { name: "leaderboard" }
  | { name: "versus" }
  | { name: "group"; inviteCode?:string }
  | { name: "challenge"; challenge: Challenge }
  | {
      name: "game";
      mode: ModeId;
      key: number;
      owner?:string|null;
      seed?: number;
      ticket?: StartTicket;
      mastery?: MasteryPlayContext;
      skipRules?: boolean;
      challenge?: Challenge | null;
      /** Kỷ lục điểm cần phá khi bắt đầu ván (null nếu chưa có) — để hiện hiệu ứng "VÃI" đúng lúc phá kỷ lục */
      best?: number | null;
      practiceLink?:PracticeTransfer;
    }
  | {
      name: "result";
      result: RunResult;
      reviewOwner?:string|null;
      record: { isNew: boolean; previous: number | null };
      challenge?: Challenge | null;
      /** NQ sau ván này (Blitz): từ server nếu ván được lưu, ước tính trên máy nếu là khách */
      rating?: RatingView | null;
      /** Đang chờ server tính NQ */
      ratingPending?: boolean;
      saved?: SaveOutcome;
    };

export default function App() {
  return (
    <AccountProvider>
      <LanguageLifecycle />
      <GameApp />
    </AccountProvider>
  );
}

function GameApp() {
  useLanguage();
  const account = useAccount();
  useEffect(()=>{void readPracticeTransfer(account.user?.id??null,'sprint');},[account.user?.id]);
  const [mastery,setMastery]=useState<SprintMasteryState>(emptyMastery);
  const [masteryLoaded,setMasteryLoaded]=useState(false);
  const displayOwner=account.user?.id??account.displayProfile?.user.id??null;
  const [cachedMastery,setCachedMastery]=useState<{owner:string|null;state:SprintMasteryState}|null>(null);
  useEffect(()=>{let alive=true;void readCachedMastery(displayOwner).then(state=>{if(alive)setCachedMastery({owner:displayOwner,state});});return()=>{alive=false;};},[displayOwner]);
  useEffect(()=>{let alive=true;setMasteryLoaded(false);setMastery(emptyMastery());
    if(account.sessionState==='ready')void loadMastery(account.user?.id??null,()=>alive).then(s=>{if(alive){setMastery(s);setMasteryLoaded(true);}});
    return()=>{alive=false;};},[account.user?.id,account.sessionState,account.queuedRuns.length]);
  const menuMastery=masteryLoaded?mastery:cachedMastery?.owner===displayOwner?cachedMastery.state:undefined;
  const [notice, setNotice] = useState("");
  const [starting, setStarting] = useState(false);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 5000);
    return () => clearTimeout(timer);
  }, [notice]);
  const [accountReturn, setAccountReturn] = useState<Screen | null>(null);
  const [lastMode, setLastMode] = useState<ModeId>("blitz");
  const templeRecord = useRef<TempleRecord | null>(null);
  // Mở từ link thách đấu thì vào thẳng màn hình thách đấu
  const [screen, setScreen] = useState<Screen>(() => {
    const reset = readPasswordResetFromLocation();
    if (reset !== null) return { name: 'password-reset', token: reset };
    captureEntry();
    const group=readGroupInvite();
    if(group)return {name:"group",inviteCode:group};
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

  useEffect(()=>{
    const open=(url:string|null)=>{const code=url&&groupInviteCode(url);if(code)setScreen({name:'group',inviteCode:code});};
    void Linking.getInitialURL().then(open).catch(()=>{});
    const sub=Linking.addEventListener('url',e=>open(e.url));return()=>sub.remove();
  },[]);
  usePracticePreload(account.user?.id??null,process.env.EXPO_PUBLIC_APP_ENV!=='staging'&&account.sessionState==='ready'&&screen.name==='menu'&&!starting,starting||['game','entry','versus','group'].includes(screen.name));
  const screenRef = useRef(screen); screenRef.current = screen;
  const entryStarted = useRef(false);
  useScreenHistory<Screen>(screen.name === 'entry' ? { name: 'menu' } : screen, setScreen, { name: "menu" });
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location || (!readEntryMode(window.location.search)&&!readGroupInvite())) return;
    const url = new URL(window.location.href); url.searchParams.delete('mode');url.searchParams.delete('group');
    // Giữ nguồn cho tracking, bỏ lệnh mở để reload sau khi rời phòng không tự vào lại.
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
  }, []);

  useEffect(() => { setTrackingAccount(account.user?.id ?? null); }, [account.user?.id]);
  useEffect(()=>{queueMicrotask(()=>{trackScreen(screen.name,screen.name==='game'||screen.name==='entry'?screen.mode:screen.name==='result'?screen.result.mode:screen.name==='group'||screen.name==='versus'?screen.name:undefined);if(screen.name==='result')trackResultView(screen.result.mode,{rules:screen.result.rules,sprintTier:screen.result.sprintTier,masteryVersion:screen.result.masteryVersion,recordScope:(screen.result.sprintTier??1)>1?'mastery':'all_rules',recordBefore:screen.record.previous??undefined,resultValue:screen.result.mode==='sprint'?screen.result.durationMs:screen.result.score,recordStatus:screen.record.isNew?(screen.record.previous===null?'first':'improved'):'none'});});},[screen.name,screen.name==='game'?screen.key:screen.name==='result'?screen.result.seed:null]);
  const desktop = useIsDesktop();
  const saveId = screen.name === "result" ? screen.saved?.id : undefined;
  useEffect(() => {
    if (!saveId) return;
    const receipt = account.receiptFor(saveId);
    const queued = account.queuedRuns.find(r => r.id === saveId);
    if(receipt?.mastery)setMastery(receipt.mastery.state);
    setScreen(s => {
      if (s.name !== "result" || s.saved?.id !== saveId || s.saved.status === "account") return s;
      if (receipt?.status === "account" && account.user) return { ...s, ratingPending: false,
        rating: receipt.ranked ? account.rating ?? receipt.rating : s.rating,
        saved: { mastery:receipt.mastery, id: saveId, status: "account", ranked: receipt.ranked, rating: receipt.ranked ? account.rating ?? null : null,
          message: receipt.ranked ? "Đã lưu vào tài khoản và bảng kỷ lục. NQ xếp hạng khi đủ 60 câu." : "Đã lưu tiến trình và thành tích vào hồ sơ riêng." } };
      if (queued?.status === "rejected" && s.saved.status !== "rejected") return { ...s, ratingPending: false,
        saved: { ...s.saved, status: "rejected", message: `Chưa được xếp hạng: ${queued.reason}. Nhật ký vẫn giữ trên máy.` } };
      return s;
    });
  }, [saveId, account.queuedRuns, account.user?.id, account.rating]);

  useEffect(() => {
    const viewport = typeof window !== 'undefined' ? window.visualViewport : null;
    const resize = () => {
      if (typeof document !== 'undefined' && viewport) document.documentElement.style.setProperty('--app-height', `${viewport.height}px`);
    };
    resize(); viewport?.addEventListener('resize', resize);
    const dispose = initTracking(screenRef.current.name);
    void initSounds();
    void initMusic().then(() => setMusicScene("menu"));
    return () => { dispose(); viewport?.removeEventListener('resize', resize); };
  }, []);

  const play = async (mode: ModeId, challenge?: Challenge | null, restart = false) => {
    if (starting) return;
    const origin = screenRef.current.name;
    const directEntry = origin === 'entry' && mode === 'sprint' && !challenge;
    setPlayIntent(mode,origin,restart?'restart':origin==='entry'?'automatic':'manual');
    cancelHistoryRequests();setStarting(true);
    setNotice("");
    try {
      let ticket: StartTicket | undefined;
      try { ticket = await api<StartTicket>("start", { mode, ...(mode==='zen'?{rules:RULESET.zen}:{}), ...(!challenge&&mode==='sprint'?{masteryVersion:MASTERY_VERSION}:{}), ...(challenge ? { challengeSeed: challenge.seed } : {}) }, { timeoutMs: 2500 }); }
      catch (e) {
        if (screenRef.current.name !== origin) return;
        setNotice("Chưa xác nhận được ván với máy chủ. Bạn vẫn có thể chơi; ván này sẽ được giữ trong hồ sơ riêng.");
      }
      if (screenRef.current.name !== origin) return;
      const practiceLink=peekPracticeTransfer(account.user?.id??null,mode);
      if(screenRef.current.name!==origin)return;
      setLastMode(mode);
      if(ticket&&mode==='sprint'&&!challenge&&(!ticket.mastery||ticket.masteryVersion!==MASTERY_VERSION))throw new Error('Server đang cập nhật hành trình. Thử lại sau một chút nhé.');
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
      const game:Extract<Screen,{name:"game"}>={
        name: "game",
        mode,
        key: Date.now(),
        seed: ticket?.seed,
        ticket,
        skipRules: true,
        owner:account.user?.id??null,
        challenge: challenge ?? null,
        best,practiceLink,
        ...(!challenge&&mode==='sprint'?{mastery:{tier:ticket?.sprintTier??mastery.tier,ticket:ticket?.id,passes:ticket?.mastery?.passes??mastery.passes,completed:ticket?.mastery?.completed??mastery.completed,verified:!!ticket?.mastery?.verified}}:{}),
      };
      if(practiceLink)linkPracticePlay(mode,{version:'practice-measure-v1',action:'return_start',id:practiceLink.id,visit:practiceLink.visit,completed:practiceLink.completed});
      if(practiceLink)practiceEvent('return_start',practiceLink.id,{visit:practiceLink.visit,scope:mode,completed:practiceLink.completed},account.user?.id??null);
      if(!challenge&&mode==='sprint'){const current=ticket?.mastery??{...mastery,verified:false};setMastery(current);void cacheMastery(account.user?.id??null,current);setScreen(game);}
      else setScreen(game);
      if (challenge && account.user)
        setNotice("Ván thách đấu dùng đề riêng, được giữ trong hồ sơ và tách khỏi bảng kỷ lục.");
    } catch (e) {
      if (screenRef.current.name === origin) {setNotice(e instanceof Error ? e.message : "Không thể bắt đầu ván.");if(restart)setScreen({name:"menu"});}
    } finally {
      setStarting(false);
    }
  };

  useEffect(() => {
    if (screen.name !== 'entry' || entryStarted.current) return;
    entryStarted.current = true;
    void play(screen.mode);
  }, [screen.name]);

  const finish = async (result: RunResult, challenge?: Challenge | null) => {
    const review=reviewFor(result);
    if(process.env.EXPO_PUBLIC_APP_ENV==='staging')result.trainingTimingValid=!!review?.rows.length&&review.rows.every(r=>!r.interrupted&&!r.speedExcluded&&Number.isFinite(r.ms));
    if(screen.name==='game'&&screen.owner===(account.user?.id??null))recordPracticeTransfer(screen.practiceLink,review,screen.owner??null,result.telemetryPlay??currentResultPlay(result.mode));
    if(review)await recordMatch(screen.name==='game'?screen.owner??null:account.user?.id??null,review,result).catch(()=>{});
    const deviceRecord = await submitRun(result,account.user?.id??null);
    const priorValues = [account.records.find(r => r.mode === result.mode)?.value,
      ...account.queuedRuns.filter(r => r.userId === account.user?.id && r.ranked && r.status !== 'rejected' && r.result.mode === result.mode && (result.mode!=='zen'||r.result.rules===result.rules) && (result.mode !== 'sprint' || r.result.correct >= 20))
        .map(r => result.mode === 'sprint' ? r.result.durationMs : r.result.score)].filter((v): v is number => v !== undefined && Number.isFinite(v));
    const previous = priorValues.length ? result.mode === 'sprint' ? Math.min(...priorValues) : Math.max(...priorValues) : null;
    const value = result.mode === "sprint" ? result.durationMs : result.score;
    const ticket = screen.name === "game" ? screen.ticket : undefined;
    const masteryPrevious=ticket?.mastery?.best[String(result.sprintTier??1)];
    const record = (result.sprintTier??1)>1&&masteryPrevious!=null?{previous:masteryPrevious,isNew:value<masteryPrevious}:account.user && ticket?.ranked && !challenge
      ? {
          previous,
          isNew:
            previous === null ||
            (result.mode === "sprint" ? value < previous : value > previous),
        }
      : deviceRecord;
    // NQ (mọi chế độ chơi một mình): ván lưu lên tài khoản thì server tính; còn lại là ước tính trên máy
    const localRating = !account.user && (result.sprintTier??1)===1 ? await applyLocalRun(result) : null;
    const fresh = challenge || (result.sprintTier??1)>1 ? null : newTempleRecord(result, record, { id: ticket?.id ?? `${result.mode}:${result.seed}:${Date.now()}`, owner: account.user?.id ?? null,
      source: account.user && ticket?.ranked ? 'account' : 'device', ranked: ticket?.ranked ?? false });
    if (fresh) templeRecord.current = fresh;
    setScreen({
      name: "result",
      result,
      reviewOwner:screen.name==='game'?screen.owner??null:account.user?.id??null,
      record,
      challenge: challenge ?? null,
      rating: localRating,
      ratingPending: !!account.user && !!ticket?.ranked,
      saved: { id:ticket?.id, status: "pending", ranked: ticket?.ranked ?? false, rating: null, message: "Đang giữ nhật ký và lưu thành tích…" },
    });
    try {
      const out = await account.save(ticket ?? null, result);
      invalidateHistory(account.user?.id??null);
      if (fresh && templeRecord.current?.id === fresh.id)
        templeRecord.current = { ...templeRecord.current, status: out.status, ranked: out.ranked };
      if(out.mastery){setMastery(out.mastery.state);void cacheMastery(account.user?.id??null,out.mastery.state);if(out.mastery.promoted||out.mastery.completedNow)trackEngagement('mastery_promote','sprint',{masteryVersion:MASTERY_VERSION,sprintTier:out.mastery.state.tier,masteryCompleted:+out.mastery.state.completed});}
      setNotice("");
      setScreen(s => {const update=(r:Extract<Screen,{name:'result'}>)=>({...r,saved:out,rating:out.rating??localRating,ratingPending:false});
        return s.name==='result'&&s.result===result?update(s):s.name==='practice'&&s.returnTo?.result===result?{...s,returnTo:update(s.returnTo)}:s;});
    } catch {
      if (fresh && templeRecord.current?.id === fresh.id) templeRecord.current = { ...templeRecord.current, status: 'local', ranked: false };
      const saved: SaveOutcome = { status: "local", ranked: false, rating: null, message: "Chưa đồng bộ được. Kỷ lục trên thiết bị vẫn được giữ." };
      setScreen(s => s.name==='result'&&s.result===result?{...s,saved,ratingPending:false}:s.name==='practice'&&s.returnTo?.result===result?{...s,returnTo:{...s.returnTo,saved,ratingPending:false}}:s);
    }
  };

  const openAccount = () => {if(screen.name==='result')trackResultAction(screen.result.mode,'account'); setAccountReturn(screen.name === "result" || screen.name === "leaderboard" ? screen : null); setNotice(""); setScreen({ name: "account" }); };
  const closeAccount = () => {
    if (accountReturn?.name === "result" && account.user) {
      const receipt = accountReturn.saved?.id ? account.receiptFor(accountReturn.saved.id) : undefined;
      const saved = receipt?.status === "account";
      setScreen({ ...accountReturn, rating: account.rating ?? accountReturn.rating, ratingPending: false,
        saved: saved ? { id: accountReturn.saved?.id, status: "account", ranked: receipt.ranked, rating: receipt.ranked ? account.rating ?? null : null, message: receipt.ranked ? "Đã chuyển thành tích vào tài khoản và bảng kỷ lục." : "Đã chuyển ván thách đấu vào hồ sơ riêng." } : accountReturn.saved });
    } else setScreen(accountReturn ?? { name: "menu" });
    setAccountReturn(null);
  };

  const openPractice=(initial:"hub"|"review"|"weak",scope:"all"|ModeId="all")=>setScreen({name:"practice",measureVisit:measureId(),measureSource:screen.name==='result'?'result':screen.name==='menu'?'menu':'internal',sourcePlay:screen.name==='result'?currentResultPlay(screen.result.mode):undefined,initial,scope,owner:account.user?.id??null,...(screen.name==='result'&&screen.reviewOwner===(account.user?.id??null)?{match:reviewFor(screen.result),returnTo:screen}:{})});

  const content = (
    <>
      {!!(notice || starting) && (
        <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 12, right: 12, zIndex: 100, padding: 10, borderRadius: 10, backgroundColor: colors.highlighter }}>
          <Text accessibilityRole="alert" style={{ color: colors.ink }}>
            {starting ? "Đang chuẩn bị ván…" : notice}
          </Text>
        </View>
      )}
      {screen.name === 'password-reset' && <PasswordResetScreen key={screen.token} token={screen.token} onReset={account.clearSession}
        onBack={() => setScreen({ name: 'menu' })}
        onLogin={() => setScreen({ name: 'account' })} />}
      {screen.name === "entry" && <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <Text style={{ fontSize: 32, fontWeight: '900', color: colors.ink }}>Nước Rút</Text>
        <Text style={{ color: colors.inkSoft }}>{starting ? 'Đang chuẩn bị ván…' : notice || 'Đang mở màn chơi…'}</Text>
        <Pressable accessibilityRole="button" onPress={() => { setNotice(''); setScreen({ name: 'menu' }); }} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: colors.ink }}>← Về màn hình chính</Text></Pressable>
      </View>}
      {screen.name === "account" && (
        <AccountScreen onBack={closeAccount} onDeleted={()=>{setAccountReturn(null);setNotice('Đã xóa tài khoản. Bạn có thể tiếp tục chơi khách.');setScreen({name:'menu'});}} />
      )}
      {screen.name === "leaderboard" && (
        <LeaderboardScreen
          onBack={() => setScreen({ name: "menu" })}
          onAccount={openAccount}
          initialMode={lastMode}
          celebration={templeRecordFor(templeRecord.current, account.user?.id ?? null)}
          onCelebrated={id => { if (templeRecord.current?.id === id) templeRecord.current = null; }}
          onPlay={play}
        />
      )}
      {screen.name === "practice" && (process.env.EXPO_PUBLIC_APP_ENV==='staging'?<TrainingScreen key={`training:${account.user?.id??'guest'}`} owner={account.user?.id??null} onBack={()=>setScreen({name:'menu'})} onPlay={mode=>{void play(mode);}}/>:<PracticeScreen key={`practice:${account.user?.id??'guest'}`} measureVisit={screen.owner===(account.user?.id??null)?screen.measureVisit:undefined} measureSource={screen.owner===(account.user?.id??null)?screen.measureSource:'internal'} sourcePlay={screen.owner===(account.user?.id??null)?screen.sourcePlay:undefined} owner={account.user?.id??null} historyEnabled={account.sessionState==='ready'} historyChecking={account.sessionState==='checking'} onRefreshHistory={()=>{void account.refresh(false).catch(()=>{});}} tier={mastery.tier} initial={screen.owner===(account.user?.id??null)?screen.initial:'hub'} initialScope={screen.scope} match={screen.owner===(account.user?.id??null)?screen.match:undefined} onBack={()=>setScreen(screen.owner===(account.user?.id??null)?screen.returnTo??{name:'menu'}:{name:'menu'})} onPlay={mode=>{void play(mode);}}/>)}
      {screen.name === "menu" && (
        <MenuScreen
          onPractice={()=>openPractice("hub")}
          mastery={menuMastery}
          onAccount={openAccount}
          onLeaderboard={() => setScreen({ name: "leaderboard" })}
          onPlay={play}
          onVersus={() => { setScreen({ name: "versus" }); }}
          onGroup={() => { setScreen({ name: "group" }); }}
        />
      )}
      {screen.name === "group" && (
        <GroupScreen inviteCode={screen.inviteCode} onExit={() => setScreen({ name: "menu" })} />
      )}
      {screen.name === "versus" && (
        <VersusFlow onExit={() => setScreen({ name: "menu" })} />
      )}
      {screen.name === "challenge" && (
        <ChallengeScreen
          challenge={screen.challenge}
          onAccept={() => play(screen.challenge.mode, screen.challenge)}
          onLater={() => setScreen({ name: "menu" })}
        />
      )}
      {screen.name === "game" && (
        <GameScreen
          key={screen.key}
          mode={screen.mode}
          mastery={screen.mastery}
          skipRules={screen.skipRules}
          seed={screen.seed}
          challenge={screen.challenge}
          best={screen.best}
          onFinish={(r) => finish(r, screen.challenge)}
          onAbandon={process.env.EXPO_PUBLIC_APP_ENV==='staging'&&screen.ticket&&!screen.challenge&&screen.mode!=='zen'?(result)=>{void api('training-game',{ticket:screen.ticket!.id,result},{keepalive:true}).catch(()=>{});}:undefined}
          onRestart={() => {void play(screen.mode,screen.challenge,true);}}
          onQuit={() => setScreen({ name: "menu" })}
        />
      )}
      {screen.name === "result" && (
        <ResultScreen
          onReview={screen.reviewOwner===(account.user?.id??null)&&reviewFor(screen.result)?()=>openPractice("review",screen.result.mode):undefined}
          onPractice={screen.reviewOwner===(account.user?.id??null)&&reviewFor(screen.result)?()=>openPractice("weak",screen.result.mode):undefined}
          key={`${screen.result.seed}:${screen.result.durationMs}`}
          result={screen.result}
          mastery={screen.result.masteryVersion?mastery:undefined}
          record={screen.record}
          challenge={screen.challenge}
          rating={screen.rating}
          ratingPending={screen.ratingPending}
          saved={screen.saved}
          onAccount={openAccount}
          onLeaderboard={() => {if(screen.name==='result')trackResultAction(screen.result.mode,'leaderboard');setScreen({ name: 'leaderboard' });}}
          onRetry={() => {trackResultAction(screen.result.mode,'retry');void play(screen.result.mode, screen.challenge);}}
          onMenu={() => {trackResultAction(screen.result.mode,'menu');setScreen({ name: 'menu' });}}
        />
      )}
    </>
  );

  return (
    <SafeAreaProvider onTouchStart={Platform.OS === 'web' ? undefined : trackInteraction}>
      <StatusBar style="dark" />
      <DesktopShell
          enabled={desktop}
          active={
            screen.name === "versus"
              ? "versus"
              : screen.name === "group"
                ? "group"
                : (screen.name === "account" || screen.name === "password-reset")
                  ? "account"
                  : screen.name === "leaderboard"
                    ? "leaderboard"
                    : "solo"
          }
          accountLabel={account.user?.name ?? account.displayProfile?.user.name ?? (account.sessionState === "ready" ? "Đăng nhập" : "Tài khoản")}
          onNavigate={(t: NavTarget) => {
            setNotice("");
            if (t === "account") openAccount();
            else setScreen({ name: t === "solo" ? "menu" : t } as Screen);
          }}
        >
          {content}
        </DesktopShell>
      <ReturnSurvey />
      <RecoveryEmailPrompt allowed={screen.name === "menu" || screen.name === "account"} />
      {__DEV__ && debugEnabled() && <DebugHud />}
    </SafeAreaProvider>
  );
}
