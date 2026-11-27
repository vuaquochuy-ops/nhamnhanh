import React, {useState} from 'react';
import {SafariNotePill,SafariNoteCard} from '../../components/SafariNote';
import {RoomBeforeMatch} from './VersusInviteParts';
import {Platform, View, Pressable, ScrollView, StyleSheet} from 'react-native';
import {t, localeTag} from '../../i18n/core';

import {Text} from '../../i18n/ui';

import {Button} from '../../components/Button';
import {NativeButton, NativeTopBar, nativeCard} from '../../native/NativeChrome';
import {HowToPlay1v1} from '../../components/HowToPlay1v1';
import {VersusResultHero} from '../../components/VersusResultHero';
import {Reveal, StatDuel, VersusFaceoff, useResultReveal, type DuelStat} from '../../components/VersusResultParts';
import {versusHeadline} from '../../engine/versusResult';
import {api} from '../../account/api';
import {type VersusHistoryPage, type VersusHistoryRow} from '../../net/versusHistoryProtocol';

import {type EndMsg, type RoomMsg} from '../../net/useVersus';
import {formatTime} from '../../engine/modes';
import {colors, GRID, num} from '../../theme';
import {useIsDesktop} from '../../components/layout';
import {useShortcuts} from '../../components/useKeyboardKeys';
import {SurveyA, Feedback} from '../../components/ResearchCard';
import {NqNote} from '../../components/NqNote';

interface Props {
  room: RoomMsg;
  error?:string|null;
  myId: string;
  end: EndMsg | null;
  onReady: (ready: boolean) => void;
  onLeave: () => void;
  /** Chặn/báo cáo đối thủ, đặt ở góc phải thanh trên. */
  safety?: React.ReactNode;
}

export function RoomView({ room, myId, end, onReady, onLeave, error, safety }: Props) {
  const me = room.players.find((p) => p.id === myId);
  const other = room.players.find((p) => p.id !== myId);
  const ready = me?.ready ?? false;
  const reconnecting=room.players.some(p=>p.connected===false);
  const desktop = useIsDesktop();
  useShortcuts({ enter: () => {if(!reconnecting&&(!end||other))onReady(!ready);} }, desktop);

  const headline=end?resultHeadline(end):null;
  const won=end?.winner===myId;
  const readyLabel=ready?'Huỷ sẵn sàng':!end?'Sẵn sàng':!other?'Chờ đối thủ quay lại':won?headline!.winnerCta:headline!.loserCta;

  return (
    <View style={{flex:1,minHeight:0}}>
    <ScrollView contentContainerStyle={styles.root}>
      <NativeTopBar title="Phòng 1v1" backLabel="Rời phòng" onBack={onLeave} right={safety}/>
      {end&&<ResultCard key={end.resultId??`${end.winner}:${end.durationMs}`} end={end} myId={myId}/>}
      {end?<><Text style={styles.roomCode}>Mã phòng · {room.code}</Text>
      <View style={styles.players}>
        {[me, other].map((p, i) => (
          <View key={p?.id ?? `empty${i}`} style={styles.playerRow}>
            <Text verbatim={!!p&&p.id!==myId} style={[styles.playerName, !p && styles.waiting]} numberOfLines={1}>
              {p ? (p.id === myId ? `${p.name} (bạn)` : p.name) : 'Đang chờ người thứ hai…'}
            </Text>
            {p && <Text style={styles.wins}>Trong phòng: {p.wins} thắng</Text>}
            {p && (
              <Text style={[styles.status, p.ready && styles.statusReady]}>
                {p.connected===false?'Đang kết nối lại…':p.ready ? 'Sẵn sàng' : 'Chưa sẵn sàng'}
              </Text>
            )}
          </View>
        ))}
      </View>


      </>:<RoomBeforeMatch room={room} myId={myId}/>}

      {reconnecting&&<Text accessibilityLiveRegion="polite" style={styles.hint}>Đang chờ người chơi kết nối lại. Phòng chờ giữ chỗ tối đa 60 giây.</Text>}
      {!!error&&<Text accessibilityLiveRegion="polite" style={[styles.hint,{color:colors.redPen}]}>{error}</Text>}
      {end && <Feedback mode="versus" />}
      {desktop && <Text style={styles.hint}>Nhấn Enter để {ready ? 'huỷ sẵn sàng' : 'sẵn sàng'}.</Text>}
      {!end && (
        <View style={styles.howTo}>
          <HowToPlay1v1 compact legacy={room.rules!=='vs7'} />
        </View>
      )}
      {ready && !other?.ready && (
        <Text  style={styles.hint}>
          {other ? `Đang chờ ${other.name} sẵn sàng…` : 'Trận sẽ bắt đầu khi có đủ 2 người sẵn sàng.'}
        </Text>
      )}
      {Platform.OS==='web'&&end&&<SafariNoteCard surface="versus" context="result" identity={end.resultId??room.code+':'+end.durationMs} opponent={other?.name??end.stats.find(p=>p.id!==myId)?.name}/>}
    </ScrollView>
      <View style={styles.footer}>
      {end?.reason === 'finish' && <SurveyA key={end.durationMs} mode="versus" />}
      {Platform.OS==='web'&&!end&&<SafariNotePill surface="versus" context="lobby" identity={room.code} opponent={other?.name}/>}
      <NativeButton
        light={ready}
        disabled={reconnecting || (!!end&&!other)}
        onPress={() => onReady(!ready)}
      >{readyLabel}</NativeButton>
        <Pressable accessibilityRole="button" onPress={onLeave} style={styles.leave}><Text style={styles.leaveText}>Rời phòng</Text></Pressable>
      </View>
    </View>
  );
}

