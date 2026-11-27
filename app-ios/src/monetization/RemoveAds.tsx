import {useEffect, useState} from 'react';
import {ActivityIndicator, Modal, ScrollView, StyleSheet, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Svg, {Circle, Path} from 'react-native-svg';
import {Pressable, Text} from '../i18n/ui';
import {t} from '../i18n/core';
import {colors} from '../theme';
import {NativeButton, nativeColors} from '../native/NativeChrome';
import {useLanguage} from '../i18n/store';
import {purchaseRemoveAds, restoreRemoveAds, trackEntryView, trackSheetView, useMonetization} from './store';

/** Mẫu UI 1.0.3 (Huy chốt 26/11, C1–C6): nút "No ads" ở Home, bảng "Remove ads", nhóm ADS trong Tài khoản. */
function NoAdsIcon({color}: {color: string}) {
  return <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" accessible={false}><Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={2.2} /><Path d="M6 18 18 6" stroke={color} strokeWidth={2.2} strokeLinecap="round" /></Svg>;
}
function Tick() {
  return <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M5 12l5 5L19 7" stroke={colors.tick} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
}

/** H1/C1/C2: nền mực chữ trắng, cạnh nút bánh răng. Chỉ hiện khi đủ điều kiện (E2), có giá, chưa mua. */
export function NoAdsButton() {
  const m = useMonetization(), [open, setOpen] = useState(false), {language} = useLanguage();
  useEffect(() => { if (m.offerVisible) trackEntryView(); }, [m.offerVisible]);
  if (!m.offerVisible && !open) return null;
  return <>
    {m.offerVisible && <Pressable accessibilityRole="button" accessibilityLabel={language === 'en' ? 'No ads' : 'Bỏ quảng cáo'} hitSlop={4} onPress={() => { trackSheetView('home_button'); setOpen(true); }} style={({pressed}) => [s.noAds, pressed && {opacity: .85}]}>
      <NoAdsIcon color="#FFFFFF" /><Text verbatim style={s.noAdsText}>{language === 'en' ? 'No ads' : 'Bỏ quảng cáo'}</Text>
    </Pressable>}
    <RemoveAdsSheet visible={open} onClose={() => setOpen(false)} />
  </>;
}

type Phase = 'idle' | 'buying' | 'done' | 'failed' | 'pending' | 'not_found' | 'restoring';
export function RemoveAdsSheet({visible, onClose}: {visible: boolean; onClose: () => void}) {
  const m = useMonetization(), [phase, setPhase] = useState<Phase>(() => m.adFree ? 'done' : 'idle');
  useEffect(() => { if (visible) setPhase(m.adFree ? 'done' : 'idle'); }, [visible]);
  const busy = phase === 'buying' || phase === 'restoring';
  const buy = async () => {
    if (busy) return; setPhase('buying');
    const result = await purchaseRemoveAds();
    // Huỷ ở hộp Apple → quay lại bảng, không báo lỗi.
    setPhase(result === 'purchased' ? 'done' : result === 'pending' ? 'pending' : result === 'cancelled' ? 'idle' : 'failed');
  };
  const restore = async () => { if (busy) return; setPhase('restoring'); setPhase(await restoreRemoveAds() ? 'done' : 'not_found'); };
  const close = () => { if (!busy) onClose(); };
  const price = m.offer?.displayPrice;
  return <Modal transparent visible={visible} animationType="slide" onRequestClose={close}>
    <View style={s.overlay}>
      <Pressable accessibilityRole="button" accessibilityLabel="Đóng" onPress={close} style={StyleSheet.absoluteFill} />
      <SafeAreaView edges={['bottom']} accessibilityViewIsModal style={s.sheet}>
        <ScrollView contentContainerStyle={s.content}>
          <View style={s.handle} />
          {phase === 'done' ? <>
            <View style={s.doneIcon}><Tick /></View>
            <Text accessibilityRole="header" style={s.title}>Đã bỏ quảng cáo</Text>
            <Text style={s.body}>Cảm ơn bạn đã ủng hộ nhà phát triển 🥹 Tài khoản Apple này sẽ không thấy quảng cáo nữa.</Text>
            <NativeButton onPress={onClose}>Xong</NativeButton>
          </> : <>
            <Text accessibilityRole="header" style={s.title}>Bỏ quảng cáo</Text>
            {phase === 'failed' ? <Text accessibilityLiveRegion="polite" style={s.error}>Chưa mua được. Bạn chưa bị trừ tiền. Thử lại nhé.</Text>
              : phase === 'not_found' ? <Text accessibilityLiveRegion="polite" style={s.error}>Tài khoản Apple này chưa mua gói.</Text>
              : <Text style={s.indie}>Nhẩm Nhanh do một người làm. Bạn ủng hộ để game tiếp tục 🥹</Text>}
            {phase === 'pending' && <View style={s.info}><Text style={s.infoText}>Đang chờ duyệt</Text></View>}
            {phase !== 'failed' && phase !== 'not_found' && <View style={s.benefits}>
              {['Hết quảng cáo trước ván tiếp theo', 'Trả một lần, dùng mãi', 'Điểm và bảng xếp hạng vẫn như nhau với mọi người'].map(line => <View key={line} style={s.benefit}><Tick /><Text style={s.benefitText}>{line}</Text></View>)}
            </View>}
            {price ? <NativeButton disabled={busy || phase === 'pending'} onPress={() => void buy()}>{phase === 'buying' ? '…' : t('Bỏ quảng cáo · {price}', {price})}</NativeButton>
              : <ActivityIndicator color={colors.ink} />}
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => void restore()} style={s.restore}>
              <Text style={s.restoreText}>{phase === 'restoring' ? 'Đang khôi phục…' : 'Khôi phục giao dịch'}</Text>
            </Pressable>
            <Text style={s.fine}>Mua một lần, gắn với tài khoản Apple của bạn. Apple thu tiền.</Text>
          </>}
        </ScrollView>
      </SafeAreaView>
    </View>
  </Modal>;
}

