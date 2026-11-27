import {useEffect, useRef, useState, type ReactNode} from 'react';
import {AccessibilityInfo, Animated, Easing, ScrollView, StyleSheet, View} from 'react-native';
import {NativeButton, NativeTopBar} from '../native/NativeChrome';
import {Pressable, Text} from '../i18n/ui';
import {t} from '../i18n/core';
import {useLanguage} from '../i18n/store';
import {Countdown} from '../components/Countdown';
import {useTick} from '../components/live';
import {at, nativeReduceMotion, useNativeTween} from '../components/useNativeMotion';
import {groupLobbyView, nextJoinNotice, type JoinNotice} from '../engine/groupLobby';
import type {GroupMember, GroupSnapshot} from '../net/groupProtocol';
import {colors} from '../theme';
import {
  CountBadge, InviteCard, InviteNotice, InviteTicket, LobbyHeading, RuleChips,
  lobbyColors, useGroupInviteActions,
} from './GroupLobbyParts';

type Props = {
  room: GroupSnapshot;
  myId: string;
  status: string;
  error: string | null;
  safety?: ReactNode;
  archives?: ReactNode;
  countdown?: ReactNode;
  onExit: () => void;
  onRetry: () => void;
  onReady: (ready: boolean) => void;
  onParticipate: (playing: boolean) => void;
  onInvite: () => void;
  children?: ReactNode;
};

export function GroupLobbyNative({
  room, myId, status, error, safety, archives, countdown,
  onExit, onRetry, onReady, onParticipate, onInvite, children,
}: Props) {
  useLanguage();
  const [lastJoined, setLastJoined] = useState<string | null>(null);
  const previous = useRef<JoinNotice | null>(null);
  const memberKey = JSON.stringify(room.members);
  useEffect(() => {
    const notice = nextJoinNotice(previous.current, room, Date.now(), myId);
    previous.current = notice;
    setLastJoined(notice.id);
    if (!notice.id) return;
    const timer = setTimeout(() => setLastJoined(null), Math.max(0, notice.until - Date.now()));
    return () => clearTimeout(timer);
  }, [room.code, memberKey, myId]);
  const view = groupLobbyView(room, myId, lastJoined, t);
  const actions = useGroupInviteActions(room, onInvite);
  const alone = view.stage === 'alone';
  const watching = view.stage === 'watching';
  const waiting = view.stage === 'waiting';
  const disabled = status !== 'online' || !!room.closeVotes?.length;
  const cells = view.cells.map(member => <RosterCell key={member.id} member={member} own={member.id === myId}/>);
  if (view.seatsLeft) cells.push(<EmptySeat key="empty" alone={alone} seatsLeft={view.seatsLeft} onCopy={() => void actions.copy('link', 'slot')}/>);
  return <View style={s.root}>
    <View style={s.root} pointerEvents={countdown ? 'none' : 'auto'} accessibilityElementsHidden={!!countdown} importantForAccessibility={countdown ? 'no-hide-descendants' : 'auto'}>
    <View style={s.nav}>
      <NativeTopBar title="Đua nhóm" backLabel="Rời phòng đua nhóm" onBack={onExit} right={safety}/>
    </View>
    <ScrollView contentContainerStyle={s.content}>
      {status !== 'online' && <View style={s.connection}>
        <Text accessibilityLiveRegion="polite" style={s.secondary}>{status === 'connecting' ? 'Đang kết nối phòng…' : 'Chưa kết nối được.'}</Text>
        {status === 'offline' && <NativeButton light onPress={onRetry}>Kết nối lại</NativeButton>}
      </View>}
      {!!error && <Text accessibilityLiveRegion="polite" style={s.error}>{error}</Text>}
      <LobbyHeading room={room} view={view}/>
      {!alone && view.seatsLeft > 0 && <InviteCard room={room} actions={actions}/>}
      <View style={s.roster}>
        <View style={s.rosterTitle}><Text style={s.label}>HỘI TRONG PHÒNG</Text><CountBadge count={room.members.length}/></View>
        {Array.from({length: Math.ceil(cells.length / 2)}, (_, row) => <View key={row} style={s.row}>
          <View style={s.column}>{cells[row * 2]}</View>
          <View style={s.column}>{cells[row * 2 + 1]}</View>
        </View>)}
      </View>
      {alone && <InviteTicket room={room} actions={actions}/>}
      <InviteNotice actions={actions}/>
      <RuleChips/>
      {archives}
    </ScrollView>
    <View style={s.footer}>
      <View style={s.footerInner}>
        <Text verbatim style={s.footerLine}>{view.footerLine}</Text>
        {!alone && <>
          <NativeButton light={waiting} disabled={disabled} onPress={() => watching ? onParticipate(true) : onReady(!waiting)}>
            {room.closeVotes?.length ? 'Đang chờ chốt buổi' : watching ? 'Vào đấu' : waiting ? '✓ Đã sẵn sàng · Huỷ' : 'Sẵn sàng đấu'}
          </NativeButton>
          {watching ? <Text style={s.footerLine}>Ngồi xem không giữ cả hội chờ</Text> :
            <Pressable accessibilityRole="button" disabled={disabled} onPress={() => onParticipate(false)} style={s.secondaryButton}>
              <Text style={s.secondary}>Ngồi xem ván này</Text>
            </Pressable>}
        </>}
      </View>
    </View>
    </View>
    {children}
    {countdown}
  </View>;
}

