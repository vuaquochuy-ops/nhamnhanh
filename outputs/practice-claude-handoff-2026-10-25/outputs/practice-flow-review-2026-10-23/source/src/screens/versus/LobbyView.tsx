import { Pressable, View } from 'react-native';
import { Text, TextInput } from '../../i18n/ui';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { Button } from '../../components/Button';
import { HowToPlay1v1 } from '../../components/HowToPlay1v1';
import { colors, GRID, num } from '../../theme';

interface Props {
  name: string;
  onNameChange: (n: string) => void;
  onCreate: () => void;
  onJoin: (code: string) => void;
  onBack: () => void;
  error: string | null;
}

export function LobbyView({ name, onNameChange, onCreate, onJoin, onBack, error }: Props) {
  const [showRules, setShowRules] = useState(false);
  const [code, setCode] = useState('');
  const cleanCode = code.replace(/[^0-9]/g, '').slice(0,6);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.root} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Đấu 1v1</Text>
      <Text style={styles.rules}>Tạo phòng hoặc nhập mã bạn bè gửi để đối đầu.</Text>

      <Text style={styles.label}>Tên của bạn</Text>
      <TextInput
        value={name}
        onChangeText={onNameChange}
        placeholder="Ví dụ: Huy"
        placeholderTextColor={colors.inkSoft}
        maxLength={16}
        style={styles.input}
        autoCorrect={false}
        returnKeyType="done"
      />

      <Button label="Tạo phòng mới" onPress={onCreate} disabled={name.trim() === ''} style={styles.gapTop} />

      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.or}>hoặc vào phòng của bạn bè</Text>
        <View style={styles.line} />
      </View>

      <View style={styles.joinRow}>
        <TextInput
          value={cleanCode}
          onChangeText={setCode}
          placeholder="6 số"
          accessibilityLabel="Mã phòng 1v1"
          keyboardType="number-pad"
          inputMode="numeric"
          placeholderTextColor={colors.gridMajor}
          maxLength={6}
          autoCapitalize="none"
          autoCorrect={false}
          style={[styles.input, styles.codeInput]}
          onSubmitEditing={() => cleanCode.length === 6 && onJoin(cleanCode)}
        />
        <Button
          label="Vào phòng"
          variant="secondary"
          onPress={() => onJoin(cleanCode)}
          disabled={cleanCode.length !== 6 || name.trim() === ''}
          style={styles.joinBtn}
        />
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable accessibilityRole="button" onPress={() => setShowRules(v => !v)} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={styles.rules}>{showRules ? 'Ẩn cách chơi −' : 'Xem cách chơi +'}</Text></Pressable>
      {showRules && <HowToPlay1v1 compact />}
      <Button label="Về màn hình chính" variant="quiet" onPress={onBack} style={styles.back} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flexGrow: 1, paddingHorizontal: GRID, paddingBottom: 12 },
  title: { marginTop: 12, fontSize: 34, fontWeight: '900', color: colors.ink, letterSpacing: -1 },
  howTo: { marginTop: 12 },
  rules: { marginTop: 8, fontSize: 16, lineHeight: 23, color: colors.inkSoft, maxWidth: 340 },
  label: { marginTop: GRID * 1.5, fontSize: 15, fontWeight: '600', color: colors.inkSoft, marginBottom: 6 },
  input: {
    height: 56,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.key,
    paddingHorizontal: 16,
    fontSize: 20,
    fontWeight: '700',
    color: colors.ink,
  },
  gapTop: { marginTop: 12 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: GRID },
  line: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.inkSoft },
  or: { fontSize: 14, color: colors.inkSoft },
  joinRow: { flexDirection: 'row', gap: 10 },
  codeInput: { flex: 1, flexBasis: 0, minWidth: 0, fontSize: 20, paddingHorizontal: 8, letterSpacing: 1, textAlign: 'center', fontWeight: '900', ...num },
  joinBtn: { flex: 1, flexBasis: 0 },
  error: { marginTop: 12, fontSize: 15, fontWeight: '600', color: colors.redPen },
  back: { marginTop: 12, marginBottom: 8 },
});
