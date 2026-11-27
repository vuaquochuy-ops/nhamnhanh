import { Pressable, View } from 'react-native';
import { Text } from '../i18n/ui';
import { useEffect, useState } from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ModeId } from '../engine/modes';
import { MODES, PENALTY, storageRules } from '../engine/modes';
import { Kbd, useIsDesktop } from './layout';
import { GridPaper } from './GridPaper';
import { KeyboardSettings } from './KeyboardSettings';
import { useShortcuts } from './useKeyboardKeys';
import { colors, GRID } from '../theme';

type Line = [string, string, string]; // biểu tượng, tiêu đề, nội dung

const RULES: Record<ModeId, Line[]> = {
  sprint: [
    ['🏁', 'Mục tiêu', `Giải đúng ${MODES.sprint.target} câu nhanh nhất có thể. Câu hỏi khó dần theo nhịp của bạn.`],
    ['✓', 'Đúng', 'Sang câu mới. Trả lời trước khi thanh tốc độ cạn để giữ mức Thần đồng.'],
    ['✗', 'Sai', `+${PENALTY.sprintWrongMs / 1000} giây phạt vào đồng hồ, mất combo, sang câu mới dễ hơn để lấy lại nhịp.`],
    ['↷', 'Bỏ qua', `+${PENALTY.sprintSkipMs / 1000} giây phạt, sang câu mới dễ hơn.`],
  ],
  blitz: [
    ['⏱', 'Mục tiêu', 'Ghi càng nhiều điểm càng tốt trong 1 phút. Câu hỏi khó dần theo nhịp của bạn.'],
    ['✓', 'Đúng', 'Câu càng khó càng nhiều điểm. Trả lời nhanh (Thần đồng) ×1.5, combo nhân thêm tới ×3.'],
    ['✗', 'Sai', `−${PENALTY.blitzWrongPoints} điểm, mất combo, sang câu mới dễ hơn để lấy lại nhịp.`],
    ['↷', 'Bỏ qua', `−${PENALTY.blitzSkipPoints} điểm, mất combo, sang câu mới dễ hơn.`],
  ],
  zen: [
    ['🏰', 'Leo tháp', 'Mỗi lượt bắt đầu tầng 1 với 3 tim. Giải đúng 8 câu rồi hạ trùm để qua tầng.'],
    ['✓', 'Điểm', 'Câu khó, trả lời nhanh và combo được thêm điểm. Bản leo tháp mới có kỷ lục riêng; thành tích cũ vẫn được giữ.'],
    ['👑', 'Câu trùm', 'Hạ trùm được +500 điểm, hồi 1 tim (tối đa 3). Trùm kiểm tra yêu cầu đã gặp trong tầng.'],
    ['❤️', 'Mất tim', 'Sai, bỏ qua hoặc hết thanh tốc độ đến NGU: mất 1 tim. Câu mới giữ yêu cầu của tầng. Hết 3 tim là kết thúc!'],
  ],
};

// Khi luật đổi, người chơi được xem lại hướng dẫn một lần.
const key = (mode: ModeId) => `rules-seen:${storageRules(mode)}:${mode}`;

/**
 * Hiện thẻ luật chơi trước ván ĐẦU TIÊN của mỗi chế độ, rồi mới vào trận.
 * Bấm "Đã hiểu" một lần là không hiện lại nữa.
 */
export function RulesGate({ mode, children, onBack }: { mode: ModeId; children: React.ReactNode; onBack?: () => void }) {
  const [state, setState] = useState<'loading' | 'show' | 'play'>('loading');
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(key(mode))
      .then((v) => alive && setState(v === '1' ? 'play' : 'show'))
      .catch(() => alive && setState('show'));
    return () => {
      alive = false;
    };
  }, [mode]);

  const accept = () => {
    setState('play');
    AsyncStorage.setItem(key(mode), '1').catch(() => {});
  };

  if (state === 'loading') return <View style={styles.fill} />;
  if (state === 'show') return <RulesCard mode={mode} onAccept={accept} onBack={onBack} />;
  return <>{children}</>;
}

function RulesCard({ mode, onAccept, onBack }: { mode: ModeId; onAccept: () => void; onBack?: () => void }) {
  const desktop = useIsDesktop();
  const [keyboardOpen,setKeyboardOpen]=useState(false);
  useShortcuts({ enter: onAccept, ' ': onAccept }, desktop&&!keyboardOpen);
  return (
    <SafeAreaView style={[styles.fill, !desktop && styles.paper]}>
      <GridPaper />
      {onBack && <Pressable accessibilityRole="button" onPress={onBack} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: colors.inkSoft }}>← Về màn hình chính</Text></Pressable>}
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingVertical: 12 }}>
      <View style={[styles.card, desktop && styles.cardDesktop]}>
        <Text style={styles.kicker}>Luật chơi</Text>
        <Text style={styles.title}>{MODES[mode].name}</Text>
        {RULES[mode].map(([icon, head, body]) => (
          <View key={head} style={styles.row}>
            <Text style={[styles.icon, head === 'Sai' && styles.iconBad, head === 'Đúng' && styles.iconGood]}>{icon}</Text>
            <Text style={styles.text}>
              <Text style={styles.head}>{head}: </Text>
              {body}
            </Text>
          </View>
        ))}
        <KeyboardSettings compact hint origin="game" mode={mode} onOpenChange={setKeyboardOpen} />
      </View>
      </ScrollView>
        <Pressable onPress={onAccept} style={({ pressed }) => [styles.btn, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.btnText}>Đã hiểu, bắt đầu!</Text>
          {desktop && <Kbd dark>Enter</Kbd>}
        </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, paddingHorizontal: GRID, paddingBottom: 12 },
  paper: { backgroundColor: colors.paper },
  card: {
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 18,
    backgroundColor: colors.key,
    padding: 20,
    gap: 12,
    shadowColor: colors.ink,
    shadowOffset: { width: 5, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  cardDesktop: { width: 520, alignSelf: 'center' },
  kicker: { fontSize: 13, fontWeight: '800', color: colors.redPen, letterSpacing: 0.6, textTransform: 'uppercase' },
  title: { fontSize: 36, fontWeight: '900', color: colors.ink, letterSpacing: -1, marginTop: -6 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  icon: { fontSize: 18, width: 24, textAlign: 'center', fontWeight: '900', color: colors.ink },
  iconGood: { color: colors.tick },
  iconBad: { color: colors.redPen },
  text: { flex: 1, fontSize: 16, lineHeight: 23, color: colors.ink },
  head: { fontWeight: '800' },
  btn: {
    marginTop: 8,
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  pressed: { opacity: 0.85 },
  btnText: { color: colors.paper, fontSize: 18, fontWeight: '800' },
});
