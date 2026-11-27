import {useEffect, useRef, useState} from 'react';
import {Animated, AppState, Easing, Linking, Modal, Platform, StyleSheet, View} from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Text, Pressable} from '../i18n/ui';
import {getLanguage, t} from '../i18n/core';
import {colors} from '../theme';
import {GridPaper} from '../components/GridPaper';
import {SNOOZE_MS, snoozed, updateConfigUrl, updateDecision, updateMessage, type UpdateDecision} from './appUpdate';
import {BlockAds} from '../monetization/BlockAds';

const SNOOZE_KEY = 'appUpdate:snooze:v1', RECHECK_MS = 5 * 60 * 1000;
const NONE: UpdateDecision = {mode: 'none', current: '', latest: '', store: ''};

async function fetchConfig(): Promise<unknown> {
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    const url = updateConfigUrl({url: process.env.EXPO_PUBLIC_APP_UPDATE_URL, site: process.env.EXPO_PUBLIC_SITE_URL}, Date.now());
    const r = await fetch(url, {signal: ctrl.signal, headers: {'Cache-Control': 'no-cache'}});
    return r.ok ? await r.json() : null;
  } finally { clearTimeout(timer); }
}

/** Hộp nhắc cập nhật trên app. Web không dùng. Lỗi mạng/file → không nhắc. */
export function AppUpdateGate() {
  const [decision, setDecision] = useState<UpdateDecision>(NONE), [message, setMessage] = useState<string | null>(null), [hidden, setHidden] = useState(false);
  const checked = useRef(0), busy = useRef(false), mode = useRef(decision.mode);
  mode.current = decision.mode;
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let alive = true;
    const check = async () => {
      // Đang bị chặn thì kiểm lại mỗi lần quay về app (để nới luật là mở khoá ngay); còn lại 5 phút/lần.
      if (busy.current || (mode.current !== 'force' && Date.now() - checked.current < RECHECK_MS)) return;
      busy.current = true;
      try {
        const config = await fetchConfig().catch(() => null);
        if (!alive || config === null) return;
        checked.current = Date.now();
        const next = updateDecision(config, Platform.OS, Constants.expoConfig?.version);
        let snooze: unknown = null;
        try { const raw = next.mode === 'soft' ? await AsyncStorage.getItem(SNOOZE_KEY) : null; snooze = raw ? JSON.parse(raw) : null; } catch { /* bộ nhớ lỗi: vẫn nhắc */ }
        if (!alive) return;
        setMessage(updateMessage(config, getLanguage()));
        setHidden(next.mode === 'soft' && snoozed(snooze, next.latest, Date.now()));
        setDecision(next);
      } finally { busy.current = false; }
    };
    void check();
    const sub = AppState.addEventListener('change', s => { if (s === 'active') void check(); });
    return () => { alive = false; sub.remove(); };
  }, []);
  if (decision.mode === 'none' || (decision.mode === 'soft' && hidden)) return null;
  const open = () => { void Linking.openURL(decision.store).catch(() => {}); };
  const later = () => {
    setHidden(true);
    void AsyncStorage.setItem(SNOOZE_KEY, JSON.stringify({latest: decision.latest, until: Date.now() + SNOOZE_MS})).catch(() => {});
  };
  if (decision.mode === 'force') return (
    <Modal visible animationType="fade" onRequestClose={() => {}} supportedOrientations={['portrait', 'landscape']}><BlockAds name="app_update"/>
      <View style={s.full}><GridPaper/>
        <View accessibilityViewIsModal style={s.fullBody}>
          <Beg emoji="🥺" size={84}/>
          <Text style={s.title}>Bản này cũ quá rồi 💧</Text>
          {message ? <Text verbatim style={s.body}>{message}</Text> : <Text style={s.body}>Cập nhật xíu thôi là chơi tiếp được nè. Tiến độ và tài khoản vẫn giữ nguyên.</Text>}
          <Text style={s.hands} accessibilityElementsHidden importantForAccessibility="no">🙏🏻🙏🏻🙏🏻</Text>
          <Pressable accessibilityRole="button" onPress={open} style={({pressed}) => [s.primary, pressed && s.pressed]}><Text style={s.primaryText}>Cập nhật đi mà 🙏🏻</Text></Pressable>
          <Text verbatim style={s.version}>{t('Bạn đang dùng {current} · Bản mới {latest}', {current: decision.current, latest: decision.latest})}</Text>
        </View>
      </View>
    </Modal>
  );
  return (
    <Modal visible transparent animationType="slide" onRequestClose={later} supportedOrientations={['portrait', 'landscape']}><BlockAds name="app_update"/>
      <View style={s.dim}>
        <View accessibilityViewIsModal style={s.sheet}>
          <View style={s.pair}><Beg emoji="🥹" size={58}/><Beg emoji="🙏🏻" size={58} delay={200}/></View>
          <Text style={s.title}>Cập nhật đi mà…</Text>
          {message ? <Text verbatim style={s.body}>{message}</Text> : <Text style={s.body}>Bản mới có Đấu hạng, Học Hành và 1v1 bằng link mời. Hứa là vui hơn!</Text>}
          <Pressable accessibilityRole="button" onPress={open} style={({pressed}) => [s.primary, pressed && s.pressed]}><Text style={s.primaryText}>Cập nhật liền 🙏🏻</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={later} style={s.later}><Text style={s.laterText}>Để mai nha 😢</Text></Pressable>
        </View>
      </View>
    </Modal>
  );
}

