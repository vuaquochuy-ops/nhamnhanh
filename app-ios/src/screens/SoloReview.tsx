import {useState} from 'react';
import {Modal, ScrollView, StyleSheet} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Pressable, Text, View} from '../i18n/ui';
import {t, getLanguage} from '../i18n/core';
import {colors, num} from '../theme';
import {SPEED_TIERS} from '../engine/speed';
const tierIndex = (f: number) => { const i = SPEED_TIERS.findIndex(x => f < x.until); return i < 0 ? SPEED_TIERS.length - 1 : i; };
import type {RunResult} from '../engine/modes';
import {groupName, reviewFor, type Attempt} from '../practice/model';

/**
 * Xem lại các câu ở Nước Rút / Cháy Não / Leo Tháp (Huy 17/11, QA 39 #9, phương án B: nút trong kết quả → trang riêng).
 * Bố cục như "Các câu đã làm" của Đấu hạng: lọc Sai / Chậm / Tất cả, mỗi dòng có nút Luyện.
 * "Chậm" = trả lời đúng nhưng thanh tốc độ đã về vùng NGU (đúng điều người chơi thấy trên màn).
 * Chỉ đọc dữ liệu ván trên máy (reviewFor), không gửi gì lên server.
 */
type Filter = 'wrong' | 'slow' | 'all';
const bad = (r: Attempt) => r.status !== 'correct' && r.status !== 'assisted';
const slow = (r: Attempt) => r.status === 'correct' && Number.isFinite(r.ms) && !!r.budgetMs && tierIndex((r.ms ?? 0) / r.budgetMs) === SPEED_TIERS.length - 1;
const sec = (ms?: number) => ms == null || !Number.isFinite(ms) ? '—' : (getLanguage() === 'vi' ? (Math.round(ms / 100) / 10).toFixed(1).replace('.', ',') : (Math.round(ms / 100) / 10).toFixed(1)) + 's';

export function reviewCounts(result: RunResult) {
  const rows = reviewFor(result)?.rows ?? [];
  return {total: rows.length, wrong: rows.filter(bad).length, slow: rows.filter(slow).length};
}

/** Nút trong màn kết quả: "Xem lại các câu · 3 sai · 2 chậm ›". Không có dữ liệu câu thì không hiện. */
export function SoloReviewEntry({result, onPractice}: {result: RunResult; onPractice?: () => void}) {
  const [open, setOpen] = useState(false), c = reviewCounts(result), insets = useSafeAreaInsets();
  if (!c.total) return null;
  const tail = [c.wrong ? t('{0} sai', {0: c.wrong}) : '', c.slow ? t('{0} chậm', {0: c.slow}) : ''].filter(Boolean).join(' · ') || t('{0} câu', {0: c.total});
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={t('Xem lại các câu')} onPress={() => setOpen(true)} style={({pressed}) => [s.entry, pressed && {transform: [{translateY: 2}]}]}>
      <Text style={s.entryTitle}>Xem lại các câu</Text>
      <Text style={[s.entryTail, (c.wrong || c.slow) ? {color: colors.redPen} : null]}>{tail} ›</Text>
    </Pressable>
    <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
      {/* Modal là cửa sổ riêng: đệm theo vùng an toàn đo ở màn kết quả (tai thỏ, vạch Home). */}
      <SoloReview insets={insets} result={result} onBack={() => setOpen(false)} onPractice={onPractice ? () => { setOpen(false); onPractice(); } : undefined}/>
    </Modal>
  </>;
}