function resultHeadline(end:EndMsg){
  return end.headline??versusHeadline({winner:end.stats.find(p=>p.id===end.winner)?.name??'Người thắng',loser:end.stats.find(p=>p.id!==end.winner)?.name??t('Đối thủ'),draw:end.winner==='',cause:end.cause??(end.reason==='finish'?'finish':'disconnect')});
}
type Outcome='win'|'loss'|'draw'|'void'|'other';
const OUTCOME:Record<Outcome,{label:string;tone:object}>={win:{label:'THẮNG',tone:{backgroundColor:colors.tick,borderColor:colors.tick}},loss:{label:'THUA',tone:{backgroundColor:colors.redPen,borderColor:colors.redPen}},draw:{label:'HÒA',tone:{backgroundColor:colors.inkSoft,borderColor:colors.inkSoft}},void:{label:'HỦY',tone:{backgroundColor:'transparent',borderColor:colors.gridMajor}},other:{label:'·',tone:{backgroundColor:colors.inkSoft,borderColor:colors.inkSoft}}};
const outcomeOf=(r:VersusHistoryRow,mine:number):Outcome=>r.cause==='cancelled'?'void':r.winner===null?'draw':mine<0?'other':r.winner===mine?'win':'loss';
/** Lịch sử cặp: phong độ 5 trận hiện ngay ở nút gập; mở ra là thẻ từng trận với nhãn thắng/thua theo góc nhìn của bạn và tỷ số bạn trước. */
function HistoryCard({end,myId}:{end:EndMsg;myId:string}){
  const h=end.history;
  const [rows,setRows]=useState<VersusHistoryRow[]>(h?.rows??[]),[next,setNext]=useState(h?.next??null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[open,setOpen]=useState(false);
  if(!h)return <Text style={styles.hint}>Lịch sử đối đầu chưa tải được. Kết quả trận này vẫn giữ trên màn.</Text>;
  const more=async()=>{if(!next||busy)return;setBusy(true);setError('');try{const p=await api<VersusHistoryPage>(`versus/history?draw=1&pair=${h.pairId}&before=${next}`);setRows(old=>[...old,...p.rows.filter(r=>!old.some(x=>x.id===r.id))]);setNext(p.next);}catch{setError('Chưa tải thêm được lịch sử. Bấm để thử lại.');}finally{setBusy(false);}};
  const mine=h.players.findIndex(p=>p.id===myId);
  const form=rows.filter(r=>r.cause!=='cancelled').slice(0,5);
  return <View style={styles.history}>
    <Pressable accessibilityRole="button" accessibilityState={{expanded:open}} onPress={()=>setOpen(!open)} style={styles.disclosure}>
      <View style={{flex:1,minWidth:0,gap:4}}>
        <Text style={styles.disclosureText}>Các trận gần nhất · {h.total} trận đã ghi</Text>
        {mine>=0&&form.length>0&&<View style={styles.form}><Text style={styles.formLabel}>Phong độ</Text>{form.map(r=>{const o=outcomeOf(r,mine);return <View key={r.id} style={[styles.formDot,o==='win'&&styles.formWin,o==='loss'&&styles.formLoss]}/>;})}</View>}
      </View>
      <Text style={styles.disclosureText}>{open?'⌃':'⌄'}</Text>
    </Pressable>
    {open&&<>
    <Text style={styles.hint}>Lịch sử từ {new Date(h.startedAt).toLocaleDateString(localeTag())}. Bỏ cuộc và mất kết nối ghi riêng.</Text>
    {rows.map(r=>{const o=outcomeOf(r,mine),[a,b]=mine===1?[r.score[1],r.score[0]]:r.score;return <View key={r.id} style={styles.match}>
      <View style={[styles.badge,OUTCOME[o].tone]}><Text style={[styles.badgeText,o==='void'&&{color:colors.inkSoft}]}>{OUTCOME[o].label}</Text></View>
      <View style={{flex:1,minWidth:0}}>
        <Text numberOfLines={1} style={styles.historyWinner}>{r.cause==='cancelled'?'Hủy trước khi bắt đầu':r.winner===null?'Hòa · cả hai cùng gục':`${r.names[r.winner]} thắng`}</Text>
        <Text style={styles.historyMeta}>{r.cause==='finish'?formatTime(r.durationMs):r.cause==='leave'?'Đối thủ bỏ cuộc':r.cause==='disconnect'?'Đối thủ mất kết nối':'Không tính tỷ số'} · {new Date(r.created).toLocaleString(localeTag(),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</Text>
      </View>
      {r.cause==='finish'&&<Text verbatim style={styles.matchScore}>{a}–{b}</Text>}
    </View>;})}
    {!!error&&<Text style={styles.hint}>{error}</Text>}
    {next!==null&&<Button label={busy?'Đang tải…':error?'Thử tải lại':'Xem thêm lịch sử'} variant="quiet" onPress={()=>void more()} disabled={busy}/>}
    </>}
  </View>;
}
function ResultCard({ end, myId }: { end: EndMsg; myId: string }) {
  const resultId=end.resultId??`${end.winner}:${end.durationMs}`;
  const animate=useResultReveal(resultId);
  const won = end.winner === myId;
  const me = end.stats.find((s) => s.id === myId);
  const opp = end.stats.find((s) => s.id !== myId);
  const h=end.history,mine=h?h.players.findIndex(p=>p.id===myId):-1;
  const side=(i:number)=>h&&mine>=0?{wins:h.players[i].wins,before:h.before[i]}:{};
  const oppName=opp?.name ?? t('Đối thủ');
  const stats:DuelStat[]=[
    {label:'Câu đúng',mine:me?.correct??0,theirs:opp?.correct??0},
    {label:'Câu sai',mine:me?.wrong??0,theirs:opp?.wrong??0,lowerBetter:true},
    {label:'Combo dài nhất',mine:me?.bestCombo??0,theirs:opp?.bestCombo??0,prefix:'×'},
    {label:'Đẩy câu phạt sang',mine:me?.sent??0,theirs:opp?.sent??0},
    {label:'Bị đẩy câu phạt',mine:me?.received??0,theirs:opp?.received??0,lowerBetter:true},
  ];

  const [details,setDetails]=useState(false);
  return (
    <View style={styles.result}>
      <VersusResultHero resultId={resultId} headline={resultHeadline(end)} won={won&&end.cause!=='cancelled'}
        speaker={end.winner&&end.cause!=='cancelled'?end.stats.find(p=>p.id===end.winner)?.name:undefined} others={end.stats.filter(p=>p.id!==end.winner).map(p=>p.name)}/>
      <View style={styles.faceCard}>
      <VersusFaceoff resultId={resultId} animate={animate} winner={end.cause==='cancelled'?'':end.winner}
        left={{id:myId,name:me?.name??t('Bạn'),me:true,...side(mine)}} right={{id:opp?.id??'',name:oppName,me:false,...side(1-mine)}}
        label={h&&mine>=0?'Tỷ số đối đầu':'Trận này'}/>
      <Reveal id={animate?resultId+':meta':null} delay={700}><Text  style={styles.resultMeta}>
        {end.winner===''?'Hòa · cả hai cùng gục':end.cause==='cancelled'?'Trận hủy trước khi bắt đầu':`${end.history?.players.find(p=>p.id===end.winner)?.name??end.stats.find(p=>p.id===end.winner)?.name??t('Đối thủ')} vừa thắng · ${formatTime(end.durationMs)}`}
      </Text></Reveal>
      </View>
      <Reveal id={animate?resultId+':story':null} delay={820} style={styles.moment}>
      <Text style={styles.story}>
        Bạn bị đẩy <Text style={styles.storyBold}>{me?.received ?? 0} câu phạt</Text> và đẩy sang{' '}
        <Text verbatim>{oppName}</Text> <Text style={styles.storyBold}>{me?.sent ?? 0} câu</Text>. Bạn đã giải tổng cộng{' '}
        <Text style={styles.storyBold}>{me?.correct ?? 0} câu</Text>.
      </Text>
      </Reveal>
      <Pressable accessibilityRole="button" accessibilityState={{expanded:details}} onPress={()=>setDetails(!details)} style={styles.disclosure}><Text style={styles.disclosureText}>Thống kê trận này</Text><Text style={styles.disclosureText}>{details?'⌃':'⌄'}</Text></Pressable>
      {details&&<View style={styles.detailCard}><StatDuel resultId={resultId} animate={animate} stats={stats} theirName={oppName}/></View>}
      <HistoryCard end={end} myId={myId}/>
      <NqNote />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: 20, paddingBottom: GRID, flexGrow: 1, gap: 12, width: '100%', maxWidth: 640, alignSelf: 'center' },
  codeCard: { ...nativeCard, padding: 18, alignItems: 'center', gap: 6, backgroundColor: '#FFF6CC' },
  codeLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: colors.inkSoft, textTransform: 'uppercase' },
  codeValue: { fontSize: 48, lineHeight: 58, letterSpacing: 4, fontWeight: '900', color: colors.ink, ...num },
  avatar: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: colors.ink, backgroundColor: colors.highlighter, alignItems: 'center', justifyContent: 'center' }, avatarEmpty: { backgroundColor: colors.paper, borderStyle: 'dashed', borderColor: colors.inkSoft }, avatarText: { fontSize: 17, fontWeight: '900', color: colors.ink },
  statusWait: { backgroundColor: colors.paper, color: colors.inkSoft },
  leave: { minHeight: 44, alignItems: 'center', justifyContent: 'center' }, leaveText: { fontSize: 14, fontWeight: '700', color: colors.inkSoft },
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
  hint: { fontSize: 14, color: colors.inkSoft, lineHeight: 20, textAlign: 'center' },
  players: { ...nativeCard, paddingHorizontal: 14 },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: colors.gridMajor,
    gap: 12,
  },
  playerName: { fontSize: 17, fontWeight: '800', color: colors.ink },
  waiting: { color: colors.inkSoft, fontWeight: '500' },
  wins: { fontSize: 14, color: colors.inkSoft, ...num },
  status: { fontSize: 12, fontWeight: '800', color: colors.ink, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: colors.highlighter, overflow: 'hidden' },
  statusReady: { backgroundColor: '#D7F0E5', color: '#11624D' },
  readyBtn: { minHeight: 48 },
  footer: { paddingHorizontal: 20, paddingBottom: 8, paddingTop: 10, gap: 4, backgroundColor: colors.paper, borderTopWidth: 1, borderColor: colors.gridMajor },
  result: { gap: 12 },
  roomCode:{fontSize:13,color:colors.inkSoft,textAlign:'center'},
  history:{marginTop:18,gap:4},
  historyTitle:{fontSize:15,fontWeight:'800',color:colors.ink,marginTop:6,marginBottom:2},
  match:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:10,paddingHorizontal:12,marginTop:8,borderRadius:14,borderWidth:1.5,borderColor:colors.ink,backgroundColor:colors.key},
  badge:{minWidth:52,paddingVertical:4,paddingHorizontal:6,borderRadius:6,borderWidth:1.5,alignItems:'center'},
  badgeText:{fontSize:11,fontWeight:'900',letterSpacing:.8,color:colors.key},
  matchScore:{fontSize:22,fontWeight:'900',color:colors.ink,...num},
  form:{flexDirection:'row',alignItems:'center',gap:5},
  formLabel:{fontSize:11,fontWeight:'800',color:colors.inkSoft,marginRight:2},
  formDot:{width:10,height:10,borderRadius:5,backgroundColor:colors.gridMajor},
  formWin:{backgroundColor:colors.tick},
  formLoss:{backgroundColor:'transparent',borderWidth:2,borderColor:colors.redPen},
  historyWinner:{fontSize:16,fontWeight:'700',color:colors.ink},
  historyMeta:{fontSize:13,lineHeight:19,color:colors.inkSoft,marginTop:3},
  resultMeta: { marginTop: 8, fontSize: 14, lineHeight: 20, color: colors.inkSoft, textAlign: 'center' },
  moment: { padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: colors.ink, backgroundColor: '#FFF6CC' },
  faceCard: { ...nativeCard, paddingHorizontal: 14, paddingBottom: 14 },
  disclosure: { minHeight: 48, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1.5, borderColor: colors.ink, borderRadius: 14, backgroundColor: colors.key },
  disclosureText: { fontSize: 14, lineHeight: 21, fontWeight: '700', color: colors.ink },
  detailCard: { padding: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.gridMajor, backgroundColor: colors.key, marginTop: -6 },
  story: { fontSize: 15, lineHeight: 23, color: colors.ink },
  storyBold: { fontWeight: '900', color: colors.ink, backgroundColor: 'rgba(255,228,92,0.75)' },
  howTo: { marginTop: GRID },
});
