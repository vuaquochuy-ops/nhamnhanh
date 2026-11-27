import { View } from 'react-native';
import {localeTag} from '../i18n/core';
import { Text } from '../i18n/ui';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Ghost, ghostCountAt, ghostScoreAt, loadPbGhost, sprintDelta } from '../engine/ghost';
import type { AnswerLog, ModeId } from '../engine/modes';
import { colors, num } from '../theme';

/** Lấy bóng ma để đua: của người thách đấu nếu có, không thì kỷ lục của chính mình. */
export function useGhost(mode: ModeId, challengeGhost?: Ghost | null): Ghost | null {
  const [ghost, setGhost] = useState<Ghost | null>(challengeGhost ?? null);
  useEffect(() => {
    if (challengeGhost) return;
    if (mode === 'zen') return;
    let alive = true;
    void loadPbGhost(mode).then((g) => alive && g && g.mode === mode && setGhost(g));
    return () => {
      alive = false;
    };
  }, [mode, challengeGhost]);
  return ghost;
}

export interface GhostView {
  label: string;
  /** Sprint: vị trí bóng ma trên thanh tiến độ (0..1) */
  marker: number | null;
  /** Chữ so sánh, ví dụ "−1.2s" hoặc "+230" */
  delta: string | null;
  /** true: bạn đang dẫn trước bóng ma */
  ahead: boolean | null;
  /** Dòng phụ, ví dụ "Bóng ma: 23 câu" */
  detail: string;
}

export function ghostView(
  ghost: Ghost | null,
  mode: ModeId,
  elapsed: number,
  correct: number,
  score: number,
  log: AnswerLog[],
  target: number,
): GhostView | null {
  if (!ghost || ghost.mode !== mode) return null;
  if (mode === 'sprint') {
    const count = ghostCountAt(ghost, elapsed);
    let lastT = 0;
    for (let i = log.length - 1; i >= 0; i--)
      if (log[i].correct) {
        lastT = log[i].t;
        break;
      }
    const d = sprintDelta(ghost, correct, lastT);
    return {
      label: ghost.label,
      marker: Math.min(1, count / target),
      delta: d === null ? null : `${d <= 0 ? '−' : '+'}${(Math.abs(d) / 1000).toFixed(1)}s`,
      ahead: d === null ? null : d <= 0,
      detail: `Bóng ma: ${count}/${target} câu`,
    };
  }
  {
    const gs = ghostScoreAt(ghost, elapsed);
    const diff = score - gs;
    return {
      label: ghost.label,
      marker: null,
      delta: `${diff >= 0 ? '+' : '−'}${Math.abs(diff).toLocaleString(localeTag())}`,
      ahead: diff >= 0,
      detail: `Bóng ma: ${gs.toLocaleString(localeTag())} điểm`,
    };
  }
  return null;
}

/** Dòng nhỏ hiện dưới thanh tiến độ: "Kỷ lục của bạn · −1.2s" */
export function GhostLine({ view, big }: { view: GhostView; big?: boolean }) {
  if (big) {
    // Bản máy tính: cột hẹp nên xếp hai hàng — tên bóng ma ở trên, số liệu ở dưới
    return (
      <View style={styles.bigWrap}>
        <View style={styles.line}>
          <View style={styles.dot} />
          <Text style={[styles.label, styles.labelBig]} numberOfLines={1}>
            Bóng ma · {view.label}
          </Text>
        </View>
        <View style={styles.bigRow}>
          <Text style={[styles.detail, styles.detailBig]}>{view.detail.replace('Bóng ma: ', '')}</Text>
          {view.delta && (
            <Text style={[styles.delta, styles.deltaBig, view.ahead ? styles.ahead : styles.behind]}>
              {view.delta}
            </Text>
          )}
        </View>
      </View>
    );
  }
  return (
    <View style={styles.line}>
      <View style={styles.dot} />
      <Text style={[styles.label, big && styles.labelBig]} numberOfLines={1}>
        {view.label}
      </Text>
      <Text style={[styles.detail, big && styles.detailBig]}>{view.detail}</Text>
      {view.delta && (
        <Text style={[styles.delta, big && styles.deltaBig, view.ahead ? styles.ahead : styles.behind]}>
          {view.delta}
        </Text>
      )}
    </View>
  );
}

/** Vạch bóng ma vẽ đè lên thanh tiến độ */
export function GhostMarker({ at }: { at: number }) {
  return <View pointerEvents="none" style={[styles.marker, { left: `${at * 100}%` }]} />;
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  bigWrap: { marginTop: 4 },
  bigRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 2 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.inkSoft, opacity: 0.5 },
  label: { fontSize: 13, fontWeight: '700', color: colors.inkSoft, flexShrink: 1 },
  labelBig: { fontSize: 14 },
  detail: { fontSize: 13, color: colors.inkSoft, ...num },
  detailBig: { fontSize: 14 },
  delta: { marginLeft: 'auto', fontSize: 15, fontWeight: '900', ...num },
  deltaBig: { fontSize: 20 },
  ahead: { color: colors.tick },
  behind: { color: colors.redPen },
  marker: {
    position: 'absolute',
    top: -4,
    bottom: -4,
    width: 3,
    marginLeft: -1.5,
    borderRadius: 2,
    backgroundColor: colors.inkSoft,
    opacity: 0.55,
  },
});
