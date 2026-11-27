import { Pressable, View } from 'react-native';
import { Pressable as CopyPressable, Text } from '../i18n/ui';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { colors } from '../theme';

const KEY = 'hint:install-dismissed';

/** Chỉ hiện khi mở game bằng Safari trên iPhone/iPad và chưa "Thêm vào Màn hình chính". */
function shouldShow(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone =
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    window.matchMedia?.('(display-mode: standalone)').matches;
  if (!ios || standalone) return false;
  try {
    return window.localStorage.getItem(KEY) !== '1';
  } catch {
    return true;
  }
}

export function InstallHint() {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(shouldShow()), []);
  if (!show) return null;

  return (
    <View style={styles.box}>
      <Text style={styles.text}>
        Mẹo: bấm nút <Text style={styles.bold}>Chia sẻ</Text> của Safari rồi chọn{' '}
        <Text style={styles.bold}>Thêm vào Màn hình chính</Text> để chơi toàn màn hình như app.
      </Text>
      <CopyPressable
        hitSlop={12}
        accessibilityLabel="Ẩn mẹo"
        onPress={() => {
          setShow(false);
          try {
            window.localStorage.setItem(KEY, '1');
          } catch {
            // bỏ qua
          }
        }}
      >
        <Text style={styles.close}>✕</Text>
      </CopyPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    backgroundColor: colors.key,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: 12,
    padding: 12,
    marginTop: 20,
  },
  text: { flex: 1, fontSize: 14, lineHeight: 20, color: colors.ink },
  bold: { fontWeight: '800' },
  close: { fontSize: 16, color: colors.inkSoft, fontWeight: '700' },
});
