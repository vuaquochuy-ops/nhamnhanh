import { View } from 'react-native';
import { Text, View as CopyView } from '../i18n/ui';
import { StyleSheet } from 'react-native';
import { colors, num } from '../theme';
import { RatingView, formatTop } from '../engine/rating';
import { useCountUp } from './Celebration';

/**
 * Thẻ "Chỉ số Nhẩm (NQ)" ở màn hình kết quả Blitz: con số lớn chạy lên, thay đổi so với ván trước,
 * "Top %" (khi đã đủ số câu và đã đăng nhập). Luôn ghi rõ đây là chỉ số của game, không phải IQ,
 * và nói về LUYỆN TẬP (tăng dần), không dán nhãn con người.
 */
export function NqCard({ rating, pending }: { rating: RatingView | null | undefined; pending?: boolean }) {
  const shown = useCountUp(rating ? rating.nq : 0, 900, !!rating);

  if (!rating) {
    return pending ? (
      <View style={styles.card}>
        <Text style={styles.label}>Chỉ số nhẩm · NQ</Text>
        <Text style={styles.pending}>Đang tính NQ của bạn…</Text>
      </View>
    ) : null;
  }

  const d = rating.delta;
  let topLine: string;
  if (rating.top !== null) {
    topLine = formatTop(rating.top) + (rating.topKind === 'estimate' ? ' · ước tính theo thang' : '');
  } else if (rating.provisional) {
    topLine = 'Chơi thêm vài ván để có xếp hạng %.';
  } else {
    topLine = 'Đăng nhập trước ván mới để vào xếp hạng NQ.';
  }

  return (
    <CopyView style={styles.card} accessibilityLabel={`NQ ${rating.nq}`}>
      <View style={styles.head}>
        <Text style={styles.label}>Chỉ số nhẩm · NQ</Text>
        {rating.provisional && (
          <View style={styles.pill}>
            <Text style={styles.pillText}>đang ước lượng</Text>
          </View>
        )}
        {rating.source === 'local' && (
          <View style={styles.pill}>
            <Text style={styles.pillText}>trên máy này</Text>
          </View>
        )}
      </View>
      <View style={styles.row}>
        <View>
          <View style={styles.mark} />
          <Text style={styles.nq}>{Math.round(shown)}</Text>
        </View>
        <View style={styles.side}>
          {d !== null && (
            <Text style={[styles.delta, d > 0 && styles.up]}>
              {d > 0 ? `▲ +${d}` : d < 0 ? `▼ −${-d}` : '= giữ nguyên'}
              <Text style={styles.deltaNote}>{'  so với ván trước'}</Text>
            </Text>
          )}
          {rating.nq >= 160 && <Text style={styles.beyond}>ngoài thang</Text>}
        </View>
      </View>
      <Text style={[styles.top, rating.top !== null && styles.topStrong]}>{topLine}</Text>
      {rating.rank != null && rating.rankTotal != null && rating.rankTotal >= 2 && (
        <Text style={styles.rank}>
          Hạng #{rating.rank} / {rating.rankTotal} trên Ngôi đền não to · NQ
        </Text>
      )}
      <Text style={styles.note}>Chỉ số của game, không phải IQ. Tăng dần khi bạn luyện tập.</Text>
    </CopyView>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 24,
    borderWidth: 3,
    borderColor: colors.ink,
    borderRadius: 14,
    backgroundColor: colors.key,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  label: { fontSize: 13, fontWeight: '800', color: colors.inkSoft, letterSpacing: 0.6, textTransform: 'uppercase' },
  pill: { borderWidth: 1.5, borderColor: colors.inkSoft, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 1 },
  pillText: { fontSize: 12, fontWeight: '700', color: colors.inkSoft },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 16, marginTop: 4 },
  mark: { position: 'absolute', left: -4, right: -4, bottom: 8, height: 18, backgroundColor: colors.highlighter, transform: [{ rotate: '-1deg' }] },
  nq: { fontSize: 64, lineHeight: 70, fontWeight: '900', color: colors.ink, letterSpacing: -2, ...num },
  side: { flex: 1, paddingBottom: 10, gap: 2 },
  delta: { fontSize: 18, fontWeight: '800', color: colors.inkSoft, ...num },
  up: { color: colors.tick },
  deltaNote: { fontSize: 13, fontWeight: '600', color: colors.inkSoft },
  beyond: { fontSize: 13, fontWeight: '800', color: colors.redPen },
  top: { marginTop: 2, fontSize: 15, lineHeight: 21, color: colors.inkSoft },
  topStrong: { fontSize: 17, fontWeight: '800', color: colors.ink },
  rank: { marginTop: 2, fontSize: 15, fontWeight: '800', color: colors.redPen },
  note: { marginTop: 6, fontSize: 12, lineHeight: 17, color: colors.inkSoft },
  pending: { marginTop: 6, fontSize: 16, color: colors.inkSoft },
});
