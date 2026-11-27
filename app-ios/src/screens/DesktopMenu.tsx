import {useAccount} from '../account/AccountProvider';
import {HocHanhEntry} from '../hocHanh/HocHanhEntry';
import {PracticeEntry} from '../components/PracticeEntry';
import {Pressable, View, ScrollView, StyleSheet} from 'react-native';
import {formatRecord} from '../i18n/format';
import {t} from '../i18n/core';
import {Pressable as CopyPressable, Text} from '../i18n/ui';

import {Kbd, isHovered, useDesktopSize} from '../components/layout';
import {useShortcuts} from '../components/useKeyboardKeys';
import {MODES, ModeId} from '../engine/modes';
import {Journey, journeyTitle, xpToNext} from '../engine/journey';
import {colors, num} from '../theme';
import {type ReactNode} from 'react';

const ORDER: ModeId[] = ["sprint", "blitz", "zen"];

import {SprintMasterySummary} from '../components/SprintMasterySummary';
import {type SprintMasteryState} from '../engine/sprintMastery';
interface Props {
  footer?: ReactNode;
  install?: ReactNode;
  onPractice?:()=>void;
  onHocHanh?:()=>void;
  mastery?:SprintMasteryState;
  best: Partial<Record<ModeId, number | null>>;
  journey: Journey | null;
  onPlay: (m: ModeId) => void;
  onVersus: () => void;
  onGroup: () => void;
}

/** Màn hình chính trên máy tính: hai cột, mọi thứ bấm được bằng phím tắt. */
export function DesktopMenu({
  footer,
  install,
  onPractice,
  onHocHanh,
  mastery,
  best,
  journey,
  onPlay,
  onVersus,
  onGroup,
}: Props) {
  const { roomy } = useDesktopSize();
  const account=useAccount();
  useShortcuts({
    "1": () => onPlay("sprint"),
    "2": () => onPlay("blitz"),
    "3": () => onPlay("zen"),
    v: onVersus,
    g: onGroup,
  });

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.cols, !roomy && styles.colsTight]}>
        <View style={styles.left}>
          <Text style={styles.eyebrow}>Game tính nhẩm tốc độ</Text>
          <Text style={[styles.title, !roomy && styles.titleSmall]}>
            {'Nhẩm\nNhanh'}
          </Text>
          <Text style={styles.sum}>7 × 8 = 56</Text>
          <Text style={styles.tagline}>
            Phép tính hiện ra, bạn gõ đáp án. Không có nút OK — gõ đủ số là tự
            chấm. Chơi hoàn toàn bằng bàn phím.
          </Text>

          <Pressable
            onPress={onVersus}
            accessibilityRole="button"
            style={(st) => [styles.versus, isHovered(st) && styles.versusHover]}
          >
            <View style={styles.versusHead}>
              <Text style={styles.versusName}>Đấu 1v1</Text>
              <Kbd dark>V</Kbd>
            </View>
            <Text style={styles.versusDesc}>
              Tạo phòng, gửi mã 6 chữ số cho bạn bè. Giữ combo, tung đòn và
              rủ nhau đấu tiếp.
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onGroup}
            style={styles.versus}
          >
            <View style={styles.versusHead}>
              <Text style={styles.versusName}>Đua nhóm</Text>
              <Kbd dark>G</Kbd>
            </View>
            <Text style={styles.versusDesc}>
              2–8 người · 3 tim · chạm NGU mất tim · đua về đích!
            </Text>
          </Pressable>
        </View>

        <View style={styles.right}>
          <Text style={styles.section}>Chơi một mình</Text>
          <View style={styles.list}>
            {install}
            {ORDER.map((id, i) => {
              const m = MODES[id];
              const pb = id === "sprint" && mastery && mastery.tier > 1 ? mastery.best[String(mastery.tier)] : best[id];
              return (
                <CopyPressable
                  key={id}
                  onPress={() => onPlay(id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Chơi ${t(String(m.name))}`}
                  style={(st) => [styles.row, isHovered(st) && styles.rowHover]}
                >
                  <Kbd>{i + 1}</Kbd>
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
          {journey && (
            <Text style={styles.legendText}>
              Hành trình trước đây: {journeyTitle(journey.level)} · Cấp{" "}
              {journey.level}. Thành tích đã được giữ lại.
            </Text>
          )}
          <View style={styles.legend}>
            <Text style={styles.legendTitle}>Trong trận</Text>
            <View style={styles.legendRow}>
              <Kbd>0–9</Kbd>
              <Text style={styles.legendText}>nhập đáp án</Text>
              <Kbd>delete</Kbd>
              <Text style={styles.legendText}>xoá một số</Text>
              <Kbd>Space</Kbd>
              <Text style={styles.legendText}>xoá hết</Text>
            </View>
          </View>
        </View>
      </View>
      {footer}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: "center", paddingVertical: 24 },
  cols: { flexDirection: "row", gap: 40, alignItems: "flex-start" },
  colsTight: { gap: 24 },
  titleSmall: { fontSize: 64, lineHeight: 62, letterSpacing: -3 },
  left: { flex: 1.1 },
  right: { flex: 1, paddingTop: 8 },
  eyebrow: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.inkSoft,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 78,
    lineHeight: 74,
    fontWeight: "900",
    color: colors.ink,
    letterSpacing: -3,
    marginTop: 12,
  },
  sum: {
    marginTop: 12,
    fontSize: 26,
    fontWeight: "700",
    color: colors.redPen,
    transform: [{ rotate: "-3deg" }],
    alignSelf: "flex-start",
    ...num,
  },
  tagline: {
    marginTop: 12,
    fontSize: 16,
    lineHeight: 23,
    color: colors.inkSoft,
    maxWidth: 460,
  },
  versus: {
    marginTop: 16,
    backgroundColor: colors.ink,
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 14,
    maxWidth: 480,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
  },
  versusHover: {
    transform: [{ translateX: -3 }, { translateY: -3 }],
    shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 0.3,
  },
  versusHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  versusName: {
    fontSize: 28,
    fontWeight: "900",
    color: colors.paper,
    letterSpacing: -1,
  },
  versusDesc: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: colors.gridMajor,
  },
  section: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.inkSoft,
    marginBottom: 8,
  },
  list: { borderTopWidth: 2, borderColor: colors.ink },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderBottomWidth: 2,
    borderColor: colors.ink,
  },
  rowHover: { backgroundColor: colors.highlighter },
  rowText: { flex: 1 },
  name: { fontSize: 30, fontWeight: "800", color: colors.ink },
  desc: { fontSize: 15, lineHeight: 22, color: colors.inkSoft, marginTop: 2 },
  pb: { alignItems: "flex-end", minWidth: 80 },
  pbLabel: { fontSize: 13, color: colors.inkSoft },
  pbValue: { fontSize: 22, fontWeight: "800", color: colors.ink, ...num },
  legend: { marginTop: 16 },
  legendTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.inkSoft,
    marginBottom: 10,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  legendText: { fontSize: 15, color: colors.ink, marginRight: 12 },
});
