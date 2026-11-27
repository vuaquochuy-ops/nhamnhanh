import { Pressable, View } from 'react-native';
import {formatRecord} from '../i18n/format';
import { Text } from '../i18n/ui';
import { StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GridPaper } from '../components/GridPaper';
import { Kbd, Narrow, useIsDesktop } from '../components/layout';
import { useShortcuts } from '../components/useKeyboardKeys';
import type { Challenge } from '../engine/challenge';
import { MODES, modeLengthLabel } from '../engine/modes';
import { TITLES } from '../engine/rank';
import { colors, GRID, num } from '../theme';

interface Props {
  challenge: Challenge;
  onAccept: () => void;
  onLater: () => void;
}

/** Màn hình khi mở link thách đấu của bạn bè */
export function ChallengeScreen({ challenge: c, onAccept, onLater }: Props) {
  const desktop = useIsDesktop();
  useShortcuts({ enter: onAccept, escape: onLater }, desktop);
  const title = c.titleIndex !== null ? TITLES[c.titleIndex] : null;
  const cfg = MODES[c.mode];

  return (
    <View style={[styles.root, desktop && styles.rootDesktop]}>
      <GridPaper />
      <Narrow>
        <SafeAreaView style={styles.safe}>
          <ScrollView contentContainerStyle={styles.body}>
            <Text style={styles.kicker}>Lời thách đấu</Text>
            <Text style={styles.headline}>
              <Text verbatim style={styles.name}>{c.name}</Text> thách bạn!
            </Text>

            <View style={styles.card}>
              <Text style={styles.cardLabel}>
                {cfg.name} · {modeLengthLabel(c.mode)}
              </Text>
              <Text style={styles.value}>{formatRecord(c.mode, c.value)}</Text>
              {title && (
                <View style={[styles.titleTag, title.elite && styles.titleTagElite]}>
                  <Text style={[styles.titleTagText, title.elite && styles.titleTagTextElite]}>{title.name}</Text>
                </View>
              )}
            </View>

            <Text style={styles.explain}>
              Bạn bắt đầu từ <Text style={styles.bold}>cùng bộ đề gốc</Text> với <Text verbatim>{c.name}</Text>; mức khó theo nhịp trả lời. Đua với{' '}
              <Text style={styles.bold}>bóng ma</Text> của <Text verbatim>{c.name}</Text> ngay trên thanh tiến độ.
            </Text>

            <Pressable
              onPress={onAccept}
              style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.primaryText}>Nhận lời thách đấu</Text>
              {desktop && <Kbd dark>Enter</Kbd>}
            </Pressable>
            <Pressable onPress={onLater} style={styles.quiet} hitSlop={8}>
              <Text style={styles.quietText}>Để sau, vào màn hình chính</Text>
            </Pressable>
          </ScrollView>
        </SafeAreaView>
      </Narrow>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  rootDesktop: { backgroundColor: 'transparent' },
  safe: { flex: 1 },
  body: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: GRID, paddingVertical: 16, gap: 16 },
  kicker: { fontSize: 14, fontWeight: '800', color: colors.redPen, letterSpacing: 0.6, textTransform: 'uppercase' },
  headline: { fontSize: 40, lineHeight: 46, fontWeight: '900', color: colors.ink, letterSpacing: -1 },
  name: { backgroundColor: colors.highlighter },
  card: {
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 16,
    backgroundColor: colors.key,
    padding: 18,
    shadowColor: colors.ink,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  cardLabel: { fontSize: 15, fontWeight: '700', color: colors.inkSoft },
  value: { fontSize: 56, fontWeight: '900', color: colors.ink, letterSpacing: -1.5, ...num },
  titleTag: { alignSelf: 'flex-start', backgroundColor: colors.highlighter, paddingHorizontal: 8, paddingVertical: 2, marginTop: 4 },
  titleTagElite: { backgroundColor: 'transparent', borderWidth: 2, borderColor: colors.redPen, borderRadius: 6 },
  titleTagText: { fontSize: 17, fontWeight: '800', color: colors.ink },
  titleTagTextElite: { color: colors.redPen },
  explain: { fontSize: 16, lineHeight: 24, color: colors.inkSoft },
  bold: { fontWeight: '800', color: colors.ink },
  primary: {
    height: 58,
    borderRadius: 14,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  primaryText: { color: colors.paper, fontSize: 19, fontWeight: '800' },
  pressed: { opacity: 0.85 },
  quiet: { alignItems: 'center', paddingVertical: 6 },
  quietText: { color: colors.inkSoft, fontSize: 16, fontWeight: '600' },
});
