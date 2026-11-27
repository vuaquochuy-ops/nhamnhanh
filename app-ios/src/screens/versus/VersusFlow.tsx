import {useAndroidBackAction} from '../../native/useAndroidBack';
import {InviteEntry, inviteEvent} from './VersusInviteParts';
import {versusJoinAfterEscape} from '../../account/browserEscape';
import {PlayerSafety} from '../../safety/PlayerSafety';
import {View, ActivityIndicator, StyleSheet, Modal} from 'react-native';
import {Text, Pressable} from '../../i18n/ui';
import {t} from '../../i18n/core';
import {trackResultView, trackResultAction} from '../../account/track';
import {useCallback, useEffect, useRef, useState} from 'react';

import {SafeAreaView} from 'react-native-safe-area-context';
import {GridPaper} from '../../components/GridPaper';
import {Button} from '../../components/Button';
import {useVersus} from '../../net/useVersus';
import {loadName, saveName} from '../../settings';
import {LobbyView} from './LobbyView';
import {RoomView} from './RoomView';
import {VersusGameView} from './VersusGameView';
import {colors, GRID} from '../../theme';
import {Narrow, useIsDesktop} from '../../components/layout';

/** Toàn bộ luồng 1v1: kết nối → sảnh → phòng → trận đấu → kết quả → đấu lại. */
export function VersusFlow({ onExit,inviteCode,joinCode }: { onExit: () => void;inviteCode?:string;joinCode?:string }) {
  const [name, setName] = useState('');
  const [code,setCode]=useState(joinCode??'');
  const [invitation,setInvitation]=useState(inviteCode??null),[loaded,setLoaded]=useState(false),[hadName,setHadName]=useState(false),[manual,setManual]=useState(false);
  const autoSent=useRef(false),opened=useRef('');
  const nameRef = useRef('');
  nameRef.current = name;
  useEffect(() => {
    let alive=true;void loadName().then(n=>{if(!alive)return;if(n)setName(n);setHadName(!!n?.trim());setLoaded(true);},()=>{if(alive)setLoaded(true);});return()=>{alive=false;};
  }, []);

  const desktop = useIsDesktop();
  const [exitConfirm,setExitConfirm]=useState(false);
  const v = useVersus(useCallback(() => nameRef.current.trim() || t('Người chơi'), []));
  // Mã nhập ở tab Cùng bạn: vào phòng một lần sau khi đọc xong tên đã lưu, như link mời nhóm.
  const joinedCode=useRef<string|null>(null);
  useEffect(()=>{if(joinCode&&loaded&&joinedCode.current!==joinCode&&!v.room){joinedCode.current=joinCode;v.join(joinCode);}},[joinCode,loaded,v.room]);
  useEffect(()=>{if(!inviteCode||opened.current===inviteCode)return;opened.current=inviteCode;setInvitation(inviteCode);autoSent.current=false;setManual(false);inviteEvent('invite_open',{joinVia:'link'});},[inviteCode]);
  useEffect(()=>{
   if(!invitation||!loaded||(!hadName&&!manual)||autoSent.current||v.room)return;
   const enter=()=>{if(v.status!=='online'||!versusJoinAfterEscape()||autoSent.current)return;if(!v.join(invitation,'link'))return;autoSent.current=true;inviteEvent(manual?'invite_join_manual':'invite_join_auto',{joinVia:'link'});};
   enter();const timer=setInterval(enter,100);return()=>clearInterval(timer);
  },[invitation,loaded,hadName,manual,v.status,!!v.room,v.error]);
  useEffect(()=>{if(!invitation||!v.room)return;if(v.room.code!==invitation)v.leave();else setInvitation(null);},[invitation,v.room?.code]);
  const dismissInvite=(action='invite_dismiss')=>{inviteEvent(action,{joinVia:'link'});setInvitation(null);setManual(false);v.cancelEntry();};


  useEffect(()=>{if(v.end&&v.status==='online'&&v.room)trackResultView('versus',{rules:v.end.rules,versusMeasure:v.end.experiment,versusArm:v.end.arm,versusMatch:v.end.resultId,resultCopy:v.end.headline?.id,resultCause:v.end.cause,resultWon:v.end.winner===v.myId?1:0,h2hGap:v.end.history?(()=>{const mine=v.end!.history!.players.find(p=>p.id===v.myId),other=v.end!.history!.players.find(p=>p.id!==v.myId);return mine&&other?mine.wins-other.wins:undefined;})():undefined});},[v.end,v.status,!!v.room]);
  const onNameChange = (n: string) => {
    setName(n);
    void saveName(n);
  };

  const leaveRoom = () => {
    if(v.end)trackResultAction('versus','leave',{rules:v.end.rules,versusMeasure:v.end.experiment,versusArm:v.end.arm,versusMatch:v.end.resultId});
    v.leave();
  };
  const leaveLobby = () => {v.leave();onExit();};
  useAndroidBackAction(v.phase==='countdown' || v.phase==='playing' ? () => setExitConfirm(true) : v.room ? leaveRoom : leaveLobby);
  const safety=v.room?<PlayerSafety compact players={v.room.players.filter(p=>p.id!==v.myId)} leave onBlocked={()=>{v.leave();onExit();}}/>:null;
  let body: React.ReactNode;
  if (v.status !== 'online' && v.room) {
    body=<View style={styles.center}><ActivityIndicator color={colors.ink}/><Text style={styles.msg}>Đang kết nối lại phòng chờ…</Text>{v.error&&<Text style={styles.msg}>{v.error}</Text>}{v.status==='offline'&&<Button label="Thử lại" onPress={v.retry}/>}<Button label="Rời phòng" variant="quiet" onPress={v.leave}/></View>;
  } else if (v.forfeiting && (v.phase === 'countdown' || v.phase === 'playing')) {
    // Vừa bấm Rời trận: chờ server chấm thua rồi hiện màn kết quả trong phòng cũ (Huy 17/11), không lộ màn tạo phòng giữa chừng.
    body = <View style={styles.wait}><ActivityIndicator color={colors.ink}/><Text style={styles.msg}>Đang ghi kết quả…</Text></View>;
  } else if (v.phase === 'countdown' || v.phase === 'playing') {
    body = <><VersusGameView v={v} onForfeit={() => setExitConfirm(true)} desktop={desktop} safety={safety}/>
      <Modal visible={exitConfirm} transparent animationType="fade" onRequestClose={() => setExitConfirm(false)}>
        <View style={styles.confirmBackdrop}><View style={styles.confirm}>
          <Text style={styles.confirmTitle}>Rời trận sẽ tính thua</Text>
          <Text style={styles.msg}>Đối thủ được tính thắng từ khi đếm ngược bắt đầu.</Text>
          <Pressable accessibilityRole="button" style={styles.confirmBtn} onPress={() => setExitConfirm(false)}><Text style={styles.confirmLabel}>Tiếp tục đấu</Text></Pressable>
          <Pressable accessibilityRole="button" style={styles.confirmBtn} onPress={() => { setExitConfirm(false); v.forfeit(); }}><Text style={styles.confirmLabel}>Rời trận</Text></Pressable>
        </View></View>
      </Modal></>;
  } else if (v.room&&(!invitation||v.room.code===invitation)) {
    body = <RoomView safety={safety} error={v.error} room={v.room} myId={v.myId} end={v.end} onReady={ready=>{if(v.end&&ready)trackResultAction('versus','ready',{rules:v.end.rules,versusMeasure:v.end.experiment,versusArm:v.end.arm,versusMatch:v.end.resultId});v.setReady(ready);}} onLeave={()=>{if(v.end)trackResultAction('versus','leave',{rules:v.end.rules,versusMeasure:v.end.experiment,versusArm:v.end.arm,versusMatch:v.end.resultId});v.leave();}} />;
  } else if(invitation) {
    body=<InviteEntry code={invitation} name={name} auto={loaded&&hadName} entering={v.entering||manual&&!v.error} error={v.error} errorCode={v.errorCode} onNameChange={onNameChange} onJoin={()=>setManual(true)} onCancel={()=>dismissInvite(v.error||hadName?'invite_dismiss':'invite_create_instead')} onCreate={()=>{inviteEvent('invite_create_instead',{joinVia:'link'});setInvitation(null);setManual(false);v.create();}} onBack={()=>{dismissInvite();onExit();}}/>;
  } else {
    body = (
      <LobbyView
        name={name}
        code={code}
        onCodeChange={setCode}
        status={v.status}
        entering={v.entering}
        onCancel={v.cancelEntry}
        onRetry={v.retry}
        onNameChange={onNameChange}
        onCreate={v.create}
        onJoin={v.join}
        onBack={leaveLobby}
        error={v.error}
      />
    );
  }

  return (
    <View style={[styles.root, desktop && styles.rootDesktop]}>
      <GridPaper />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>{v.phase!=='playing'&&v.phase!=='countdown'&&!(v.room&&v.status==='online')&&safety}
        {v.phase === 'countdown' || v.phase === 'playing' ? body : <Narrow>{body}</Narrow>}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  rootDesktop: { backgroundColor: 'transparent' },
  safe: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', paddingHorizontal: GRID, gap: 12 },
  msgTitle: { fontSize: 26, fontWeight: '900', color: colors.ink },
  msg: { fontSize: 16, lineHeight: 23, color: colors.inkSoft },
  url: { fontSize: 14, color: colors.inkSoft, fontFamily: undefined },
  btn: { marginTop: 8 },
  wait: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  confirmBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  confirm: { width: '100%', maxWidth: 380, backgroundColor: colors.paper, borderRadius: 18, borderWidth: 2, borderColor: colors.ink, padding: 22, gap: 6 },
  confirmTitle: { fontSize: 22, fontWeight: '900', color: colors.ink, marginBottom: 4 },
  confirmBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  confirmLabel: { fontSize: 17, fontWeight: '800', color: colors.ink },
});
