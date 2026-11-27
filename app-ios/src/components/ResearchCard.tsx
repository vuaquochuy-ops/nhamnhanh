import {useKeyboardVisible} from '../native/useKeyboardVisible';
import {nativeReturn} from '../native/formReturn';
import {KeyboardSheet} from '../native/KeyboardSheet';
import {KeyboardScroll} from '../native/KeyboardScroll';
import {promptSuppressed} from './resultPromptBudget';
import {Pressable, View, AppState, Dimensions, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet} from 'react-native';
import {t} from '../i18n/core';
import {Pressable as CopyPressable, Text, TextInput, View as CopyView} from '../i18n/ui';
import {acquireSurveyOverlay, releaseSurveyOverlay} from './surveyOverlay';
import {useEffect, useRef, useState} from 'react';

import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {api} from '../account/api';
import {useAccount} from '../account/AccountProvider';
import {flushTracking, trackingSession, visitorId} from '../account/track';
import {analyticsAllowed, withAnalyticsConsent} from '../account/analyticsConsent';
import {useAnalyticsConsent} from '../account/useAnalyticsConsent';
import {AGES, MOTIVES} from '../engine/research';
import {FEEDBACK_SURVEY_VERSION, SURVEY_DIMENSIONS, SurveyAnswers, SurveyState} from '../engine/survey';
import {MODES} from '../engine/modes';
import {SurveyDolphin} from './SurveyDolphin';
import {colors} from '../theme';
import {nativeCard} from '../native/palette';
// Gửi/đóng ở một nơi ẩn lời mời tự động; nút góp ý chủ động vẫn luôn có.
const surveyChanges = new Set<(completed?: boolean) => void>();
const notifySurvey = (completed?: boolean) => surveyChanges.forEach(listener => listener(completed));
async function surveyRequest(action: string, extra = {},voluntary=false) {
  const send=async(signal?:AbortSignal)=>{
    const visitor=await visitorId();
    if(signal?.aborted)throw Object.assign(new Error('Analytics not allowed'),{name:'AbortError'});
    return api<SurveyState & { ok?: boolean; visible?: boolean; completed?: boolean }>('research/survey', { visitor, session: trackingSession(), version: FEEDBACK_SURVEY_VERSION, action, ...extra },{signal});
  };
  return voluntary?send():withAnalyticsConsent(send);
}
/** Lời mời nằm trên nút chơi lại; chỉ tính lượt thấy khi thật sự nằm trên màn hình. */
export function SurveyA({ mode, manual = false, delayMs = 3200, slim = false, footer=false, blocked=false }: { mode?: string; manual?: boolean; delayMs?: number; /** Thẻ góp ý một dòng cho home native, để cả màn vừa một khung. */ slim?: boolean;footer?:boolean;blocked?:boolean }) {
  const consent=useAnalyticsConsent();
  const keyboardVisible=useKeyboardVisible();
  const survey=(action:string,extra={})=>surveyRequest(action,extra,manual);
  const [lastMode, setLastMode] = useState<string | null>(null);
  const [eligible, setEligible] = useState(false), [seen, setSeen] = useState(false), [decided, setDecided] = useState(false);
  const [completed, setCompleted] = useState(false), [shortForm, setShortForm] = useState(false);
  const revision = useRef(0);
  const [profile, setProfile] = useState<SurveyState['profile']>({ age: null, motive: null });
  const [open, setOpen] = useState(false), [thanks, setThanks] = useState(false);
  const [answers, setAnswers] = useState<SurveyAnswers>({}), [note, setNote] = useState('');
  const [age, setAge] = useState(''), [motive, setMotive] = useState(''), [busy, setBusy] = useState(false), [message, setMessage] = useState('');
  const ref = useRef<View>(null), marking = useRef(false), pending = useRef(false), alive = useRef(true);
  const scroll = useRef<ScrollView>(null);
  const responseId = useRef<string | null>(null), responseSession = useRef<string | null>(null), opened = useRef(false), wantsOpen = useRef(false);
  const placement=footer?{surveyPlacement:'footer_row'}:{};
  const context = () => ({ ...placement, mode, manual, responseId: responseId.current, session: responseSession.current ?? trackingSession() });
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
    // A manual feedback tap is voluntary; mounting its card is not analytics consent.
    if(!analyticsAllowed())return()=>{alive.current=false;};
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const check = async () => {
      const token = revision.current;
      try {
        await flushTracking();
        const out = await survey('eligibility',placement);
        if(active&&out.suppressReason==='seen_today_source')promptSuppressed('survey_a','seen_today_source',mode);
        // Khi web được deploy trước server, chờ phản hồi A2 thay vì làm hỏng màn kết quả.
        if (!out.profile || typeof out.available !== 'boolean') throw new Error('Server đang cập nhật khảo sát.');
        if (active && token === revision.current) { setEligible(out.eligible); setCompleted(out.completed === true); setProfile(out.profile); setLastMode(out.mode ?? null); setDecided(true); }
        // Trạng thái khảo sát đổi trong lúc chờ: hỏi lại ngay để ô chân không kẹt 44pt.
        else if (active) timer = setTimeout(() => void check(), 0);
      } catch { if (active) timer = setTimeout(() => void check(), 5000); }
    };
    timer = setTimeout(() => void check(), manual || footer ? 0 : delayMs);
    return () => { active = false; alive.current = false; clearTimeout(timer); };
  }, [manual, delayMs, footer,consent.choice,consent.ready]);
  useEffect(() => {
    if (manual || !eligible || seen || blocked || !analyticsAllowed()) return;
    let mounted = true;
    const mark = () => {
      if(!mounted||marking.current||AppState.currentState==='background'||Platform.OS==='web'&&document.hidden)return;
      marking.current=true;
      void survey('seen',{...placement,mode}).then(out=>{
        if(mounted){setSeen(!!out.visible);setEligible(!!out.visible);}
      }).catch(()=>{}).finally(()=>{marking.current=false;});
    };
    if(footer&&Platform.OS==='web'){
      const target=ref.current as unknown as Element | null;
      if(!target||typeof IntersectionObserver==='undefined')return;
      let visible=false;
      const check=()=>{if(visible)mark();};
      const observer=new IntersectionObserver(entries=>{
        const entry=entries.at(-1);
        visible=!!entry?.isIntersecting&&entry.intersectionRatio>=0.99;
        check();
      },{threshold:0.99});
      observer.observe(target);
      document.addEventListener('visibilitychange',check);
      return()=>{mounted=false;observer.disconnect();document.removeEventListener('visibilitychange',check);};
    }
    const check=()=>{
      ref.current?.measureInWindow((_x,y,_w,h)=>{
        if(h>0&&y>=0&&y+Math.min(h,80)<=Dimensions.get('window').height)mark();
      });
    };
    const timer = setInterval(check, 700); check();
    return () => { mounted = false; clearInterval(timer); };
  }, [eligible, seen, manual, mode, footer, blocked,consent.choice]);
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
  if (!manual&&!analyticsAllowed())return null;
  if (!open && !manual && !eligible && !footer) return null;
  return <>
    {manual ? <CopyPressable accessibilityRole="button" accessibilityLabel={completed ? 'Góp ý thêm cho mình nhé' : 'Cho tôi sin góp ý!'} onPress={() => void start()} disabled={busy} style={[styles.manual, busy && styles.disabled]}><SurveyDolphin /><View style={styles.inviteCopy}><Text style={styles.inviteTitle}>{completed ? 'Góp ý thêm cho mình nhé' : 'Cho tôi sin góp ý!'}</Text><Text style={[styles.inviteHint, completed && styles.followUpHint]}>{completed ? 'Bạn có góp ý gì hay muốn cải tiến gì, cho mình xin nhé.' : '4 câu bấm chọn + một lời nhắn 🐬'}</Text><Text style={styles.manualAction}>{busy ? 'Đang mở…' : completed ? 'Viết góp ý →' : 'Bấm đây, chê cũng được →'}</Text></View></CopyPressable> : footer ? <View style={[styles.footerSlot,decided&&!(eligible&&!blocked)&&styles.footerSlotEmpty]}>{eligible&&!blocked&&<View ref={ref} style={styles.footerInvite}>
      <CopyPressable accessibilityRole="button" onPress={()=>void start()} disabled={busy} style={styles.footerAction}>
        <View style={styles.footerDolphin}><View style={styles.footerDolphinArt}><SurveyDolphin /></View></View>
        <Text style={styles.footerLabel}>Góp ý 4 câu cho cá heo</Text><Text style={styles.footerChevron}>›</Text>
      </CopyPressable>
      <CopyPressable accessibilityRole="button" accessibilityLabel="Ẩn lời mời góp ý" onPress={dismiss} style={styles.footerClose}><Text style={styles.closeText}>✕</Text></CopyPressable>
    </View>}</View> : eligible && <View ref={ref} style={styles.invite}>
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
      <KeyboardSheet webAvoiding behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <View accessibilityViewIsModal style={[styles.sheet, shortForm && styles.shortSheet, shortForm && keyboardVisible && {height:'100%', maxHeight:'100%'}, { paddingTop: Math.max(12, insets.top), paddingBottom: Math.max(8, insets.bottom) }]}>
          <View style={styles.sheetHead}><Text style={[styles.progressLabel, styles.sheetTitle]}>{thanks ? 'Cảm ơn bạn!' : shortForm ? 'Góp ý thêm cho mình nhé' : 'Cho tôi sin góp ý! 🐬'}</Text><CopyPressable accessibilityRole="button" accessibilityLabel="Đóng khảo sát và tiếp tục chơi" onPress={dismiss} style={styles.close}><Text style={styles.closeGlyph}>×</Text></CopyPressable></View>
          <KeyboardScroll keyboardAware={!shortForm} onLayout={()=>{if(shortForm&&keyboardVisible)scroll.current?.scrollToEnd({animated:false});}} bottomOffset={160 + Math.max(0, insets.bottom - 8)} ref={scroll} style={[styles.formScroll, shortForm && styles.shortScroll, shortForm && keyboardVisible && {flexGrow:1,flexBasis:0}]} contentContainerStyle={styles.formBody} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
            {thanks ? <View style={[styles.thanks, shortForm && styles.shortThanks]}><SurveyDolphin /><Text style={styles.formTitle}>{shortForm ? 'Mình nhận được rồi!' : 'Nhận được rồi!'}</Text><Text style={styles.hint}>{shortForm ? 'Cảm ơn bạn đã giúp Nhẩm Nhanh tốt hơn.' : 'Cảm ơn bạn. Tớ sẽ đọc từng ý kiến 🐬'}</Text></View> : shortForm ? <View style={styles.shortBody}>
              <SurveyDolphin />
              <Text style={styles.shortPrompt}>Bạn có góp ý gì hay muốn cải tiến gì, cho mình xin nhé.</Text>
              <Text style={styles.noteLabel}>Lời nhắn của bạn</Text>
              <TextInput {...nativeReturn('done',()=>{if(hasAnswer&&!busy)void send();})} accessibilityLabel="Lời nhắn của bạn" onFocus={()=>{if(Platform.OS!=='web')scroll.current?.scrollToEnd({animated:true});}} multiline editable={!busy} maxLength={1000} value={note} onChangeText={setNote} placeholder="Điều bạn thích, chỗ chưa ổn, hoặc tính năng bạn muốn có…" placeholderTextColor={colors.inkSoft} style={styles.input} />
              <Text style={styles.hint}>Một câu cũng được. Chê hay đề xuất đều được nhé.</Text>
            </View> : <>
              <Text style={styles.hint}>{modeName ? `Bạn đang góp ý về ${t(modeName)}.` : 'Chọn câu bạn muốn trả lời, không cần làm hết.'}</Text>
              {SURVEY_DIMENSIONS.map((dimension, index) => <View key={dimension.key} style={styles.questionCard}>
                <Text style={styles.number}>{index + 1}/4 · {dimension.name}</Text><Text accessibilityRole="header" style={styles.questionTitle}>{dimension.question}</Text>
                <CopyView accessibilityRole="radiogroup" accessibilityLabel={dimension.question} style={styles.choices}>{dimension.choices.map((label, i) => <Choice compact disabled={busy} key={label} label={label} selected={answers[dimension.key] === i + 1} onPress={() => setAnswers(v => { const next = { ...v }; if (next[dimension.key] === i + 1) delete next[dimension.key]; else next[dimension.key] = i + 1; return next; })} />)}</CopyView>
              </View>)}
              <View style={styles.questionCard}><Text style={styles.number}>Một lời nhắn · không bắt buộc</Text><Text accessibilityRole="header" style={styles.questionTitle}>Nếu chỉ thay đổi một điều để game cuốn hơn, bạn muốn đổi gì?</Text>
                <TextInput {...nativeReturn('done',()=>{if(hasAnswer&&!busy)void send();})} accessibilityLabel="Góp ý để game cuốn hơn" multiline editable={!busy} maxLength={1000} value={note} onChangeText={setNote} placeholder="Một câu cũng được. Chê hay đề xuất đều được nhé." placeholderTextColor={colors.inkSoft} style={styles.input} />
              </View>
              {hasProfileStep && <View style={styles.questionCard}>
                <Text accessibilityRole="header" style={styles.formTitle}>Cho tớ biết thêm chút nhé?</Text>
                <Text style={styles.hint}>Hai câu này cũng tự nguyện. Câu trả lời được nối với lịch sử chơi để cải thiện game.</Text>
                {!profile.age && <><Text style={styles.question}>Bạn thuộc nhóm tuổi nào?</Text><View accessibilityRole="radiogroup" style={styles.choices}>{AGES.map(([id, label]) => <Choice disabled={busy} key={id} label={label} selected={age === id} onPress={() => setAge(age === id ? '' : id)} />)}</View></>}
                {!profile.motive && <><Text style={styles.question}>Lý do chính khiến bạn thử game này?</Text><View accessibilityRole="radiogroup" style={styles.options}>{MOTIVES.map(([id, label]) => <Choice disabled={busy} key={id} label={label} selected={motive === id} onPress={() => setMotive(motive === id ? '' : id)} />)}</View></>}
              </View>}
            </>}
          </KeyboardScroll>
          <View style={styles.formFooter}>
            {!!message && <Text accessibilityRole="alert" style={styles.hint}>{message}</Text>}
            {thanks ? <Pressable accessibilityRole="button" style={styles.send} onPress={dismiss}><Text style={styles.sendText}>Tiếp tục chơi</Text></Pressable> : <>
              <Pressable accessibilityRole="button" disabled={busy || !hasAnswer} onPress={() => void send()} style={[styles.send, (busy || !hasAnswer) && styles.disabled]}><Text style={styles.sendText}>{busy ? 'Đang gửi…' : shortForm ? 'Gửi góp ý 🐬' : 'Gửi góp ý cho cá heo 🐬'}</Text></Pressable>
              {shortForm ? <Pressable accessibilityRole="button" onPress={dismiss} style={styles.later}><Text style={styles.hint}>Để sau, chơi tiếp</Text></Pressable> : <Text style={styles.voluntary}>Mọi câu đều có thể bỏ qua · Khách cũng trả lời được</Text>}
            </>}
          </View>
        </View>
      </KeyboardSheet>
    </Modal>
  </>;
}
function Choice({ label, selected, onPress, disabled = false, compact = false }: { label: string; selected: boolean; onPress: () => void; disabled?: boolean; compact?: boolean }) {
  return <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected, disabled }} disabled={disabled} onPress={onPress} style={[styles.option, compact && styles.compact, selected && styles.selected]}><Text style={[styles.label, selected && styles.labelOn]}>{selected ? '✓ ' : ''}{label}</Text></Pressable>;
}
/** Hoàn thành A rồi thì chỉ xin lời nhắn; đổi tài khoản không mang theo bản nháp. */
export function Feedback({ mode, slim = false }: { mode?: string; slim?: boolean }) { const { user } = useAccount(); return <SurveyA key={user?.id ?? 'guest'} mode={mode} manual slim={slim} />; }
const styles = StyleSheet.create({
  // Giữ chỗ 44 chỉ khi đang chờ biết có mời hay không (tránh nhảy bố cục); không mời / đã ✕ / đang nhường chỗ thì thu về 0,
  // để khung chân không còn khoảng trống (Huy 08/11).
  footerSlot:{height:44},footerSlotEmpty:{height:0},
  footerInvite:{height:44,flexDirection:'row',alignItems:'center',borderTopWidth:1,borderStyle:'dashed',borderColor:colors.gridMajor},
  footerAction:{flex:1,minHeight:44,flexDirection:'row',alignItems:'center',gap:7},
  footerDolphin:{width:30,height:26,alignItems:'center',justifyContent:'center'},
  footerDolphinArt:{width:84,height:86,transform:[{scale:.34}]},
  footerLabel:{fontSize:14,fontWeight:'700',color:colors.ink,flexShrink:1},
  footerChevron:{fontSize:18,color:colors.inkSoft},
  footerClose:{width:44,height:44,alignItems:'center',justifyContent:'center'},
  hint: { fontSize: 13, lineHeight: 19, color: colors.inkSoft }, question: { fontSize: 16, fontWeight: '700', color: colors.ink, marginTop: 8 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, options: { gap: 10 },
  option: { borderWidth: 1.5, borderColor: colors.gridMajor, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12, minHeight: 46, justifyContent: 'center', backgroundColor: colors.key },
  selected: { backgroundColor: colors.highlighter, borderColor: colors.ink }, labelOn: { fontWeight: '800' }, label: { fontSize: 14, lineHeight: 20, color: colors.ink },
  // Nút gửi cùng vật liệu NativeButton: vàng, viền mực, có đế.
  send: { minHeight: 52, backgroundColor: colors.highlighter, padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center', shadowColor: colors.ink, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 1, shadowRadius: 0 }, sendText: { color: colors.ink, fontWeight: '800', fontSize: 17 },
  input: { minHeight: 120, borderWidth: 1.5, borderColor: colors.ink, padding: 12, borderRadius: 12, color: colors.ink, fontSize: 16, textAlignVertical: 'top', backgroundColor: colors.key },
  slim: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingHorizontal: 14, borderWidth: 1.5, borderColor: colors.ink, borderRadius: 14, backgroundColor: colors.highlighter, boxShadow: '2px 2px 0 #1C2A4A' },
  slimTitle: { flexShrink: 1, fontSize: 15, fontWeight: '800', color: colors.ink }, slimAction: { fontSize: 12, fontWeight: '700', color: colors.ink },
  manual: { ...nativeCard, flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 12, padding: 12, backgroundColor: colors.highlighter },
  invite: { ...nativeCard, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.highlighter, padding: 10, paddingRight: 32, marginBottom: 12 },
  inviteCopy: { flex: 1, minWidth: 0, gap: 4 }, inviteTitle: { color: colors.ink, fontSize: 20, lineHeight: 25, fontWeight: '800' }, inviteHint: { fontSize: 12, lineHeight: 16, color: colors.inkSoft },
  inviteButton: { minHeight: 44, alignSelf: 'flex-start', paddingHorizontal: 14, justifyContent: 'center', borderWidth: 1.5, borderColor: colors.ink, borderRadius: 12, backgroundColor: colors.key, shadowColor: colors.ink, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 0 }, inviteButtonText: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  closeInvite: { position: 'absolute', right: 0, top: 0, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }, closeText: { color: colors.inkSoft, fontSize: 28 },
  backdrop: { flex: 1, backgroundColor: '#1C2A4A70', alignItems: 'center', justifyContent: 'flex-end' },
  sheet: { width: '100%', maxWidth: 520, height: '94%', backgroundColor: colors.paper, borderTopLeftRadius: 22, borderTopRightRadius: 22, borderWidth: 1.5, borderBottomWidth: 0, borderColor: colors.ink },
  shortSheet: { height: 'auto', maxHeight: '90%' }, shortScroll: { flexGrow: 0, flexShrink: 1, flexBasis: 'auto' },
  shortBody: { gap: 12 }, shortPrompt: { fontSize: 16, lineHeight: 25, color: colors.ink }, noteLabel: { fontSize: 14, fontWeight: '700', color: colors.ink },
  sheetTitle: { flex: 1 }, later: { minHeight: 44, alignItems: 'center', justifyContent: 'center' }, shortThanks: { paddingTop: 12, paddingBottom: 16 },
  followUpHint: { fontSize: 14, lineHeight: 21 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 20, paddingRight: 14, paddingBottom: 10, borderBottomWidth: 1, borderColor: colors.gridMajor }, progressLabel: { fontSize: 20, fontWeight: '900', color: colors.ink, letterSpacing: -0.4 }, close: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: colors.ink, backgroundColor: colors.key, alignItems: 'center', justifyContent: 'center' }, closeGlyph: { fontSize: 22, lineHeight: 24, fontWeight: '600', color: colors.ink },
  formScroll: { flex: 1, minHeight: 0 }, formBody: { padding: 16, gap: 16 }, formTitle: { fontSize: 24, lineHeight: 31, fontWeight: '800', color: colors.ink },
  formFooter: { paddingHorizontal: 20, paddingTop: 12, gap: 8, borderTopWidth: 1, borderColor: colors.gridMajor, backgroundColor: colors.paper },
  voluntary: { color: colors.inkSoft, fontSize: 11, lineHeight: 16, textAlign: 'center' }, disabled: { opacity: 0.45 },
  compact: { flexBasis: '46%', flexGrow: 1 }, manualAction: { fontSize: 13, fontWeight: '800', color: colors.ink, marginTop: 4 },
  questionCard: { ...nativeCard, gap: 10, padding: 14 }, number: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6, color: colors.inkSoft }, questionTitle: { fontSize: 17, lineHeight: 24, fontWeight: '800', color: colors.ink },
  thanks: { alignItems: 'center', gap: 16, paddingTop: 40 },
});
