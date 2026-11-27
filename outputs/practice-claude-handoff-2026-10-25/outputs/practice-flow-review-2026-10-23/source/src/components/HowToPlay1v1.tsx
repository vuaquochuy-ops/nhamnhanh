import { View } from 'react-native';
import { Text } from '../i18n/ui';
import { StyleSheet } from 'react-native';
import { colors } from '../theme';

const STEPS: [string, string, string][] = [
  ['🏁', 'Đua 20 câu', 'Cùng điểm xuất phát, câu hỏi khó dần theo nhịp chơi. Ai giải xong trước thì thắng.'],
  ['⚡', 'Tấn công', 'Đúng 3 câu liên tiếp → đẩy 1 câu phạt sang đối thủ (combo từ 9: đẩy 2).'],
  ['+', 'Câu phạt', 'Bị đẩy bao nhiêu câu phạt thì phải giải thêm đúng bấy nhiêu câu.'],
  ['🔁', 'Phản đòn', 'Đang bị dẫn trước? Chỉ cần 2 câu đúng liên tiếp là đẩy được câu phạt sang đối thủ.'],
  ['✗', 'Sai hoặc bỏ qua', 'Mất chuỗi đúng, năng lượng về 0. Sang câu dễ hơn; mức khó hạ mạnh hơn, ba câu đúng giữ mức.'],
];

/** Thẻ "Cách chơi 1v1" ở sảnh và phòng chờ — để ai cũng hiểu luật câu phạt trước khi vào trận */
export function HowToPlay1v1({ compact, legacy=false }: { compact?: boolean;legacy?:boolean }) {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>Cách chơi</Text>
      {(legacy?STEPS:[['♥','Đấu máu','Mỗi người 100 máu. Hết máu là thua, không giới hạn thời gian.'],['⚡','Tích lực','Mỗi câu đúng +30 / +45 / +70 / +100 lực theo combo 1 / 5 / 10 / 15. Đủ 100 tự đánh 8 máu, giữ lực dư.'],['+','Giữ chuỗi','Combo 5, 10, 15… hồi 8 máu. Từ combo 15, mỗi câu đúng là một đòn.'],['✗','Sai hoặc bỏ qua','−4 máu, −10 lực, mất combo. Đề hạ và giữ mức trong ba câu đúng tiếp theo.'],['↔','Đối đầu','Bị đánh vẫn giữ combo và lực. Viền xanh → vàng → cam → đỏ khi máu giảm; giữ chuỗi để hồi và đánh ngược lại.']]).map(([icon, head, body]) => (
        <View key={head} style={styles.row}>
          <Text style={styles.icon}>{icon}</Text>
          <Text style={[styles.text, compact && styles.textCompact]}>
            <Text style={styles.head}>{head}: </Text>
            {body}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 2, borderColor: colors.ink, borderRadius: 14, backgroundColor: colors.key, padding: 14, gap: 8 },
  title: { fontSize: 13, fontWeight: '800', color: colors.inkSoft, letterSpacing: 0.6, textTransform: 'uppercase' },
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  icon: { fontSize: 16, width: 22, textAlign: 'center', color: colors.redPen, fontWeight: '900' },
  text: { flex: 1, fontSize: 15, lineHeight: 21, color: colors.ink },
  textCompact: { fontSize: 14, lineHeight: 20 },
  head: { fontWeight: '800' },
});
