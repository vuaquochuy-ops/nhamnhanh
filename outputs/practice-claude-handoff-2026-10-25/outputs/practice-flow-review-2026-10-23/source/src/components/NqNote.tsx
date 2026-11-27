import { View } from 'react-native';
import { Text } from '../i18n/ui';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useAccount } from '../account/AccountProvider';
import { loadLocalRatingView } from '../engine/localRating';
import type { RatingView } from '../engine/rating';
import { colors, num } from '../theme';

/**
 * Dòng NQ chỉ-đọc ở cuối các trận NHIỀU NGƯỜI (1v1, Đua nhóm): hiện NQ hiện tại của bạn nhưng nói rõ trận này không
 * làm NQ thay đổi — phòng chơi không có tài khoản nên chưa chấm lại được ván của từng người.
 */
export function NqNote() {
  const account = useAccount();
  const [local, setLocal] = useState<RatingView | null>(null);
  useEffect(() => {
    if (!account.user) void loadLocalRatingView().then(setLocal);
  }, [account.user]);
  const rating = account.user ? (account.rating ?? null) : local;
  return (
    <View style={styles.box}>
      <Text style={styles.line}>
        NQ hiện tại của bạn: <Text style={styles.nq}>{rating ? rating.nq : '—'}</Text>
        {rating?.provisional ? ' · đang ước lượng' : ''}
        {rating && !account.user ? ' · trên máy này' : ''}
      </Text>
      <Text style={styles.note}>
        Trận nhiều người chưa tính vào NQ. Chơi Cháy Não, Nước Rút hoặc Leo Tới Nóc để NQ thay đổi. NQ là chỉ số của game, không phải IQ.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: 12, borderWidth: 2, borderColor: colors.gridMajor, borderRadius: 12, padding: 12, backgroundColor: colors.key },
  line: { fontSize: 15, fontWeight: '700', color: colors.ink },
  nq: { fontWeight: '900', ...num },
  note: { marginTop: 3, fontSize: 13, lineHeight: 18, color: colors.inkSoft },
});
