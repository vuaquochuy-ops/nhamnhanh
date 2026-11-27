import {SoloReviewEntry} from './SoloReview';
import {nativeReturn} from '../native/formReturn';
import {KeyboardScroll} from '../native/KeyboardScroll';
import {Pressable, View, Animated, Platform, ScrollView, StyleSheet} from 'react-native';
import {formatRecord} from '../i18n/format';
import {t, localeTag} from '../i18n/core';

import {Pressable as CopyPressable, Text, TextInput} from '../i18n/ui';
import {useEffect, useRef, useState, useLayoutEffect} from 'react';

import {chooseResultPrompt, promptSuppressed, reserveResultPrompt} from '../components/resultPromptBudget';
import {HomescreenResult, homescreenResultEligible} from '../components/HomescreenInstall';
import {BrowserEscapeResult, escapeResultPolicy} from '../components/BrowserEscapeResult';
import {AccountRecordPrompt} from '../components/AccountRecordPrompt';






import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import {GridPaper} from '../components/GridPaper';
import {Kbd, Narrow, useIsDesktop} from '../components/layout';
import {useShortcuts} from '../components/useKeyboardKeys';
import {MODES, RunResult, accuracy, formatTime, perMinute, recordValue} from '../engine/modes';
import {titleFor} from '../engine/rank';
import {SPEED_TIERS, tierIndexFor} from '../engine/speed';
import {difficultyName} from '../engine/questions';
import {Challenge, challengeUrl, makeChallenge, siteUrl} from '../engine/challenge';
import {useResultShareImage} from '../share/useResultShareImage';
import {CardData, shareResult, sublineFor} from '../share/shareCard';
import {NqCard} from '../components/NqCard';
import {RatingView, formatTop} from '../engine/rating';
import {loadName, saveName} from '../settings';
import {Celebration, CelebrationSpec, useCountUp, Celebration as MasteryCelebration} from '../components/Celebration';
import {RecordStage} from '../components/RecordSlam';
import {getBestTitle, saveBestTitle} from '../engine/records';
import {isSoundOn, play} from '../audio/sounds';
import {duckMusic} from '../audio/music';
import {haptic} from '../audio/haptics';
import {colors, GRID, num} from '../theme';
import {SurveyA, Feedback} from '../components/ResearchCard';
import {track, trackResultAction} from '../account/track';
import {useAccount} from '../account/AccountProvider';
import {type SaveOutcome} from '../account/runQueue';

import {SprintMasteryCard} from '../components/SprintMasteryCard';

import {tierConfig, type SprintMasteryState} from '../engine/sprintMastery';
import {nativeColors} from '../native/NativeChrome';
import {floorName} from '../engine/tower';
import {type ScoreInsight} from '../engine/soloResult';
import {positionLine, positionMarker, scorePositionLine} from '../engine/sprintField';
import {goalsFor, showShareUp, type SprintInsight} from '../engine/sprintResult';
interface Props {
  onReview?:()=>void;
  onPractice?:()=>void;
  mastery?:SprintMasteryState;
  result: RunResult;
  record: { isNew: boolean; previous: number | null };
  /** Ván này là lời thách đấu của ai đó */
  challenge?: Challenge | null;
  /** NQ sau ván này (Blitz) */
  rating?: RatingView | null;
  /** Đang chờ server tính NQ */
  ratingPending?: boolean;
  saved?: SaveOutcome;
  /** Vị trí/câu khịa Nước Rút tính sẵn; có thì dùng bố cục kết quả Nước Rút mới */
  sprint?: SprintInsight;
  solo?: ScoreInsight;
  onAccount: () => void;
  onLeaderboard: () => void;
  onRetry: () => void;
  onMenu: () => void;
}

