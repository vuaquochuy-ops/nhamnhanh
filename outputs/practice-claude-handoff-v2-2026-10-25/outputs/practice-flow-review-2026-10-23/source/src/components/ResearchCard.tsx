import { Pressable, View } from 'react-native';
import {t} from '../i18n/core';
import { Pressable as CopyPressable, Text, TextInput, View as CopyView } from '../i18n/ui';
import {acquireSurveyOverlay,releaseSurveyOverlay} from './surveyOverlay';
import { useEffect, useRef, useState } from 'react';
import { AppState, Dimensions, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../account/api';
import { useAccount } from '../account/AccountProvider';
import { flushTracking, trackingSession, visitorId } from '../account/track';
import { AGES, MOTIVES } from '../engine/research';
import { FEEDBACK_SURVEY_VERSION, SURVEY_DIMENSIONS, SurveyAnswers, SurveyState } from '../engine/survey';
import { MODES } from '../engine/modes';
import { SurveyDolphin } from './SurveyDolphin';
import { colors } from '../theme';
// Gửi/đóng ở một nơi ẩn lời mời tự động; nút góp ý chủ động vẫn luôn có.
const surveyChanges = new Set<(completed?: boolean) => void>();
const notifySurvey = (completed?: boolean) => surveyChanges.forEach(listener => listener(completed));
async function survey(action: string, extra = {}) {
  return api<SurveyState & { ok?: boolean; visible?: boolean; completed?: boolean }>('research/survey', { visitor: await visitorId(), session: trackingSession(), version: FEEDBACK_SURVEY_VERSION, action, ...extra });
}
/** Lời mời nằm trên nút chơi lại; chỉ tính lượt thấy khi thật sự nằm trên màn hình. */
export function SurveyA({ mode, manual = false, delayMs = 3200 }: { mode?: string; manual?: boolean; delayMs?: number }) {
  const [lastMode, setLastMode] = useState<string | null>(null);
  const [eligible, setEligible] = useState(false), [seen, setSeen] = useState(false);
  const [completed, setCompleted] = useState(false), [shortForm, setShortForm] = useState(false);
  const revision = useRef(0);
  const [profile, setProfile] = useState<SurveyState['profile']>({ age: null, motive: null });
  const [open, setOpen] = useState(false), [thanks, setThanks] = useState(false);
  const [answers, setAnswers] = useState<SurveyAnswers>({}), [note, setNote] = useState('');
  const [age, setAge] = useState(''), [motive, setMotive] = useState(''), [busy, setBusy] = useState(false), [message, setMessage] = useState('');
  const ref = useRef<View>(null), marking = useRef(false), pending = useRef(false), alive = useRef(true);
  const scroll = useRef<ScrollView>(null);
  const responseId = useRef<string | null>(null), responseSession = useRef<string | null>(null), opened = useRef(false), wantsOpen = useRef(false);
  const context = () => ({ mode, manual, responseId: responseId.current, session: responseSession.current ?? trackingSession() });
  const overlay=useRef(Symbol('survey-a'));
  useEffect(()=>()=>releaseSurveyOverlay(overlay.current),[]);
  const insets = useSafeAreaInsets();
  const hasProfileStep = !profile.age || !profile.motive;
  const hasAnswer = shortForm ? !!note.trim() : Object.keys(answers).length > 0 || !!note.trim() || !!age || !!motive;
  useEffect(() => {
    const changed = (done?: boolean) => { revision.current++; setEligible(false); if (done) setCompleted(true); };
    surveyChanges.add(changed);
    return () => { surveyChanges.delete(changed); };
  }, []);
  useEffect(() => {
    alive.current = true;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const check = async () => {
      const token = revision.current;
      try {
        await flushTracking();
        const out = await survey('eligibility');
        // Khi web được deploy trước server, chờ phản hồi A2 thay vì làm hỏng màn kết quả.
        if (!out.profile || typeof out.available !== 'boolean') throw new Error('Server đang cập nhật khảo sát.');
        if (active && token === revision.current) { setEligible(out.eligible); setCompleted(out.completed === true); setProfile(out.profile); setLastMode(out.mode ?? null); }
      } catch { if (active) timer = setTimeout(() => void check(), 5000); }
    };
    timer = setTimeout(() => void check(), manual ? 0 : delayMs);
    return () => { active = false; alive.current = false; clearTimeout(timer); };
  }, [manual, delayMs]);
  useEffect(() => {
    if (manual || !eligible || seen) return;
    let mounted = true;
    const check = () => {
      if ((Platform.OS === 'web' && typeof document !== 'undefined' && document.hidden) || AppState.currentState === 'background') return;
      ref.current?.measureInWindow((_x, y, _w, h) => {
        if (!mounted || marking.current || h <= 0 || y < 0 || y + Math.min(h, 80) > Dimensions.get('window').height) return;
        marking.current = true;
        void survey('seen', { mode }).then(out => { if (mounted) { setSeen(!!out.visible); setEligible(!!out.visible); } }).catch(() => {}).finally(() => { marking.current = false; });
      });
    };
    const timer = setInterval(check, 700); check();
    return () => { mounted = false; clearInterval(timer); };
  }, [eligible, seen, manual, mode]);
  const start = async () => {
    if (pending.current || !acquireSurveyOverlay(overlay.current)) return;
    if (thanks) { setThanks(false); setAnswers({}); setNote(''); setAge(''); setMotive(''); responseId.current = null; opened.current = false; }
    responseId.current ??= Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    responseSession.current ??= trackingSession();
    wantsOpen.current = true;
    pending.current = true; setBusy(true); setMessage('');
    try {
      await flushTracking();
      if (!alive.current || !wantsOpen.current) return;
      if (manual) {
        // Recheck on tap: A may have just been completed in another screen/device.
        const state = await survey('eligibility');
        if (!alive.current || !wantsOpen.current) return;
        setCompleted(state.completed === true); setShortForm(state.completed === true);
        setProfile(state.profile ?? profile); setLastMode(state.mode ?? null);
      } else {
        const marked = await survey('seen', context());
        if (!marked.visible) { wantsOpen.current=false; setEligible(false); return; }
        setSeen(true);
      }
      const out = await survey('open', context());
      if (out.completed) { wantsOpen.current=false; setEligible(false); return; }
      opened.current = true;
      if (alive.current && wantsOpen.current) { setOpen(true); scroll.current?.scrollTo({ y: 0, animated: false }); }
    } catch { if (!manual) { wantsOpen.current=false; releaseSurveyOverlay(overlay.current); } if (alive.current && wantsOpen.current) { setShortForm(completed); setOpen(true); setMessage('Chưa kết nối được. Bạn có thể giữ câu trả lời rồi thử gửi lại, hoặc tiếp tục chơi.'); } }
    finally { pending.current = false; if (!wantsOpen.current) releaseSurveyOverlay(overlay.current); if (alive.current) setBusy(false); }
  };
  const dismiss = () => {
    releaseSurveyOverlay(overlay.current); wantsOpen.current = false; setOpen(false); setEligible(false); setMessage(''); notifySurvey();
    if (!thanks && (opened.current || !manual)) void (async () => {
      if (!manual && !seen) await survey('seen', context());
      await survey('skip', context());
    })().catch(() => {});
  };
  const send = async () => {
    if (!alive.current || pending.current || !hasAnswer) return;
    pending.current = true; setBusy(true); setMessage('');
    try {
      if (!opened.current) { await survey('open', context()); opened.current = true; }
      if (!alive.current) return;
      const out = await survey('submit', { ...context(), answers: shortForm ? {} : answers, note, age: shortForm ? '' : age, motive: shortForm ? '' : motive });
      if (!out.ok && !out.completed) throw new Error('Chưa gửi được.');
      if (!alive.current) return;
      notifySurvey(true);
      if (alive.current) { setThanks(true); setEligible(false); setProfile(p => ({ age: age || p.age, motive: motive || p.motive })); responseSession.current = null; }
    } catch { if (alive.current) setMessage('Chưa gửi được. Câu trả lời vẫn còn ở đây; bạn có thể thử lại hoặc tiếp tục chơi.'); }
    finally { pending.current = false; if (!wantsOpen.current) releaseSurveyOverlay(overlay.current); if (alive.current) setBusy(false); }
  };
  const contextMode = mode ?? lastMode;
  const modeName = contextMode && contextMode in MODES ? MODES[contextMode as keyof typeof MODES].name : contextMode === 'versus' ? '1v1' : contextMode === 'group' ? 'Đua nhóm' : null;
  if (!open && !manual && !eligible) return null;
  return <>
    {manual ? <CopyPressable accessibilityRole="button" accessibilityLabel={completed ? 'Góp ý thêm cho mình nhé' : 'Cho tôi sin góp ý!'} onPress={() => void start()} disabled={busy} style={[styles.manual, busy && styles.disabled]}><SurveyDolphin /><View style={styles.inviteCopy}><Text style={styles.inviteTitle}>{completed ? 'Góp ý thêm cho mình nhé' : 'Cho tôi sin góp ý!'}</Text><Text style={[styles.inviteHint, completed && styles.followUpHint]}>{completed ? 'Bạn có góp ý gì hay muốn cải tiến gì, cho mình xin nhé.' : '4 câu bấm chọn + một lời nhắn 🐬'}</Text><Text style={styles.manualAction}>{busy ? 'Đang mở…' : completed ? 'Viết góp ý →' : 'Bấm đây, chê cũng được →'}</Text></View></CopyPressable> : eligible && <View ref={ref} style={styles.invite}>
      <SurveyDolphin />
      <View style={styles.inviteCopy}>
        <Text style={styles.inviteTitle}>Cho tôi sin góp ý!</Text>
        <Text style={styles.inviteHint}>4 câu bấm chọn · bạn cứ nói thật nhé.</Text>
        <Pressable accessibilityRole="button" onPress={() => void start()} disabled={busy} style={styles.inviteButton}><Text style={styles.inviteButtonText}>{busy ? 'Đang mở…' : 'Góp ý cho cá heo'}</Text></Pressable>
      </View>
      <CopyPressable accessibilityRole="button" accessibilityLabel="Ẩn lời mời khảo sát" onPress={dismiss} style={styles.closeInvite}><Text style={styles.closeText}>×</Text></CopyPressable>
    </View>}
    {!open && !!message && <Text accessibilityRole="alert" style={styles.hint}>{message}</Text>}
    <Modal visible={open} transparent animationType="fade" onRequestClose={dismiss}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <View accessibilityViewIsModal style={[styles.sheet, shortForm && styles.shortSheet, { paddingTop: Math.max(12, insets.top), paddingBottom: Math.max(8, insets.bottom) }]}>
          <View style={styles.sheetHead}><Text style={[styles.progressLabel, styles.sheetTitle]}>{thanks ? 'Cảm ơn bạn!' : shortForm ? 'Góp ý thêm cho mình nhé' : 'Cho tôi sin góp ý! 🐬'}</Text><CopyPressable accessibilityRole="button" accessibilityLabel="Đóng khảo sát và tiếp tục chơi" onPress={dismiss} style={styles.close}><Text style={styles.closeText}>×</Text></CopyPressable></View>
          <ScrollView ref={scroll} style={[styles.formScroll, shortForm && styles.shortScroll]} contentContainerStyle={styles.formBody} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
            {thanks ? <View style={[styles.thanks, shortForm && styles.shortThanks]}><SurveyDolphin /><Text style={styles.formTitle}>{shortForm ? 'Mình nhận được rồi!' : 'Nhận được rồi!'}</Text><Text style={styles.hint}>{shortForm ? 'Cảm ơn bạn đã giúp Nhẩm Nhanh tốt hơn.' : 'Cảm ơn bạn. Tớ sẽ đọc từng ý kiến 🐬'}</Text></View> : shortForm ? <View style={styles.shortBody}>
              <SurveyDolphin />
              <Text style={styles.shortPrompt}>Bạn có góp ý gì hay muốn cải tiến gì, cho mình xin nhé.</Text>
              <Text style={styles.noteLabel}>Lời nhắn của bạn</Text>
              <TextInput accessibilityLabel="Lời nhắn của bạn" multiline editable={!busy} maxLength={1000} value={note} onChangeText={setNote} placeholder="Điều bạn thích, chỗ chưa ổn, hoặc tính năng bạn muốn có…" placeholderTextColor={colors.inkSoft} style={styles.input} />
              <Text style={styles.hint}>Một câu cũng được. Chê hay đề xuất đều được nhé.</Text>
            </View> : <>
              <Text style={styles.hint}>{modeName ? `Bạn đang góp ý về ${t(modeName)}.` : 'Chọn câu bạn muốn trả lời, không cần làm hết.'}</Text>
              {SURVEY_DIMENSIONS.map((dimension, index) => <View key={dimension.key} style={styles.questionCard}>
                <Text style={styles.number}>{index + 1}/4 · {dimension.name}</Text><Text accessibilityRole="header" style={styles.questionTitle}>{dimension.question}</Text>
                <CopyView accessibilityRole="radiogroup" accessibilityLabel={dimension.question} style={styles.choices}>{dimension.choices.map((label, i) => <Choice compact disabled={busy} key={label} label={label} selected={answers[dimension.key] === i + 1} onPress={() => setAnswers(v => { const next = { ...v }; if (next[dimension.key] === i + 1) delete next[dimension.key]; else next[dimension.key] = i + 1; return next; })} />)}</CopyView>
              </View>)}
              <View style={styles.questionCard}><Text style={styles.number}>Một lời nhắn · không bắt buộc</Text><Text accessibilityRole="header" style={styles.questionTitle}>Nếu chỉ thay đổi một điều để game cuốn hơn, bạn muốn đổi gì?</Text>
                <TextInput accessibilityLabel="Góp ý để game cuốn hơn" multiline editable={!busy} maxLength={1000} value={note} onChangeText={setNote} placeholder="Một câu cũng được. Chê hay đề xuất đều được nhé." placeholderTextColor={colors.inkSoft} style={styles.input} />
              </View>
              {hasProfileStep && <View style={styles.questionCard}>
                <Text accessibilityRole="header" style={styles.formTitle}>Cho tớ biết thêm chút nhé?</Text>
                <Text style={styles.hint}>Hai câu này cũng tự nguyện. Câu trả lời được nối với lịch sử chơi để cải thiện game.</Text>
                {!profile.age && <><Text style={styles.question}>Bạn thuộc nhóm tuổi nào?</Text><View accessibilityRole="radiogroup" style={styles.choices}>{AGES.map(([id, label]) => <Choice disabled={busy} key={id} label={label} selected={age === id} onPress={() => setAge(age === id ? '' : id)} />)}</View></>}
                {!profile.motive && <><Text style={styles.question}>Lý do chính khiến bạn thử game này?</Text><View accessibilityRole="radiogroup" style={styles.options}>{MOTIVES.map(([id, label]) => <Choice disabled={busy} key={id} label={label} selected={motive === id} onPress={() => setMotive(motive === id ? '' : id)} />)}</View></>}
              </View>}
            </>}
          </ScrollView>
          <View style={styles.formFooter}>
            {!!message && <Text accessibilityRole="alert" style={styles.hint}>{message}</Text>}
            {thanks ? <Pressable accessibilityRole="button" style={styles.send} onPress={dismiss}><Text style={styles.sendText}>Tiếp tục chơi</Text></Pressable> : <>
              <Pressable accessibilityRole="button" disabled={busy || !hasAnswer} onPress={() => void send()} style={[styles.send, (busy || !hasAnswer) && styles.disabled]}><Text style={styles.sendText}>{busy ? 'Đang gửi…' : shortForm ? 'Gửi góp ý 🐬' : 'Gửi góp ý cho cá heo 🐬'}</Text></Pressable>
              {shortForm ? <Pressable accessibilityRole="button" onPress={dismiss} style={styles.later}><Text style={styles.hint}>Để sau, chơi tiếp</Text></Pressable> : <Text style={styles.voluntary}>Mọi câu đều có thể bỏ qua · Khách cũng trả lời được</Text>}
            </>}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  </>;
}
function Choice({ label, selected, onPress, disabled = false, compact = false }: { label: string; selected: boolean; onPress: () => void; disabled?: boolean; compact?: boolean }) {
  return <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected, disabled }} disabled={disabled} onPress={onPress} style={[styles.option, compact && styles.compact, selected && styles.selected]}><Text style={styles.label}>{selected ? '● ' : '○ '}{label}</Text></Pressable>;
}
/** Hoàn thành A rồi thì chỉ xin lời nhắn; đổi tài khoản không mang theo bản nháp. */
export function Feedback({ mode }: { mode?: string }) { const { user } = useAccount(); return <SurveyA key={user?.id ?? 'guest'} mode={mode} manual />; }
const styles = StyleSheet.create({
  hint: { fontSize: 13, lineHeight: 19, color: colors.inkSoft }, question: { fontSize: 16, fontWeight: '700', color: colors.ink, marginTop: 8 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, options: { gap: 10 },
  option: { borderWidth: 1, borderColor: colors.gridMajor, borderRadius: 9, padding: 12, minHeight: 44, justifyContent: 'center' },
  selected: { backgroundColor: colors.highlighter, borderColor: colors.ink }, label: { fontSize: 14, lineHeight: 20, color: colors.ink },
  send: { minHeight: 48, backgroundColor: colors.ink, padding: 14, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, sendText: { color: colors.paper, fontWeight: '700', fontSize: 16 },
  input: { minHeight: 140, borderWidth: 1, borderColor: colors.ink, padding: 12, borderRadius: 8, color: colors.ink, fontSize: 16, textAlignVertical: 'top', backgroundColor: colors.key },
  manual: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 12, padding: 12, borderWidth: 2, borderColor: colors.ink, borderRadius: 16, backgroundColor: colors.highlighter, boxShadow: '3px 4px 0 #1C2A4A' },
  invite: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.highlighter, borderWidth: 2, borderColor: colors.ink, borderRadius: 14, padding: 10, paddingRight: 32, marginBottom: 10 },
  inviteCopy: { flex: 1, minWidth: 0, gap: 4 }, inviteTitle: { color: colors.ink, fontSize: 20, lineHeight: 25, fontWeight: '800' }, inviteHint: { fontSize: 12, lineHeight: 16, color: colors.inkSoft },
  inviteButton: { minHeight: 44, alignSelf: 'flex-start', paddingHorizontal: 14, justifyContent: 'center', borderWidth: 1.5, borderColor: colors.ink, borderRadius: 9, backgroundColor: colors.highlighter }, inviteButtonText: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  closeInvite: { position: 'absolute', right: 0, top: 0, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }, closeText: { color: colors.inkSoft, fontSize: 28 },
  backdrop: { flex: 1, backgroundColor: '#1C2A4A70', alignItems: 'center', justifyContent: 'flex-end' },
  sheet: { width: '100%', maxWidth: 520, height: '94%', backgroundColor: colors.paper, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  shortSheet: { height: 'auto', maxHeight: '90%' }, shortScroll: { flexGrow: 0, flexShrink: 1, flexBasis: 'auto' },
  shortBody: { gap: 12 }, shortPrompt: { fontSize: 16, lineHeight: 25, color: colors.ink }, noteLabel: { fontSize: 14, fontWeight: '700', color: colors.ink },
  sheetTitle: { flex: 1 }, later: { minHeight: 44, alignItems: 'center', justifyContent: 'center' }, shortThanks: { paddingTop: 12, paddingBottom: 16 },
  followUpHint: { fontSize: 14, lineHeight: 21 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 20, paddingRight: 8 }, progressLabel: { fontSize: 17, fontWeight: '800', color: colors.ink }, close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  formScroll: { flex: 1, minHeight: 0 }, formBody: { padding: 16, gap: 16 }, formTitle: { fontSize: 24, lineHeight: 31, fontWeight: '800', color: colors.ink },
  formFooter: { paddingHorizontal: 20, paddingTop: 10, gap: 6, borderTopWidth: 1, borderColor: colors.gridMajor },
  voluntary: { color: colors.inkSoft, fontSize: 11, lineHeight: 16, textAlign: 'center' }, disabled: { opacity: 0.45 },
  compact: { flexBasis: '46%', flexGrow: 1 }, manualAction: { fontSize: 13, fontWeight: '800', color: colors.ink, marginTop: 4 },
  questionCard: { gap: 10, borderWidth: 1, borderColor: colors.gridMajor, borderRadius: 12, backgroundColor: colors.key, padding: 12 }, number: { fontSize: 12, fontWeight: '800', color: colors.inkSoft }, questionTitle: { fontSize: 18, lineHeight: 25, fontWeight: '700', color: colors.ink },
  thanks: { alignItems: 'center', gap: 16, paddingTop: 40 },
});
