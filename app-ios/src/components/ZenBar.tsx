import { View } from 'react-native';
import {useLanguage} from '../i18n/store';
import {localeTag} from '../i18n/core';
import { Text } from '../i18n/ui';
import { memo } from 'react';
import { StyleSheet } from 'react-native';
import type { ZenView } from '../engine/useZen';
import { colors, num } from '../theme';

/** Thanh Hành trình Zen: cấp, danh hiệu, XP và mốc câu trùm 👑 */
export const ZenBar = memo(function ZenBar({ view, big }: { view: ZenView; big?: boolean }) {
  useLanguage();
  const f = Math.min(1, view.xp / view.need);
  const bossAt = (view.need - 1) / view.need;
  return (
    <View>
      <View style={styles.row}>
        <Text style={[styles.level, big && styles.levelBig]}>
          Tầng {view.level} <Text style={styles.title}>· {view.title}</Text>
        </Text>
        <Text style={[styles.xp, big && styles.xpBig]}>
          {'❤️'.repeat(view.hearts)}{'♡'.repeat(3 - view.hearts)}
        </Text>
      </View>
      <Text style={styles.xp}>{view.boss ? '👑 Hạ trùm để qua tầng · hồi 1 tim' : `${view.xp}/8 câu · ${view.score.toLocaleString(localeTag())} điểm`}</Text>
      <View style={[styles.track, big && styles.trackBig]}>
        <View style={[styles.fill, { width: `${f * 100}%` }]} />
        <View style={[styles.bossMark, { left: `${bossAt * 100}%` }]} />
      </View>
      <Text style={[styles.crown, { left: `${bossAt * 100}%` }]}>👑</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 },
  level: { fontSize: 15, fontWeight: '900', color: colors.ink },
  levelBig: { fontSize: 18 },
  title: { fontWeight: '700', color: colors.inkSoft },
  xp: { fontSize: 13, fontWeight: '700', color: colors.inkSoft, ...num },
  xpBig: { fontSize: 14 },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.gridMajor, overflow: 'hidden' },
  trackBig: { height: 10, borderRadius: 5 },
  fill: { height: '100%', backgroundColor: colors.tick, borderRadius: 4 },
  bossMark: { position: 'absolute', top: 0, bottom: 0, width: 2, backgroundColor: colors.redPen },
  crown: { position: 'absolute', bottom: -16, fontSize: 12, marginLeft: -7 },
});