export function ResultScreen({ onReview,onPractice,mastery, result: r, record, challenge, rating, ratingPending, saved, sprint, solo, onAccount, onLeaderboard, onRetry, onMenu }: Props) {
  const account = useAccount();
  const [accountInviteVisible,setAccountInviteVisible]=useState(false);
  const [firstInApp,setFirstInApp]=useState(false);
  const [priority,setPriority]=useState<'escape_prompt'|'homescreen_sheet'|null>(null);
  useLayoutEffect(()=>{
    const escape=escapeResultPolicy(r);
    const selected=chooseResultPrompt(escape.auto,homescreenResultEligible());
    setFirstInApp(escape.first);
    setPriority(selected);
    reserveResultPrompt(selected);
    if(escape.first||selected)promptSuppressed('survey_a','invite_same_screen',r.mode);
    return()=>reserveResultPrompt(null);
  },[r]);

  useLayoutEffect(() => {
    if (process.env.EXPO_PUBLIC_APP_ENV !== 'staging' || typeof window === 'undefined' || !performance.getEntriesByName('solo-result-start').length) return;
    performance.measure('solo-result-dom', 'solo-result-start');
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => performance.measure('solo-result-paint', 'solo-result-start')); });
    return () => cancelAnimationFrame(frame);
  }, []);
  const shareImage=useResultShareImage(),shareBusy=useRef(false),shareAlive=useRef(true);
  useEffect(()=>{shareAlive.current=true;return()=>{shareAlive.current=false;};},[]);
  const nativeLayout=Platform.OS!=='web'&&!challenge;
  const nativeSprint=nativeLayout&&r.mode==='sprint';
  const [details,setDetails]=useState(false);
  const [retryingSave,setRetryingSave]=useState(false);
  const cfg = MODES[r.mode];
  const [masteryCelebration,setMasteryCelebration]=useState<CelebrationSpec|null>(null);
  const masteryCelebrated=useRef(false);
  useEffect(()=>{const m=saved?.mastery;if(!m||masteryCelebrated.current||(!m.promoted&&!m.completedNow))return;masteryCelebrated.current=true;setMasteryCelebration({id:Date.now(),banner:m.completedNow?'CHINH PHỤC ĐỦ 5 BẬC!':`LÊN BẬC ${m.state.tier}!`,tone:'gold'});},[saved?.mastery]);
  const desktop = useIsDesktop();
  const insets = useSafeAreaInsets();
  const [goalLabelWidth, setGoalLabelWidth] = useState(0);
  // Web: paint the page behind Safari's bottom toolbar the same paper colour as the result footer.
  useEffect(() => {
    if (Platform.OS !== 'web' || desktop || typeof document === 'undefined') return;
    const html = document.documentElement, body = document.body;
    const before = [html.style.backgroundColor, body.style.backgroundColor];
    html.style.backgroundColor = colors.paper; body.style.backgroundColor = colors.paper;
    return () => { html.style.backgroundColor = before[0]; body.style.backgroundColor = before[1]; };
  }, [desktop]);
  useShortcuts({ enter: onRetry, r: onRetry, escape: onMenu }, desktop);

  const [name, setName] = useState('');
  const [nameLoaded, setNameLoaded] = useState(false);
  const [hadName, setHadName] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void loadName().then((n) => {
      setName(n);
      setHadName(n.trim() !== '');
      setNameLoaded(true);
    });
  }, []);

  // Danh hiệu dùng trọng số theo độ khó câu nên hiện được ở mọi bậc Nước Rút.
  const tr = titleFor(r) ?? (r.zen ? { index: r.zen.floor, title: { name: `Tầng ${r.zen.floor}`, caption: r.zen.hearts === 0 ? 'Hết tim! Leo lại để vượt kỷ lục của bạn.' : 'Lượt leo đã kết thúc.', min: 0, elite: r.zen.floor >= 10 }, rating: r.score, next: null, progressToNext: 1 } : null);
  const shareable = tr !== null;
  const mine = recordValue(r);

  // Con số kết quả chạy từ 0 lên (như máy đánh bạc)
  const mainTarget = r.mode === 'sprint' ? r.durationMs : r.score;
  const counted = useCountUp(mainTarget, 900, true);
  const main = r.mode === 'sprint' ? formatTime(counted) : formatRecord(r.mode, Math.round(counted));
  const mainLabel = r.mode === 'sprint' ? 'Thời gian' : 'Điểm';

  // Thắng hay thua lời thách đấu?
  let verdict: { won: boolean; line: string } | null = null;
  if (challenge && challenge.mode === r.mode) {
    const diff = r.mode === 'sprint' ? challenge.value - mine : mine - challenge.value;
    const won = diff > 0;
    const amount = r.mode === 'sprint' ? `${(Math.abs(diff) / 1000).toFixed(2)} giây` : `${Math.abs(diff).toLocaleString(localeTag())} điểm`;
    verdict = {
      won,
      line: won ? `Bạn hơn ${challenge.name} ${amount}!` : `${challenge.name} vẫn hơn bạn ${amount}.`,
    };
  }

  let recordLine = '';
  if (record.isNew) {
    recordLine =
      record.previous === null ? 'Kỷ lục đầu tiên của bạn' : `Vãi! Kỷ lục mới — cũ là ${formatRecord(r.mode, record.previous)}`;
  } else if (record.previous !== null && mine === record.previous && cfg.better !== 'none') {
    recordLine = 'Bằng kỷ lục của bạn';
  } else if (record.previous !== null && cfg.better !== 'none') {
    const diff = mine - record.previous;
    recordLine =
      r.mode === 'sprint' ? `Chậm hơn kỷ lục ${diff>0&&diff<10?`${diff}ms`:formatTime(diff)}` : `Kém kỷ lục ${formatRecord(r.mode, -diff)} điểm`;
  }

  // ---- Chuỗi ăn mừng: số chạy lên → con dấu danh hiệu đập xuống → pháo giấy + dải chữ ----
  const slam = useRef(new Animated.Value(0)).current;
  const [celebrate, setCelebrate] = useState<CelebrationSpec | null>(null);
  // Phá kỷ lục: con dấu "VÃI!" giáng xuống toàn màn hình (xem RecordSlam)
  const [recordSlam, setRecordSlam] = useState(0);
  useEffect(() => {
    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const newRecordCue=!verdict?.won&&record.isNew&&record.previous!==null;
    if(newRecordCue)timers.push(setTimeout(()=>{
      if(!alive)return;
      if(isSoundOn()){duckMusic(1600);play('vai',{priority:4});}
      setRecordSlam(1);
    },tr?1500:1100));
    void (async () => {
      const prevTitle = tr ? await getBestTitle(r.mode) : null;
      if (!alive) return;
      const titleUp = !!tr && (prevTitle === null || tr.index > prevTitle);
      if (tr && titleUp) void saveBestTitle(r.mode, tr.index);

      // Con dấu danh hiệu đập xuống ngay sau khi số chạy xong
      if (tr) {
        timers.push(
          setTimeout(() => {
            Animated.spring(slam, { toValue: 1, friction: 5, tension: 170, useNativeDriver: true }).start();
            setTimeout(() => {
              play('stamp');
              haptic('heavy');
            }, 90);
          }, 900),
        );
      }

      let spec: Omit<CelebrationSpec, 'id'> | null = null;
      if (verdict?.won) spec = { banner: `THẮNG ${challenge!.name.toUpperCase()}!`, sub: verdict.line, tone: 'green' };
      else if (!newRecordCue && tr && titleUp && prevTitle !== null) spec = { banner: `${t(String(tr.title.name.toUpperCase()))}!`, sub: 'Danh hiệu mới!', tone: 'gold' };
      else if (!newRecordCue && record.isNew) spec = { banner: 'KỶ LỤC ĐẦU TIÊN!', tone: 'gold' };
      if (spec) timers.push(setTimeout(() => alive && setCelebrate({ ...spec!, id: Date.now() }), 1150));
    })();
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
    // Chỉ chạy một lần khi mở màn kết quả
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const slamStyle = {
    opacity: slam.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 1, 1] }),
    transform: [{ scale: slam.interpolate({ inputRange: [0, 1], outputRange: [2.6, 1] }) }],
  };

  const stats: [string, string][] = [
    ['Câu đúng / phút', perMinute(r).toFixed(1)],
    ['Chính xác', `${Math.round(accuracy(r) * 100)}%`],
    ['Combo dài nhất', `${r.bestCombo}`],
    ['Độ khó cao nhất', difficultyName(r.maxLevel)],
  ];
  if (r.mode !== 'sprint') stats.unshift(['Thời gian', formatTime(r.durationMs)]);
  // Phạt: nói rõ đã mất bao nhiêu và vì sao
  const why = [r.wrong > 0 ? t(`${r.wrong} sai`) : '', r.skipped > 0 ? t(`${r.skipped} bỏ qua`) : ''].filter(Boolean).join(', ');
  if (r.mode === 'sprint' && r.penalty > 0) stats.push(['Thời gian phạt', `+${Math.round(r.penalty / 1000)}s (${why})`]);
  if (r.mode === 'blitz' && r.penalty > 0) stats.push(['Điểm bị trừ', `−${r.penalty} (${why})`]);
  if (r.mode === 'zen' && r.skipped > 0) stats.push(['Bỏ qua', `${r.skipped} câu`]);
  if (r.zen) {
    stats.unshift(['Tầng đạt được', `${r.zen.floor}`], ['Câu đúng', `${r.correct}`], ['Tim còn lại', `${r.zen.hearts}/3`]);
    stats.push(['Chạm NGU', `${r.zen.timedOut} lần`], ['Câu trùm đã hạ', `${r.zen.bosses} 👑`]);
  }

  // Đếm số câu đúng ở từng mốc tốc độ
  const tierCounts = SPEED_TIERS.map(() => 0);
  for (const e of r.log) {
    if (!e.correct || e.ms === undefined) continue;
    const tier = e.budgetMs ? SPEED_TIERS.findIndex(t => e.ms! / e.budgetMs! < t.until) : tierIndexFor(e.ms, e.level ?? 1, String(e.typed).length);
    tierCounts[tier] += 1;
  }
  const hasTiers = tierCounts.some((n) => n > 0);
  // Câu vấp cho thẻ luyện tập: sai, bỏ qua, hoặc đúng nhưng chậm ở mốc NGU (chỉ đọc nhật ký ván, không đổi chấm).
  const stuck = r.log.filter(e => !e.correct || (e.ms !== undefined && (e.budgetMs ? SPEED_TIERS.findIndex(t => e.ms! / e.budgetMs! < t.until) : tierIndexFor(e.ms, e.level ?? 1, String(e.typed).length)) === SPEED_TIERS.length - 1))
    .map(e => ({ q: e.q, slow: e.correct })).filter((x, i, all) => all.findIndex(y => y.q === x.q) === i);

  const onShare = async () => {
    if (!tr || shareBusy.current) return;
    if (sharedLayout) trackResultAction(r.mode, shareUp ? 'share_up' : 'share_detail');
    shareBusy.current=true;setBusy(true);
    const display = name.trim() || 'Mình';
    if (name.trim()) void saveName(name);
    const c = makeChallenge(r, display, r.mode === 'zen' ? null : tr.index);
    const url = challengeUrl(c);
    const headline = formatRecord(r.mode, mine);
    const subline = sublineFor(r.mode, r.mode === 'sprint' ? r.sprintTier ?? 1 : undefined);
    const nqText = rating ? ` NQ ${rating.nq}${rating.top !== null ? ` (${formatTop(rating.top)})` : ''}.` : '';
    const text = verdict?.won
      ? `Mình vừa thắng thách đấu của ${challenge!.name} ở Nhẩm Nhanh 🧠 ${subline}: ${headline} — danh hiệu "${t(String(tr.title.name))}".${nqText} Tới lượt bạn 👇`
      : `Mình đạt danh hiệu "${t(String(tr.title.name))}" ở Nhẩm Nhanh 🧠 ${subline}: ${headline}.${nqText} Bạn có nhanh hơn mình không? Đua với mình từ cùng điểm xuất phát 👇`;
    const card: CardData = {
      mode: r.mode,
      headline,
      subline,
      title: tr.title.name,
      elite: !!tr.title.elite,
      stats: [
        ['Câu đúng / phút', perMinute(r).toFixed(1)],
        ['Chính xác', `${Math.round(accuracy(r) * 100)}%`],
        hasTiers
          ? [`Câu tốc độ ${t(SPEED_TIERS[0].name)}`, `${tierCounts[0]} / ${r.correct}`]
          : ['Combo dài nhất', `${r.bestCombo}`],
      ],
      dare: `Bạn có nhanh hơn ${t(String(display === 'Mình' ? 'mình' : display))} không?`,
      site: siteUrl().replace(/^https?:\/\//, ''),
      nq: rating
        ? { value: rating.nq, line: rating.top !== null ? formatTop(rating.top) : rating.provisional ? 'đang ước lượng' : 'trên máy này' }
        : undefined,
    };
    const outcome = await shareResult(card, text, url,shareImage.exportImage?async()=>{const data=await shareImage.exportImage!(card);if(!shareAlive.current)throw Error('Share closed');return data;}:undefined);
    shareBusy.current=false;if(!shareAlive.current)return;
    if (outcome !== 'failed' && outcome !== 'cancelled') track('share',r.mode);
    setBusy(false);
    setToast(
      outcome === 'opened'?'Đã mở bảng chia sẻ ảnh.':outcome === 'downloaded'
        ? 'Đã tải ảnh về máy và sao chép link thách đấu. Dán vào Messenger, Zalo… là xong!'
        : outcome === 'copied'
          ? 'Đã sao chép link thách đấu.'
          : outcome === 'failed'
            ? 'Chưa chia sẻ được, bạn thử lại nhé.'
            : null,
    );
  };

  const insight = sprint ?? solo;
  const sharedLayout = !!insight && !challenge;
  const scoreMode = r.mode === 'blitz' || r.mode === 'zen';
  const tier = r.sprintTier ?? 1;
  const goals = sharedLayout ? solo?.goals ?? goalsFor(r, mastery, saved?.mastery, sprint!.bestTitle) : null;
  const shareUp = sharedLayout && shareable && (solo ? solo.shareUp : showShareUp(sprint!.titleUp, sprint!.position));
  const marker = sharedLayout ? positionMarker(insight!.position) : 0;
  const saveTrouble = saved && (saved.status === 'rejected' || saved.status === 'local' || saved.status === 'pending' && saved.message !== 'Đang giữ nhật ký và lưu thành tích…');
  let recordStamp = '';
  if (record.isNew) recordStamp = record.previous === null ? 'Kỷ lục đầu tiên của bạn' : `Kỷ lục mới — cũ là ${formatTime(record.previous)}`;
  else if (record.previous !== null && mine === record.previous) recordStamp = 'Bằng kỷ lục của bạn';
  else if (record.previous !== null) recordStamp = `Kỷ lục ${formatTime(record.previous)} · chậm hơn ${((mine - record.previous) / 1000).toFixed(mine-record.previous<10?3:2)}s`;
  if (scoreMode) {
    if (record.isNew) recordStamp = record.previous === null ? 'Kỷ lục đầu tiên của bạn' : `Kỷ lục mới — cũ là ${formatRecord(r.mode,record.previous)}`;
    else if (record.previous !== null && mine === record.previous) recordStamp = 'Bằng kỷ lục của bạn';
    else if (record.previous !== null) recordStamp = `Kỷ lục ${formatRecord(r.mode,record.previous)} · kém ${formatRecord(r.mode,Math.max(0,record.previous-mine))}`;
  }
  const masteryEvent = saved?.mastery && (saved.mastery.promoted || saved.mastery.completedNow) ? saved.mastery : null;
  const saveCard = saved && (
    <View style={{ backgroundColor: colors.key, borderRadius: 12, padding: 14, gap: 8, marginBottom: 18 }}>
      <Text accessibilityLiveRegion="polite" style={{ color: saved.status === 'rejected' ? colors.redPen : colors.ink, fontWeight: '700', lineHeight: 22 }}>{saved.message}</Text>
      <Pressable accessibilityRole="button" onPress={!account.user || saved.status === 'pending' || saved.status === 'rejected' ? onAccount : onLeaderboard} style={{ paddingVertical: 8 }}>
        <Text style={{ color: colors.redPen, fontWeight: '800' }}>{!account.user ? 'Đăng ký / đăng nhập để giữ các ván đã chơi →' : saved.status === 'pending' || saved.status === 'rejected' ? 'Xem trạng thái đồng bộ →' : 'Vào Ngôi đền não to →'}</Text>
      </Pressable>
    </View>
  );
  const sharedBody = sharedLayout && (
    <>
      <Text style={styles.mode}>{r.mode === 'blitz' ? 'Cháy Não · 60 giây' : r.mode === 'zen' ? 'Leo Tháp · 3 tim' : `Nước Rút · Bậc ${tier}/5`}</Text>
      {masteryEvent && (
        <View style={styles.levelUp}>
          <Text style={styles.levelUpTitle}>{masteryEvent.completedNow ? 'CHINH PHỤC ĐỦ 5 BẬC!' : `LÊN BẬC ${masteryEvent.state.tier}!`}</Text>
          <Text style={styles.levelUpBody}>{masteryEvent.completedNow ? 'Tiếp tục phá kỷ lục Bậc 5.' : 'Đề khó hơn. Không tụt bậc.'}</Text>
        </View>
      )}
      <View style={[styles.hero, { marginTop: GRID * 0.9, marginBottom: 0 }]}>
        <Text style={styles.mainLabel}>
          {mainLabel}
          {r.mode === 'zen' ? <Text style={styles.penaltyNote}>{` · hạ ${r.zen?.bosses ?? 0} trùm`}</Text> : r.penalty > 0 ? <Text style={styles.penaltyNote}>{r.mode === 'blitz' ? ` · đã trừ ${r.penalty} (${why})` : ` · gồm ${Math.round(r.penalty / 1000)}s phạt (${why})`}</Text> : null}
        </Text>
        <Text style={styles.main}>{main}</Text>
        {recordStamp !== '' && (
          <View style={[styles.stamp, record.isNew && styles.stampNew]}>
            <Text style={[styles.stampText, record.isNew && styles.stampTextNew]}>{recordStamp}</Text>
          </View>
        )}
      </View>
      {r.mode === 'zen' && r.zen && <Text style={styles.caption}>{r.zen.hearts === 0 ? 'Hết 3 tim vì ' : r.wrong + r.skipped === 0 ? 'Ván kết thúc · ' : 'Mất tim vì '}{[r.wrong > r.zen.timedOut ? t(`${r.wrong-r.zen.timedOut} sai`) : '', r.skipped > 0 ? t(`${r.skipped} bỏ qua`) : '', r.zen.timedOut > 0 ? t(`${r.zen.timedOut} lần NGU`) : ''].filter(Boolean).join(' + ') || t('chưa mất tim')}</Text>}
      {(tr || solo) && (
        <View style={styles.titleBlock}>
          <Text style={styles.titleLabel}>{r.mode === 'zen' ? 'Leo tới' : 'Danh hiệu'}</Text>
          <View style={styles.floorRow}>
          <Animated.View style={[styles.slamWrap, { maxWidth: '100%', flexShrink: 1 }, tr ? slamStyle : null]}>
            {(r.mode === 'zen' ? (r.zen?.floor ?? 1) >= 10 : tr?.title.elite) ? (
              <View style={styles.eliteStamp}><Text style={styles.eliteText}>{r.mode === 'zen' ? `Tầng ${r.zen?.floor ?? 1}` : tr?.title.name ?? 'Chưa đủ câu để xếp lớp'}</Text></View>
            ) : (
              <View style={styles.titleWrap}><View style={styles.titleMark} /><Text style={[styles.titleText, !tr && { fontSize: 24, lineHeight: 32, letterSpacing: 0 }]}>{r.mode === 'zen' ? `Tầng ${r.zen?.floor ?? 1}` : tr?.title.name ?? 'Chưa đủ câu để xếp lớp'}</Text></View>
            )}
          </Animated.View>
          {r.mode === 'zen' && Platform.OS === 'web' && <Text style={styles.floorName}>{floorName(r.zen?.floor ?? 1)}</Text>}
          </View>
          <Text style={styles.roast}>{insight!.roast.lead} <Text style={styles.roastPunch}>{insight!.roast.punch}</Text></Text>
        </View>
      )}
      <View style={styles.position} accessibilityLiveRegion="polite">
        <Text style={styles.positionLine}>{scoreMode ? scorePositionLine(insight!.position, r.mode as 'blitz' | 'zen') : positionLine(insight!.position)}</Text>
        <View style={styles.track}>
          <View style={[styles.ahead, { left: `${marker * 100}%` }]} />
          <View pointerEvents="none" style={[styles.pin, marker > 0.85 ? { right: `${(1 - marker) * 100}%`, alignItems: 'flex-end' } : marker < 0.15 ? { left: `${marker * 100}%`, alignItems: 'flex-start' } : { left: `${marker * 100}%`, transform: [{ translateX: -24 }], width: 48, alignItems: 'center' }]}>
            <View style={styles.pinTag}><Text style={styles.pinText}>Bạn</Text></View>
            <View style={styles.pinStick} />
          </View>
        </View>
        <View style={styles.trackEnds}>
          <Text style={styles.trackEnd}>Never Give Up nhất</Text>
          <Text style={styles.trackEnd}>{r.mode === 'blitz' ? 'điểm cao nhất' : r.mode === 'zen' ? 'lên nóc' : 'nhanh nhất'}</Text>
        </View>
      </View>
      {shareUp && (
        <Pressable style={({ pressed }) => [styles.secondary, { marginTop: GRID * 0.8 }, pressed && styles.pressed, busy && styles.busy]} onPress={onShare} accessibilityRole="button">
          <Text style={styles.secondaryText}>{busy ? 'Đang tạo thẻ…' : 'Khoe & thách bạn bè'}</Text>
        </Pressable>
      )}
      {shareUp && toast && <Text style={[styles.toast, { marginTop: 8 }]}>{toast}</Text>}
      {saveTrouble && <View style={{ marginTop: GRID }}>{saveCard}</View>}

      <View style={styles.detailHead}><Text style={styles.titleLabel}>Chi tiết ván</Text></View>
      {hasTiers && (
        <View style={styles.tiers}>
          <Text style={styles.tiersTitle}>Tốc độ từng câu</Text>
          <View style={styles.tierRow}>
            {SPEED_TIERS.map((t, i) => (
              <View key={t.name} style={[styles.tierCell, i === 0 && styles.tierCellElite]}>
                <Text style={[styles.tierCount, i === 0 && styles.tierCountElite]}>{tierCounts[i]}</Text>
                <Text style={[styles.tierName, i === 0 && styles.tierNameElite]} numberOfLines={1}>{t.short}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
      <View style={styles.stats}>
        {stats.map(([label, value]) => (
          <View key={label} style={styles.statRow}><Text style={styles.statLabel}>{label}</Text><Text style={styles.statValue}>{value}</Text></View>
        ))}
        {(scoreMode || tier === 1) && (rating || ratingPending) && (
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Chỉ số nhẩm · NQ</Text>
            <Text style={styles.statValue}>
              {rating ? `${rating.nq}` : ''}
              <Text style={styles.statNote}>{rating ? (rating.provisional ? '  đang ước lượng' : rating.delta ? (rating.delta > 0 ? `  ▲ +${rating.delta}` : `  ▼ −${-rating.delta}`) : '') : 'đang tính…'}</Text>
            </Text>
          </View>
        )}
      </View>
      {saved && !saveTrouble && (
        <View style={styles.saveSlim}>
          <Text style={styles.saveSlimText}>{saved.message}</Text>
          <Pressable accessibilityRole="button" onPress={!account.user || saved.status === 'pending' ? onAccount : onLeaderboard} hitSlop={8}>
            <Text style={styles.saveSlimLink}>{!account.user ? 'Đăng nhập để giữ →' : saved.status === 'pending' ? 'Trạng thái →' : 'Ngôi đền →'}</Text>
          </Pressable>
        </View>
      )}
      <SoloReviewEntry result={r} onPractice={onPractice}/>
      <View style={[styles.actions, { marginTop: GRID * 0.5 }]}>
        {onPractice && <Pressable nativeID="practice-entry" accessibilityRole="button" onPress={() => { trackResultAction(r.mode, 'practice'); onPractice?.(); }} style={[styles.primary, { backgroundColor: colors.highlighter }]}><Text style={[styles.primaryText, { color: colors.ink }]}>Luyện các dạng vừa vướng</Text></Pressable>}
        {shareable && !shareUp && nameLoaded && !hadName && (
          <TextInput {...nativeReturn('done',()=>{if(name.trim()&&!busy)void onShare();})} value={name} onChangeText={setName} placeholder="Tên của bạn (hiện trên thẻ khoe)" placeholderTextColor={colors.inkSoft} maxLength={16} style={styles.nameInput} />
        )}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {shareable && !shareUp && (
            <Pressable style={({ pressed }) => [styles.secondary, { flex: 1 }, pressed && styles.pressed, busy && styles.busy]} onPress={onShare} accessibilityRole="button">
              <Text style={[styles.secondaryText, { fontSize: 16 }]}>{busy ? 'Đang tạo thẻ…' : 'Khoe & thách'}</Text>
            </Pressable>
          )}
          {onReview && <Pressable accessibilityRole="button" onPress={() => { trackResultAction(r.mode, 'review'); onReview?.(); }} style={[styles.secondary, { flex: 1 }]}><Text style={[styles.secondaryText, { fontSize: 16 }]}>Xem lại bài vừa chơi</Text></Pressable>}
        </View>
        {!shareUp && toast && <Text style={styles.toast}>{toast}</Text>}
        <Feedback mode={r.mode} />
      </View>
    </>
  );
  const sharedGoals = goals && (
    <View style={styles.goals}>
      {goals.map((g, i) => (
        <View key={i} style={[styles.goal, g.near && styles.goalNear]}>
          <View style={[styles.goalLabelBox, goalLabelWidth ? { minWidth: goalLabelWidth } : null]} onLayout={e => { const w = Math.ceil(e.nativeEvent.layout.width); setGoalLabelWidth(prev => Math.max(prev, w)); }}><Text style={styles.goalLabel}>{g.label}</Text></View>
          <Text style={[styles.goalValue, g.near && styles.goalValueNear]}>{g.value}{g.name ? ' ' : null}{g.name ? <Text style={styles.goalName}>{g.name}</Text> : null}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <RecordStage trigger={recordSlam} variant="result" sound={null} style={[styles.root, desktop && styles.rootDesktop,nativeLayout&&nativeStyles.root]}>
      <MasteryCelebration spec={masteryCelebration}/>
      <GridPaper />
      {shareImage.element}
      <Narrow>
        <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
          <KeyboardScroll contentContainerStyle={[styles.scroll,nativeLayout&&nativeStyles.scroll]} showsVerticalScrollIndicator={false}>
            {sharedLayout ? sharedBody : (<>
            <Text style={styles.mode}>
              {challenge ? `Thách đấu của ${challenge.name} · ${t(String(cfg.name))}` : `${t(String(cfg.name))}${t(String(r.masteryVersion?` · Bậc ${r.sprintTier}/5`:''))}`}
            </Text>

            {verdict && (
              <View style={[styles.verdict, verdict.won ? styles.verdictWin : styles.verdictLose]}>
                <Text style={[styles.verdictBig, verdict.won ? styles.win : styles.lose]}>
                  {verdict.won ? 'Bạn thắng!' : 'Chưa thắng'}
                </Text>
                <Text style={styles.verdictLine}>{verdict.line}</Text>
              </View>
            )}

            {!nativeSprint&&mastery&&<SprintMasteryCard ticket={saved?.id} compact origin="result" state={mastery} result={saved?.mastery} pending={saved?.status==='pending'}/>}
            {mastery&&saved?.mastery&&!saved.mastery.passed&&<Text style={{color:colors.redPen,fontWeight:'800'}}>Còn {Math.max(0,(r.durationMs-tierConfig(r.sprintTier??1,r.masteryVersion).seconds*1000)/1000).toFixed(2)} giây để đạt chuẩn.</Text>}
            {nativeLayout&&<Text accessibilityRole="header" style={nativeStyles.heading}>{r.mode==='zen'&&!record.isNew&&r.zen?t('Hết tim ở tầng {0}.\nLeo lại nào!',{'0':r.zen.floor}):r.mode!=='sprint'&&!record.isNew&&record.previous!==null&&mine>=record.previous*.9?'Gần chạm kỷ lục.\nThêm ván nữa?':saved?.mastery?.promoted?`Bậc ${saved.mastery.state.tier}.\nNhẩm tiếp thôi!`:saved?.mastery?.completedNow?'Chinh phục đủ\n5 bậc rồi!':record.isNew?'Một mốc mới.\nMột chút tự hào.':'Thêm một ván.\nThêm một chút tiến bộ.'}</Text>}
            <View style={[styles.hero,nativeLayout&&nativeStyles.hero]}>
              <Text style={styles.mainLabel}>{nativeSprint?'Thời gian sau phạt':mainLabel}</Text>
              <Text style={styles.main}>{main}</Text>
              {recordLine !== '' && (
                <View style={[styles.stamp, record.isNew && styles.stampNew]}>
                  <Text style={[styles.stampText, record.isNew && styles.stampTextNew]}>{recordLine}</Text>
                </View>
              )}
            </View>
            {nativeLayout&&r.mode!=='sprint'&&<Text style={nativeStyles.breakdown}>Đúng {r.correct} · Sai {r.wrong} · Combo ×{r.bestCombo}</Text>}
            {nativeSprint&&<Text style={nativeStyles.breakdown}>Thực chơi {formatTime(Math.max(0,r.durationMs-r.penalty))} · Phạt +{Math.round(r.penalty/1000)}s · Combo ×{r.bestCombo}</Text>}
            {nativeSprint&&mastery&&<SprintMasteryCard ticket={saved?.id} compact origin="result" state={mastery} result={saved?.mastery} pending={saved?.status==='pending'}/>}
            {!nativeLayout&&<Text style={{ color: colors.inkSoft, fontSize: 15, fontWeight: '700', marginBottom: 12 }}>
              Kỷ lục của bạn: {formatRecord(r.mode, record.isNew ? mine : record.previous ?? mine)}{r.mode === 'sprint' ? '' : ' điểm'}
            </Text>}

            {tr && (
              <View style={styles.titleBlock}>
                <Text style={styles.titleLabel}>Danh hiệu</Text>
                <Animated.View style={[styles.slamWrap, slamStyle]}>
                  {(r.mode === 'zen' ? (r.zen?.floor ?? 1) >= 10 : tr?.title.elite) ? (
                    <View style={styles.eliteStamp}>
                      <Text style={styles.eliteText}>{tr.title.name}</Text>
                    </View>
                  ) : (
                    <View style={styles.titleWrap}>
                      <View style={styles.titleMark} />
                      <Text style={styles.titleText}>{tr.title.name}</Text>
                    </View>
                  )}
                </Animated.View>
                <Text style={styles.caption}>{tr.title.caption}</Text>
                {tr.next && (
                  <View style={styles.nextWrap}>
                    <View style={styles.nextTrack}>
                      <View style={[styles.nextFill, { width: `${tr.progressToNext * 100}%` }]} />
                    </View>
                    <Text style={styles.nextText}>
                      Còn {Math.max(1, Math.round((1 - tr.progressToNext) * 100))}% nữa lên{' '}
                      <Text  style={styles.bold}>{tr.next.name}</Text>
                    </Text>
                  </View>
                )}
              </View>
            )}
            {!tr && r.mode === 'zen' && (
              <Text style={styles.caption}>
                Hết tim là kết thúc lượt leo. Chơi lại từ tầng 1 để vượt kỷ lục điểm!
              </Text>
            )}



            {nativeLayout&&onPractice&&stuck.length>0&&<Pressable accessibilityRole="button" onPress={onPractice} style={nativeStyles.stuck}>
              <Text style={nativeStyles.stuckLabel}>{`Vướng ở ${stuck.length} câu`}</Text>
              <View style={nativeStyles.stuckRow}>{stuck.slice(0,4).map(x=><Text key={x.q} verbatim style={[nativeStyles.stuckQ,x.slow&&nativeStyles.stuckSlow]}>{x.q}</Text>)}</View>
              <Text style={nativeStyles.stuckNote}>Viền liền = sai, viền đứt = chậm mức NGU.</Text>
              <Text style={nativeStyles.stuckGo}>Luyện các dạng vừa vướng →</Text>
            </Pressable>}
            {nativeLayout&&<View style={nativeStyles.duo}>
              {shareable&&<Pressable accessibilityRole="button" disabled={busy} onPress={onShare} style={({pressed})=>[nativeStyles.light,pressed&&{transform:[{translateY:2}]}]}><Text style={nativeStyles.lightText}>{busy ? 'Đang tạo thẻ…' : 'Khoe & thách bạn bè'}</Text></Pressable>}
              <Pressable accessibilityRole="button" onPress={onLeaderboard} style={({pressed})=>[nativeStyles.light,pressed&&{transform:[{translateY:2}]}]}><Text style={nativeStyles.lightText}>Ngôi đền →</Text></Pressable>
            </View>}
            {saved && (
              <View style={nativeLayout?nativeStyles.saved:{ backgroundColor: colors.key, borderRadius: 12, padding: 14, gap: 8, marginBottom: 18 }}>
                <Text accessibilityLiveRegion="polite" style={{ color: saved.status === 'rejected' ? colors.redPen : colors.ink, fontWeight: '700', lineHeight: 22 }}>{saved.message}</Text>
                {!(nativeLayout&&account.user&&saved.status!=='pending'&&saved.status!=='rejected')&&<Pressable accessibilityRole="button" onPress={!account.user || saved.status === 'pending' || saved.status === 'rejected' ? onAccount : onLeaderboard} style={{ paddingVertical: 8 }}>
                  <Text style={{ color: colors.redPen, fontWeight: '800' }}>{!account.user ? 'Đăng ký / đăng nhập để giữ các ván đã chơi →' : saved.status === 'pending' || saved.status === 'rejected' ? 'Xem trạng thái đồng bộ →' : 'Vào Ngôi đền não to →'}</Text>
                </Pressable>}
                {nativeLayout&&(saved.status==='pending'||saved.status==='local')&&<Pressable accessibilityRole="button" disabled={retryingSave} accessibilityState={{disabled:retryingSave}} onPress={()=>{setRetryingSave(true);void account.refresh(false).catch(()=>setToast('Chưa đồng bộ được. Nhật ký vẫn giữ trên máy.')).finally(()=>setRetryingSave(false));}} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:colors.ink,fontWeight:'700'}}>{retryingSave?'Đang thử đồng bộ…':'Thử đồng bộ lại'}</Text></Pressable>}
              </View>
            )}
            {(r.sprintTier??1)===1&&(!nativeLayout||details)&&<NqCard rating={rating} pending={ratingPending} />}

            {nativeLayout&&<Pressable accessibilityRole="button" accessibilityState={{expanded:details}} onPress={()=>setDetails(v=>!v)} style={{minHeight:44,justifyContent:'center',alignItems:'center'}}><Text style={styles.quietText}>Chi tiết ván {details?'−':'+'}</Text></Pressable>}
            {hasTiers && (!nativeLayout||details) && (
              <View style={styles.tiers}>
                <Text style={styles.tiersTitle}>Tốc độ từng câu</Text>
                <View style={styles.tierRow}>
                  {SPEED_TIERS.map((t, i) => (
                    <View key={t.name} style={[styles.tierCell, i === 0 && styles.tierCellElite]}>
                      <Text style={[styles.tierCount, i === 0 && styles.tierCountElite]}>{tierCounts[i]}</Text>
                      <Text style={[styles.tierName, i === 0 && styles.tierNameElite]} numberOfLines={1}>
                        {t.short}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {(!nativeLayout||details)&&<View style={styles.stats}>
              {stats.map(([label, value]) => (
                <View key={label} style={styles.statRow}>
                  <Text style={styles.statLabel}>{label}</Text>
                  <Text style={styles.statValue}>{value}</Text>
                </View>
              ))}
            </View>}

            <View style={styles.actions}>
              {shareable && nameLoaded && !hadName && (
                <TextInput {...nativeReturn('done',()=>{if(name.trim()&&!busy)void onShare();})}
                  value={name}
                  onChangeText={setName}
                  placeholder="Tên của bạn (hiện trên thẻ khoe)"
                  placeholderTextColor={colors.inkSoft}
                  maxLength={16}
                  style={styles.nameInput}
                />
              )}
              {shareable && !nativeLayout && (
                <Pressable
                  style={({ pressed }) => [styles.primary, pressed && styles.pressed, busy && styles.busy]}
                  onPress={onShare}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryText}>{busy ? 'Đang tạo thẻ…' : 'Khoe & thách bạn bè'}</Text>
                </Pressable>
              )}
              {toast && <Text style={styles.toast}>{toast}</Text>}
              <SoloReviewEntry result={r} onPractice={onPractice}/>
              {(onReview||onPractice)&&<View style={{gap:10,marginVertical:12}}>
                {onReview&&<Pressable accessibilityRole="button" onPress={onReview} style={styles.primary}><Text style={styles.primaryText}>Xem lại bài vừa chơi</Text></Pressable>}
                {onPractice&&<Pressable nativeID="practice-entry" accessibilityRole="button" onPress={onPractice} style={[styles.primary,{backgroundColor:colors.highlighter}]}><Text style={[styles.primaryText,{color:colors.ink}]}>Luyện các dạng vừa vướng</Text></Pressable>}
              </View>}
              <Feedback mode={r.mode} />

            </View>
            </>)}
          </KeyboardScroll>
          <View style={[{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: insets.bottom, backgroundColor: colors.paper, borderTopWidth: 1, borderColor: colors.gridMajor },nativeLayout&&nativeStyles.footer]}>
            <HomescreenResult allowAuto={priority==='homescreen_sheet'} result={r} pb={record.isNew?mine:record.previous??mine} saved={saved} effects={[celebrate?.id,recordSlam||null,masteryCelebration?.id].filter(Boolean).join(':')}/>
            <BrowserEscapeResult allowAuto={priority==='escape_prompt'} result={r} pb={record.isNew?mine:record.previous??mine} saved={saved} effects={[celebrate?.id,recordSlam||null,masteryCelebration?.id].filter(Boolean).join(':')} />
            {onAccount&&<AccountRecordPrompt result={r} newRecord={record.isNew} pb={record.isNew?mine:record.previous??mine} saved={saved} onVisibleChange={setAccountInviteVisible} effects={[celebrate?.id,recordSlam||null,masteryCelebration?.id].filter(Boolean).join(':')} onAccount={onAccount}/>}
            {sharedGoals}
            <CopyPressable accessibilityRole="button" accessibilityLabel={challenge ? 'Thử lại thách đấu' : saved?.mastery?.promoted?`Chơi bậc ${saved.mastery.state.tier}`:'Chơi lại'} onPress={onRetry} style={styles.primary}>
              <Text style={styles.primaryText}>{challenge ? 'Thử lại thách đấu' : saved?.mastery?.promoted?`Chơi bậc ${saved.mastery.state.tier}`:'Chơi lại'}</Text>
            </CopyPressable>
            <Pressable accessibilityRole="button" onPress={onMenu} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 6 }}><Text style={styles.quietText}>Về màn hình chính</Text></Pressable>
            {!firstInApp&&!priority&&<SurveyA key={`${r.seed}:${r.durationMs}`} mode={r.mode} footer blocked={accountInviteVisible} />}

          </View>
        </SafeAreaView>
      </Narrow>
      <Celebration spec={celebrate} />
    </RecordStage>
  );
}

const nativeStyles=StyleSheet.create({stuck:{gap:6,padding:14,marginBottom:12,borderRadius:16,borderWidth:1.5,borderColor:colors.ink,backgroundColor:'#FFF6C7',shadowColor:colors.ink,shadowOffset:{width:3,height:3},shadowOpacity:1,shadowRadius:0},stuckLabel:{fontSize:11,fontWeight:'800',letterSpacing:.6,color:colors.inkSoft},stuckRow:{flexDirection:'row',flexWrap:'wrap',gap:6},stuckQ:{fontSize:15,fontWeight:'900',color:colors.ink,borderWidth:1.5,borderColor:colors.ink,borderRadius:8,paddingHorizontal:8,paddingVertical:2,backgroundColor:colors.key,overflow:'hidden',...num},stuckSlow:{borderStyle:'dashed'},stuckNote:{fontSize:12,color:colors.inkSoft},stuckGo:{fontSize:14,fontWeight:'800',color:colors.ink},duo:{flexDirection:'row',gap:8,marginBottom:12},light:{flex:1,minHeight:46,borderRadius:12,borderWidth:1.5,borderColor:colors.ink,backgroundColor:colors.key,alignItems:'center',justifyContent:'center',paddingHorizontal:8,shadowColor:colors.ink,shadowOffset:{width:0,height:2},shadowOpacity:1,shadowRadius:0},lightText:{fontSize:14,fontWeight:'800',color:colors.ink,textAlign:'center'},saved:{paddingVertical:4,gap:4,marginBottom:8,alignItems:'center'},root:{backgroundColor:nativeColors.paper},scroll:{width:'100%',maxWidth:560,alignSelf:'center',paddingHorizontal:22},heading:{fontSize:29,lineHeight:35,fontWeight:'900',letterSpacing:-.9,color:colors.ink,textAlign:'center',marginTop:22},hero:{alignItems:'center',marginTop:19,marginBottom:8},breakdown:{fontSize:12,lineHeight:20,color:colors.inkSoft,textAlign:'center',marginBottom:9},footer:{backgroundColor:nativeColors.paper,width:'100%',maxWidth:560,alignSelf:'center'},retry:{backgroundColor:colors.highlighter,borderRadius:14,borderWidth:1.5,borderColor:colors.ink,shadowColor:colors.ink,shadowOffset:{width:0,height:3},shadowOpacity:1,shadowRadius:0}});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  rootDesktop: { backgroundColor: 'transparent' },
  safe: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: GRID, paddingBottom: GRID },
  mode: { marginTop: GRID, fontSize: 17, fontWeight: '700', color: colors.inkSoft },
  bold: { fontWeight: '800', color: colors.ink },

  verdict: {
    marginTop: 14,
    borderWidth: 3,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignSelf: 'flex-start',
    transform: [{ rotate: '-1.5deg' }],
  },
  verdictWin: { borderColor: colors.tick },
  verdictLose: { borderColor: colors.redPen },
  verdictBig: { fontSize: 30, fontWeight: '900' },
  win: { color: colors.tick },
  lose: { color: colors.redPen },
  verdictLine: { fontSize: 16, fontWeight: '600', color: colors.ink, marginTop: 2 },

  floorRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 12 },
  floorName: { fontSize: 16, lineHeight: 24, color: colors.inkSoft },
  titleBlock: { marginTop: GRID * 1.25 },
  slamWrap: { alignSelf: 'flex-start' },
  titleLabel: { fontSize: 13, fontWeight: '800', color: colors.inkSoft, letterSpacing: 0.6, textTransform: 'uppercase' },
  titleWrap: { alignSelf: 'flex-start', marginTop: 6 },
  titleMark: {
    position: 'absolute',
    left: -6,
    right: -6,
    bottom: 6,
    height: 18,
    backgroundColor: colors.highlighter,
    transform: [{ rotate: '-1deg' }],
  },
  titleText: { fontSize: 40, lineHeight: 48, fontWeight: '900', color: colors.ink, letterSpacing: -1 },
  eliteStamp: {
    alignSelf: 'flex-start',
    marginTop: 8,
    borderWidth: 4,
    borderColor: colors.redPen,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 2,
    transform: [{ rotate: '-3deg' }],
  },
  eliteText: { fontSize: 40, lineHeight: 50, fontWeight: '900', color: colors.redPen, letterSpacing: -1 },
  caption: { marginTop: 8, fontSize: 16, lineHeight: 23, color: colors.inkSoft },
  nextWrap: { marginTop: 12 },
  nextTrack: { height: 6, borderRadius: 3, backgroundColor: colors.gridMajor },
  nextFill: { height: 6, borderRadius: 3, backgroundColor: colors.ink },
  nextText: { marginTop: 6, fontSize: 14, color: colors.inkSoft },

  hero: { marginTop: GRID * 1.25, marginBottom: GRID },
  mainLabel: { fontSize: 15, color: colors.inkSoft },
  main: { fontSize: 72, fontWeight: '900', color: colors.ink, letterSpacing: -2, ...num },
  stamp: {
    alignSelf: 'flex-start',
    marginTop: 6,
    borderWidth: 2,
    borderColor: colors.inkSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    transform: [{ rotate: '-2deg' }],
  },
  stampNew: { borderColor: colors.redPen },
  stampText: { fontSize: 15, fontWeight: '700', color: colors.inkSoft },
  stampTextNew: { color: colors.redPen },

  tiers: { marginBottom: GRID },
  tiersTitle: { fontSize: 13, fontWeight: '800', color: colors.inkSoft, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 8 },
  tierRow: { flexDirection: 'row', gap: 8 },
  tierCell: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.gridMajor,
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: colors.key,
  },
  tierCellElite: { borderColor: colors.redPen },
  tierCount: { fontSize: 26, fontWeight: '900', color: colors.ink, ...num },
  tierCountElite: { color: colors.redPen },
  tierName: { fontSize: 12, fontWeight: '700', color: colors.inkSoft },
  tierNameElite: { color: colors.redPen },
  stats: { borderTopWidth: 2, borderColor: colors.ink },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: GRID * 1.75,
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.inkSoft,
  },
  statLabel: { fontSize: 16, color: colors.ink },
  statValue: { fontSize: 19, fontWeight: '800', color: colors.ink, ...num },

  actions: { marginTop: GRID * 1.25, gap: 10 },
  nameInput: {
    height: 52,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.key,
    paddingHorizontal: 16,
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  primary: {
    height: 58,
    borderRadius: 14,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  primaryText: { color: colors.paper, fontSize: 19, fontWeight: '800' },
  secondary: {
    height: 54,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.key,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  secondaryText: { color: colors.ink, fontSize: 18, fontWeight: '800' },
  pressed: { opacity: 0.85 },
  busy: { opacity: 0.6 },
  toast: { fontSize: 15, lineHeight: 21, color: colors.tick, fontWeight: '600' },
  quiet: { alignItems: 'center', paddingVertical: 8 },
  quietText: { color: colors.inkSoft, fontSize: 16, fontWeight: '600' },

  // Bố cục kết quả Nước Rút
  levelUp: { backgroundColor: colors.highlighter, borderWidth: 2, borderColor: colors.ink, borderRadius: 12, padding: 10, gap: 4, marginTop: 8 },
  levelUpTitle: { color: colors.ink, fontSize: 16, lineHeight: 21, fontWeight: '900' },
  levelUpBody: { color: colors.ink, fontSize: 13, lineHeight: 19 },
  penaltyNote: { fontSize: 13, color: colors.inkSoft },
  roast: { marginTop: 10, fontSize: 19, lineHeight: 26, fontWeight: '800', color: colors.ink },
  roastPunch: { color: colors.redPen },
  position: { marginTop: GRID * 0.9 },
  positionLine: { fontSize: 17, lineHeight: 23, fontWeight: '700', color: colors.ink },
  track: { marginTop: 34, height: 12, borderRadius: 6, borderWidth: 1.5, borderColor: colors.ink, backgroundColor: colors.key },
  ahead: { position: 'absolute', top: 0, bottom: 0, right: 0, borderTopRightRadius: 5, borderBottomRightRadius: 5, backgroundColor: colors.ink },
  pin: { position: 'absolute', top: -31 },
  pinTag: { borderWidth: 2, borderColor: colors.redPen, backgroundColor: colors.paper, paddingHorizontal: 7, paddingVertical: 1, transform: [{ rotate: '-2deg' }] },
  pinText: { color: colors.redPen, fontSize: 13, fontWeight: '900' },
  pinStick: { width: 3, height: 22, marginTop: 1, borderRadius: 2, backgroundColor: colors.redPen, alignSelf: 'center' },
  trackEnds: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  trackEnd: { fontSize: 12, fontWeight: '700', color: colors.inkSoft },
  detailHead: { marginTop: GRID * 2, paddingTop: 14, marginBottom: 14, borderTopWidth: 2, borderStyle: 'dashed', borderColor: colors.gridMajor },
  statNote: { fontSize: 13, fontWeight: '700', color: colors.inkSoft },
  saveSlim: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, backgroundColor: colors.key, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginTop: 18 },
  saveSlimText: { flex: 1, fontSize: 14, lineHeight: 20, color: colors.ink },
  saveSlimLink: { fontSize: 14, fontWeight: '800', color: colors.redPen },
  goals: { gap: 4, paddingTop: 0, paddingBottom: 8 },
  goal: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingLeft: 10, borderLeftWidth: 3, borderColor: colors.gridMajor },
  goalNear: { borderColor: colors.highlighter },
  goalLabelBox: { flexShrink: 0 },
  goalLabel: { fontSize: 11, lineHeight: 19, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase', color: colors.inkSoft },
  goalValue: { flex: 1, fontSize: 14, lineHeight: 19, color: colors.ink },
  goalValueNear: { fontWeight: '800' },
  goalName: { fontWeight: '900' },
});