/** C4: nhóm "QUẢNG CÁO" ngay trên "CÀI ĐẶT", dưới thẻ tài khoản. Lối phụ + chỗ khôi phục. VN/không rõ nước: không hiện gì. */
export function AdsSettingsGroup({groupStyle}: {groupStyle: object}) {
  const m = useMonetization(), [open, setOpen] = useState(false);
  if (!m.showAdsGroup) return null;
  return <>
    <Text style={groupStyle}>QUẢNG CÁO</Text>
    <View style={s.card}>
      {m.adFree ? <View style={s.row} accessible accessibilityRole="text">
        <View style={{flex: 1}}><Text style={s.rowTitle}>Đã bỏ quảng cáo</Text><Text style={s.rowSub}>Cảm ơn bạn đã ủng hộ</Text></View><Tick />
      </View> : <Pressable accessibilityRole="button" onPress={() => { trackSheetView('account_row'); setOpen(true); }} style={s.row}>
        <View style={{flex: 1}}><Text style={s.rowTitle}>Bỏ quảng cáo</Text><Text style={s.rowSub}>{m.offer ? `${t('Mua một lần')} · ${m.offer.displayPrice}` : 'Mua một lần'}</Text></View>
        <Text style={s.rowSub}>Khôi phục giao dịch</Text><Text style={s.chev}>›</Text>
      </Pressable>}
    </View>
    <RemoveAdsSheet visible={open} onClose={() => setOpen(false)} />
  </>;
}

const s = StyleSheet.create({
  noAds: {height: 36, borderRadius: 18, paddingLeft: 10, paddingRight: 13, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.ink, borderWidth: 1.5, borderColor: colors.ink},
  noAdsText: {fontSize: 14, fontWeight: '800', color: '#FFFFFF', letterSpacing: -.1},
  overlay: {flex: 1, justifyContent: 'flex-end', backgroundColor: '#080D1A66'},
  sheet: {maxHeight: '90%', backgroundColor: nativeColors.paper, borderWidth: 1.5, borderColor: nativeColors.edge, borderTopLeftRadius: 22, borderTopRightRadius: 22},
  content: {padding: 20, paddingBottom: 28, gap: 14, width: '100%', maxWidth: 580, alignSelf: 'center'},
  handle: {width: 36, height: 4, borderRadius: 4, backgroundColor: nativeColors.line, alignSelf: 'center'},
  title: {fontSize: 27, lineHeight: 33, fontWeight: '800', color: colors.ink, letterSpacing: -.8},
  indie: {fontSize: 15, lineHeight: 21, color: colors.ink},
  body: {fontSize: 15, lineHeight: 21, color: colors.inkSoft},
  error: {fontSize: 15, lineHeight: 21, fontWeight: '600', color: colors.redPen},
  info: {padding: 12, borderRadius: 12, borderWidth: 1, borderColor: nativeColors.line, backgroundColor: '#FFFFFF'},
  infoText: {fontSize: 15, fontWeight: '700', color: colors.ink},
  benefits: {gap: 10},
  benefit: {flexDirection: 'row', alignItems: 'center', gap: 10},
  benefitText: {flex: 1, fontSize: 15, lineHeight: 21, color: colors.ink},
  restore: {minHeight: 44, alignItems: 'center', justifyContent: 'center'},
  restoreText: {fontSize: 15, fontWeight: '700', color: colors.ink, textDecorationLine: 'underline'},
  fine: {fontSize: 12, lineHeight: 18, color: colors.inkSoft, textAlign: 'center'},
  doneIcon: {width: 52, height: 52, borderRadius: 26, borderWidth: 1.5, borderColor: colors.tick, alignItems: 'center', justifyContent: 'center', alignSelf: 'center'},
  card: {paddingHorizontal: 14, borderWidth: 1.5, borderColor: colors.ink, borderRadius: 16, backgroundColor: colors.key, shadowColor: colors.ink, shadowOffset: {width: 3, height: 3}, shadowOpacity: 1, shadowRadius: 0},
  row: {minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8},
  rowTitle: {fontSize: 16, fontWeight: '600', color: colors.ink},
  rowSub: {fontSize: 13, color: colors.inkSoft},
  chev: {fontSize: 20, color: colors.inkSoft},
});
