import {nativeReturn} from '../native/formReturn';
import { Pressable, View } from 'react-native';
import { Text, TextInput } from '../i18n/ui';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useAccount } from '../account/AccountProvider';
import { api, type Profile } from '../account/api';
import { colors } from '../theme';

export function RecoveryEmailForm({ onSaved }: { onSaved?: () => void }) {
  const account = useAccount(), recovery = account.recovery;
  const [email, setEmail] = useState(recovery?.email ?? account.feedbackContact?.email ?? '');
  const [editing, setEditing] = useState(false), [busy, setBusy] = useState(false), [message, setMessage] = useState('');
  const save = async () => {
    if (busy) return; setBusy(true); setMessage('');
    try { const p = await api<Profile>('recovery-email', { email }); account.applyProfile(p); setEditing(false); setMessage('Đã lưu email cho tài khoản của bạn!'); onSaved?.(); }
    catch (e) { setMessage(e instanceof Error ? e.message : 'Chưa lưu được email.'); }
    finally { setBusy(false); }
  };
  return <View style={s.form}>
    {recovery?.email && !editing ? <>
      <Text style={s.title}>Đã có đường về với tài khoản ✓</Text>
      <Text verbatim style={s.text}>{recovery.email}</Text><Text style={s.text}>Bạn có thể đăng nhập bằng email này. Khi quên mật khẩu, dùng email này để nhận link tự đặt mật khẩu mới. Nếu không dùng được email, bạn có thể gửi yêu cầu hỗ trợ thủ công qua số điện thoại.</Text>
      <Pressable accessibilityRole="button" onPress={() => { setEmail(recovery.email!); setEditing(true); setMessage(''); }} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={s.text}>Sửa email</Text></Pressable>
    </> : <>
      <Text style={s.title}>Giữ đường về với kỷ lục của bạn 🧠</Text>
      <Text style={s.text}>Thêm email để đăng nhập dễ hơn và tự lấy lại mật khẩu khi quên. Nhập email của bạn rồi bấm lưu; tài khoản và kỷ lục vẫn giữ nguyên.</Text>
      <TextInput accessibilityLabel="Email khôi phục" placeholder="Email của bạn" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" autoCapitalize="none" autoCorrect={false} maxLength={254} editable={!busy} onSubmitEditing={save} {...nativeReturn('go',()=>{if(email.trim()&&!busy)void save();})} style={s.input} />
      <Pressable accessibilityRole="button" disabled={busy || !email.trim()} style={[s.button, (busy || !email.trim()) && s.disabled]} onPress={save}><Text style={s.buttonText}>{busy ? 'Đang lưu…' : 'Lưu email'}</Text></Pressable>
      {editing && <Pressable accessibilityRole="button" disabled={busy} onPress={() => setEditing(false)} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={s.text}>Giữ email hiện tại</Text></Pressable>}
      <Text style={s.small}>Kiểm tra đúng email bạn đang dùng để đăng nhập. Link tự đặt mật khẩu mới sẽ gửi tới email này khi bạn yêu cầu. Email không hiển thị công khai và không tự đăng ký nhận lời mời góp ý.</Text>
    </>}
    {!!message && <Text accessibilityLiveRegion="polite" style={s.text}>{message}</Text>}
  </View>;
}
const s = StyleSheet.create({
  form: { gap: 12 }, title: { fontSize: 22, fontWeight: '800', color: colors.ink },
  text: { fontSize: 16, lineHeight: 23, color: colors.ink }, small: { fontSize: 14, lineHeight: 20, color: colors.inkSoft },
  input: { borderWidth: 2, borderColor: colors.ink, borderRadius: 10, padding: 14, fontSize: 18, color: colors.ink, backgroundColor: colors.paper },
  button: { backgroundColor: colors.ink, borderRadius: 10, padding: 14, alignItems: 'center' },
  buttonText: { color: colors.paper, fontWeight: '800', fontSize: 17 }, disabled: { opacity: 0.5 },
});