function RosterCell({member, own}: {member: GroupMember; own: boolean}) {
  const connected = member.connected !== false;
  const ready = connected && member.ready && member.participating !== false;
  const status = !connected ? 'Đang nối lại…' : member.participating === false ? 'Ngồi xem' : ready ? 'Sẵn sàng' : 'Chưa sẵn sàng';
  const enter = useNativeTween(member.id, {duration: 380, easing: 'pop'});
  return <Animated.View
    accessible
    accessibilityLabel={`${member.name}, ${t(status)}${own ? ', ' + t('bạn') : ''}`}
    style={[s.cell, own && s.own, {
      opacity: at(enter, [0, 1], [0, connected ? 1 : .6]),
      transform: [{scale: at(enter, [0, .7, 1], [.6, 1.06, 1])}],
    }]}
  >
    <View style={[s.avatar, own ? s.avatarOwn : s.avatarOther]}>
      <Text verbatim style={[s.initial, !own && s.initialOther]}>{Array.from(member.name.trim())[0]?.toLocaleUpperCase() ?? '?'}</Text>
      {ready && <ReadyStamp/>}
    </View>
    <View style={s.column}>
      <Text numberOfLines={1} style={s.name}><Text verbatim>{member.name}</Text>{own ? ' · ' + t('Bạn') : ''}</Text>
      <Text numberOfLines={1} style={[s.status, ready && s.readyText, !connected && s.reconnectingText]}>{status}</Text>
    </View>
  </Animated.View>;
}

function ReadyStamp() {
  const stamp = useNativeTween('ready', {duration: 280, easing: 'easeOut'});
  return <Animated.View style={[s.stamp, {opacity: stamp, transform: [{scale: at(stamp, [0, 1], [1.8, 1])}]}]}>
    <Text style={s.tick}>✓</Text>
  </Animated.View>;
}

function EmptySeat({alone, seatsLeft, onCopy}: {alone: boolean; seatsLeft: number; onCopy: () => void}) {
  const opacity = useRef(new Animated.Value(1)).current;
  const [reduced, setReduced] = useState(nativeReduceMotion);
  useEffect(() => {
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => sub.remove();
  }, []);
  useEffect(() => {
    opacity.setValue(1);
    if (reduced) return;
    const pulse = Animated.loop(Animated.sequence([.4, 1].map(toValue =>
      Animated.timing(opacity, {toValue, duration: 750, easing: Easing.inOut(Easing.quad), useNativeDriver: true}))));
    pulse.start();
    return () => pulse.stop();
  }, [opacity, reduced]);
  return <Pressable accessibilityRole="button" accessibilityLabel="Sao chép link mời" onPress={onCopy} style={[s.cell, s.empty]}>
    <Animated.View style={[s.avatar, s.avatarEmpty, {opacity}]}><Text style={s.initial}>{alone ? '?' : '+'}</Text></Animated.View>
    <View style={s.column}>
      <Text numberOfLines={1} style={s.name}>{alone ? 'Bạn của bạn' : 'Mời thêm'}</Text>
      <Text numberOfLines={1} style={s.status}>{alone ? 'Đang chờ…' : t('Còn {n} ghế', {n: seatsLeft})}</Text>
    </View>
  </Pressable>;
}

