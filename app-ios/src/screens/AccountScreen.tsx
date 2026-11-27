import {openFairPlayNotice} from '../safety/fairPlayNoticeControl';
import {nativeReturn} from '../native/formReturn';
import {KeyboardScroll} from '../native/KeyboardScroll';
import {useAndroidBackAction} from '../native/useAndroidBack';
import {lastConnectionDiagnostic} from '../account/connectionDiagnostics';
import {SafetySettings} from '../safety/PlayerSafety';
import {Keyboard, Platform, View, ScrollView, StyleSheet} from 'react-native';
import {HomescreenAccountEntry} from '../components/HomescreenInstall';
import {AuthPanel} from '../components/AuthPanel';
import {RegistrationComplete} from '../components/RegistrationComplete';
import {type ModeId, RULESET, MODES} from '../engine/modes';



import {formatRecord} from '../i18n/format';
import {t} from '../i18n/core';
import {Pressable, Text, TextInput} from '../i18n/ui';

import {LanguageSettings} from '../i18n/LanguageSettings';
import {useCallback, useEffect, useRef, useState} from 'react';

import {SafeAreaView} from 'react-native-safe-area-context';
import {RecoveryEmailForm} from '../components/RecoveryEmailForm';
import {useAccount} from '../account/AccountProvider';

import {formatTop} from '../engine/rating';
import {colors} from '../theme';
import {KeyboardSettings} from '../components/KeyboardSettings';
import {trackEngagement} from '../account/track';
import {LegalLinks} from '../components/LegalLinks';
import {AdsSettingsGroup} from '../monetization/RemoveAds';
import {AccountNameForm, AccountNameLink} from '../components/AccountNameEditor';
import {AnalyticsPrivacySettings} from '../components/AnalyticsPrivacy';
import {Feedback} from '../components/ResearchCard';
import {PencilSettings} from '../pencil/PencilSettings';
import {useAudioSettings} from '../audio/useAudioSettings';
import {setSoundOn} from '../audio/sounds';
import {setMusicOn} from '../audio/music';
import {NativeButton, NativeField, NativeSegment, NativeTopBar, nativeCard} from '../native/NativeChrome';

