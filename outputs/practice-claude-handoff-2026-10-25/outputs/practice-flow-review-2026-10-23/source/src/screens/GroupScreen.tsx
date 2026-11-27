import {PlayerSafety} from '../safety/PlayerSafety';
import { Pressable, View } from 'react-native';
import {localeTag} from '../i18n/core';
import { Pressable as CopyPressable, Text, TextInput } from '../i18n/ui';
import {GroupSessionThrone} from '../group/GroupSessionThrone';
import type {GroupSessionFinal} from '../engine/groupSession';
import {questionScale} from '../components/questionTypography';
import {useDesktopSize,useIsDesktop} from '../components/layout';
import {useKeyboardKeys} from '../components/useKeyboardKeys';
import { useCallback,useRef } from 'react';
import { GroupInvite } from '../group/GroupInvite';
import { GroupResults } from '../group/GroupResults';
import { GroupOvertake } from '../group/GroupOvertake';
import { GroupTimeoutSmash } from '../group/GroupTimeoutSmash';
import { isOff } from '../debug';
import { groupFlow } from '../group/telemetry';
import { groupPersonal } from '../engine/groupSession';
import { play as playSound } from '../audio/sounds';
import { haptic } from '../audio/haptics';
import type { GroupSnapshot } from '../net/groupProtocol';
import { trackResultView,trackResultAction } from '../account/track';
import { useEffect, useState } from "react";
import { Modal, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { useGroup } from "../net/useGroup";
import { useTick } from "../components/live";
import { QuestionBoard } from "../components/QuestionBoard";
import { AudioToggle } from "../components/AudioToggle";
import { PlaySurface } from "../components/PlaySurface";
import { NumPad } from "../components/NumPad";
import { Countdown } from "../components/Countdown";
import { HeatBackground } from '../components/HeatBackground';
import { Celebration } from "../components/Celebration";
import { SurveyA, Feedback } from "../components/ResearchCard";
import { NqNote } from "../components/NqNote";
import { GridPaper } from "../components/GridPaper";
import { colors } from "../theme";
import { useMusicScene } from "../audio/useMusicScene";
import { loadName, saveName } from "../settings";
import {
  GROUP_DURATION_MS,
  GROUP_TARGET,
  raceRemaining,
} from "../engine/group";
import { formatTime } from "../engine/modes";

export function GroupScreen({ onExit,inviteCode }: { onExit: () => void;inviteCode?:string }) {
  const [name, setName] = useState("");
  const [code, setCode] = useState(inviteCode??'');
  const [nameLoaded,setNameLoaded]=useState(false),[inviteOpen,setInviteOpen]=useState(false),[resetOpen,setResetOpen]=useState(false),[rulesOpen,setRulesOpen]=useState(false),[archivesOpen,setArchivesOpen]=useState(false),[rosterOpen,setRosterOpen]=useState(false);
  const [closeOpen,setCloseOpen]=useState(false),[throne,setThrone]=useState<{final:GroupSessionFinal;cinematic:boolean}|null>(null);
  const handledFinal=useRef('');
  const joinedInvite=useRef('');
  useEffect(() => {
    void loadName().then(setName).finally(()=>setNameLoaded(true));
  }, []);
  const desktop=useIsDesktop(),{roomy}=useDesktopSize();
  const g = useGroup(name.trim() || "Người chơi");
  const [smashAnchor,setSmashAnchor]=useState<{x:number;y:number}|null>(null);
  const timeoutSmash=<GroupTimeoutSmash key="timeout-smash" event={g.timeoutFx} anchor={smashAnchor}/>;
  const room = g.room;
  const safetyControl=room?<PlayerSafety compact players={[...room.members,...(room.session?.standings??[])].filter(p=>p.id!==g.myId)} leave onBlocked={()=>{g.leave();onExit();}}/>:null;
  useEffect(()=>{const final=room?.session?.closed;if(final&&g.freshFinal===final.id&&handledFinal.current!==final.id){handledFinal.current=final.id;setCloseOpen(false);setResetOpen(false);setThrone({final,cinematic:true});}},[g.freshFinal,room?.session?.closed?.id]);
  useEffect(()=>{if(!room)setThrone(null);else if(throne&&throne.final.id!==room.session?.closed?.id&&!room.archives?.some(a=>a.closed?.id===throne.final.id))setThrone(null);},[room?.code,room?.session?.id]);
  const closeThrone=useCallback(()=>setThrone(null),[]);
  const vinhDanh=room&&throne&&<GroupSessionThrone key={throne.final.id} room={room} final={throne.final} myId={g.myId} cinematic={throne.cinematic} onClose={closeThrone} onNew={room.session?.closed?.id===throne.final.id?()=>{setThrone(null);setResetOpen(true);}:undefined} onLeave={()=>{setThrone(null);g.leave();}}/>;
  useEffect(()=>{if(inviteCode&&joinedInvite.current!==inviteCode&&nameLoaded&&name.trim()&&g.status==='online'){
    joinedInvite.current=inviteCode;if(room?.code!==inviteCode)g.join(inviteCode);
  }},[inviteCode,nameLoaded,name,g.status,room?.code]);
  const openInvite=()=>{if(room)groupFlow('invite_open',room);setInviteOpen(true);};
  const dialogs=room&&<><GroupInvite room={room} open={inviteOpen} onClose={()=>setInviteOpen(false)}/><Modal transparent visible={resetOpen} animationType="fade" onRequestClose={()=>setResetOpen(false)}><View style={styles.modalOverlay}><View accessibilityViewIsModal style={styles.resetCard}>
    <Text style={styles.title}>Bắt đầu buổi mới?</Text><Text style={styles.rule}>Tổng điểm hiện tại sẽ về 0 khi tất cả người đang trong phòng đồng ý. Tổng kết buổi cũ vẫn được giữ.</Text>
    <Pressable accessibilityRole="button" onPress={()=>{g.reset(true);setResetOpen(false);}} style={styles.button}><Text style={styles.buttonText}>Đồng ý buổi mới</Text></Pressable>
    <Pressable accessibilityRole="button" onPress={()=>setResetOpen(false)} style={styles.textButton}><Text style={styles.muted}>Giữ buổi này</Text></Pressable>
  </View></View></Modal><Modal transparent visible={closeOpen} animationType="fade" onRequestClose={()=>setCloseOpen(false)}><View style={styles.modalOverlay}><View accessibilityViewIsModal style={styles.resetCard}>
    <Text style={styles.title}>Chốt buổi · Vinh danh?</Text><Text style={styles.rule}>Chốt bảng điểm sau {room.session?.rounds??0} ván và mở ngai vàng của hội. Cả phòng đang kết nối phải đồng ý. Sau khi chốt, muốn đấu tiếp cần bắt đầu buổi mới.</Text>
    <Pressable accessibilityRole="button" disabled={g.status!=='online'} onPress={()=>{g.closeSession(true);setCloseOpen(false);}} style={styles.button}><Text style={styles.buttonText}>Đồng ý chốt buổi</Text></Pressable>
    <Pressable accessibilityRole="button" onPress={()=>setCloseOpen(false)} style={styles.textButton}><Text style={styles.muted}>Chưa chốt</Text></Pressable>
  </View></View></Modal></>;

  const p = room?.racers.find((p) => p.id === g.myId);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    setStarted(false);
    if (room?.status !== 'playing') return;
    const timer = setTimeout(() => setStarted(true), Math.max(0, room.startAt - Date.now() - g.serverOffset));
    return () => clearTimeout(timer);
  }, [room?.startAt, room?.status, g.serverOffset]);
  useMusicScene(room?.status === "playing" ? "game" : "menu");
  const countdown = !!room && room.status === "playing" && !started;
  const playing =
    room?.status === "playing" && !countdown && !!p && p.hearts > 0;
  const controls = playing && !p?.recoveryUntil && g.status==='online';
  useKeyboardKeys(g.press,!desktop||!controls,undefined,g.skip,g.inputVersion);
  const member = room?.members.find((m) => m.id === g.myId);
  useEffect(()=>{if(room?.status==='ended'&&room.session?.last?.players.some(p=>p.id===g.myId))trackResultView('group');},[room?.status,room?.startAt]);
  const personal=room?.session?groupPersonal(room.session,g.myId):{cta:'Đấu tiếp',text:''};
  const exit = () => {
    if(room?.status==='ended')trackResultAction('group','menu');g.leave();
    onExit();
  };
  const btn = (label: string, fn: () => void) => (
    <Pressable accessibilityRole="button" onPress={fn} style={styles.button}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
  if (room?.status === 'playing') return <View style={styles.root}>
    <GridPaper />
    <HeatBackground combo={p?.combo ?? 0} />
    <SafeAreaView style={{ flex: 1, minHeight: 0 }}>
      <View style={styles.playHead}>
        <CopyPressable accessibilityRole="button" accessibilityLabel="Rời trận đua nhóm" onPress={exit} style={styles.back}><Text style={styles.muted}>← Rời trận</Text></CopyPressable>
        <CopyPressable accessibilityRole="button" accessibilityLabel="Mời bạn vào phòng" onPress={openInvite} style={styles.textButton}><Text style={styles.label}>{room.code.slice(0,3)} {room.code.slice(3)} ↗</Text></CopyPressable>
        <GroupClock startAt={room.startAt} offset={g.serverOffset} />
        {safetyControl}<AudioToggle />
      </View>
      <GroupLiveStrip room={room} myId={g.myId} started={started}/>
      {g.error ? <Text style={styles.error}>{g.error}</Text> : null}
      {!!p?.hearts ? <>
        <Text style={styles.myProgress}>{'❤️'.repeat(p.hearts)}{'♡'.repeat(3-p.hearts)} · {p.score.toLocaleString(localeTag())} điểm{p.debt ? ` · ${p.debt} câu phạt` : ''}</Text>
        <PlaySurface minimumBoardHeight={desktop?undefined:180}
          controls={!desktop?<CopyPressable accessibilityRole="button" accessibilityLabel="Bỏ qua câu này, phạt 1 tim" disabled={!controls} onPress={()=>g.skip({version:g.inputVersion})} style={styles.playSkip}><Text style={styles.playSkipText}>Bỏ qua · −1 ❤️</Text></CopyPressable>:undefined}
          board={<QuestionBoard stableLayout={!desktop} scale={questionScale(desktop,roomy)} question={p.question} input={g.input} inputStore={g.inputStore}
          level={p.question.diff} combo={p.combo} feedback={g.feedback} questionKey={`${room.startAt}:${p.questionId}`}
          active={!countdown} timeoutLoss onSmashAnchor={setSmashAnchor} durationMs={p.budget} startedAt={p.questionAt-g.serverOffset}
          onSkip={desktop&&controls ? () => g.skip({version:g.inputVersion}) : undefined} skipCost="−1 ❤️"
          badge={p.penaltyQuestion ? 'CÂU PHẠT · 0 điểm' : undefined} />}
          pad={desktop?null:<NumPad inputVersion={g.inputVersion} onPress={g.press} disabled={!controls} onSkip={controls ? g.skip : undefined} />} />
      </> : <ScrollView contentContainerStyle={styles.content}><View style={styles.card}>
        <Text style={styles.title}>{p?'Hết tim!':'HỘI ĐANG ĐẤU'}</Text><Text style={styles.rule}>{p?'Bạn đã bị loại. Theo dõi cuộc đua hoặc luyện tập trong khi đợi.':'Bạn vào xem trước, ván sau tới lượt. Không cần nhập lại mã phòng.'}</Text>
        {!p&&<Pressable accessibilityRole="button" onPress={()=>{g.participate(!member?.participating);groupFlow('watch',room);}} style={styles.button}><Text style={styles.buttonText}>{member?.participating?'✓ Đã đăng ký ván sau':'Ván sau tôi chơi'}</Text></Pressable>}
        <SpectatorPractice />
      </View></ScrollView>}
      {dialogs}
      {countdown && <GroupCountdown startAt={room.startAt} offset={g.serverOffset} />}
    </SafeAreaView>{timeoutSmash}
  </View>;
  return <View style={styles.root}><GridPaper/><SafeAreaView style={{flex:1,minHeight:0}}>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.nav}>{safetyControl}<Pressable accessibilityRole="button" onPress={exit} style={styles.textButton}><Text style={styles.muted}>← Đua nhóm</Text></Pressable>{room&&<Pressable accessibilityRole="button" onPress={openInvite} style={styles.textButton}><Text style={styles.navInvite}>♧ Mời bạn</Text></Pressable>}</View>
      {g.error?<Text accessibilityLiveRegion="polite" style={styles.error}>{g.error}</Text>:null}
      {g.status!=='online'&&<View style={styles.connection}><Text style={styles.rule}>{g.status==='connecting'?'Đang kết nối phòng…':'Chưa kết nối được.'}</Text>{g.status==='offline'&&btn('Kết nối lại',g.retry)}</View>}
      {!room?<>
        <Text style={styles.heroTitle}>RỦ HỘI{`\n`}VÀO NHẨM.</Text><Text style={styles.rule}>2–8 người · 30 câu · 3 tim{`\n`}Chơi khách, không cần tài khoản.</Text>
        <View style={styles.card}><Text style={styles.label}>Bạn tên gì?</Text><TextInput accessibilityLabel="Tên người chơi" placeholder="Để cả hội biết ai đang gáy" maxLength={16} value={name} onChangeText={n=>{setName(n);void saveName(n);}} style={styles.input}/>
          <Pressable accessibilityRole="button" disabled={g.status!=='online'||!name.trim()} onPress={g.create} style={[styles.button,(!name.trim()||g.status!=='online')&&styles.disabled]}><Text style={styles.buttonText}>Tạo phòng · Rủ bạn vào</Text></Pressable>
          <View style={styles.divider}/><Text style={styles.label}>{inviteCode?'Bạn được mời vào phòng':'Đã có mã phòng?'}</Text>
          <TextInput accessibilityLabel="Mã phòng nhóm" placeholder="000 000" keyboardType="number-pad" inputMode="numeric" maxLength={7} value={code} onChangeText={v=>setCode(v.replace(/[^0-9]/g,'').slice(0,6))} style={[styles.input,styles.codeInput]}/>
          <Pressable accessibilityRole="button" disabled={code.length!==6||!name.trim()||g.status!=='online'} onPress={()=>g.join(code)} style={[styles.outlineButton,(code.length!==6||!name.trim()||g.status!=='online')&&styles.disabled]}><Text style={styles.outlineText}>Vào phòng</Text></Pressable>
        </View>
      </>:<>
        {room.session?.last?<GroupResults key={room.session.id} room={room} myId={g.myId} onThrone={final=>setThrone({final,cinematic:false})}/>:<>
          <Text style={styles.heroTitle}>AI NGU NHẤT{`\n`}HỘI NÀY?</Text><Text style={styles.rule}>Rủ đủ hội rồi bấm sẵn sàng.{`\n`}Đấu nhiều ván, cộng điểm xem ai làm trùm.</Text>
          <CopyPressable accessibilityRole="button" accessibilityLabel="Mở mã QR và chia sẻ phòng" onPress={openInvite} style={styles.roomCodeCard}><Text style={styles.codeLabel}>MÃ PHÒNG · BẤM ĐỂ MỜI BẠN</Text><Text selectable style={styles.roomCode}>{room.code.slice(0,3)} {room.code.slice(3)}</Text><Text style={styles.rule}>Quét QR · Gửi link · Chơi khách ↗</Text></CopyPressable>
        </>}
        {!!room.session?.last&&<Pressable accessibilityRole="button" accessibilityState={{expanded:rosterOpen}} onPress={()=>setRosterOpen(!rosterOpen)} style={styles.disclosure}><Text style={styles.muted}>Hội trong phòng · {room.members.length}/8 {rosterOpen?'⌃':'⌄'}</Text></Pressable>}
        {(!room.session?.last||rosterOpen)&&<View style={styles.roster}><View style={styles.rosterHead}><Text style={styles.label}>HỘI TRONG PHÒNG</Text><Text style={styles.rule}>{room.members.length}/8</Text></View>
          {room.members.map(m=><View key={m.id} style={styles.member}><Text numberOfLines={1} style={[styles.memberName,m.id===g.myId&&{fontWeight:'900'}]}>{m.ready?'●':'○'} {m.name}{m.id===g.myId?' · Bạn':''}</Text><Text style={styles.memberStatus}>{m.connected===false?'Nối lại…':m.ready?'Sẵn sàng':m.participating===false?'Ngồi xem':'Chưa sẵn sàng'}</Text></View>)}
          <Text style={styles.rule}>Cần ít nhất 2 người tham gia. Ai ngồi xem không giữ cả hội chờ.</Text>
        </View>}
        <Pressable accessibilityRole="button" onPress={()=>setRulesOpen(!rulesOpen)} style={styles.disclosure}><Text style={styles.muted}>Luật đua nhóm {rulesOpen?'⌃':'⌄'}</Text></Pressable>
        {rulesOpen&&<Text style={styles.rule}>30 câu, 3 tim, tối đa 3 phút. Sai / bỏ qua / chạm NGU: −1 tim. Combo 5 gửi câu phạt cho đối thủ theo luật đua. Câu phạt không cộng điểm giải toán. Độ khó thích ứng theo nhịp của bạn. Điểm buổi cộng theo thứ hạng ván, không cộng NQ.</Text>}
        {!room.session?.last&&!!room.archives?.length&&<><Pressable accessibilityRole="button" onPress={()=>setArchivesOpen(!archivesOpen)} style={styles.disclosure}><Text style={styles.muted}>Tổng kết buổi trước {archivesOpen?'⌃':'⌄'}</Text></Pressable>{archivesOpen&&room.archives.map(a=><View key={a.id} style={styles.card}><Text style={styles.label}>{a.rounds} ván · {new Date(a.createdAt).toLocaleDateString(localeTag())}</Text>{a.standings.map(r=><Text key={r.id} style={styles.rule}>{r.rank}. <Text verbatim>{r.name}</Text> · {r.points} điểm</Text>)}{a.closed&&<Pressable accessibilityRole="button" onPress={()=>setThrone({final:a.closed!,cinematic:false})} style={styles.textButton}><Text style={styles.label}>Xem ngai vàng ↗</Text></Pressable>}</View>)}</>}
        {!!room.session?.rounds&&!room.closeVotes?.length&&<Pressable accessibilityRole="button" onPress={()=>setResetOpen(true)} style={styles.textButton}><Text style={styles.muted}>Bắt đầu buổi mới{room.resetVotes?.length?` · ${room.resetVotes.length}/${room.members.filter(m=>m.connected!==false).length} đồng ý`:''}</Text></Pressable>}
        {!!room.session?.rounds&&!room.session.closed&&room.throne===true&&<View style={styles.card}>
          <Text style={styles.label}>CHỐT BUỔI · VINH DANH</Text>
          <Text style={styles.rule}>{room.closeVotes?.length?`${room.closeVotes.length}/${room.members.filter(m=>m.connected!==false).length} người đang kết nối đã đồng ý. Mọi người cần đồng ý để chốt bảng điểm.`:'Hội chơi đủ rồi? Chốt bảng điểm để lên ngai vàng và khoe chiến tích.'}</Text>
          {room.closeVotes?.includes(g.myId)?<Pressable accessibilityRole="button" onPress={()=>g.closeSession(false)} style={styles.outlineButton}><Text style={styles.outlineText}>Rút đồng ý · Đấu tiếp</Text></Pressable>:<Pressable accessibilityRole="button" disabled={g.status!=='online'} onPress={()=>setCloseOpen(true)} style={styles.button}><Text style={styles.buttonText}>{room.closeVotes?.length?'Đồng ý chốt buổi':'Chốt buổi · Vinh danh'}</Text></Pressable>}
        </View>}
        {!!room.session?.closed&&<View style={styles.card}><Text style={styles.label}>BUỔI ĐÃ CHỐT · {room.session.closed.rounds} VÁN</Text><Text style={styles.rule}>Điểm buổi này đã được giữ. Mở ngai vàng hoặc cùng hội bắt đầu buổi mới.</Text><Pressable accessibilityRole="button" onPress={()=>setThrone({final:room.session!.closed!,cinematic:false})} style={styles.button}><Text style={styles.buttonText}>Xem ngai vàng</Text></Pressable></View>}
        {!!room.resetVotes?.length&&<Text accessibilityLiveRegion="polite" style={styles.rule}>Có người đề nghị buổi mới. Tổng điểm chỉ reset khi tất cả người đang trong phòng đồng ý.{room.resetVotes.includes(g.myId)?' Bạn đã đồng ý.':''}</Text>}
        {room.status==='ended'&&room.session?.last?.players.some(p=>p.id===g.myId)&&<><SurveyA key={room.startAt} mode="group"/><Feedback mode="group"/></>}
      </>}
    </ScrollView>
    {room&&<View style={styles.footer}>
      {room.session?.closed?<Text style={styles.readyLine}>Buổi đã kết thúc · Bảng điểm được giữ</Text>:<><Text style={styles.readyLine}>{room.members.some(m=>m.ready)?room.members.filter(m=>m.ready).map(m=>m.id===g.myId?'Bạn':m.name).join(', ')+' đã sẵn sàng':'Chưa ai sẵn sàng'} · {room.members.filter(m=>m.ready).length}/{room.members.filter(m=>m.participating!==false).length}</Text>
      <View style={styles.footerActions}><Pressable accessibilityRole="button" disabled={g.status!=='online'||!!room.closeVotes?.length} onPress={()=>{if(room.status==='ended'&&!member?.ready)trackResultAction('group','ready');g.ready(!member?.ready);}} style={[styles.button,{flex:1},(g.status!=='online'||!!room.closeVotes?.length)&&styles.disabled]}><Text style={styles.buttonText}>{room.closeVotes?.length?'Đang chờ chốt buổi':member?.ready?'✓ Đã sẵn sàng · Huỷ':room.status==='ended'?personal.cta:'Sẵn sàng đấu'}</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>g.participate(member?.participating===false)} style={styles.watchButton}><Text style={styles.outlineText}>{member?.participating===false?'Vào đấu':'Ngồi xem'}</Text></Pressable></View></>}
      <Pressable accessibilityRole="button" onPress={()=>{if(room.status==='ended')trackResultAction('group','leave');g.leave();}} style={styles.leaveButton}><Text style={styles.muted}>Rời phòng</Text></Pressable>
    </View>}
    {dialogs}
  </SafeAreaView>{timeoutSmash}{vinhDanh}</View>;
}
function GroupLiveStrip({room,myId,started}:{room:GroupSnapshot;myId:string;started:boolean}){
 const previous=useRef<{start:number;rank:number}|null>(null),[rise,setRise]=useState(0);
 const order=room.confirmedOrder??room.racers.map(p=>p.id),rank=order.indexOf(myId)+1;
 useEffect(()=>{const old=previous.current;previous.current={start:room.startAt,rank};if(!isOff('fx')&&started&&rank>0&&old&&old.start===room.startAt&&old.rank>rank){setRise(rank);playSound('levelup',{volume:.35});haptic('light');}},[rank,started,room.startAt]);
 useEffect(()=>{if(!rise)return;const timer=setTimeout(()=>setRise(0),1000);return()=>clearTimeout(timer);},[rise]);
 return <View><ScrollView horizontal style={styles.rankingStrip} contentContainerStyle={styles.rankingLine} showsHorizontalScrollIndicator={false}>{order.map((id,i)=>{const x=room.racers.find(p=>p.id===id)!;return <View key={id} style={[styles.racer,id===myId&&styles.me]}><Text numberOfLines={1} style={styles.rankName}>{i+1}. <Text >{id===myId?'Bạn':x.name}</Text> · {x.hearts?`còn ${raceRemaining(x)}`:'hết tim'}</Text></View>;})}</ScrollView><View style={{height:24,position:'relative'}}>{rise>0&&<GroupOvertake key={rise} rank={rise}/>}</View></View>;
}

