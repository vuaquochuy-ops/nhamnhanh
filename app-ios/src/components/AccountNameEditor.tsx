import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Pressable, Text, TextInput } from '../i18n/ui';
import { colors } from '../theme';
import { ApiError } from '../account/api';
import { trackEngagement } from '../account/track';
import { NativeButton } from '../native/NativeChrome';

/**
 * Đổi tên hiển thị trên màn Tài khoản của app (Huy duyệt mẫu 24/11/2026, màn App1–App4; làm trong 1.0.3).
 * Web/server đã có từ 24/11 (0152d0f). Mỗi 7 ngày đổi 1 lần; server là nguồn đúng cho luật tên và thời hạn.
 */
export const NAME_MAX = 16;
export const RENAME_SUCCESS = 'Đã đổi tên. Bảng xếp hạng đã hiện tên mới.';
export const RENAME_OFFLINE = 'Chưa lưu được vì mất mạng. Bấm Lưu tên để thử lại.';
type Reason = 'same' | 'blocked' | 'length' | 'cooldown';

/** DD/MM theo giờ Việt Nam (UTC+7), giống web và câu báo của server. */
export function vnDayMonth(ms: number) {
  const d = new Date(ms + 7 * 3600000);
  return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0');
}
function PencilIcon() {
  return <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M4 20h4L19 9l-4-4L4 16v4z" stroke={colors.ink} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
}
function ClockIcon() {
  return <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" accessible={false}><Circle cx={12} cy={12} r={9} stroke={colors.inkSoft} strokeWidth={2.2} /><Path d="M12 7v5l3 2" stroke={colors.inkSoft} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
}

/** App1/App4: dòng dưới @username trong thẻ hồ sơ: "✎ Đổi tên" hoặc "🕒 Đổi lại được từ DD/MM". */
export function AccountNameLink({ availableAt, onOpen, now = Date.now }: { availableAt: number | null | undefined; onOpen: () => void; now?: () => number }) {
  if (typeof availableAt === 'number' && availableAt > now())
    return <View style={s.waiting} accessible accessibilityRole="text"><ClockIcon /><Text style={s.waitingText}>{`Đổi lại được từ ${vnDayMonth(availableAt)}`}</Text></View>;
  return <Pressable accessibilityRole="button" accessibilityLabel="Đổi tên hiển thị" hitSlop={6} onPress={() => { trackEngagement('auth_flow', undefined, { action: 'rename', status: 'open' }); onOpen(); }} style={s.open}>
    <PencilIcon /><Text style={s.openText}>Đổi tên</Text>
  </Pressable>;
}

/** App2/App3: khung sửa ngay trong thẻ hồ sơ, dưới avatar + tên. */
export function AccountNameForm({ name, onRename, onClose, onSaved }: { name: string; onRename: (name: string) => Promise<void>; onClose: () => void; onSaved: (message: string) => void }) {
  const [value, setValue] = useState(name), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { setValue(name); }, [name]);
  const fail = (message: string, status: string, renameReason?: Reason) => {
    setError(message);
    trackEngagement('auth_flow', undefined, { action: 'rename', status, ...(renameReason ? { renameReason } : {}) });
  };
  const save = async () => {
    if (busy) return;
    const next = value.trim();
    if (!next || next.length > NAME_MAX) return fail('Tên cần từ 1 đến 16 ký tự.', 'invalid', 'length');
    if (next === name.trim()) return fail('Tên mới đang giống tên cũ.', 'invalid', 'same');
    setBusy(true); setError('');
    try {
      await onRename(next);
      trackEngagement('auth_flow', undefined, { action: 'rename', status: 'success' });
      onClose(); onSaved(RENAME_SUCCESS);
    } catch (e) {
      // Giữ nguyên chữ đang gõ cho mọi lỗi; câu báo của server đi qua kho câu như web.
      if (e instanceof ApiError) {
        const reason = (['same', 'blocked', 'length', 'cooldown'] as const).find(r => r === e.code);
        if (reason) fail(e.message, reason === 'cooldown' ? 'rate_limited' : 'invalid', reason);
        else fail(e.message, e.status === 429 ? 'rate_limited' : e.status >= 500 ? 'server' : 'invalid');
      } else fail(RENAME_OFFLINE, 'network');
    } finally { setBusy(false); }
  };
  return <View style={s.form}>
    <Text style={s.label}>Tên hiển thị mới</Text>
    <View style={s.inputWrap}>
      <TextInput accessibilityLabel="Tên hiển thị mới" value={value} onChangeText={text => { setValue(text); if (error) setError(''); }}
        maxLength={NAME_MAX} autoFocus autoCorrect={false} autoComplete="off" returnKeyType="done" editable={!busy}
        onSubmitEditing={() => void save()} style={[s.input, !!error && s.inputError]} />
      <Text verbatim style={s.counter} accessible={false}>{`${value.length}/${NAME_MAX}`}</Text>
    </View>
    {error ? <Text accessibilityRole="alert" accessibilityLiveRegion="assertive" style={s.error}>{error}</Text>
      : <Text style={s.help}>Hiện trên bảng xếp hạng, Đấu hạng, 1v1 và Đua nhóm. Mỗi 7 ngày đổi được 1 lần.</Text>}
    <View style={s.row}>
      <View style={{ flex: 1 }}><NativeButton disabled={busy} onPress={() => void save()}>{busy ? 'Đang lưu…' : 'Lưu tên'}</NativeButton></View>
      <Pressable accessibilityRole="button" disabled={busy} onPress={() => { if (!busy) onClose(); }} style={s.cancel}><Text style={s.cancelText}>Huỷ</Text></Pressable>
    </View>
  </View>;
}

const s = StyleSheet.create({
  open: { alignSelf: 'flex-start', minHeight: 32, marginTop: 2, marginBottom: -6, paddingRight: 10, flexDirection: 'row', alignItems: 'center', gap: 5 },
  openText: { fontSize: 14, fontWeight: '800', color: colors.ink, textDecorationLine: 'underline' },
  waiting: { minHeight: 32, marginTop: 2, marginBottom: -6, flexDirection: 'row', alignItems: 'center', gap: 5 },
  waitingText: { fontSize: 13, fontWeight: '700', color: colors.inkSoft },
  form: { gap: 6 },
  label: { fontSize: 14, fontWeight: '800', color: colors.ink },
  inputWrap: { position: 'relative', justifyContent: 'center' },
  input: { borderWidth: 1.5, borderColor: colors.ink, borderRadius: 12, paddingVertical: 13, paddingLeft: 14, paddingRight: 58, fontSize: 17, color: colors.ink, backgroundColor: '#FFFFFF' },
  inputError: { borderColor: colors.redPen },
  counter: { position: 'absolute', right: 14, fontSize: 13, fontWeight: '600', color: colors.inkSoft },
  error: { fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.redPen },
  help: { fontSize: 12, lineHeight: 17, color: colors.inkSoft },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  cancel: { minHeight: 52, paddingHorizontal: 14, justifyContent: 'center' },
  cancelText: { fontSize: 15, fontWeight: '700', color: colors.inkSoft },
});