/** Màu chế độ dùng chung toàn app (quyết định P1 27/10). */
const MODE_COLOR={sprint:'#439CFF',blitz:'#F04F48',zen:'#956AFF'} as const;
export function AccountScreen({ onBack,onDeleted,onSynced,claim,initialForm }: { onBack: () => void;onDeleted:()=>void;onSynced?:()=>void;claim?:{mode:ModeId;pb:number};initialForm?:'login'|'register' }) {
  const a = useAccount();
  const cached = !a.user && a.sessionState !== 'ready' ? a.displayProfile : null;
  const retrySession = async () => {setBusy(true);setMessage('');try{await a.refresh(false);onSynced?.();}catch{/* The provider owns the single connection status. */}finally{setBusy(false);}};
  const [connectionDetails,setConnectionDetails]=useState(false);
  const diagnostic=lastConnectionDiagnostic();
  const [retryLogin,setRetryLogin]=useState(false);
  const [register, setRegister] = useState(false);
  useEffect(()=>{if(!a.user&&a.sessionState==='ready')trackEngagement('auth_flow',undefined,{action:register?'register':'login',status:'open'});},[register,a.user?.id,a.sessionState]);
  const [forgot, setForgot] = useState(false);
  // Tài khoản B (Huy chốt 28/10): hồ sơ, thành tích, cài đặt một chỗ, góp ý, khôi phục; khách chọn tạo/đăng nhập trước khi thấy form.
  const [showForm,setShowForm]=useState(true),[showNq,setShowNq]=useState(false),[showOld,setShowOld]=useState(false);
  const {sound,music}=useAudioSettings();

  const [postRegister,setPostRegister]=useState(false);
  const [deleting,setDeleting]=useState(false),[deletePassword,setDeletePassword]=useState(''),[deleteConfirmed,setDeleteConfirmed]=useState(false);
  const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
  const authenticating=useRef(false),scroll=useRef<ScrollView>(null);
  const [renaming,setRenaming]=useState(false);
  const [authFeedback,setAuthFeedback]=useState<{kind:'error'|'success';message:string}|null>(null);
  useEffect(()=>{if(!a.user||!authenticating.current)return;authenticating.current=false;Keyboard.dismiss();setPostRegister(register);scroll.current?.scrollTo({y:0,animated:false});setAuthFeedback({kind:'success',message:register?'Tạo tài khoản thành công':'Đăng nhập thành công'});},[a.user,register]);
  useEffect(()=>{if(authFeedback?.kind!=='success')return;const timer=setTimeout(()=>setAuthFeedback(null),4000);return()=>clearTimeout(timer);},[authFeedback]);
  const action = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    setAuthFeedback(null);
    try {
      await fn();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Không thể kết nối.");
    } finally {
      setBusy(false);
    }
  };
  const back = onBack;
  useAndroidBackAction(back);
  const formScroll = useRef<ScrollView>(null);
  // Cài đặt gom một chỗ cho cả khách và tài khoản: âm, bàn phím, Apple Pencil (iPad), ngôn ngữ, chặn; góp ý ngay dưới.
  const settingsBlock=<>
    <AdsSettingsGroup groupStyle={s.group}/>
    <Text style={s.group}>CÀI ĐẶT</Text>
    <View style={[s.card,s.section]}>
      <Pressable accessibilityRole="switch" accessibilityState={{checked:sound}} accessibilityLabel="Âm thanh" onPress={()=>{void setSoundOn(!sound);}} style={s.setting}><Text style={s.settingText}>Âm thanh</Text><Text style={s.settingValue}>{sound?'Bật':'Tắt'}</Text></Pressable>
      <Pressable accessibilityRole="switch" accessibilityState={{checked:music}} accessibilityLabel="Nhạc" onPress={()=>{void setMusicOn(!music);}} style={s.setting}><Text style={s.settingText}>Nhạc</Text><Text style={s.settingValue}>{music?'Bật':'Tắt'}</Text></Pressable>
      <KeyboardSettings origin="account" />
      <PencilSettings/>
      <LanguageSettings /><SafetySettings/>{!!a.user&&!!a.fairPlay?.cases.length&&<Pressable accessibilityRole="button" onPress={openFairPlayNotice} style={{minHeight:44,justifyContent:'center',paddingVertical:8}}><Text style={{fontSize:16,textDecorationLine:'underline',color:colors.ink}}>Thông báo về tài khoản</Text></Pressable>}
      <AnalyticsPrivacySettings/>
    </View>
    <Text style={s.group}>GÓP Ý</Text>
    <Feedback/>
  </>;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }}>
      <KeyboardScroll
        ref={formScroll}
        bottomOffset={120}
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
      >
        <NativeTopBar title="Tài khoản" backLabel={!a.user&&showForm?'Quay lại':'Về chơi game'} onBack={back}/>
        {!a.user && <Text  style={s.title}>
          {cached && !retryLogin ? `Chào ${cached.user.name}!`
            : a.sessionState !== "ready" && !retryLogin
              ? t("Tài khoản")
              : !showForm ? 'Bạn đang chơi khách'
              : "Giữ kỷ lục của bạn"}
        </Text>}
        {!!a.user && !!a.sessionError && <Text accessibilityLiveRegion="polite" style={s.desc}>{a.sessionError}</Text>}
        {a.user&&postRegister ? <RegistrationComplete claim={claim} onContinue={onBack}/> : a.user ? (
          <>
            {renaming?<View style={[s.card,s.profileEdit]}>
              <View style={s.profileTop}>
                <View style={s.avatar}><Text verbatim style={s.avatarText}>{a.user.name.trim().slice(0,1).toUpperCase()||'?'}</Text></View>
                <View style={{flex:1,minWidth:0}}><Text verbatim numberOfLines={1} style={s.profileName}>{a.user.name}</Text><Text style={s.desc}>@<Text verbatim>{a.user.username}</Text></Text></View>
              </View>
              <AccountNameForm name={a.user.name} onRename={a.renameAccount} onClose={()=>setRenaming(false)} onSaved={message=>setAuthFeedback({kind:'success',message})}/>
            </View>:<View style={[s.card,s.profile]}>
              <View style={s.avatar}><Text verbatim style={s.avatarText}>{a.user.name.trim().slice(0,1).toUpperCase()||'?'}</Text></View>
              <View style={{flex:1,minWidth:0}}><Text verbatim numberOfLines={1} style={s.profileName}>{a.user.name}</Text><Text style={s.desc}>@<Text verbatim>{a.user.username}</Text></Text>
                <AccountNameLink availableAt={a.nameChangeAvailableAt} onOpen={()=>setRenaming(true)}/></View>
              <Pressable accessibilityRole="button" accessibilityState={{expanded:showNq}} accessibilityLabel="NQ (Chỉ số Nhẩm)" onPress={()=>setShowNq(!showNq)} style={s.nqChip}><Text style={s.nqValue}>{a.rating?a.rating.nq:'—'}</Text><Text style={s.nqLabel}>NQ ›</Text></Pressable>
            </View>}
            {showNq&&<View style={[s.card,s.section]}>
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
            </View>}
            <Text style={s.group}>THÀNH TÍCH</Text>
            <View style={[s.card,s.list]}>
            {(["sprint", "blitz", "zen"] as const).map((mode) => {
              const b = a.records.find((r) => r.mode === mode);
              const queued = a.queuedRuns.filter(r=>r.userId===a.user?.id && r.status==='pending' && r.ranked && r.result.mode===mode && (mode!=='zen'||r.result.rules===RULESET.zen));
              const values = [...(b?[b.value]:[]),...queued.map(r=>mode==='sprint'?r.result.durationMs:r.result.score)];
              const value = values.length ? mode==='sprint'?Math.min(...values):Math.max(...values) : undefined;
              return (
                <View key={mode} style={s.item}>
                  <View style={[s.dot,{backgroundColor:MODE_COLOR[mode]}]}/>
                  <View style={{flex:1,minWidth:0}}>
                    <Text style={s.itemName}>{MODES[mode].name}</Text>
                    <Text style={s.small}>{mode==='sprint'?'Bậc 1 · ':''}{b?.plays || 0} lượt đã lưu{queued.length ? ` · ${queued.length} ván chờ đồng bộ` : ""}</Text>
                  </View>
                  <Text style={s.itemValue}>
                    {value!==undefined
                      ? formatRecord(mode, value) +
                        (mode === "sprint" ? "" : " điểm")
                      : "Chưa có kỷ lục"}
                  </Text>
                </View>
              );
            })}
              <Text style={s.small}>Nước Rút bậc 2–5 được lưu trong tiến trình ở màn chính; mục này chỉ tính bậc 1.</Text>
              <View style={s.syncRow}>
                <View style={{flex:1,gap:2}}>
                  {!!a.syncMessage && <Text accessibilityLiveRegion="polite" style={[s.small, { color: colors.tick }]}>{a.syncMessage}</Text>}
                  {a.queuedRuns.filter(r => r.status !== 'guest').map(row => <Text key={row.id} accessibilityLiveRegion="polite" style={[s.small, row.status === 'rejected' && { color: colors.redPen }]}>{MODES[row.result.mode].name}: {row.status === 'rejected' ? row.reason : 'Đang chờ đồng bộ'} · nhật ký giữ trên máy</Text>)}
                  {!a.sessionError && <Text style={s.small}>{a.error || "Thành tích được tự động lưu sau mỗi ván."}</Text>}
                </View>
                <Pressable disabled={busy} onPress={retrySession} accessibilityRole="button" style={s.syncButton}>
                  <Text style={s.syncText}>{busy ? "Đang xử lý…" : "Đồng bộ"}</Text>
                </Pressable>
              </View>
            </View>
            {((a.practiceRecords ?? []).length > 0 || (a.archivedRecords ?? []).length > 0) && <Pressable accessibilityRole="button" accessibilityState={{expanded:showOld}} onPress={()=>setShowOld(!showOld)} style={s.quiet}><Text style={s.quietText}>Hồ sơ riêng & phiên bản cũ {showOld?'−':'+'}</Text></Pressable>}
            {showOld&&<View style={{gap:6}}>
            {(a.practiceRecords ?? []).map(b => (
              <View key={`practice:${b.mode}`} style={s.record}>
                <Text style={s.itemName}>{MODES[b.mode].name} · Hồ sơ riêng</Text>
                <Text style={s.small}>{formatRecord(b.mode, b.value)}{b.mode === 'sprint' ? '' : ' điểm'} · {b.plays} ván thách đấu / không có mạng · không xếp hạng</Text>
              </View>
            ))}
            {(a.archivedRecords ?? []).length > 0 && <Text style={s.itemName}>Chi tiết phiên bản cũ</Text>}
            {(a.archivedRecords ?? []).map(b => <Text key={`${b.mode}:${b.rules}:${b.ranked}`} style={s.small}>{MODES[b.mode].name} · {b.rules}: {formatRecord(b.mode, b.value)}{b.mode === 'sprint' ? '' : ' điểm'} · {b.plays} ván</Text>)}
            </View>}
            {settingsBlock}
            <Text style={s.group}>KHÔI PHỤC</Text>
            <View style={[s.card,s.section]}><RecoveryEmailForm /></View>
            <View style={s.footRow}>
            <Pressable
              disabled={busy}
              onPress={() => action(a.logout)}
              accessibilityRole="button" style={s.footButton}
            >
              <Text style={s.footText}>Đăng xuất</Text>
            </Pressable>
            <Text style={s.footText}>·</Text>
            <Pressable disabled={busy} accessibilityRole="button" style={s.footButton} onPress={()=>{setDeleting(!deleting);setDeletePassword('');setDeleteConfirmed(false);setMessage('');}}>
              <Text style={[s.footText,{color:colors.redPen}]}>Xóa tài khoản</Text>
            </Pressable>
            </View>
            {deleting&&<View style={s.contact}>
              <Text style={s.label}>Xóa vĩnh viễn tài khoản?</Text>
              <Text style={s.desc}>Tài khoản, email, thông tin liên hệ, kỷ lục, NQ, tiến trình Nước Rút và dữ liệu phân tích gắn với tài khoản sẽ bị xóa. Lịch sử trận của đối thủ còn kết quả nhưng ẩn danh tính của bạn. Không thể hoàn tác.</Text>
              <TextInput {...nativeReturn('done',()=>Keyboard.dismiss())} accessibilityLabel="Mật khẩu xác nhận xóa tài khoản" placeholder="Mật khẩu hiện tại" value={deletePassword} onChangeText={setDeletePassword} secureTextEntry autoCapitalize="none" autoCorrect={false} autoComplete="current-password" maxLength={128} style={s.input}/>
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
        </> : <View style={[nativeCard,s.form]}><AuthPanel renderFormSwitch={Platform.OS!=='web'?(value,disabled,onChange)=><NativeSegment value={value} disabled={disabled} onChange={onChange} options={[["login","Đăng nhập"],["register","Tạo tài khoản"]]}/>:undefined} initialForm={initialForm} onAuthStart={registration=>{authenticating.current=true;setRegister(registration);}} onAuthEnd={()=>{authenticating.current=false;}} onContinue={onBack} onNavigate={()=>formScroll.current?.scrollTo({y:0,animated:false})} onErrorLayout={()=>formScroll.current?.scrollTo({y:0,animated:false})}/></View>}
        {!a.user&&settingsBlock}
        {!a.user&&a.sessionState==='unavailable'&&!retryLogin&&<Pressable accessibilityRole="button" onPress={()=>{setRetryLogin(true);setMessage('');}}><Text style={s.link}>Đăng nhập lại</Text></Pressable>}
        {!!a.sessionError&&diagnostic&&<View>
          <Pressable accessibilityRole="button" onPress={()=>setConnectionDetails(!connectionDetails)}><Text style={s.link}>Chi tiết kết nối</Text></Pressable>
          {connectionDetails&&<Text selectable style={s.desc}>Mã kiểm tra: <Text verbatim>{diagnostic.id}</Text></Text>}
        </View>}
        <LegalLinks/>
        {!!message && !(showForm&&!a.user) && (
          <Text accessibilityRole="alert" style={{ color: colors.redPen }}>
            {message}
          </Text>
        )}
      </KeyboardScroll>
      {!postRegister&&authFeedback?.kind === 'success' && <View pointerEvents="none" style={s.successNoticePosition}>
        <View style={s.successNotice}>
          <Text accessibilityLiveRegion="polite" style={s.successNoticeText}>{authFeedback.message}</Text>
        </View>
      </View>}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  authError: { fontSize: 15, lineHeight: 22, color: colors.redPen },
  successNoticePosition: { position: 'absolute', top: 16, left: 16, right: 16, alignItems: 'center' },
  successNotice: { width: '100%', maxWidth: 440, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.tick, backgroundColor: colors.paper },
  successNoticeText: { fontSize: 16, lineHeight: 22, fontWeight: '700', color: colors.tick },
  content: {
    width: "100%",
    maxWidth: 540,
    alignSelf: "center",
    padding: 24,
    gap: 18,
  },
  contact: { gap: 10, padding: 16, borderRadius: 12, backgroundColor: colors.highlighter },
  bar:{flexDirection:'row',alignItems:'center',minHeight:44,marginBottom:-6},back:{minHeight:44,justifyContent:'center',zIndex:1},backText:{fontSize:15,fontWeight:'700',color:colors.ink},barTitle:{position:'absolute',left:0,right:0,textAlign:'center',fontSize:15,fontWeight:'800',color:colors.ink},
  card:{borderWidth:1.5,borderColor:colors.ink,borderRadius:16,backgroundColor:colors.key,shadowColor:colors.ink,shadowOffset:{width:3,height:3},shadowOpacity:1,shadowRadius:0},
  profile:{flexDirection:'row',alignItems:'center',gap:12,padding:14},profileEdit:{gap:12,padding:14},profileTop:{flexDirection:'row',alignItems:'center',gap:12},avatar:{width:52,height:52,borderRadius:26,borderWidth:1.5,borderColor:colors.ink,backgroundColor:colors.highlighter,alignItems:'center',justifyContent:'center'},avatarText:{fontSize:22,fontWeight:'900',color:colors.ink},profileName:{fontSize:20,fontWeight:'900',color:colors.ink},
  nqChip:{minHeight:44,minWidth:56,alignItems:'center',justifyContent:'center',paddingHorizontal:10,borderRadius:12,borderWidth:1,borderColor:colors.gridMajor,backgroundColor:colors.paper},nqValue:{fontSize:20,fontWeight:'900',color:colors.ink},nqLabel:{fontSize:10,fontWeight:'800',color:colors.inkSoft},
  group:{fontSize:12,fontWeight:'800',letterSpacing:.7,color:colors.inkSoft,marginBottom:-8},section:{padding:14,gap:8},list:{overflow:'hidden'},
  item:{flexDirection:'row',alignItems:'center',gap:10,minHeight:56,paddingHorizontal:14,paddingVertical:8,borderBottomWidth:1,borderColor:colors.gridMajor},dot:{width:10,height:10,borderRadius:5},itemName:{fontSize:16,fontWeight:'700',color:colors.ink},itemValue:{fontSize:17,fontWeight:'900',color:colors.ink},small:{fontSize:12,lineHeight:17,color:colors.inkSoft},
  syncRow:{flexDirection:'row',alignItems:'center',gap:10,paddingHorizontal:14,paddingVertical:8,backgroundColor:colors.paper},syncButton:{minHeight:40,justifyContent:'center',paddingHorizontal:6},syncText:{fontSize:13,fontWeight:'800',color:colors.ink,textDecorationLine:'underline'},
  quiet:{minHeight:40,alignItems:'center',justifyContent:'center'},quietText:{fontSize:13,fontWeight:'700',color:colors.inkSoft},
  setting:{minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderColor:colors.gridMajor},settingText:{fontSize:16,fontWeight:'600',color:colors.ink},settingValue:{fontSize:15,color:colors.inkSoft},
  guest:{padding:16,gap:12},primary:{minHeight:52,borderRadius:14,borderWidth:1.5,borderColor:colors.ink,backgroundColor:colors.highlighter,alignItems:'center',justifyContent:'center',shadowColor:colors.ink,shadowOffset:{width:0,height:3},shadowOpacity:1,shadowRadius:0},light:{backgroundColor:colors.key},primaryText:{fontSize:17,fontWeight:'800',color:colors.ink},
  footRow:{flexDirection:'row',justifyContent:'center',alignItems:'center',gap:4},footButton:{minHeight:44,justifyContent:'center',paddingHorizontal:8},footText:{fontSize:14,fontWeight:'700',color:colors.inkSoft},
  title: { fontSize: 30, lineHeight: 36, fontWeight: "900", color: colors.ink, letterSpacing: -0.8 },
  form:{padding:16,gap:14},check:{flexDirection:'row',alignItems:'center',gap:12,minHeight:44},box:{width:24,height:24,borderRadius:7,borderWidth:1.5,borderColor:colors.ink,alignItems:'center',justifyContent:'center',backgroundColor:colors.key},boxOn:{backgroundColor:colors.highlighter},boxMark:{fontSize:15,fontWeight:'900',color:colors.ink},error:{fontSize:14,lineHeight:20,fontWeight:'600',color:colors.redPen},
  desc: { fontSize: 15, lineHeight: 22, color: colors.inkSoft },
  input: {
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 10,
    padding: 14,
    fontSize: 18,
    color: colors.ink,
  },
  // Cùng vật liệu với NativeButton: nút vàng viền mực có đế.
  button: { minHeight: 52, borderRadius: 14, borderWidth: 1.5, borderColor: colors.ink, backgroundColor: colors.highlighter, alignItems: "center", justifyContent: "center", padding: 14, shadowColor: colors.ink, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 1, shadowRadius: 0 },
  buttonText: { color: colors.ink, fontWeight: "800", fontSize: 17 },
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
