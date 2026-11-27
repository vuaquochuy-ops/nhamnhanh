import { Pressable, View } from 'react-native';
import {formatRecord} from '../i18n/format';
import {localeTag,t} from '../i18n/core';
import { Pressable as CopyPressable, Text, TextInput } from '../i18n/ui';
import { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GridPaper } from '../components/GridPaper';
import { Kbd, Narrow, useIsDesktop } from '../components/layout';
import { useShortcuts } from '../components/useKeyboardKeys';
import {
  MODES,
  RunResult,
  accuracy,
  formatTime,
  perMinute,
  recordValue,
} from '../engine/modes';
import { titleFor } from '../engine/rank';
import { SPEED_TIERS, tierIndexFor } from '../engine/speed';
import { difficultyName } from '../engine/questions';
import { Challenge, challengeUrl, makeChallenge, siteUrl } from '../engine/challenge';
import { CardData, shareResult, sublineFor } from '../share/shareCard';
import { NqCard } from '../components/NqCard';
import { RatingView, formatTop } from '../engine/rating';
import { loadName, saveName } from '../settings';
import { Celebration, CelebrationSpec, useCountUp } from '../components/Celebration';
import { RecordStage } from '../components/RecordSlam';
import { getBestTitle, saveBestTitle } from '../engine/records';
import { play } from '../audio/sounds';
import { haptic } from '../audio/haptics';
import { colors, GRID, num } from '../theme';
import { SurveyA, Feedback } from '../components/ResearchCard';
import { track } from '../account/track';
import { useAccount } from '../account/AccountProvider';
import type { SaveOutcome } from '../account/runQueue';

import {SprintMasteryCard} from '../components/SprintMasteryCard';
import {Celebration as MasteryCelebration} from '../components/Celebration';
import {tierConfig,type SprintMasteryState} from '../engine/sprintMastery';
interface Props {
  prototypeCompact?: boolean;
  prototypeComparison?: { headline: string; punchline: string; nextTaunt: string; ahead: number; secondsToNext: number | null };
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
  onAccount: () => void;
  onLeaderboard: () => void;
  onRetry: () => void;
  onMenu: () => void;
}

