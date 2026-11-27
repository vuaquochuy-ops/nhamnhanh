import {KeyboardSheet} from '../native/KeyboardSheet';
import {KeyboardScroll} from '../native/KeyboardScroll';
import { Pressable, View } from 'react-native';
import { Text } from '../i18n/ui';
import { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAccount } from '../account/AccountProvider';
import { api } from '../account/api';
import { RecoveryEmailForm } from './RecoveryEmailForm';
import { colors } from '../theme';
import {BlockAds} from '../monetization/BlockAds';

/** Lời nhắc chỉ một lần trên mỗi tài khoản; chờ màn ngoài trận để không cắt ngang chơi. */
export function RecoveryEmailPrompt({ allowed }: { allowed: boolean }) {
  const account = useAccount(), user = account.user?.id, due = account.recovery?.promptDue;
  const [owner, setOwner] = useState<string | null>(null);
  useEffect(() => {
    if (!user || !due || !allowed) return;
    let live = true;
    const key = 'recovery-prompt:v1:' + user;
    void (async () => {
      let seen = false;
      try { seen = await AsyncStorage.getItem(key) === '1'; } catch { /* Server vẫn giữ mốc một lần. */ }
      if (!live || seen) return;
      const out = await api<{ show: boolean }>('email-prompt', {});
      if (!live) return;
      try { await AsyncStorage.setItem(key, '1'); } catch { /* Không khóa người chơi vì bộ nhớ đầy. */ }
      if (live && out.show) setOwner(user);
    })().catch(() => { /* Lần kết nối sau vẫn có thể kiểm tra lại lời nhắc. */ });
    return () => { live = false; };
  }, [user, due, allowed]);
  const close = () => setOwner(null);
  const visible = !!owner && owner === user && allowed && !account.recovery?.email;
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={close}><BlockAds name="recovery_email"/>
    <KeyboardSheet style={s.backdrop}><View style={s.card}>
      <KeyboardScroll keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
        <RecoveryEmailForm key={owner} onSaved={close} />
        <Pressable accessibilityRole="button" onPress={close} style={s.later}><Text style={s.link}>Để sau, tôi muốn chơi</Text></Pressable>
        <Text style={s.note}>Bạn có thể thêm email sau trong mục Tài khoản. Lời nhắc này chỉ hiện một lần.</Text>
      </KeyboardScroll>
    </View></KeyboardSheet>
  </Modal>;
}
const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  card: { width: '100%', maxWidth: 460, maxHeight: '90%', backgroundColor: colors.paper, borderRadius: 16, borderWidth: 2, borderColor: colors.ink },
  content: { padding: 20, gap: 12 }, later: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  link: { fontSize: 16, fontWeight: '700', color: colors.ink }, note: { fontSize: 14, lineHeight: 20, color: colors.inkSoft },
});