export function NativeLobbyCountdown({room, myId, offset}: {room: GroupSnapshot; myId: string; offset: number}) {
  useTick(100, true);
  const seconds = Math.max(1, Math.ceil((room.startAt - Date.now() - offset) / 650));
  const participants = room.members.filter(member => member.participating !== false);
  return <Countdown value={seconds} calm={nativeReduceMotion()}
    above={<View style={s.countdownCrew}>
      <Text style={s.label}>CẢ HỘI ĐÃ SẴN SÀNG</Text>
      <View style={s.countdownFaces}>{participants.map(member => <View key={member.id}
        style={[s.avatar, s.countdownAvatar, member.id === myId ? s.avatarOwn : s.avatarOther]}>
        <Text verbatim style={[s.initial, member.id !== myId && s.initialOther]}>
          {Array.from(member.name.trim())[0]?.toLocaleUpperCase() ?? '?'}
        </Text>
      </View>)}</View>
    </View>}
    below={<Text style={s.countdownAccent}>ai ngu nhất lộ diện!</Text>}
  />;
}

const s = StyleSheet.create({
  root: {flex: 1, minHeight: 0},
  countdownCrew: {alignItems: 'center', gap: 8},
  countdownFaces: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, maxWidth: 360, paddingHorizontal: 14},
  countdownAvatar: {width: 36, height: 36, borderRadius: 18},
  countdownAccent: {fontSize: 22, fontWeight: '800', fontStyle: 'italic', color: colors.redPen, transform: [{rotate: '-5deg'}]},
  nav: {width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 20},
  content: {flexGrow: 1, width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 14, gap: 14},
  connection: {backgroundColor: colors.gridLine, borderRadius: 10, padding: 12, gap: 8},
  error: {color: colors.redPen, fontSize: 14},
  roster: {gap: 8},
  rosterTitle: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  row: {flexDirection: 'row', gap: 8},
  column: {flex: 1, minWidth: 0},
  label: {fontSize: 11, fontWeight: '900', letterSpacing: 1, color: colors.inkSoft},
  cell: {minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingVertical: 5,
    borderWidth: 1.5, borderColor: colors.ink, borderRadius: 12, backgroundColor: colors.key},
  own: {backgroundColor: lobbyColors.yellow},
  empty: {borderStyle: 'dashed', borderColor: colors.inkSoft, backgroundColor: 'transparent'},
  avatar: {width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center'},
  avatarOwn: {backgroundColor: colors.highlighter},
  avatarOther: {backgroundColor: colors.ink},
  avatarEmpty: {backgroundColor: colors.paper, borderStyle: 'dashed'},
  initial: {color: colors.ink, fontSize: 14, fontWeight: '900'},
  initialOther: {color: colors.key},
  stamp: {position: 'absolute', right: -5, bottom: -5, width: 15, height: 15, borderRadius: 8,
    backgroundColor: lobbyColors.green, borderWidth: 1.5, borderColor: colors.key, alignItems: 'center', justifyContent: 'center'},
  tick: {fontSize: 9, lineHeight: 11, color: colors.key, fontWeight: '900'},
  name: {color: colors.ink, fontSize: 14, lineHeight: 18, fontWeight: '800'},
  status: {color: colors.inkSoft, fontSize: 11, lineHeight: 14, fontWeight: '700'},
  readyText: {color: lobbyColors.green},
  reconnectingText: {color: lobbyColors.red},
  footer: {backgroundColor: colors.paper, borderTopWidth: 1.5, borderColor: colors.ink},
  footerInner: {width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 8, gap: 8},
  footerLine: {fontSize: 13, lineHeight: 18, textAlign: 'center', fontWeight: '700', color: colors.inkSoft},
  secondaryButton: {minHeight: 44, alignItems: 'center', justifyContent: 'center'},
  secondary: {fontSize: 14, color: colors.inkSoft, fontWeight: '600'},
});
