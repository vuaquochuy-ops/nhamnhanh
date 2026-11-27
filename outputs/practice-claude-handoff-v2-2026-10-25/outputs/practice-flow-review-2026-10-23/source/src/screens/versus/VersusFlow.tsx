import {PlayerSafety} from '../../safety/PlayerSafety';
import { View } from 'react-native';
import { Text } from '../../i18n/ui';
import { trackResultView,trackResultAction } from '../../account/track';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GridPaper } from '../../components/GridPaper';
import { Button } from '../../components/Button';
import { useVersus } from '../../net/useVersus';
import { loadName, saveName } from '../../settings';
import { LobbyView } from './LobbyView';
import { RoomView } from './RoomView';
import { VersusGameView } from './VersusGameView';
import { colors, GRID } from '../../theme';
import { Narrow, useIsDesktop } from '../../components/layout';

/** Toàn bộ luồng 1v1: kết nối → sảnh → phòng → trận đấu → kết quả → đấu lại. */
export function VersusFlow({ onExit }: { onExit: () => void }) {
  const [name, setName] = useState('');
  const nameRef = useRef('');
  nameRef.current = name;
  useEffect(() => {
    void loadName().then((n) => n && setName(n));
  }, []);

  const desktop = useIsDesktop();
  const v = useVersus(useCallback(() => nameRef.current.trim() || 'Người chơi', []));

  useEffect(()=>{if(v.end&&v.status==='online'&&v.room)trackResultView('versus',{rules:v.end.rules,versusMeasure:v.end.experiment,versusArm:v.end.arm,versusMatch:v.end.resultId,resultCopy:v.end.headline?.id,resultCause:v.end.cause,resultWon:v.end.winner===v.myId?1:0,h2hGap:v.end.history?(()=>{const mine=v.end!.history!.players.find(p=>p.id===v.myId),other=v.end!.history!.players.find(p=>p.id!==v.myId);return mine&&other?mine.wins-other.wins:undefined;})():undefined});},[v.end,v.status,!!v.room]);
  const onNameChange = (n: string) => {
    setName(n);
    void saveName(n);
  };

  const safety=v.room?<PlayerSafety compact players={v.room.players.filter(p=>p.id!==v.myId)} leave onBlocked={()=>{v.leave();onExit();}}/>:null;
  let body: React.ReactNode;
  if (v.status !== 'online') {
    body = (
      <View style={styles.center}>
        {v.status === 'connecting' ? (
          <>
            <ActivityIndicator color={colors.ink} />
            <Text style={styles.msg}>Đang kết nối…</Text>
            <Button label="Về màn hình chính" variant="quiet" onPress={onExit} />
          </>
        ) : (
          <>
            <Text style={styles.msgTitle}>Chưa kết nối được server</Text>
            <Text style={styles.msg}>
              Kết nối đang bị gián đoạn. Kiểm tra mạng rồi bấm Thử lại nhé. Bạn vẫn có thể chơi một mình.
            </Text>
            <Button label="Thử lại" onPress={v.retry} style={styles.btn} />
            <Button label="Về màn hình chính" variant="quiet" onPress={onExit} />
          </>
        )}
      </View>
    );
  } else if (v.phase === 'countdown' || v.phase === 'playing') {
    body = <VersusGameView v={v} onForfeit={v.leave} desktop={desktop} safety={safety}/>;
  } else if (v.room) {
    body = <RoomView room={v.room} myId={v.myId} end={v.end} onReady={ready=>{if(v.end&&ready)trackResultAction('versus','ready',{rules:v.end.rules,versusMeasure:v.end.experiment,versusArm:v.end.arm,versusMatch:v.end.resultId});v.setReady(ready);}} onLeave={()=>{if(v.end)trackResultAction('versus','leave',{rules:v.end.rules,versusMeasure:v.end.experiment,versusArm:v.end.arm,versusMatch:v.end.resultId});v.leave();}} />;
  } else {
    body = (
      <LobbyView
        name={name}
        onNameChange={onNameChange}
        onCreate={v.create}
        onJoin={v.join}
        onBack={onExit}
        error={v.error}
      />
    );
  }

  return (
    <View style={[styles.root, desktop && styles.rootDesktop]}>
      <GridPaper />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>{v.phase!=='playing'&&v.phase!=='countdown'&&safety}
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
});