/** Biểu tượng cảm xúc nhún nhảy nhẹ như mẫu. */
function Beg({emoji, size, delay = 0}: {emoji: string; size: number; delay?: number}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([Animated.delay(delay), Animated.timing(v, {toValue: 1, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true}), Animated.timing(v, {toValue: 0, duration: 0, useNativeDriver: true})]));
    loop.start(); return () => loop.stop();
  }, [v, delay]);
  const rotate = v.interpolate({inputRange: [0, .25, .5, .75, 1], outputRange: ['0deg', '-6deg', '0deg', '6deg', '0deg']});
  const translateY = v.interpolate({inputRange: [0, .25, .5, .75, 1], outputRange: [0, -6, -2, -3, 0]});
  return <Animated.Text accessibilityElementsHidden importantForAccessibility="no" style={{fontSize: size, lineHeight: size * 1.2, transform: [{translateY}, {rotate}]}}>{emoji}</Animated.Text>;
}

const s = StyleSheet.create({
  full: {flex: 1, backgroundColor: colors.paper},
  fullBody: {flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, gap: 14, width: '100%', maxWidth: 460, alignSelf: 'center'},
  dim: {flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,.45)'},
  sheet: {width: '100%', maxWidth: 520, alignSelf: 'center', alignItems: 'center', gap: 12, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40, backgroundColor: colors.key, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 2, borderColor: colors.ink},
  pair: {flexDirection: 'row', gap: 6},
  title: {fontSize: 24, lineHeight: 30, fontWeight: '900', color: colors.ink, textAlign: 'center'},
  body: {fontSize: 16, lineHeight: 23, color: colors.inkSoft, textAlign: 'center'},
  hands: {fontSize: 28},
  primary: {alignSelf: 'stretch', minHeight: 54, borderRadius: 14, backgroundColor: colors.highlighter, borderWidth: 2, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center', shadowColor: colors.ink, shadowOffset: {width: 0, height: 4}, shadowOpacity: 1, shadowRadius: 0, elevation: 4},
  pressed: {transform: [{translateY: 3}], shadowOffset: {width: 0, height: 1}},
  primaryText: {fontSize: 18, fontWeight: '800', color: colors.ink},
  later: {minHeight: 44, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center'},
  laterText: {fontSize: 15, fontWeight: '600', color: colors.inkSoft},
  version: {fontSize: 13, color: colors.inkSoft},
});