export function ResultScreen({ prototypeCompact, prototypeComparison, onReview,onPractice,mastery, result: r, record, challenge, rating, ratingPending, saved, onAccount, onLeaderboard, onRetry, onMenu }: Props) {
  const account = useAccount();
  const [previewExpanded,setPreviewExpanded]=useState(false);
  const cfg = MODES[r.mode];
  const [masteryCelebration,setMasteryCelebration]=useState<CelebrationSpec|null>(null);
  const masteryCelebrated=useRef(false);
  useEffect(()=>{const m=saved?.mastery;if(!m||masteryCelebrated.current||(!m.promoted&&!m.completedNow))return;masteryCelebrated.current=true;setMasteryCelebration({id:Date.now(),banner:m.completedNow?'CHINH PHỤC ĐỦ 5 BẬC!':`LÊN BẬC ${m.state.tier}!`,tone:'gold'});},[saved?.mastery]);
  const desktop = useIsDesktop();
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

  const tr = ((r.sprintTier??1)>1?null:titleFor(r)) ?? (r.zen ? { index: r.zen.floor, title: { name: `Tầng ${r.zen.floor}`, caption: r.zen.hearts === 0 ? 'Hết tim! Leo lại để vượt kỷ lục của bạn.' : 'Lượt leo đã kết thúc.', min: 0, elite: r.zen.floor >= 10 }, rating: r.score, next: null, progressToNext: 1 } : null);
  const shareable = tr !== null && (r.sprintTier??1)===1;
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
  } else if (record.previous !== null && cfg.better !== 'none') {
    const diff = mine - record.previous;
    recordLine =
      r.mode === 'sprint' ? `Chậm hơn kỷ lục ${formatTime(diff)}` : `Kém kỷ lục ${formatRecord(r.mode, -diff)} điểm`;
  }

  // ---- Chuỗi ăn mừng: số chạy lên → con dấu danh hiệu đập xuống → pháo giấy + dải chữ ----
  const slam = useRef(new Animated.Value(0)).current;
  const [celebrate, setCelebrate] = useState<CelebrationSpec | null>(null);
  // Phá kỷ lục: con dấu "VÃI!" giáng xuống toàn màn hình (xem RecordSlam)
  const [recordSlam, setRecordSlam] = useState(0);
  useEffect(() => {
    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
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
      else if (record.isNew && record.previous !== null) {
        // Chờ con dấu danh hiệu đập xong rồi mới tới con dấu "VÃI!"
        timers.push(setTimeout(() => alive && setRecordSlam(1), tr ? 1500 : 1100));
      } else if (tr && titleUp && prevTitle !== null) spec = { banner: `${t(String(tr.title.name.toUpperCase()))}!`, sub: 'Danh hiệu mới!', tone: 'gold' };
      else if (record.isNew) spec = { banner: 'KỶ LỤC ĐẦU TIÊN!', tone: 'gold' };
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
  const why = [r.wrong > 0 ? t(`${r.wrong} sai`) : '', r.skipped > 0 ? `${r.skipped} bỏ qua` : ''].filter(Boolean).join(', ');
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

  const onShare = async () => {
    if (!tr || busy) return;
    setBusy(true);
    const display = name.trim() || 'Mình';
    if (name.trim()) void saveName(name);
    const c = makeChallenge(r, display, r.mode === 'zen' ? null : tr.index);
    const url = challengeUrl(c);
    const headline = formatRecord(r.mode, mine);
    const nqText = rating ? ` NQ ${rating.nq}${rating.top !== null ? ` (${formatTop(rating.top)})` : ''}.` : '';
    const text = verdict?.won
      ? `Mình vừa thắng thách đấu của ${challenge!.name} ở Nhẩm Nhanh 🧠 ${sublineFor(r.mode)}: ${headline} — danh hiệu "${t(String(tr.title.name))}".${nqText} Tới lượt bạn 👇`
      : `Mình đạt danh hiệu "${t(String(tr.title.name))}" ở Nhẩm Nhanh 🧠 ${sublineFor(r.mode)}: ${headline}.${nqText} Bạn có nhanh hơn mình không? Đua với mình từ cùng điểm xuất phát 👇`;
    const card: CardData = {
      mode: r.mode,
      headline,
      subline: sublineFor(r.mode),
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
    const outcome = await shareResult(card, text, url);
    if (outcome !== 'failed' && outcome !== 'cancelled') track('share',r.mode);
    setBusy(false);
    setToast(
      outcome === 'downloaded'
        ? 'Đã tải ảnh về máy và sao chép link thách đấu. Dán vào Messenger, Zalo… là xong!'
        : outcome === 'copied'
          ? 'Đã sao chép link thách đấu.'
          : outcome === 'failed'
            ? 'Chưa chia sẻ được, bạn thử lại nhé.'
            : null,
    );
  };

  return (
    <RecordStage trigger={recordSlam} variant="result" style={[styles.root, desktop && styles.rootDesktop]}>
      <MasteryCelebration spec={masteryCelebration}/>
      <GridPaper />
      <Narrow>
        <SafeAreaView style={styles.safe}>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <Text style={styles.mode}>
              {challenge ? `Thách đấu của ${challenge.name} · ${t(String(cfg.name))}` : `${t(String(cfg.name))}${t(String(r.masteryVersion?` · Bậc ${r.sprintTier}/5`:''))}`}
              {prototypeCompact && mastery && <Text> · {mastery.passes}/2 lượt đạt</Text>}
            </Text>

            {verdict && (
              <View style={[styles.verdict, verdict.won ? styles.verdictWin : styles.verdictLose]}>
                <Text style={[styles.verdictBig, verdict.won ? styles.win : styles.lose]}>
                  {verdict.won ? 'Bạn thắng!' : 'Chưa thắng'}
                </Text>
                <Text style={styles.verdictLine}>{verdict.line}</Text>
              </View>
            )}

            {!prototypeCompact && <>            {mastery&&<SprintMasteryCard ticket={saved?.id} compact origin="result" state={mastery} result={saved?.mastery} pending={saved?.status==='pending'}/>}
            {mastery&&saved?.mastery&&!saved.mastery.passed&&<Text style={{color:colors.redPen,fontWeight:'800'}}>Còn {Math.max(0,(r.durationMs-tierConfig(r.sprintTier??1,r.masteryVersion).seconds*1000)/1000).toFixed(2)} giây để đạt chuẩn.</Text>}
</>}
            <View style={styles.hero}>
              <Text style={styles.mainLabel}>{mainLabel}</Text>
              <Text style={[styles.main,prototypeCompact&&!desktop&&{fontSize:56,lineHeight:64}]}>{main}</Text>
              {recordLine !== '' && (
                <View style={[styles.stamp, record.isNew && styles.stampNew]}>
                  <Text style={[styles.stampText, record.isNew && styles.stampTextNew]}>{recordLine}</Text>
                </View>
              )}
            </View>
            {!prototypeCompact && <>            <Text style={{ color: colors.inkSoft, fontSize: 15, fontWeight: '700', marginBottom: 12 }}>
              Kỷ lục của bạn: {formatRecord(r.mode, record.isNew ? mine : record.previous ?? mine)}{r.mode === 'sprint' ? '' : ' điểm'}
            </Text></>}

            {tr && (
              <View style={styles.titleBlock}>
                {!prototypeCompact && <Text style={styles.titleLabel}>Danh hiệu</Text>}
                <Animated.View style={[styles.slamWrap, slamStyle]}>
                  {tr.title.elite ? (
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
                <Text style={styles.caption}>{prototypeComparison ? <><Text style={styles.bold}>{prototypeComparison.headline}</Text>{prototypeComparison.punchline ? ' ' + prototypeComparison.punchline : ''}</> : tr.title.caption}</Text>
                {prototypeCompact && prototypeComparison ? <Text style={[styles.nextText,{marginTop:12}]}><Text style={styles.bold}>Top {prototypeComparison.ahead < 1 ? '<1' : Math.ceil(prototypeComparison.ahead)}%</Text> · Còn {prototypeComparison.ahead < 1 ? 'chưa đến 1' : Math.ceil(prototypeComparison.ahead)}% người chơi ở phía trước</Text> : <>                {prototypeComparison && <View style={{marginTop:12,gap:4}}>
                  <Text style={[styles.caption,styles.bold,{marginTop:0}]}>{prototypeComparison.ahead < 1 ? <>Còn chưa đến <Text>1%</Text> người chơi ở phía trước.</> : <>Còn <Text>{Math.ceil(prototypeComparison.ahead)}%</Text> người chơi ở phía trước.</>}</Text>
                  <Text style={[styles.nextText,{marginTop:0}]}>Ván này · <Text style={styles.bold}>Top {prototypeComparison.ahead < 1 ? '<1' : Math.ceil(prototypeComparison.ahead)}%</Text> · Bậc {r.sprintTier ?? 1}</Text>
                </View>}</>}
                {!prototypeCompact && <>                {tr.next && (
                  <View style={styles.nextWrap}>
                    <View style={styles.nextTrack}>
                      <View style={[styles.nextFill, { width: `${tr.progressToNext * 100}%` }]} />
                    </View>
                    <Text style={styles.nextText}>
                      {prototypeComparison?.secondsToNext != null ? <>Nhanh hơn khoảng <Text style={styles.bold}>{prototypeComparison.secondsToNext.toFixed(1).replace('.', ',')}s</Text> là lên{' '}<Text style={styles.bold}>{tr.next.name}</Text></> : <>Còn {Math.max(1, Math.round((1 - tr.progressToNext) * 100))}% nữa lên{' '}<Text style={styles.bold}>{tr.next.name}</Text></>}
                    </Text>
                    {prototypeComparison && <Text style={[styles.nextText, styles.bold]}>{prototypeComparison.nextTaunt}</Text>}
                    {prototypeComparison?.secondsToNext != null && <Text style={[styles.nextText, {fontSize:12, marginTop:2}]}>Ước tính nếu giữ độ đúng và độ khó.</Text>}
                  </View>
                )}</>}
              </View>
            )}
            {!tr && r.mode === 'zen' && (
              <Text style={styles.caption}>
                Hết tim là kết thúc lượt leo. Chơi lại từ tầng 1 để vượt kỷ lục điểm!
              </Text>
            )}



            {prototypeCompact && (saved?.status==='pending'||saved?.status==='rejected') && <Text accessibilityLiveRegion="polite" style={[styles.nextText,{color:saved.status==='rejected'?colors.redPen:colors.ink}]}>{saved.message}</Text>}
            {prototypeCompact && <Pressable accessibilityRole="button" accessibilityState={{expanded:previewExpanded}} onPress={()=>setPreviewExpanded(v=>!v)} style={{minHeight:44,justifyContent:'center',marginTop:16,marginBottom:8}}><Text style={[styles.nextText,{marginTop:0,textDecorationLine:'underline'}]}>{previewExpanded?'Thu gọn chi tiết':'Chi tiết ván'}</Text></Pressable>}
            {(!prototypeCompact || previewExpanded) && <View>
            {prototypeCompact && <>            <Text style={{ color: colors.inkSoft, fontSize: 15, fontWeight: '700', marginBottom: 12 }}>
              Kỷ lục của bạn: {formatRecord(r.mode, record.isNew ? mine : record.previous ?? mine)}{r.mode === 'sprint' ? '' : ' điểm'}
            </Text>            {mastery&&<SprintMasteryCard ticket={saved?.id} compact origin="result" state={mastery} result={saved?.mastery} pending={saved?.status==='pending'}/>}
            {mastery&&saved?.mastery&&!saved.mastery.passed&&<Text style={{color:colors.redPen,fontWeight:'800'}}>Còn {Math.max(0,(r.durationMs-tierConfig(r.sprintTier??1,r.masteryVersion).seconds*1000)/1000).toFixed(2)} giây để đạt chuẩn.</Text>}
                {tr?.next && (
                  <View style={styles.nextWrap}>
                    <View style={styles.nextTrack}>
                      <View style={[styles.nextFill, { width: `${tr.progressToNext * 100}%` }]} />
                    </View>
                    <Text style={styles.nextText}>
                      {prototypeComparison?.secondsToNext != null ? <>Nhanh hơn khoảng <Text style={styles.bold}>{prototypeComparison.secondsToNext.toFixed(1).replace('.', ',')}s</Text> là lên{' '}<Text style={styles.bold}>{tr.next.name}</Text></> : <>Còn {Math.max(1, Math.round((1 - tr.progressToNext) * 100))}% nữa lên{' '}<Text style={styles.bold}>{tr.next.name}</Text></>}
                    </Text>
                    {prototypeComparison && <Text style={[styles.nextText, styles.bold]}>{prototypeComparison.nextTaunt}</Text>}
                    {prototypeComparison?.secondsToNext != null && <Text style={[styles.nextText, {fontSize:12, marginTop:2}]}>Ước tính nếu giữ độ đúng và độ khó.</Text>}
                  </View>
                )}</>}
            {saved && (
              <View style={{ backgroundColor: colors.key, borderRadius: 12, padding: 14, gap: 8, marginBottom: 18 }}>
                <Text accessibilityLiveRegion="polite" style={{ color: saved.status === 'rejected' ? colors.redPen : colors.ink, fontWeight: '700', lineHeight: 22 }}>{saved.message}</Text>
                <Pressable accessibilityRole="button" onPress={!account.user || saved.status === 'pending' || saved.status === 'rejected' ? onAccount : onLeaderboard} style={{ paddingVertical: 8 }}>
                  <Text style={{ color: colors.redPen, fontWeight: '800' }}>{!account.user ? 'Đăng ký / đăng nhập để giữ các ván đã chơi →' : saved.status === 'pending' || saved.status === 'rejected' ? 'Xem trạng thái đồng bộ →' : 'Vào Ngôi đền não to →'}</Text>
                </Pressable>
              </View>
            )}
            {(r.sprintTier??1)===1&&<NqCard rating={rating} pending={ratingPending} />}

            {hasTiers && (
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

            <View style={styles.stats}>
              {stats.map(([label, value]) => (
                <View key={label} style={styles.statRow}>
                  <Text style={styles.statLabel}>{label}</Text>
                  <Text style={styles.statValue}>{value}</Text>
                </View>
              ))}
            </View>

            <View style={styles.actions}>
              {shareable && nameLoaded && !hadName && (
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Tên của bạn (hiện trên thẻ khoe)"
                  placeholderTextColor={colors.inkSoft}
                  maxLength={16}
                  style={styles.nameInput}
                />
              )}
              {shareable && (
                <Pressable
                  style={({ pressed }) => [styles.primary, pressed && styles.pressed, busy && styles.busy]}
                  onPress={onShare}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryText}>{busy ? 'Đang tạo thẻ…' : 'Khoe & thách bạn bè'}</Text>
                </Pressable>
              )}
              {toast && <Text style={styles.toast}>{toast}</Text>}
              {(onReview||onPractice)&&<View style={{gap:10,marginVertical:12}}>
                {onReview&&<Pressable accessibilityRole="button" onPress={onReview} style={styles.primary}><Text style={styles.primaryText}>Xem lại bài vừa chơi</Text></Pressable>}
                {onPractice&&<Pressable nativeID="practice-entry" accessibilityRole="button" onPress={onPractice} style={[styles.primary,{backgroundColor:colors.highlighter}]}><Text style={[styles.primaryText,{color:colors.ink}]}>Luyện các dạng vừa vướng</Text></Pressable>}
              </View>}
              <Feedback mode={r.mode} />

            </View>
            </View>}
          </ScrollView>
          <View style={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 8, backgroundColor: colors.paper, borderTopWidth: 1, borderColor: colors.gridMajor }}>
            <SurveyA key={`${r.seed}:${r.durationMs}`} mode={r.mode} delayMs={4500} />
            <CopyPressable accessibilityRole="button" accessibilityLabel={challenge ? 'Thử lại thách đấu' : saved?.mastery?.promoted?`Chơi bậc ${saved.mastery.state.tier}`:'Chơi lại'} onPress={onRetry} style={styles.primary}>
              <Text style={styles.primaryText}>{challenge ? 'Thử lại thách đấu' : saved?.mastery?.promoted?`Chơi bậc ${saved.mastery.state.tier}`:'Chơi lại'}</Text>
            </CopyPressable>
            <Pressable accessibilityRole="button" onPress={onMenu} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Text style={styles.quietText}>Về màn hình chính</Text></Pressable>
          </View>
        </SafeAreaView>
      </Narrow>
      <Celebration spec={celebrate} />
    </RecordStage>
  );
}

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
});
