import { View } from 'react-native';
import {t} from '../../i18n/core';
import {localeTag} from '../../i18n/core';
import { Text } from '../../i18n/ui';
import { Platform, ScrollView, StyleSheet, type TextStyle } from 'react-native';
import { Button } from '../../components/Button';
import { HowToPlay1v1 } from '../../components/HowToPlay1v1';
import { VersusResultHero } from '../../components/VersusResultHero';
import { versusHeadline } from '../../engine/versusResult';
import { api } from '../../account/api';
import type { VersusHistoryPage,VersusHistoryRow } from '../../net/versusHistoryProtocol';
import { useState } from 'react';
import type { EndMsg, RoomMsg } from '../../net/useVersus';
import { formatTime } from '../../engine/modes';
import { colors, GRID, num } from '../../theme';
import { useIsDesktop } from '../../components/layout';
import { useShortcuts } from '../../components/useKeyboardKeys';
import { SurveyA, Feedback } from '../../components/ResearchCard';
import { NqNote } from '../../components/NqNote';

interface Props {
  room: RoomMsg;
  myId: string;
  end: EndMsg | null;
  onReady: (ready: boolean) => void;
  onLeave: () => void;
}

export function RoomView({ room, myId, end, onReady, onLeave }: Props) {
  const me = room.players.find((p) => p.id === myId);
  const other = room.players.find((p) => p.id !== myId);
  const ready = me?.ready ?? false;
  const desktop = useIsDesktop();
  useShortcuts({ enter: () => {if(!end||other)onReady(!ready);} }, desktop);

  const headline=end?resultHeadline(end):null;
  const won=end?.winner===myId;
  const readyLabel=ready?'Huỷ sẵn sàng':!end?'Sẵn sàng':!other?'Chờ đối thủ quay lại':won?headline!.winnerCta:headline!.loserCta;

  return (
    <View style={{flex:1,minHeight:0}}>
    <ScrollView contentContainerStyle={styles.root}>
      {end&&<ResultCard key={end.resultId??`${end.winner}:${end.durationMs}`} end={end} myId={myId}/>}
      {end?<Text style={styles.roomCode}>Mã phòng · {room.code}</Text>:<>
      <Text style={styles.label}>Mã phòng</Text>
      <View style={styles.codeRow}>
        {room.code.split('').map((c, i) => (
          <View key={i} style={styles.codeCell}>
            <Text style={styles.codeChar}>{c}</Text>
          </View>
        ))}
      </View>
      </>}
      {!other && <Text style={styles.hint}>Gửi mã này cho bạn của bạn để cùng vào phòng.</Text>}


      <View style={styles.players}>
        {[me, other].map((p, i) => (
          <View key={p?.id ?? `empty${i}`} style={styles.playerRow}>
            <Text verbatim={!!p&&p.id!==myId} style={[styles.playerName, !p && styles.waiting]} numberOfLines={1}>
              {p ? (p.id === myId ? `${p.name} (bạn)` : p.name) : 'Đang chờ người thứ hai…'}
            </Text>
            {p && <Text style={styles.wins}>Trong phòng: {p.wins} thắng</Text>}
            {p && (
              <Text style={[styles.status, p.ready && styles.statusReady]}>
                {p.ready ? 'Sẵn sàng' : 'Chưa sẵn sàng'}
              </Text>
            )}
          </View>
        ))}
      </View>


      {end && <Feedback mode="versus" />}
      {desktop && <Text style={styles.hint}>Nhấn Enter để {ready ? 'huỷ sẵn sàng' : 'sẵn sàng'}.</Text>}
      {!end && (
        <View style={styles.howTo}>
          <HowToPlay1v1 compact legacy={room.rules==='vs6'} />
        </View>
      )}
      {ready && !other?.ready && (
        <Text  style={styles.hint}>
          {other ? `Đang chờ ${other.name} sẵn sàng…` : 'Trận sẽ bắt đầu khi có đủ 2 người sẵn sàng.'}
        </Text>
      )}
    </ScrollView>
      <View style={styles.footer}>
      {end?.reason === 'finish' && <SurveyA key={end.durationMs} mode="versus" />}
      <Button
        label={readyLabel}
        disabled={!!end&&!other}
        variant={ready ? 'secondary' : 'primary'}
        onPress={() => onReady(!ready)}
        style={styles.readyBtn}
      />
        <Button label="Rời phòng" variant="quiet" onPress={onLeave} />
      </View>
    </View>
  );
}