function GroupClock({startAt, offset}: {startAt: number; offset: number}) {
  useTick(250, true);
  return <Text style={styles.label}>{formatTime(Math.max(0, GROUP_DURATION_MS-Math.max(0,Date.now()+offset-startAt))).slice(0,-3)}</Text>;
}
function GroupCountdown({startAt, offset}: {startAt: number; offset: number}) {
  useTick(100, true);
  return <Countdown value={Math.max(1,Math.ceil((startAt-Date.now()-offset)/650))} />;
}
function SpectatorPractice() {
  const [n, setN] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState("");
  const a = 7 + (n % 13),
    b = 3 + (n % 9);
  return (
    <View>
      <Text style={styles.label}>
        Luyện tập: {a} × {b}
      </Text>
      <TextInput
        accessibilityLabel="Đáp án luyện tập"
        keyboardType="number-pad"
        value={answer}
        onChangeText={setAnswer}
        style={styles.input}
      />
      <Pressable
        accessibilityRole="button"
        style={styles.button}
        onPress={() => {
          setResult(Number(answer) === a * b ? "✓ Đúng!" : `Đáp án: ${a * b}`);
          setN((x) => x + 1);
          setAnswer("");
        }}
      >
        <Text style={styles.buttonText}>Trả lời</Text>
      </Pressable>
      <Text style={styles.rule}>{result} · không ảnh hưởng trận đấu</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  nav:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},navInvite:{fontSize:15,fontWeight:'800',color:colors.ink},textButton:{minHeight:44,justifyContent:'center'},heroTitle:{fontSize:38,lineHeight:43,fontWeight:'900',letterSpacing:-1,color:colors.ink},
  disabled:{opacity:.4},outlineButton:{minHeight:48,borderWidth:1.5,borderColor:colors.ink,borderRadius:10,padding:12,alignItems:'center',justifyContent:'center'},outlineText:{fontSize:14,fontWeight:'700',color:colors.ink},codeInput:{fontSize:30,fontWeight:'800',letterSpacing:5,textAlign:'center'},divider:{height:1,backgroundColor:colors.gridMajor,marginVertical:6},roomCodeCard:{padding:18,alignItems:'center',gap:8,borderWidth:2,borderColor:colors.ink,borderRadius:14,backgroundColor:'#FFF6CC'},codeLabel:{fontSize:10,fontWeight:'800',letterSpacing:1,color:colors.inkSoft},roomCode:{fontSize:48,lineHeight:58,letterSpacing:4,fontWeight:'900',color:colors.ink},roster:{gap:8,paddingVertical:8},rosterHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},member:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:10,borderBottomWidth:1,borderColor:colors.gridMajor},memberName:{flex:1,minWidth:0,fontSize:16,color:colors.ink,fontWeight:'600'},memberStatus:{fontSize:12,fontWeight:'600',color:colors.inkSoft},disclosure:{minHeight:44,justifyContent:'center',borderTopWidth:1,borderColor:colors.gridMajor},connection:{padding:12,gap:8,borderRadius:10,backgroundColor:colors.gridLine},readyLine:{fontSize:12,lineHeight:17,fontWeight:'600',color:colors.inkSoft,textAlign:'center'},footerActions:{flexDirection:'row',gap:8,width:'100%',maxWidth:640,alignSelf:'center'},watchButton:{paddingHorizontal:14,minHeight:48,borderWidth:1,borderColor:colors.gridMajor,borderRadius:12,justifyContent:'center'},leaveButton:{minHeight:36,alignItems:'center',justifyContent:'center'},modalOverlay:{flex:1,backgroundColor:'rgba(28,42,74,.5)',padding:20,justifyContent:'center'},resetCard:{maxWidth:440,width:'100%',alignSelf:'center',padding:20,borderRadius:16,backgroundColor:colors.paper,gap:16},rise:{position:'absolute',alignSelf:'center',top:36,zIndex:3,paddingHorizontal:12,paddingVertical:5,backgroundColor:colors.highlighter,color:colors.ink,fontSize:13,fontWeight:'900',borderRadius:8},
  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    padding: 20,
    gap: 12,
  },
  head: { gap: 12 },
  title: { fontSize: 30, fontWeight: "900", color: colors.ink },
  muted: { color: colors.inkSoft, fontSize: 15 },
  rule: { fontSize: 14, lineHeight: 21, color: colors.inkSoft },
  label: { fontSize: 17, fontWeight: "700", color: colors.ink },
  error: { color: colors.redPen },
  card: {
    backgroundColor: colors.key,
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.ink,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.inkSoft,
    borderRadius: 10,
    padding: 14,
    fontSize: 18,
    color: colors.ink,
    backgroundColor: colors.paper,
  },
  button: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.ink,
    alignItems: "center",
  },
  buttonText: { fontSize: 17, fontWeight: "800", color: colors.paper },
  racer: {
    borderWidth: 1,
    borderColor: colors.gridMajor,
    borderRadius: 8,
    padding: 8,
  },
  me: { borderColor: colors.redPen, backgroundColor: colors.highlighter },
  footer: { paddingHorizontal: 20, paddingBottom: 8, paddingTop: 8, gap: 6, backgroundColor: colors.paper },
  playSkip:{minHeight:44,alignItems:'center',justifyContent:'center'},playSkipText:{fontSize:14,fontWeight:'700',color:colors.inkSoft},
  playHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, minHeight: 44, gap: 8 },
  back: { minHeight: 44, justifyContent: 'center' },
  rankingStrip: { flexGrow: 0, flexShrink: 0, height: 40 },
  rankingLine: { paddingHorizontal: 12, alignItems: 'center', gap: 8 },
  rankName: { color: colors.ink, fontSize: 12, fontWeight: '700', maxWidth: 160 },
  myProgress: { color: colors.ink, textAlign: 'center', fontSize: 14, fontWeight: '700', paddingVertical: 4 },
});
