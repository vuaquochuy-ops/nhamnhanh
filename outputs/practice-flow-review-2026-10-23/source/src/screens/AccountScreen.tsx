import {lastConnectionDiagnostic} from '../account/connectionDiagnostics';
import {SafetySettings} from '../safety/PlayerSafety';
import { Pressable, View } from 'react-native';
import {formatRecord} from '../i18n/format';
import {t} from '../i18n/core';
import { Text, TextInput } from '../i18n/ui';
import {RULESET} from '../engine/modes';
import {LanguageSettings} from '../i18n/LanguageSettings';
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { RecoveryEmailForm } from '../components/RecoveryEmailForm';
import { ForgotPasswordForm } from '../components/ForgotPasswordForm';
import { useAccount } from "../account/AccountProvider";
import { MODES } from "../engine/modes";
import { formatTop } from "../engine/rating";
import { colors } from "../theme";
import { KeyboardSettings } from '../components/KeyboardSettings';
import { trackEngagement } from '../account/track';
import {LegalLinks} from '../components/LegalLinks';
export function AccountScreen({ onBack,onDeleted }: { onBack: () => void;onDeleted:()=>void }) {
  const a = useAccount();
  const cached = !a.user && a.sessionState !== 'ready' ? a.displayProfile : null;
  const retrySession = async () => {setBusy(true);setMessage('');try{await a.refresh(false);}catch{/* The provider owns the single connection status. */}finally{setBusy(false);}};
  const [connectionDetails,setConnectionDetails]=useState(false);
  const diagnostic=lastConnectionDiagnostic();
  const [retryLogin,setRetryLogin]=useState(false);
  const [register, setRegister] = useState(false);
  useEffect(()=>{if(!a.user&&a.sessionState==='ready')trackEngagement('auth_flow',undefined,{action:register?'register':'login',status:'open'});},[register,a.user?.id,a.sessionState]);
  const [forgot, setForgot] = useState(false);
  const [deleting,setDeleting]=useState(false),[deletePassword,setDeletePassword]=useState(''),[deleteConfirmed,setDeleteConfirmed]=useState(false);
  const [username, setUsername] = useState(""),
    [password, setPassword] = useState(""),
    [name, setName] = useState("");
  const [feedbackConsent, setFeedbackConsent] = useState(false);
  const [email, setEmail] = useState(""), [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const action = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    try {
      await fn();
      setPassword("");
      setEmail(""); setPhone("");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Không thể kết nối.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }}>
      <ScrollView
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={onBack} accessibilityRole="button">
          <Text style={s.link}>← Chơi game</Text>
        </Pressable>
        <KeyboardSettings origin="account" />
        <LanguageSettings /><SafetySettings/>
        <Text  style={s.title}>
          {a.user
            ? `Chào ${a.user.name}!`
            : cached && !retryLogin ? `Chào ${cached.user.name}!`
            : a.sessionState !== "ready" && !retryLogin
              ? t("Tài khoản")
              : register
              ? "Tạo tài khoản"
              : t("Đăng nhập")}
        </Text>
        {!!a.user && !!a.sessionError && <Text accessibilityLiveRegion="polite" style={s.desc}>{a.sessionError}</Text>}
        {a.user ? (
          <>
            <Text style={s.desc}>
              @<Text verbatim>{a.user.username}</Text> · Kỷ lục theo tài khoản, dùng được trên các
              thiết bị. Leo Tháp mới xếp riêng; thành tích cũ ở chi tiết bên dưới.
            </Text>
            <View style={s.contact}><RecoveryEmailForm /></View>
            {a.feedbackContact && <View style={s.contact}>
              <Text style={s.label}>Liên hệ xin feedback</Text>
              {!!a.feedbackContact.email && <Text style={s.desc}>Email: <Text verbatim>{a.feedbackContact.email}</Text></Text>}
              {!!a.feedbackContact.phone && <Text style={s.desc}>Điện thoại: <Text verbatim>{a.feedbackContact.phone}</Text></Text>}
              <Text style={s.desc}>Chỉ bạn và người làm game thấy thông tin này.</Text>
            </View>}
            {!!a.syncMessage && <Text accessibilityLiveRegion="polite" style={[s.desc, { color: colors.tick }]}>{a.syncMessage}</Text>}
            {(["zen", "blitz", "sprint"] as const).map((mode) => {
              const b = a.records.find((r) => r.mode === mode);
              const queued = a.queuedRuns.filter(r=>r.userId===a.user?.id && r.status==='pending' && r.ranked && r.result.mode===mode && (mode!=='zen'||r.result.rules===RULESET.zen));
              const values = [...(b?[b.value]:[]),...queued.map(r=>mode==='sprint'?r.result.durationMs:r.result.score)];
              const value = values.length ? mode==='sprint'?Math.min(...values):Math.max(...values) : undefined;
              return (
                <View key={mode} style={s.record}>
                  <Text style={s.label}>{MODES[mode].name}</Text>
                  <Text style={s.label}>
                    {value!==undefined
                      ? formatRecord(mode, value) +
                        (mode === "sprint" ? "" : " điểm")
                      : "Chưa có kỷ lục"}
                  </Text>
                  <Text style={s.desc}>{b?.plays || 0} lượt đã lưu{queued.length ? ` · ${queued.length} ván chờ đồng bộ` : ""}</Text>
                </View>
              );
            })}
            <View style={s.record}>
              <Text style={s.label}>NQ (Chỉ số Nhẩm)</Text>
              <Text style={s.label}>
                {a.rating
                  ? `${a.rating.nq}${t(String(a.rating.provisional ? " · đang ước lượng" : ""))}`
                  : "Chưa có"}
              </Text>
              <Text style={s.desc}>
                {a.rating
                  ? [
                      a.rating.top !== null
                        ? formatTop(a.rating.top) +
                          (a.rating.topKind === "estimate" ? " (ước tính theo thang)" : "")
                        : "Chơi thêm vài ván để có xếp hạng %.",
                      a.rating.rank != null && (a.rating.rankTotal ?? 0) >= 2
                        ? `Hạng #${a.rating.rank}/${a.rating.rankTotal} trên bảng NQ`
                        : "",
                      a.rating.weekDelta != null
                        ? `${a.rating.weekDelta >= 0 ? "+" : "−"}${Math.abs(a.rating.weekDelta)} so với tuần trước`
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" · ")
                  : "Chơi khi đã đăng nhập để có NQ."}
                {" Không phải IQ."}
              </Text>
            </View>
            {(a.practiceRecords ?? []).map(b => (
              <View key={`practice:${b.mode}`} style={s.record}>
                <Text style={s.label}>{MODES[b.mode].name} · Hồ sơ riêng</Text>
                <Text style={s.desc}>{formatRecord(b.mode, b.value)}{b.mode === 'sprint' ? '' : ' điểm'} · {b.plays} ván thách đấu / không có mạng · không xếp hạng</Text>
              </View>
            ))}
            {(a.archivedRecords ?? []).length > 0 && <Text style={s.label}>Chi tiết phiên bản cũ</Text>}
            {(a.archivedRecords ?? []).map(b => <Text key={`${b.mode}:${b.rules}:${b.ranked}`} style={s.desc}>{MODES[b.mode].name} · {b.rules}: {formatRecord(b.mode, b.value)}{b.mode === 'sprint' ? '' : ' điểm'} · {b.plays} ván</Text>)}
            {a.queuedRuns.filter(r => r.status !== 'guest').map(row => <Text key={row.id} accessibilityLiveRegion="polite" style={[s.desc, row.status === 'rejected' && { color: colors.redPen }]}>{MODES[row.result.mode].name}: {row.status === 'rejected' ? row.reason : 'Đang chờ đồng bộ'} · nhật ký giữ trên máy</Text>)}
            <Text style={s.desc}>
              {!a.sessionError && (a.error || "Thành tích được tự động lưu sau mỗi ván.")}
            </Text>
            <Pressable
              disabled={busy}
              style={s.button}
              onPress={retrySession}
              accessibilityRole="button"
            >
              <Text style={s.buttonText}>
                {busy ? "Đang xử lý…" : "Đồng bộ"}
              </Text>
            </Pressable>
            <Pressable
              disabled={busy}
              onPress={() => action(a.logout)}
              accessibilityRole="button"
            >
              <Text style={s.link}>Đăng xuất</Text>
            </Pressable>
            <Pressable disabled={busy} accessibilityRole="button" onPress={()=>{setDeleting(!deleting);setDeletePassword('');setDeleteConfirmed(false);setMessage('');}}>
              <Text style={[s.link,{color:colors.redPen}]}>Xóa tài khoản</Text>
            </Pressable>
            {deleting&&<View style={s.contact}>
              <Text style={s.label}>Xóa vĩnh viễn tài khoản?</Text>
              <Text style={s.desc}>Tài khoản, email, thông tin liên hệ, kỷ lục, NQ, tiến trình Nước Rút và dữ liệu phân tích gắn với tài khoản sẽ bị xóa. Lịch sử trận của đối thủ còn kết quả nhưng ẩn danh tính của bạn. Không thể hoàn tác.</Text>
              <TextInput accessibilityLabel="Mật khẩu xác nhận xóa tài khoản" placeholder="Mật khẩu hiện tại" value={deletePassword} onChangeText={setDeletePassword} secureTextEntry autoCapitalize="none" autoCorrect={false} autoComplete="current-password" maxLength={128} style={s.input}/>
              <Pressable disabled={busy} accessibilityRole="checkbox" accessibilityState={{checked:deleteConfirmed}} onPress={()=>setDeleteConfirmed(!deleteConfirmed)} style={{minHeight:44,justifyContent:'center'}}><Text style={s.desc}>{deleteConfirmed?'☑':'☐'} Tôi hiểu dữ liệu sẽ bị xóa vĩnh viễn.</Text></Pressable>
              <Pressable accessibilityRole="button" disabled={busy||!deleteConfirmed||deletePassword.length<8} style={[s.button,{backgroundColor:colors.redPen,opacity:busy||!deleteConfirmed||deletePassword.length<8?0.5:1}]} onPress={()=>action(async()=>{await a.deleteAccount(deletePassword);setDeleting(false);setDeletePassword('');setDeleteConfirmed(false);onDeleted();})}><Text style={s.buttonText}>{busy?'Đang xử lý…':'Xóa vĩnh viễn'}</Text></Pressable>
              <Pressable disabled={busy} accessibilityRole="button" onPress={()=>{setDeleting(false);setDeletePassword('');setDeleteConfirmed(false);}}><Text style={s.link}>Giữ tài khoản</Text></Pressable>
            </View>}
          </>
        ) : cached && !retryLogin ? <>
          <Text style={s.desc}>Thông tin đã lưu trên thiết bị. Kỷ lục và NQ sẽ cập nhật khi xác minh xong phiên.</Text>
          {cached.records.map(b=><View key={b.mode} style={s.record}>
            <Text style={s.label}>{MODES[b.mode].name}</Text>
            <Text style={s.label}>{formatRecord(b.mode,b.value)}{b.mode==='sprint'?'':' điểm'}</Text>
            <Text style={s.desc}>{b.plays} lượt đã lưu</Text>
          </View>)}
          {cached.nq!==null&&<View style={s.record}><Text style={s.label}>NQ (Chỉ số Nhẩm)</Text><Text style={s.label}>{cached.nq}</Text></View>}
          <Text accessibilityLiveRegion="polite" style={s.desc}>{a.sessionError || 'Đang cập nhật tài khoản ở nền…'}</Text>
          {!!a.sessionError&&<Pressable accessibilityRole="button" disabled={busy} onPress={retrySession}><Text style={s.link}>{busy?'Đang kiểm tra…':'Thử kiểm tra lại'}</Text></Pressable>}
          <Pressable accessibilityRole="button" style={s.button} onPress={onBack}><Text style={s.buttonText}>Về màn chơi</Text></Pressable>
        </> : a.sessionState !== 'ready' && !retryLogin ? <>
          <Text style={s.desc}>{a.sessionState === 'checking' ? 'Đang kiểm tra phiên đăng nhập đã lưu…' : a.sessionError || 'Chưa kiểm tra được tài khoản. Game sẽ tự thử lại.'}</Text>
          <Pressable accessibilityRole="button" style={s.button} onPress={onBack}><Text style={s.buttonText}>Về màn chơi</Text></Pressable>
          {a.sessionState === 'unavailable' && <Pressable accessibilityRole="button" disabled={busy} onPress={retrySession}><Text style={s.link}>{busy ? 'Đang kiểm tra…' : 'Thử kiểm tra lại'}</Text></Pressable>}
        </> : (
          <>
            <Text style={s.desc}>
              Giữ kỷ lục Cháy Não, Nước Rút và Leo Tới Nóc trong Ngôi đền não to. Bạn
              vẫn có thể chơi khách.
            </Text>
            <Text style={[s.desc, { color: colors.tick }]}>{(a.guestRuns ?? 0) + a.queuedRuns.filter(r => r.status === 'pending').length} ván khách đã giữ. Đăng ký hoặc đăng nhập để tự chuyển vào tài khoản.</Text>
            {register && (
              <TextInput
                accessibilityLabel="Tên hiển thị"
                placeholder="Tên hiển thị (tối đa 16 ký tự)"
                value={name}
                onChangeText={setName}
                maxLength={16}
                style={s.input}
              />
            )}
            {!register && <TextInput
              accessibilityLabel="Email hoặc tên đăng nhập" placeholder="Email hoặc tên đăng nhập"
              value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false}
              autoComplete="username" maxLength={254} style={s.input}
            />}
            {register && <View style={s.contact}>
              <Text style={[s.desc, { color: colors.ink, fontWeight: '700' }]}>Giữ đường về với kỷ lục của bạn 🧠</Text>
              <Text style={s.desc}>Email bắt buộc để đăng nhập dễ hơn và lấy lại mật khẩu. Nhập đúng email bạn đang dùng nhé. Tạo tài khoản xong là chơi được ngay; email không hiện công khai.</Text>
              <Text style={s.desc}>Email khôi phục (bắt buộc)</Text>
              <TextInput accessibilityLabel="Email khôi phục (bắt buộc)" placeholder="Email của bạn" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" autoCapitalize="none" autoCorrect={false} maxLength={254} style={s.input} />
            </View>}
            <TextInput
              accessibilityLabel="Mật khẩu"
              placeholder="Mật khẩu (ít nhất 8 ký tự)"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              maxLength={128}
              autoComplete={register ? "new-password" : "current-password"}
              style={s.input}
              onSubmitEditing={() =>
                !register && !busy &&
                action(() => a.authenticate(false, username, password, name))
              }
            />
            {register && <View style={s.contact}>
              <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: feedbackConsent }} onPress={() => setFeedbackConsent(!feedbackConsent)} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={s.desc}>{feedbackConsent ? '☑' : '☐'} Bạn có thể dùng email này để xin góp ý về game (tùy chọn).</Text></Pressable>
              <Text style={s.desc}>Số điện thoại xin góp ý (không bắt buộc)</Text>
              <TextInput accessibilityLabel="Số điện thoại (không bắt buộc)" placeholder="Số điện thoại của bạn" value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" autoCapitalize="none" autoCorrect={false} maxLength={40} style={s.input} />
            </View>}
            <Text style={s.desc}>
              {register ? "Chỉ tên hiển thị và kỷ lục được công khai. Tên đăng nhập được tạo tự động và hiện trong hồ sơ của bạn." : "Bạn có thể đăng nhập bằng email đã lưu hoặc tên đăng nhập. Tài khoản cũ chưa thêm email vẫn đăng nhập bằng tên đăng nhập như trước."}
            </Text>
            <Pressable
              disabled={busy || a.loading}
              style={[s.button, busy && { opacity: 0.6 }]}
              onPress={() =>
                action(() => a.authenticate(register, register ? "" : username, password, name, { email, phone, feedbackConsent }))
              }
              accessibilityRole="button"
            >
              <Text style={s.buttonText}>
                {busy
                  ? "Đang xử lý…"
                  : register
                    ? "Tạo tài khoản"
                    : "Đăng nhập"}
              </Text>
            </Pressable>
            <Pressable
              disabled={busy}
              onPress={() => {
                setRegister(!register);
                setMessage("");
              }}
              accessibilityRole="button"
            >
              <Text style={s.link}>
                {register
                  ? "Đã có tài khoản? Đăng nhập"
                  : "Chưa có tài khoản? Đăng ký"}
              </Text>
            </Pressable>
            {!register && <>
              <Pressable accessibilityRole="button" onPress={() => setForgot(!forgot)}><Text style={s.link}>Quên mật khẩu?</Text></Pressable>
              {forgot && <ForgotPasswordForm initialUsername={username} />}
            </>}
            <Text style={s.desc}>
              Ván khách có xác thực sẽ lên bảng sau khi đăng nhập. Ván thách đấu hoặc không có mạng được giữ trong hồ sơ riêng.
            </Text>
          </>
        )}
        {!a.user&&a.sessionState==='unavailable'&&!retryLogin&&<Pressable accessibilityRole="button" onPress={()=>{setRetryLogin(true);setMessage('');}}><Text style={s.link}>Đăng nhập lại</Text></Pressable>}
        {!!a.sessionError&&diagnostic&&<View>
          <Pressable accessibilityRole="button" onPress={()=>setConnectionDetails(!connectionDetails)}><Text style={s.link}>Chi tiết kết nối</Text></Pressable>
          {connectionDetails&&<Text selectable style={s.desc}>Mã kiểm tra: <Text verbatim>{diagnostic.id}</Text></Text>}
        </View>}
        <LegalLinks/>
        {!!message && (
          <Text accessibilityRole="alert" style={{ color: colors.redPen }}>
            {message}
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  content: {
    width: "100%",
    maxWidth: 540,
    alignSelf: "center",
    padding: 24,
    gap: 18,
  },
  contact: { gap: 10, padding: 16, borderRadius: 12, backgroundColor: colors.highlighter },
  title: { fontSize: 36, fontWeight: "900", color: colors.ink },
  desc: { fontSize: 15, lineHeight: 22, color: colors.inkSoft },
  input: {
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 10,
    padding: 14,
    fontSize: 18,
    color: colors.ink,
  },
  button: {
    backgroundColor: colors.ink,
    borderRadius: 10,
    padding: 16,
    alignItems: "center",
  },
  buttonText: { color: colors.paper, fontWeight: "800", fontSize: 18 },
  link: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "700",
    paddingVertical: 8,
  },
  record: {
    borderBottomWidth: 1,
    borderColor: colors.inkSoft,
    paddingVertical: 12,
    gap: 6,
  },
  label: { fontSize: 20, fontWeight: "700", color: colors.ink },
});