function resultHeadline(end:EndMsg){
  return end.headline??versusHeadline({winner:end.stats.find(p=>p.id===end.winner)?.name??'Người thắng',loser:end.stats.find(p=>p.id!==end.winner)?.name??t('Đối thủ'),draw:end.winner==='',cause:end.cause??(end.reason==='finish'?'finish':'disconnect')});
}
function HistoryCard({end}:{end:EndMsg}){
  const h=end.history;
  const [rows,setRows]=useState<VersusHistoryRow[]>(h?.rows??[]),[next,setNext]=useState(h?.next??null),[busy,setBusy]=useState(false),[error,setError]=useState('');
  if(!h)return <Text style={styles.hint}>Lịch sử đối đầu chưa tải được. Kết quả trận này vẫn giữ trên màn.</Text>;
  const more=async()=>{if(!next||busy)return;setBusy(true);setError('');try{const p=await api<VersusHistoryPage>(`versus/history?draw=1&pair=${h.pairId}&before=${next}`);setRows(old=>[...old,...p.rows.filter(r=>!old.some(x=>x.id===r.id))]);setNext(p.next);}catch{setError('Chưa tải thêm được lịch sử. Bấm để thử lại.');}finally{setBusy(false);}};
  const [a,b]=h.players;
  return <View style={styles.history}>
    <Text style={styles.historyLabel}>ĐỐI ĐẦU · TRẬN HOÀN TẤT</Text>
    <View style={styles.scoreRow}><Text verbatim style={styles.scoreName}>{a.name}</Text><Text style={styles.score}>{a.wins} — {b.wins}</Text><Text verbatim style={[styles.scoreName,{textAlign:'right'}]}>{b.name}</Text></View>
    <Text style={styles.resultMeta}>{h.before[0]}–{h.before[1]} → {a.wins}–{b.wins}</Text>
    <Text style={styles.hint}>Lịch sử từ {new Date(h.startedAt).toLocaleDateString(localeTag())}. Bỏ cuộc và mất kết nối ghi riêng.</Text>
    <Text style={styles.historyTitle}>Các trận gần nhất · {h.total} trận đã ghi</Text>
    {rows.map(r=><View key={r.id} style={styles.historyRow}>
      <Text  style={styles.historyWinner}>{r.cause==='cancelled'?'Hủy trước khi bắt đầu':r.winner===null?'Hòa · cả hai cùng gục':`${r.names[r.winner]} thắng`}</Text>
      <Text style={styles.historyMeta}>{r.cause==='finish'?`${r.score[0]}–${r.score[1]} · ${formatTime(r.durationMs)}`:r.cause==='leave'?'Đối thủ bỏ cuộc':r.cause==='disconnect'?'Đối thủ mất kết nối':'Không tính tỷ số'} · {new Date(r.created).toLocaleString(localeTag(),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</Text>
    </View>)}
    {!!error&&<Text style={styles.hint}>{error}</Text>}
    {next!==null&&<Button label={busy?'Đang tải…':error?'Thử tải lại':'Xem thêm lịch sử'} variant="quiet" onPress={()=>void more()} disabled={busy}/>}
  </View>;
}
function ResultCard({ end, myId }: { end: EndMsg; myId: string }) {
  const won = end.winner === myId;
  const me = end.stats.find((s) => s.id === myId);
  const opp = end.stats.find((s) => s.id !== myId);
  const rows: [string, (s?: EndMsg['stats'][number]) => string][] = [
    ['Câu đúng', (s) => `${s?.correct ?? 0}`],
    ['Câu sai', (s) => `${s?.wrong ?? 0}`],
    ['Combo dài nhất', (s) => `${s?.bestCombo ?? 0}`],
    ...(me?.combat?[['Máu còn lại',(s?:EndMsg['stats'][number])=>`${s?.combat?.hp??0}`],['Sát thương gây ra',(s?:EndMsg['stats'][number])=>`${s?.combat?.damage??0}`],['Tự mất máu',(s?:EndMsg['stats'][number])=>`${s?.combat?.selfDamage??0}`],['Máu đã hồi',(s?:EndMsg['stats'][number])=>`${s?.combat?.healed??0}`],['Bỏ qua',(s?:EndMsg['stats'][number])=>`${s?.skipped??0}`]] as [string,(s?:EndMsg['stats'][number])=>string][]:[
    ['Đẩy câu phạt sang', (s) => `${s?.sent ?? 0}`],
    ['Bị đẩy câu phạt', (s) => `${s?.received ?? 0}`]] as [string,(s?:EndMsg['stats'][number])=>string][]),
  ];

  return (
    <View style={styles.result}>
      <VersusResultHero resultId={end.resultId??`${end.winner}:${end.durationMs}`} headline={resultHeadline(end)} won={won&&end.cause!=='cancelled'}/>
      <Text  style={styles.resultMeta}>
        {end.winner===''?'Hòa · cả hai cùng gục':end.cause==='cancelled'?'Trận hủy trước khi bắt đầu':`${end.history?.players.find(p=>p.id===end.winner)?.name??end.stats.find(p=>p.id===end.winner)?.name??t('Đối thủ')} vừa thắng · ${formatTime(end.durationMs)}`}
      </Text>
      <HistoryCard end={end}/>
      <Text style={styles.historyTitle}>Thống kê trận này</Text>
      {me?.combat?<Text style={styles.story}>Bạn gây {me.combat.damage} sát thương, hồi {me.combat.healed} máu và giữ được combo dài nhất ×{me.bestCombo}.</Text>:<Text style={styles.story}>
        Bạn bị đẩy <Text style={styles.storyBold}>{me?.received ?? 0} câu phạt</Text> và đẩy sang{' '}
        <Text verbatim>{opp?.name ?? t('đối thủ')}</Text> <Text style={styles.storyBold}>{me?.sent ?? 0} câu</Text>. Bạn đã giải tổng cộng{' '}
        <Text style={styles.storyBold}>{me?.correct ?? 0} câu</Text>.
      </Text>}
      <View style={styles.table}>
        <View style={styles.tRow}>
          <Text style={[styles.tCell, styles.tHead, styles.tLabel]} />
          <Text style={[styles.tCell, styles.tHead]}>Bạn</Text>
          <Text verbatim style={[styles.tCell, styles.tHead]} numberOfLines={1}>
            {opp?.name ?? t('Đối thủ')}
          </Text>
        </View>
        {rows.map(([label, get]) => (
          <View key={label} style={styles.tRow}>
            <Text style={[styles.tCell, styles.tLabel]}>{label}</Text>
            <Text style={[styles.tCell, styles.tValue]}>{get(me)}</Text>
            <Text style={[styles.tCell, styles.tValue]}>{get(opp)}</Text>
          </View>
        ))}
      </View>
      <NqNote />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: GRID, paddingBottom: GRID, flexGrow: 1 },
  label: { marginTop: GRID, fontSize: 15, fontWeight: '600', color: colors.inkSoft },
  codeRow: { flexDirection: 'row', gap: 6, marginTop: 8 },
  codeCell: {
    width: 40,
    height: GRID * 3,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 8,
    backgroundColor: colors.key,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeChar: { fontSize: 38, fontWeight: '900', color: colors.ink, ...num },
  hint: { marginTop: 10, fontSize: 15, color: colors.inkSoft, lineHeight: 21 },
  players: { marginTop: GRID * 1.25, borderTopWidth: 2, borderColor: colors.ink },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: GRID * 2.25,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.inkSoft,
    gap: 10,
  },
  playerName: { flex: 1, fontSize: 18, fontWeight: '700', color: colors.ink },
  waiting: { color: colors.inkSoft, fontWeight: '500' },
  wins: { fontSize: 14, color: colors.inkSoft, ...num },
  status: { fontSize: 14, fontWeight: '700', color: colors.inkSoft },
  statusReady: { color: colors.tick },
  readyBtn: { minHeight: 48 },
  footer: { paddingHorizontal: GRID, paddingBottom: 8, paddingTop: 8, gap: 4, backgroundColor: colors.paper },
  result: { marginTop: 14 },
  roomCode:{fontSize:14,color:colors.inkSoft,marginTop:18},
  history:{marginTop:20,borderTopWidth:2,borderColor:colors.ink,paddingTop:14},
  historyLabel:{fontSize:12,fontWeight:'800',color:colors.inkSoft,letterSpacing:1},
  scoreRow:{flexDirection:'row',alignItems:'center',gap:8,marginTop:12},
  scoreName:{flex:1,minWidth:0,fontSize:17,fontWeight:'800',color:colors.ink,...(Platform.OS==='web'?{overflowWrap:'anywhere'} as TextStyle:{})},
  score:{flexShrink:0,fontSize:32,fontWeight:'900',color:colors.ink,...num},
  historyTitle:{fontSize:17,fontWeight:'800',color:colors.ink,marginTop:18,marginBottom:6},
  historyRow:{paddingVertical:10,borderBottomWidth:StyleSheet.hairlineWidth,borderColor:colors.gridMajor},
  historyWinner:{fontSize:16,fontWeight:'700',color:colors.ink},
  historyMeta:{fontSize:13,lineHeight:19,color:colors.inkSoft,marginTop:3},
  resultMeta: { marginTop: 8, fontSize: 15, color: colors.inkSoft },
  table: { marginTop: 10 },
  story: { marginTop: 10, fontSize: 15, lineHeight: 22, color: colors.ink },
  storyBold: { fontWeight: '900', color: colors.redPen },
  howTo: { marginTop: GRID },
  tRow: { flexDirection: 'row', alignItems: 'center', height: GRID * 1.5 },
  tCell: { flex: 1, fontSize: 16, color: colors.ink, textAlign: 'right' },
  tLabel: { flex: 1.6, textAlign: 'left', color: colors.inkSoft },
  tHead: { fontWeight: '700', color: colors.inkSoft, fontSize: 14 },
  tValue: { fontWeight: '800', ...num },
});
