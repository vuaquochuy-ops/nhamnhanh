import {nativeReturn} from '../native/formReturn';
import {KeyboardScroll} from '../native/KeyboardScroll';
import { Pressable, View } from 'react-native';
import { Text, TextInput } from '../i18n/ui';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { trackEngagement } from '../account/track';
import { api, ApiError } from '../account/api';
import { colors } from '../theme';

export function PasswordResetScreen({ token, onLogin, onBack, onReset }: { token: string; onLogin: () => void; onBack: () => void; onReset: () => void }) {
  const confirmRef=useRef<TextInput>(null);
  const [retry, setRetry] = useState(0);
  const [username, setUsername] = useState(''), [loading, setLoading] = useState(true);
  const [password, setPassword] = useState(''), [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false), [done, setDone] = useState(false), [message, setMessage] = useState('');
  useEffect(() => {
    trackEngagement('auth_flow',undefined,{action:'reset',status:'open'});
    let live = true; setLoading(true); setMessage('');
    api<{ username: string }>('password-reset-info', { token }).then(out => { if (live) setUsername(out.username); })
      .catch(e => {trackEngagement('auth_flow',undefined,{action:'reset',status:e instanceof ApiError?'invalid':'network'}); if (live) setMessage(e instanceof Error ? e.message : 'Chưa kiểm tra được link.'); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [token, retry]);
  const submit = async () => {
    if (busy) return;
    if (password.length < 8) { setMessage('Mật khẩu cần ít nhất 8 ký tự nhé.'); return; }
    if (password !== confirm) { setMessage('Hai lần nhập mật khẩu chưa giống nhau.'); return; }
    setBusy(true); setMessage('');trackEngagement('auth_flow',undefined,{action:'reset',status:'attempt'});
    try {
      await api('reset-password', { token, password });
      trackEngagement('auth_flow',undefined,{action:'reset',status:'success'});onReset(); setPassword(''); setConfirm(''); setDone(true);
    } catch (e) { trackEngagement('auth_flow',undefined,{action:'reset',status:e instanceof ApiError?e.status>=500?'server':e.status===429?'rate_limited':'invalid':'network'});setMessage(e instanceof Error ? e.message : 'Chưa đổi được mật khẩu.'); }
    finally { setBusy(false); }
  };
  return <SafeAreaView style={s.page}><KeyboardScroll keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
    <Pressable accessibilityRole="button" onPress={onBack} disabled={busy}><Text style={s.link}>← Chơi game</Text></Pressable>
    <Text style={s.title}>{done ? 'Vào lại thôi! 🧠' : 'Đặt lại mật khẩu'}</Text>
    {loading ? <Text style={s.desc}>Đang kiểm tra link…</Text> : done ? <>
      <Text accessibilityLiveRegion="polite" style={s.desc}>Đã đổi mật khẩu cho @<Text verbatim>{username}</Text>. Kỷ lục và các ván chơi vẫn còn nguyên. Đăng nhập lại bằng mật khẩu mới nhé.</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={onLogin}><Text style={s.buttonText}>Đăng nhập</Text></Pressable>
    </> : username ? <>
      <View style={s.note}><Text style={s.desc}>Tài khoản @<Text verbatim>{username}</Text></Text><Text style={s.desc}>Bạn tự chọn mật khẩu mới. Link chỉ dùng một lần, có hạn 30 phút từ lúc được tạo.</Text></View>
      <TextInput {...nativeReturn('next',()=>confirmRef.current?.focus())} accessibilityLabel="Mật khẩu mới" placeholder="Mật khẩu mới (ít nhất 8 ký tự)" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoCorrect={false} autoComplete="new-password" maxLength={128} editable={!busy} style={s.input} />
      <TextInput ref={confirmRef} accessibilityLabel="Nhập lại mật khẩu mới" placeholder="Nhập lại mật khẩu mới" value={confirm} onChangeText={setConfirm} secureTextEntry autoCapitalize="none" autoCorrect={false} autoComplete="new-password" maxLength={128} editable={!busy} style={s.input} onSubmitEditing={submit} {...nativeReturn('go',()=>{if(password.length>=8&&password===confirm)void submit();})} />
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy }} disabled={busy} style={[s.button,busy && {opacity:0.6}]} onPress={submit}><Text style={s.buttonText}>{busy ? 'Đang đổi…' : 'Lưu mật khẩu mới'}</Text></Pressable>
    </> : null}
    {!loading && !done && !username && <Pressable accessibilityRole="button" style={s.button} onPress={() => setRetry(n => n + 1)}><Text style={s.buttonText}>Kiểm tra lại link</Text></Pressable>}
    {!!message && <Text accessibilityRole="alert" style={s.error}>{message}</Text>}
  </KeyboardScroll></SafeAreaView>;
}
const s = StyleSheet.create({
  page:{flex:1,backgroundColor:colors.paper},content:{width:'100%',maxWidth:540,alignSelf:'center',padding:24,gap:18},
  title:{fontSize:32,fontWeight:'900',color:colors.ink},desc:{fontSize:16,lineHeight:24,color:colors.inkSoft},
  note:{padding:16,gap:8,borderRadius:12,backgroundColor:colors.highlighter},
  input:{borderWidth:2,borderColor:colors.ink,borderRadius:10,padding:14,fontSize:18,color:colors.ink},
  button:{padding:16,borderRadius:10,backgroundColor:colors.ink,alignItems:'center'},buttonText:{fontSize:18,fontWeight:'800',color:colors.paper},
  link:{fontSize:16,fontWeight:'700',color:colors.ink,paddingVertical:8},error:{fontSize:16,lineHeight:24,color:colors.redPen},
});
