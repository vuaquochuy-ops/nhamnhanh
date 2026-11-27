import {HocHanhEntry} from '../hocHanh/HocHanhEntry';
import {PracticeEntry} from '../components/PracticeEntry';
import {Platform, Pressable, View, ScrollView, StyleSheet} from 'react-native';
import {formatRecord} from '../i18n/format';
import {t} from '../i18n/core';
import {Pressable as CopyPressable, Text} from '../i18n/ui';
import {RULESET, MODES, ModeId} from '../engine/modes';
import {useEffect, useState} from 'react';

import {SafeAreaView} from 'react-native-safe-area-context';
import {GridPaper} from '../components/GridPaper';

import {useAccount} from '../account/AccountProvider';
import {prefetchRankedHub} from '../account/rankedHub';
import {getBest} from '../engine/records';
import {Journey, journeyTitle, loadJourney, xpToNext} from '../engine/journey';
import {isSoundOn, setSoundOn} from '../audio/sounds';
import {isMusicOn, setMusicOn} from '../audio/music';
import {useMusicOn, useSoundOn} from '../audio/useAudioSettings';
import {useIsDesktop} from '../components/layout';
import {DesktopMenu} from './DesktopMenu';
import {Feedback} from '../components/ResearchCard';
import {HomescreenCard, HomescreenWelcome} from '../components/HomescreenInstall';
import {colors, GRID, num} from '../theme';

import {KeyboardSettings} from '../components/KeyboardSettings';
import {LegalLinks} from '../components/LegalLinks';

const ORDER: ModeId[] = ["blitz", "sprint", "zen"];

import {SprintMasterySummary} from '../components/SprintMasterySummary';
import {type SprintMasteryState} from '../engine/sprintMastery';
interface Props {
  onPractice?:()=>void;
  onHocHanh?:()=>void;
  mastery?:SprintMasteryState;
  onAccount: () => void;
  onLeaderboard: () => void;
  onPlay: (m: ModeId) => void;
  onVersus: () => void;
  onGroup: () => void;
}