export function SoloReview({result, onBack, onPractice, insets}: {result: RunResult; onBack: () => void; onPractice?: () => void; insets?: {top: number; bottom: number}}) {
  const rows = reviewFor(result)?.rows ?? [], wrong = rows.filter(bad), slows = rows.filter(slow);
  const [f, setF] = useState<Filter>(wrong.length ? 'wrong' : slows.length ? 'slow' : 'all');
  const list = (f === 'wrong' ? wrong : f === 'slow' ? slows : rows).map(r => ({r, n: rows.indexOf(r) + 1}));
  const tab = (k: Filter, label: string, n: number) => <Pressable key={k} accessibilityRole="tab" accessibilityState={{selected: f === k}} onPress={() => setF(k)} style={[s.chip, f === k && s.chipOn]}><Text style={[s.chipText, f === k && {color: colors.ink}]}>{`${t(label)} · ${n}`}</Text></Pressable>;
  const status = (r: Attempt) => r.status === 'skipped' ? t('Bỏ qua') : r.status === 'timedOut' ? t('Hết giờ') : r.status === 'unanswered' ? t('Chưa trả lời') : null;
  return <View style={[s.root, {paddingTop: insets?.top ?? 0, paddingBottom: insets?.bottom ?? 0}]}>
    <View style={s.top}>
      <Pressable accessibilityRole="button" onPress={onBack} style={s.back}><Text style={s.backText}>← Về kết quả</Text></Pressable>
      <Text style={s.title}>Các câu đã làm</Text>
      <Text style={s.count}>{t('{0} câu', {0: rows.length})}</Text>
    </View>
    <View style={s.chips} accessibilityRole="tablist">{tab('wrong', 'Sai', wrong.length)}{tab('slow', 'Chậm', slows.length)}{tab('all', 'Tất cả', rows.length)}</View>
    <ScrollView contentContainerStyle={{paddingHorizontal: 16, paddingBottom: 24}}>
      {f === 'slow' && <Text style={s.note}>Chậm: trả lời đúng nhưng thanh tốc độ đã về vùng NGU.</Text>}
      {list.length === 0 && <Text style={s.note}>{f === 'wrong' ? 'Không sai câu nào. Giỏi lắm!' : f === 'slow' ? 'Không có câu nào chậm.' : 'Chưa có câu nào.'}</Text>}
      {list.map(({r, n}) => {
        const tier = r.status === 'correct' && r.budgetMs && Number.isFinite(r.ms) ? SPEED_TIERS[tierIndex((r.ms ?? 0) / r.budgetMs)] : null;
        const st = status(r), isSlow = slow(r);
        return <View key={r.id} style={s.row}>
          <Text style={s.n}>{n}</Text>
          <View style={{flex: 1, minWidth: 0, gap: 2}}>
            <Text verbatim style={s.q}>{r.q} = <Text verbatim style={{color: colors.tick}}>{r.answer}</Text></Text>
            <Text style={s.sub}>{r.status === 'wrong' ? <>{t('Bạn nhập')} <Text verbatim style={s.typed}>{r.typed ?? '—'}</Text> · </> : st ? `${st} · ` : ''}{t(groupName(r))}</Text>
          </View>
          {tier && <Text style={[s.tier, isSlow && s.tierBad]}>{t(tier.short)}</Text>}
          <Text style={[s.time, isSlow && {color: '#C2611F'}]}>{sec(r.ms)}</Text>
          {onPractice && bad(r) || onPractice && isSlow ? <Pressable accessibilityRole="button" accessibilityLabel={t('Luyện dạng này')} onPress={onPractice} style={s.pr}><Text style={s.prText}>Luyện</Text></Pressable> : null}
        </View>;
      })}
      {onPractice && (wrong.length > 0 || slows.length > 0) && <Pressable accessibilityRole="button" onPress={onPractice} style={s.practiceAll}><Text style={s.practiceAllText}>Luyện các dạng vừa sai và chậm</Text></Pressable>}
    </ScrollView>
  </View>;
}

const s = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.paper},
  top: {flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, minHeight: 52, borderBottomWidth: 1.5, borderColor: colors.gridMajor},
  back: {minHeight: 44, justifyContent: 'center', paddingRight: 6}, backText: {fontSize: 15, fontWeight: '700', color: colors.inkSoft},
  title: {flex: 1, fontSize: 18, fontWeight: '900', color: colors.ink}, count: {fontSize: 13, color: colors.inkSoft},
  chips: {flexDirection: 'row', gap: 6, paddingHorizontal: 16, paddingVertical: 12},
  chip: {flex: 1, minHeight: 40, borderWidth: 1.5, borderColor: colors.gridMajor, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: 'white'},
  chipOn: {backgroundColor: colors.highlighter, borderColor: colors.ink}, chipText: {fontSize: 14, fontWeight: '800', color: colors.inkSoft},
  note: {fontSize: 13, lineHeight: 19, color: colors.inkSoft, marginBottom: 8},
  row: {flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, borderTopWidth: 1, borderColor: colors.gridMajor},
  n: {width: 22, fontSize: 12, color: colors.inkSoft, ...num},
  q: {fontSize: 18, fontWeight: '900', color: colors.ink, ...num}, sub: {fontSize: 12, color: colors.inkSoft},
  typed: {color: colors.redPen, textDecorationLine: 'line-through'},
  tier: {fontSize: 11, fontWeight: '800', color: colors.inkSoft, backgroundColor: 'white', borderRadius: 5, paddingHorizontal: 5, paddingVertical: 1, overflow: 'hidden'},
  tierBad: {color: colors.redPen, backgroundColor: '#FDE4E2'},
  time: {fontSize: 13, fontWeight: '800', color: colors.ink, minWidth: 38, textAlign: 'right', ...num},
  pr: {borderWidth: 1.5, borderColor: colors.ink, borderRadius: 8, paddingHorizontal: 8, minHeight: 32, justifyContent: 'center'}, prText: {fontSize: 12, fontWeight: '800', color: colors.ink},
  practiceAll: {marginTop: 12, borderWidth: 2, borderColor: colors.ink, borderRadius: 12, minHeight: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: 'white'},
  practiceAllText: {fontSize: 15, fontWeight: '800', color: colors.ink},
  entry: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderWidth: 2, borderColor: colors.ink, borderRadius: 14, backgroundColor: 'white', minHeight: 52, paddingHorizontal: 14, marginVertical: 6},
  entryTitle: {fontSize: 16, fontWeight: '900', color: colors.ink}, entryTail: {fontSize: 14, fontWeight: '800', color: colors.inkSoft},
});
