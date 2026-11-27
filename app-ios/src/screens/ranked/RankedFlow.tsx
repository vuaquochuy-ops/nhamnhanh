import {t as tr} from '../../i18n/core';
import {RankedForm} from './RankedForm';
import {clearRankedLive,markRankedLive} from './rankedResume';
import {RankedQueue} from './RankedQueue';
import {RankedGuestCard} from './RankedGuestCard';
import {HubHero,RankedHubBody,RuleList,placementResults} from './RankedHub';
import {RankedFound} from './RankedFound';
import {LevelReveal,RankedResultView} from './RankedResultView';
import {HistoryPage,TiersPage,boardView} from './RankedPages';
import {Dock,GhostButton,GoldButton,GoldLink,SERIF,type Pal} from './ui';
import {type ModeId} from '../../engine/modes';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Modal, Platform, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardSticky } from '../../native/KeyboardSticky';
import { StatusBar } from 'expo-status-bar';
import { useAndroidBackAction } from '../../native/useAndroidBack';
import { KeyboardScroll } from '../../native/KeyboardScroll';
import { Text, TextInput, Pressable, View } from '../../i18n/ui';
import { api } from '../../account/api';
import { fetchRankedHub, peekRankedHub, readRankedHub, writeRankedHub } from '../../account/rankedHub';
import { useAccount } from '../../account/AccountProvider';
import { trackEngagement } from '../../account/track';
import { useVersus } from '../../net/useVersus';
import { VersusGameView } from '../versus/VersusGameView';
import { GridPaper } from '../../components/GridPaper';
import { colors } from '../../theme';
import { loadName, saveName } from '../../settings';
import { RANKED_TIERS, type RankedBoard, type RankedHistory, type RankedProfile, type RankedResult } from '../../engine/ranked';
import { play as sound } from '../../audio/sounds';
import { haptic } from '../../audio/haptics';
import { duckMusic } from '../../audio/music';
import { RANKED_PALETTES } from './RankedArtwork';
import { CONTENT_MAX_WIDTH, useIsDesktop } from '../../components/layout';
function RankedLink({label,onPress,color}:{label:string;onPress:()=>void;color:string}){return <Pressable accessibilityRole="button" onPress={onPress} style={s.link}><Text style={[s.linkText,{color}]}>{label}</Text></Pressable>;}
type Page = 'hub' | 'tiers' | 'history' | 'board';
export function RankedFlow({ onExit, onAccount, onLogin, onLeaderboard, onRematch, onPractice,onTemple, initialPage = 'hub', resumeResult, from = 'menu', tabbed = false, onTabsVisible }: {
    /** App native mở Đấu hạng từ tab riêng (quyết định 16/11): sảnh không có nút quay lại, thanh tab chỉ hiện ở sảnh/trang phụ, ẩn khi tìm trận, đấu, xem kết quả. */
    tabbed?: boolean;
    onTabsVisible?: (visible: boolean) => void;
    resumeResult?: string;
    from?: 'menu' | 'versus' | 'leaderboard';
    onLogin?: () => void;
    /** App: "Bảng xếp hạng ›" mở tab Đấu hạng trong Ngôi đền (Huy 17/11) thay trang bảng riêng. */
    onLeaderboard?: () => void;
    onExit: () => void;
    onAccount: () => void;
    onRematch: (code?:string) => void;onTemple?:(mode:ModeId|'nq')=>void;
    onPractice: (skill: string, resultId?: string) => void;
    initialPage?: Page;
}) {
    const account = useAccount(), { width } = useWindowDimensions(), wide = width >= 1000; const desktopShell = useIsDesktop();
    const [name, setName] = useState(account.user?.name ?? ''), nameRef = useRef(name);
    nameRef.current = account.user?.name ?? name;
    const v = useVersus(useCallback(() => nameRef.current.trim() || tr('Người chơi'), []), { ranked: true });
    const [warmHub] = useState(() => peekRankedHub(account.user?.id));
    const [profile, setProfile] = useState<RankedProfile | null>(warmHub?.profile ?? null), [history, setHistory] = useState<RankedHistory>(warmHub?.history ?? { rows: [], next: null }), [board, setBoard] = useState<RankedBoard | null>(warmHub?.board ?? null), [page, setPage] = useState<Page>(initialPage), [selected, setSelected] = useState<number | null>(null), [error, setError] = useState(''), [busy, setBusy] = useState(false), [now, setNow] = useState(Date.now());
    const [filter, setFilter] = useState<'wrong' | 'slow' | 'all'>('wrong'), [detail, setDetail] = useState<RankedResult | null>(null), [reveal, setReveal] = useState(false), [reduced, setReduced] = useState(true), [exitConfirm, setExitConfirm] = useState(false), [leaving, setLeaving] = useState(false);
    const [detailFrom, setDetailFrom] = useState<'history' | 'hub'>('hub');
    const result = v.end?.ranked ?? detail;
    useEffect(()=>{if(v.friendlyCode)onRematch(v.friendlyCode);},[v.friendlyCode]);
    const seenResult = useRef(''), seenFound = useRef(0), seenQueue = useRef(0), lockSeen = useRef(0), alive = useRef(true), rematchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    useEffect(() => () => { alive.current = false; if (rematchTimer.current)
        clearTimeout(rematchTimer.current); }, []);
    // Sảnh mở ngay (Huy 17/11): tài khoản đã đăng nhập hiện bản lần trước rồi cập nhật ngầm; gọi hồ sơ ngay
    // không chờ kết nối trận. Khách mới chưa có cookie → 401 → chờ kết nối (identity tạo cookie) rồi gọi lại.
    const userId = account.user?.id ?? null, userRef = useRef(userId);
    userRef.current = userId;
    const loaded = useRef<string | null>(null);
    const refresh = useCallback(async () => { setBusy(true); const owner = userRef.current; try {
        const hub = await fetchRankedHub();
        if (!alive.current || owner !== userRef.current)
            return;
        setProfile(hub.profile);
        setHistory(hub.history);
        setBoard(hub.board);
        setError('');
        loaded.current = owner ?? 'guest';
        writeRankedHub(owner, hub);
    }
    catch (e) {
        if (alive.current && loaded.current !== null)
            setError((e as Error).message);
    }
    finally {
        if (alive.current)
            setBusy(false);
    } }, []);
    const firstOwner = useRef(true);
    useEffect(() => { let live = true; loaded.current = null;
        if (!firstOwner.current) { setProfile(null); setHistory({ rows: [], next: null }); setBoard(null); }
        firstOwner.current = false;
        void readRankedHub(userId).then(hub => { if (!live || !hub || !alive.current || loaded.current !== null) return; setProfile(p => p ?? hub.profile); setHistory(h => h.rows.length ? h : hub.history); setBoard(b => b ?? hub.board); });
        void refresh();
        return () => { live = false; }; }, [userId, refresh]);
    // Đang đấu thì nhớ mã trận; trận kết thúc bình thường (có màn kết quả) thì xoá.
    useEffect(() => { if (v.phase === 'countdown' || v.phase === 'playing') markRankedLive(v.currentResultId()); }, [v.phase]);
    useEffect(() => { if (v.end) clearRankedLive(); }, [v.end]);
    // Tải lại giữa trận: server đã ghi thua; chờ lưu xong rồi mở kết quả trận đó.
    const resumed = useRef(false);
    // Mở màn kết quả của một trận đã ghi trên server (tải lại giữa trận, hoặc vừa bỏ cuộc — QA 39 #4). Server cần chút thời gian ghi trận nên thử lại vài lần.
    const openFinished = useCallback((id: string, onFail?: () => void, resume = false) => { void (async () => { for (let i = 0; i < 6 && alive.current; i++) { try { const r = await api<RankedResult>(`ranked/match?id=${encodeURIComponent(id)}`); /* Đo (17/11): mở kết quả trận đã ghi; tải lại giữa trận ghi thêm ranked_resume, nguồn resume. */ if (resume) rt('ranked_resume', { rankedResume: 'found', rankedTries: i + 1, ...resultData(r) }); rt('ranked_result_view', { ...resultData(r), rankedPromoted: +r.promoted, rankedPlacedNow: +r.placedNow, fromHistory: 0, ...(resume ? { rankedOrigin: 'resume' as const } : {}) }); if (alive.current) { setDetail(r); setDetailFrom('hub'); setFilter('wrong'); setPage('hub'); setLeaving(false); void refresh(); } return; } catch { await new Promise(ok => setTimeout(ok, 700)); } } if (resume) rt('ranked_resume', { rankedResume: 'missing', rankedTries: 6 }); if (alive.current) { setLeaving(false); onFail?.(); } })(); }, [refresh]);
    useEffect(() => { if (!resumeResult || resumed.current || v.status !== 'online') return; resumed.current = true; clearRankedLive(); openFinished(resumeResult, undefined, true); }, [resumeResult, v.status]);
    useEffect(() => { void loadName().then(n => { if (alive.current && n)
        setName(n); }); }, []);
    // The hook establishes the guest cookie through the existing credential endpoint first.
    // Chỉ báo "Đang kết nối…" khi kết nối lâu hơn 3 giây; lúc mới vào sảnh hiện ngay, nút Tìm trận tự chờ.
    const [slowConnect, setSlowConnect] = useState(false);
    useEffect(() => { if (v.status !== 'connecting') { setSlowConnect(false); return; } const id = setTimeout(() => setSlowConnect(true), 3000); return () => clearTimeout(id); }, [v.status]);
    // Lần gọi đầu chưa được (khách chưa có cookie): kết nối xong thì gọi lại.
    useEffect(() => { if (v.status === 'online' && loaded.current === null)
        void refresh(); }, [v.status, refresh]);
    useEffect(() => { void AccessibilityInfo.isReduceMotionEnabled().then(setReduced); const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced); return () => sub.remove(); }, []);
    useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
    useEffect(() => {
        if (!result || seenResult.current === result.id || detail)
            return;
        seenResult.current = result.id;
        rt('ranked_result_view', { ...resultData(result), rankedPromoted: +result.promoted, rankedPlacedNow: +result.placedNow, fromHistory: 0 });
        enterSub();
        setProfile(result.after);
        setFilter('wrong');
        setReveal(result.promoted || result.placedNow);
        void refresh();
        const transition = result.promoted || result.placedNow, delay = transition ? 1150 : result.demoted ? 1100 : 450;
        let levelTimer: ReturnType<typeof setTimeout> | null = null;
        const timer = setTimeout(() => { sound('stamp', { volume: result.demoted ? .45 : result.won ? .9 : .4, rate: result.demoted ? .8 : result.won ? 1 : .9 }); haptic(transition ? 'success' : result.demoted ? 'warning' : result.won ? 'medium' : 'light'); if (transition) {
            duckMusic(2200);
            levelTimer = setTimeout(() => sound('levelup'), 100);
        } }, delay);
        return () => { clearTimeout(timer); if (levelTimer) clearTimeout(levelTimer); };
    }, [result?.id, reduced]);
    const tier = page === 'tiers' && selected !== null ? selected : result?.after.tier ?? profile?.tier ?? null, c: Pal = RANKED_PALETTES[page === 'board' ? 3 : RANKED_TIERS[tier ?? 6].group];
    // Đo Đấu hạng (17/11, ranked-hoc-measure-v1): mọi sự kiện mang mã trận khi có, không tên/mã phòng.
    const rt = (type: Parameters<typeof trackEngagement>[0], data: Parameters<typeof trackEngagement>[2] = {}) => trackEngagement(type, 'versus', data);
    const resultData = (r: RankedResult) => ({ rankedMatch: r.id, bot: +r.bot, rankedResult: r.won === null ? 'draw' : r.won ? 'win' : 'loss' });
    const action = (which: 'search_again' | 'rematch' | 'history' | 'hub') => rt('ranked_result_action', { rankedAction: which, ...(result ? resultData(result) : {}) });
    const search = () => { rt('ranked_search_tap', nameRef.current.trim() ? {} : { rankedBlock: 'name' }); if (!nameRef.current.trim()) {
        setError('Nhập tên của bạn trước khi tìm trận.');
        return;
    } setError(''); setDetail(null); setReveal(false); v.rankedJoin(); };
    const cancel = () => { v.rankedCancel(); };
    const go = (next: Page) => { if (result)
        action(next === 'history' ? 'history' : 'hub'); setPage(next); setDetail(null); if (v.end)
        v.leave(); if (next !== 'hub') enterSub(); void refresh(); };
    const openTiers = (sel: number) => { setSelected(sel); setPage('tiers'); setDetail(null); if (v.end) v.leave(); enterSub(); };
    const openMatch = (r: RankedResult, origin: 'history' | 'hub') => { rt('ranked_result_view', { ...resultData(r), rankedPromoted: +r.promoted, rankedPlacedNow: +r.placedNow, fromHistory: 1, rankedOrigin: origin }); setDetail(r); setDetailFrom(origin); setPage('hub'); enterSub(); };
    // Nút ← về đúng màn vừa đến (Huy OK luật chung 17/11): trang con → sảnh, trận cũ mở từ Lịch sử → Lịch sử,
    // sảnh → nơi đã mở Đấu hạng. Trang con có mục lịch sử trình duyệt riêng để nút Back/vuốt đi cùng đường.
    const backTarget: 'exit' | 'hub' | 'history' = v.rankedQueue || v.rankedFound ? 'exit' : result ? (detail && detailFrom === 'history' ? 'history' : 'hub') : page !== 'hub' ? (page === 'board' && initialPage === 'board' && from === 'leaderboard' ? 'exit' : 'hub') : 'exit';
    const exitLabel = from === 'versus' ? '← Đấu 1v1' : from === 'leaderboard' ? '← Ngôi đền' : '← Về màn hình chính';
    const backLabel = backTarget === 'exit' ? exitLabel : backTarget === 'history' ? '← Lịch sử đấu' : '← Sảnh Đấu hạng';
    // Phễu sảnh: mỗi lần đổi trang (sảnh/bậc/lịch sử/bảng) ghi một ranked_view; lần đầu mang nơi mở Đấu hạng.
    const viewPage = !result && !v.rankedQueue && !v.rankedFound ? page : null, firstView = useRef(true);
    useEffect(() => { if (!viewPage) return; rt('ranked_view', { rankedPage: viewPage, rankedOrigin: firstView.current ? (resumeResult ? 'resume' : from) : 'hub' }); firstView.current = false; }, [viewPage]);
    useEffect(() => { const f = v.rankedFound; if (!f) return; const [a, b] = f.players; rt('ranked_found_view', { bot: +f.bot, rankedDifficulty: f.difficulty, ...(a && b ? { rankedGap: Math.abs(Math.round(a.rating - b.rating)) } : {}) }); }, [v.rankedFound]);
    const depth = useRef(0), backRef = useRef<() => void>(() => {});
    function enterSub() { if (Platform.OS !== 'web' || typeof window === 'undefined') return; try { window.history.pushState({ ...window.history.state, rankedSub: ++depth.current }, ''); } catch { depth.current = Math.max(0, depth.current - 1); } }
    const stepBack = () => { if (backTarget === 'history') { setDetail(null); setPage('history'); } else { setPage('hub'); setDetail(null); if (v.end) v.leave(); void refresh(); } };
    backRef.current = () => { if (backTarget !== 'exit') stepBack(); };
    useEffect(() => { if (Platform.OS !== 'web' || typeof window === 'undefined') return; const pop = () => { if (depth.current > 0) { depth.current--; backRef.current(); } }; window.addEventListener('popstate', pop); return () => window.removeEventListener('popstate', pop); }, []);
    const pressBack = () => { if (backTarget === 'exit') { if (v.rankedQueue || v.rankedFound) cancel(); onExit(); return; } if (depth.current > 0 && Platform.OS === 'web') { window.history.back(); return; } stepBack(); };
    const [rules, setRulesOpen] = useState(false), insets = useSafeAreaInsets();
    const setRules = (open: boolean) => { rt('ranked_rules', { rankedAction: open ? 'open' : 'close' }); setRulesOpen(open); };
    const forfeit = (which: 'open' | 'stay' | 'leave') => { const id = v.currentResultId(); rt('ranked_forfeit', { rankedAction: which, ...(id ? { rankedMatch: id } : {}) }); };
    const native = Platform.OS !== 'web', inMatch = v.phase === 'playing' || v.phase === 'countdown';
    const idle = !v.rankedQueue && !v.rankedFound && !result && !inMatch && !leaving;
    useEffect(() => { onTabsVisible?.(idle); }, [idle]);
    useEffect(() => () => onTabsVisible?.(true), []);
    // Nút Back Android khi mở từ tab: rời trận cần xác nhận, đang tìm thì hủy, trang phụ lùi một bước; ở sảnh để app xử lý.
    useAndroidBackAction(() => { if (inMatch) setExitConfirm(true); else if (v.rankedQueue || v.rankedFound) cancel(); else stepBack(); }, tabbed && !(idle && page === 'hub' && !detail));
    if (v.phase === 'playing' || v.phase === 'countdown')
        // Nền vở ô ly như chơi đơn và 1v1 bạn bè (VersusFlow) — trận Đấu hạng trước đây nằm trên nền trống (QA 40 #5).
        return <View style={{ flex: 1, backgroundColor: desktopShell ? 'transparent' : colors.paper }}><GridPaper /><SafeAreaView style={{ flex: 1 }}>{native && <StatusBar style="dark"/>}<View style={desktopShell ? s.gameFrame : { flex: 1 }}><VersusGameView v={v} desktop={wide} onForfeit={() => { forfeit('open'); setExitConfirm(true); }}/></View><Modal visible={exitConfirm} transparent onRequestClose={() => setExitConfirm(false)}><View style={s.confirmBackdrop}><View style={s.confirm}><Text style={s.confirmTitle}>Rời trận sẽ tính thua</Text><Text style={s.confirmBody}>Đối thủ được tính thắng từ khi đếm ngược bắt đầu.</Text><RankedLink color="#1C2A4A" label="Tiếp tục đấu" onPress={() => { forfeit('stay'); setExitConfirm(false); }}/><RankedLink color="#1C2A4A" label="Rời trận" onPress={() => { forfeit('leave'); const id = v.currentResultId(); setExitConfirm(false); clearRankedLive(); if (id) setLeaving(true); v.leave(); void refresh(); if (id) openFinished(id, () => setError(tr('Trận đã tính thua. Chưa tải được kết quả, xem ở Lịch sử.'))); }}/></View></View></Modal></SafeAreaView></View>;
    // Vừa bấm Rời trận: chờ server ghi trận rồi mở màn THUA; không cho sảnh cũ chớp lên giữa chừng (Huy 17/11, cùng cách web).
    if (leaving && !result) return <SafeAreaView style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', gap: 12 }}>{native && <StatusBar style="light"/>}<ActivityIndicator color={c.accent}/><Text style={{ color: c.muted, fontSize: 15 }}>Đang ghi kết quả…</Text></SafeAreaView>;
    const guest = !account.user, guestCard = guest ? <RankedGuestCard surface={result ? 'result' : page === 'board' ? 'board' : 'hub'} profile={profile ?? result?.after ?? null} panel={c.panel} text={c.text} muted={c.muted} accent={c.accent} onRegister={onAccount} onLogin={onLogin}/> : null;
    const nameInput = guest ? <TextInput value={name} onChangeText={n => { setName(n); void saveName(n); }} accessibilityLabel="Tên của bạn" placeholder="Tên của bạn" placeholderTextColor={c.muted} maxLength={30} style={[s.nameInput, { backgroundColor: c.panel, color: c.text, borderColor: c.edge }]}/> : null;
    const locked = v.rankedLock > now, searchLabel = locked ? `Tìm lại sau ${Math.ceil((v.rankedLock - now) / 1000)} giây` : 'Tìm trận', searchOff = v.status !== 'online' || locked;
    const queueing = !!v.rankedQueue, found = !result && !queueing && v.rankedFound;
    const boardParts = page === 'board' && !result && !queueing && !found ? boardView({ pal: c, board, profile, wide, guestCard, meName: account.user?.name ?? name, onTemple, onHub: () => go('hub') }) : null;
    // Thanh nút ghim đáy: sảnh (Tìm trận), kết quả (Tìm trận tiếp + 3 nút), Ngôi đền điện thoại (dòng của mình).
    let dock: React.ReactNode = null;
    if (result && !queueing) dock = <Dock pal={c}><GoldButton label="Tìm trận tiếp" onPress={() => { action('search_again'); search(); }} disabled={searchOff}/><View style={{ flexDirection: 'row', gap: 8 }}><GhostButton pal={c} label="Thách lại" onPress={() => { action('rematch'); if (result.bot) {
            setError('Đang gửi lời thách lại…');
            rematchTimer.current = setTimeout(() => { if (alive.current)
                setError('Đối thủ đã rời. Bấm Tìm trận tiếp để gặp đối thủ khác.'); }, 2000 + Math.random() * 3000);
        }
        else
            v.requestRankedRematch(result.id); }}/><GhostButton pal={c} label="Lịch sử" onPress={() => go('history')}/><GhostButton pal={c} label="Đấu hạng" onPress={() => go('hub')}/></View></Dock>;
    else if (!wide && page === 'hub' && profile && !queueing && !found) dock = <Dock pal={c}>{nameInput}<GoldButton label={searchLabel} onPress={search} disabled={searchOff}/></Dock>;
    else if (boardParts?.dock && !wide) dock = <Dock pal={c}>{boardParts.dock}</Dock>;
    const showBar = !found;
    let body: React.ReactNode;
    if (queueing) body = <><HubHero pal={c} profile={profile ?? (result?.after as RankedProfile)} wide={wide} guest={guest} onTiers={() => {}}/><View style={{ padding: 18 }}><RankedQueue profile={profile} name={nameRef.current} joined={v.rankedQueue!.joined} now={now} reduced={reduced} accent={c.accent} text={c.text} muted={c.muted} onCancel={cancel}/></View></>;
    else if (found) body = <RankedFound pal={c} players={found.players} myId={v.myId} difficulty={found.difficulty} startsAt={found.startsAt} now={now} reduced={reduced}/>;
    else if (result) body = <RankedResultView pal={c} r={result} wide={wide} reduced={reduced} animate={!detail} guestCard={guestCard} form={(profile ?? result.after) ? <RankedForm profile={profile && !detail ? profile : result.after} wide={false} highlightLast={!detail} placement={placementResults(history.rows)}/> : null} onPractice={skill => onPractice(skill, result.id)}/>;
    else if (page === 'tiers') body = <TiersPage pal={c} profile={profile} selected={selected ?? profile?.tier ?? 0} wide={wide} onSelect={setSelected}/>;
    else if (page === 'history') body = <HistoryPage pal={c} rows={history.rows} profile={profile} wide={wide} onOpen={r => openMatch(r, 'history')} more={history.next ? <GoldLink pal={c} label="Xem thêm" onPress={() => { rt('ranked_history_more', { rankedAction: 'more', rankedHistoryRows: history.rows.length }); void api<RankedHistory>(`ranked/history?before=${history.next}`).then(h => setHistory(old => ({ rows: [...old.rows, ...h.rows], next: h.next }))).catch(e => setError(e.message)); }}/> : null}/>;
    else if (boardParts) body = boardParts.body;
    else if (!profile) body = <View style={s.loading}>{busy ? <ActivityIndicator color={c.accent}/> : <GoldLink pal={c} label="Tải lại hồ sơ" onPress={() => void refresh()}/>}</View>;
    else body = <><HubHero pal={c} profile={profile} wide={wide} guest={guest} onTiers={() => openTiers(profile.tier ?? 0)}/><RankedHubBody pal={c} profile={profile} rows={history.rows} board={board} wide={wide} guestCard={guestCard} onTiers={openTiers} onHistory={() => go('history')} onBoard={() => onLeaderboard ? onLeaderboard() : go('board')} onOpen={r => openMatch(r, 'hub')} searchArea={<>{nameInput}<GoldButton label={searchLabel} onPress={search} disabled={searchOff} style={{ flex: 1, minHeight: 60 }}/></>}/></>;
    const notices = <>{!!v.rankedNotice && <Text style={[s.notice, { color: c.text }]}>{v.rankedNotice}</Text>}{!!error && <Text accessibilityRole="alert" style={[s.notice, { color: c.text }]}>{error}</Text>}{!!v.error && <Text accessibilityRole="alert" style={[s.notice, { color: c.text }]}>{v.error}</Text>}
        {(v.status === 'offline' || slowConnect) && <View style={s.loading}><ActivityIndicator color={c.accent}/><Text style={{ color: c.muted }}>{v.status === 'offline' ? 'Mất kết nối. Hãy thử lại để vào Đấu hạng.' : 'Đang kết nối…'}</Text><GoldLink pal={c} label="Thử lại" onPress={v.retry}/></View>}</>;
    // App: lề an toàn lấy từ insets (JS) ngay khung đầu. Viền native của SafeAreaView tới trễ một khung khi sảnh dựng sẵn từ bộ nhớ (vào nhanh 17/11), làm thanh tiêu đề nhảy.
    return <SafeAreaView style={[s.root, { backgroundColor: c.bg }, native && { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right, paddingBottom: tabbed && idle ? 0 : insets.bottom }]} edges={native ? [] : ['bottom']}>{native && <StatusBar style="light"/>}
 {showBar && <View style={[s.nav, { borderColor: c.line }, desktopShell && { paddingHorizontal: Math.max(16, (width - CONTENT_MAX_WIDTH) / 2 + 26) }]}>{tabbed && backTarget === 'exit' && idle ? <View style={s.navSpacer}/> : <RankedLink color={c.accent} label={tabbed && backTarget === 'exit' ? '← Sảnh Đấu hạng' : backLabel} onPress={tabbed && backTarget === 'exit' ? () => { if (v.rankedQueue || v.rankedFound) cancel(); else stepBack(); } : pressBack}/>}<Text style={[s.navTitle, { color: c.text }]}>{page === 'tiers' && !result ? 'Các bậc' : page === 'history' && !result ? 'Lịch sử đấu' : page === 'board' && !result ? 'Bảng xếp hạng' : 'Đấu hạng'}</Text><Pressable accessibilityRole="button" accessibilityLabel="Luật đấu hạng" onPress={() => setRules(true)} style={s.info}><Text style={{ color: c.accent, fontSize: 18, fontWeight: '700' }}>ⓘ</Text></Pressable></View>}
 <KeyboardScroll style={{ flex: 1 }} bottomOffset={120} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingBottom: 24 }}>{notices}{body}</KeyboardScroll>
 {/* App: thanh đáy (ô tên + Tìm trận) đi lên theo bàn phím; dưới thanh là thanh tab (6 + 57 + viền) hoặc vùng an toàn. */}{dock && <KeyboardSticky openedOffset={(tabbed && idle ? 64.5 : 0) + insets.bottom}>{dock}</KeyboardSticky>}
 <LevelReveal pal={c} r={result} wide={wide} reduced={reduced} visible={reveal} onClose={() => setReveal(false)}/>
 <Modal visible={rules} transparent animationType="fade" onRequestClose={() => setRules(false)}><Pressable style={s.confirmBackdrop} onPress={() => setRules(false)}><Pressable style={[s.rules, { backgroundColor: c.panel, borderColor: c.edge }]} onPress={() => {}}><Text style={[s.rulesTitle, { color: c.accent }]}>Luật đấu hạng</Text><RuleList pal={c}/><GoldButton label="Đã hiểu" onPress={() => setRules(false)}/></Pressable></Pressable></Modal>
 </SafeAreaView>;
}
const s = StyleSheet.create({
    root: { flex: 1 },
    navSpacer: { width: 64 }, nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, borderBottomWidth: 1, minHeight: 50 }, navTitle: { fontSize: 16, fontWeight: '800' }, info: { minWidth: 44, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' },
    gameFrame: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', paddingHorizontal: 32 },
    link: { minHeight: 44, paddingHorizontal: 6, justifyContent: 'center' }, linkText: { fontSize: 15, fontWeight: '700' },
    loading: { alignItems: 'center', gap: 10, padding: 20 }, notice: { fontSize: 14, lineHeight: 22, paddingHorizontal: 16, paddingTop: 10, textAlign: 'center' },
    nameInput: { borderRadius: 12, borderWidth: 1, minHeight: 48, paddingHorizontal: 16, fontSize: 17 },
    confirmBackdrop: { flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 24 }, confirm: { backgroundColor: '#F4EBD6', padding: 24, borderRadius: 16, width: '100%', maxWidth: 420, alignSelf: 'center' }, confirmTitle: { color: '#142037', fontSize: 22, fontWeight: '700' }, confirmBody: { color: '#23334E', fontSize: 16, lineHeight: 24, marginVertical: 12 },
    rules: { borderWidth: 1, borderRadius: 16, padding: 20, gap: 14, width: '100%', maxWidth: 440, alignSelf: 'center' }, rulesTitle: { fontFamily: SERIF, fontSize: 20, fontWeight: '700' },
});