export function MenuScreen({
  onPractice,
  onHocHanh,
  mastery,
  onPlay,
  onVersus,
  onGroup,
  onAccount,
  onLeaderboard,
}: Props) {
  const account = useAccount();
  // Tải sẵn sảnh Đấu hạng khi Home đã rảnh và đã biết chắc là ai (Huy 17/11); chỉ đọc, không tạo khách mới.
  const rankedOwner = account.sessionState === 'ready' ? account.user?.id ?? null : undefined;
  useEffect(() => {
    if (rankedOwner === undefined) return;
    const id = setTimeout(() => prefetchRankedHub(rankedOwner), 1500);
    return () => clearTimeout(id);
  }, [rankedOwner]);
  const sound = useSoundOn();
  const music = useMusicOn();
  const desktop = useIsDesktop();
  const [journey, setJourney] = useState<Journey | null>(null);
  useEffect(() => {
    void loadJourney().then(setJourney);
  }, []);
  const [best, setBest] = useState<Partial<Record<ModeId, number | null>>>({});

  useEffect(() => {
    Promise.all(ORDER.map(async (m) => [m, await getBest(m)] as const)).then(
      (pairs) => setBest(Object.fromEntries(pairs)),
    );
  }, []);

  const display = account.user ? account : account.sessionState !== 'ready' ? account.displayProfile : null;
  const shownBest = display?.user
    ? Object.fromEntries(ORDER.map(mode => {
      const saved = display.records.find(r => r.mode === mode)?.value;
      const queued = account.queuedRuns.filter(r => r.userId === account.user?.id && r.status !== 'rejected' && r.ranked && r.result.mode === mode && (mode!=='zen'||r.result.rules===RULESET.zen))
        .map(r => mode === 'sprint' ? r.result.durationMs : r.result.score);
      const values = [...(saved === undefined ? [] : [saved]), ...queued];
      return [mode, values.length ? (mode === 'sprint' ? Math.min(...values) : Math.max(...values)) : null];
    })) : best;
  const welcomeMode=ORDER.find(mode=>shownBest[mode]!=null);
  const welcomePb=welcomeMode?{mode:welcomeMode,value:shownBest[welcomeMode]!}:undefined;
  if (desktop)
    return (
      <View style={{flex:1}}>
      <DesktopMenu
        install={<><HomescreenWelcome pb={welcomePb} onAccount={onAccount}/><HomescreenCard/></>}
        footer={<><Feedback /><LegalLinks /></>}
        mastery={mastery}
        best={shownBest}
        journey={journey}
        onPlay={onPlay}
        onVersus={onVersus}
        onGroup={onGroup}
        onPractice={onPractice}
        onHocHanh={onHocHanh}
      />
      </View>
    );

  return (
    <View style={styles.root}>
      <GridPaper />
      <SafeAreaView style={styles.safe}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.mobileNav}>
            <Pressable accessibilityRole="button" onPress={onAccount} style={styles.accountNav}>
              <Text verbatim numberOfLines={1} style={styles.navLabel}>
                {account.user?.name ?? display?.user?.name ?? (account.sessionState === "ready" ? t("Đăng nhập") : t("Tài khoản"))}
              </Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={onLeaderboard} style={styles.templeNav}>
              <Text numberOfLines={1} style={styles.navLabel}>{Platform.OS === 'web' ? 'Bảng xếp hạng' : 'Ngôi đền não to'}</Text>
            </Pressable>
            <KeyboardSettings compact />
          </View>
          <View style={styles.header}>
            <Text style={styles.title}>Nhẩm Nhanh</Text>
            <Text style={styles.sum}>7 × 8 = 56</Text>
          </View>

          <HomescreenWelcome pb={welcomePb} onAccount={onAccount}/>
          <HomescreenCard/>
          <Text style={styles.section}>Chơi một mình</Text>
          <View style={styles.list}>
            {ORDER.map((id) => {
              const m = MODES[id];
              const pb = id === "sprint" && mastery && mastery.tier > 1 ? mastery.best[String(mastery.tier)] : shownBest[id];
              return (
                <CopyPressable
                  key={id}
                  onPress={() => onPlay(id)}
                  style={({ pressed }) => [
                    styles.row,
                    id === 'blitz' && { backgroundColor: colors.highlighter, paddingHorizontal: 12 },
                    pressed && styles.rowPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`Chơi ${t(String(m.name))}`}
                >
                  {id === "sprint" && mastery ? <SprintMasterySummary state={mastery} best={pb??null}/> : <>
                  <View style={styles.rowText}>
                    <Text style={styles.name}>{m.name}</Text>
                    <Text style={styles.desc}>{m.description}</Text>
                  </View>
                  {m.better !== "none" && (
                    <View style={styles.pb}>
                      <Text style={styles.pbLabel}>{id === "sprint" && mastery && mastery.tier > 1 ? `Kỷ lục B${mastery.tier}` : "Kỷ lục"}</Text>
                      <Text style={styles.pbValue}>
                        {pb == null ? "—" : formatRecord(id, pb)}
                      </Text>
                    </View>
                  )}
                  </>}
                </CopyPressable>
              );
            })}
          </View>

          {onPractice&&(onHocHanh?<HocHanhEntry owner={account.user?.id??null} onPress={onHocHanh} onPractice={onPractice}/>:<PracticeEntry onPress={onPractice}/>)}
          <Text style={[styles.section, { marginTop: 18 }]}>Đấu cùng bạn bè</Text>
          <Pressable
            onPress={onVersus}
            style={({ pressed }) => [
              styles.versus,
              pressed && styles.versusPressed,
            ]}
            accessibilityRole="button"
          >
            <Text style={styles.versusName}>Đấu 1v1</Text>
            <Text style={styles.versusDesc}>
              Tạo phòng, gửi mã cho bạn bè và đua xem ai nhẩm nhanh hơn
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={onGroup}
            style={styles.versus}
          >
            <Text style={styles.versusName}>Đua nhóm</Text>
            <Text style={styles.versusDesc}>
              2–8 người · 3 tim · chạm NGU mất tim · đua về đích!
            </Text>
          </Pressable>

          {journey && (
            <Text style={styles.footerText}>
              Hành trình trước đây: {journeyTitle(journey.level)} · Cấp{" "}
              {journey.level}. Thành tích đã được giữ lại.
            </Text>
          )}
          <Feedback />
          <View style={styles.footer}>
            <Pressable
              hitSlop={10}
              onPress={() => {
                const next = !isMusicOn();
                void setMusicOn(next);
              }}
              accessibilityRole="switch"
              accessibilityState={{ checked: music }}
            >
              <Text style={styles.footerText}>
                Nhạc: {music ? "bật" : "tắt"}
              </Text>
            </Pressable>
            <Text style={styles.footerText}>·</Text>
            <Pressable
              hitSlop={10}
              onPress={() => {
                const next = !isSoundOn();
                void setSoundOn(next);
              }}
              accessibilityRole="switch"
              accessibilityState={{ checked: sound }}
            >
              <Text style={styles.footerText}>
                Âm thanh: {sound ? "bật" : "tắt"}
              </Text>
            </Pressable>
          </View>
          <LegalLinks/>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  mobileNav:{flexDirection:'row',alignItems:'center',gap:8,paddingVertical:10},
  accountNav:{flex:1,minWidth:0,height:44,justifyContent:'center'},
  templeNav:{height:44,justifyContent:'center',flexShrink:1,minWidth:0},
  navLabel:{fontSize:14,fontWeight:'700',color:colors.inkSoft},
  root: { flex: 1, backgroundColor: colors.paper },
  safe: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: GRID },
  header: { marginTop: 4, marginBottom: 20 },
  title: {
    fontSize: 40,
    lineHeight: 48,
    fontWeight: "900",
    color: colors.ink,
    letterSpacing: -2,
  },
  sum: {
    marginTop: GRID / 2,
    fontSize: 20,
    fontWeight: "700",
    color: colors.redPen,
    transform: [{ rotate: "-3deg" }],
    alignSelf: "flex-start",
    ...num,
  },
  list: { borderTopWidth: 2, borderColor: colors.ink },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: GRID * 0.75,
    borderBottomWidth: 2,
    borderColor: colors.ink,
    gap: 16,
  },
  rowPressed: { backgroundColor: colors.highlighter },
  rowText: { flex: 1 },
  name: { fontSize: 28, fontWeight: "800", color: colors.ink },
  desc: { fontSize: 15, lineHeight: 21, color: colors.inkSoft, marginTop: 2 },
  pb: { alignItems: "flex-end" },
  pbLabel: { fontSize: 13, color: colors.inkSoft },
  pbValue: { fontSize: 20, fontWeight: "800", color: colors.ink, ...num },
  versus: {
    backgroundColor: colors.ink,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginBottom: GRID,
  },
  versusPressed: { opacity: 0.85 },
  versusName: { fontSize: 30, fontWeight: "900", color: colors.paper },
  versusDesc: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.gridMajor,
    marginTop: 2,
  },
  section: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.inkSoft,
    marginBottom: 6,
  },
  footer: {
    marginTop: "auto",
    marginBottom: GRID,
    alignSelf: "center",
    paddingVertical: 6,
    flexDirection: "row",
    gap: 12,
  },
  footerText: { fontSize: 15, fontWeight: "600", color: colors.inkSoft },
});
