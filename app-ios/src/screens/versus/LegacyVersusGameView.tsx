import {RankedBadge} from '../ranked/RankedArtwork';
import {RANKED_RULESET,LEGACY_RANKED_RULESET} from '../../engine/ranked';
import { Pressable, View } from 'react-native';
import {t} from '../../i18n/core';
import { Pressable as CopyPressable, Text } from '../../i18n/ui';
import {questionScale} from '../../components/questionTypography';
import { inputEventTime, inputNow, type InputStamp } from '../../engine/inputGuard';
import { useRef, useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { PlaySurface, usePlayLayout } from '../../components/PlaySurface';
import { AudioToggle } from '../../components/AudioToggle';
import { NumPad } from '../../components/NumPad';
import { QuestionBoard } from '../../components/QuestionBoard';
import { PlayerStrip } from '../../components/PlayerStrip';
import { PlayerPanel } from '../../components/PlayerPanel';
import { Countdown } from '../../components/Countdown';
import { Kbd, isHovered, useDesktopSize } from '../../components/layout';
import { useKeyboardKeys } from '../../components/useKeyboardKeys';
import { AttackBanner, AttackOrb, EnergyMeter, HitFlash, Point, RemainingBreakdown } from '../../components/VersusFx';
import type { useVersus } from '../../net/useVersus';
import { HeatBackground, HeatBanner } from '../../components/HeatBackground';
import { useMusicScene } from '../../audio/useMusicScene';
import { colors, num } from '../../theme';
import { budgetMsForD } from '../../engine/speed';

type V = ReturnType<typeof useVersus>;

export function LegacyVersusGameView({ v, onForfeit, desktop, safety }: { v: V; onForfeit: () => void; desktop?: boolean;safety?:React.ReactNode }) {
  const { compact, landscape } = usePlayLayout();
  const run = v.run;
  const skipStamp=useRef<InputStamp|null>(null);
  // Trên máy tính không có bàn phím số trên màn hình, nên tự nghe bàn phím thật (Tab = bỏ qua)
  useKeyboardKeys(v.press, !desktop || v.phase !== 'playing', undefined, v.skip, v.inputVersion);
  useMusicScene('game');
  const { roomy } = useDesktopSize();
  const sideW = roomy ? 270 : 220;

  const myLive = v.live.find((p) => p.id === v.myId);
  const oppLive = v.live.find((p) => p.id !== v.myId);
  const oppLobby = v.room?.players.find((p) => p.id !== v.myId);
  const meLobby = v.room?.players.find((p) => p.id === v.myId);
  const oppName = oppLobby?.name ?? t('Đối thủ');
  // Đấu hạng (luật mới vs6-pool và cũ vs6-tier): huy hiệu nhỏ ngay cạnh tên, như mockup (web 00ddcfa).
  const ranked=v.rules===RANKED_RULESET||v.rules===LEGACY_RANKED_RULESET;
  const badgeOf=(p?:{rankedTier?:number|null},size=28)=>ranked?<RankedBadge tier={p?.rankedTier??null} size={size}/>:undefined;
  // Dải tên trên điện thoại cao 22 (dense 16): huy hiệu phải vừa hàng, nếu không đẩy chữ đè lên thanh tiến độ.
  const stripBadge=(p?:{rankedTier?:number|null})=>badgeOf(p,landscape||compact?14:18);

  // Số câu của mình: câu đúng dự đoán ngay trên máy (tức thì) + câu phạt do server báo
  const myDebt = myLive?.debt ?? 0;
  const myCorrect = run?.correct ?? 0;
  const myTotal = v.target + myDebt;
  const myRemaining = myTotal - myCorrect;
  const oppDebt = oppLive?.debt ?? 0;
  const oppTotal = v.target + oppDebt;
  const oppRemaining = oppLive?.remaining ?? v.target;
  // Đang bị dẫn trước → được PHẢN ĐÒN (2 câu đúng liên tiếp là tấn công)
  const pressured = myRemaining > oppRemaining;

  const fx = v.attackFx;
  const hitCount = useRef(0);
  const lastFx = useRef(0);
  if (fx.id !== lastFx.current) {
    lastFx.current = fx.id;
    if (fx.kind === 'hit') hitCount.current += 1;
  }

  // Vị trí hai người chơi để quả cầu năng lượng bay qua lại
  const [mePt, setMePt] = useState<Point | null>(null);
  const [oppPt, setOppPt] = useState<Point | null>(null);

  if (!run) return null;
  const playing = v.phase === 'playing';

  const board = (
    <QuestionBoard
      questionKey={`${run.correct}|${run.question.text}`}
      active={playing}
      durationMs={budgetMsForD(run.question.d ?? 1.2)}
      question={run.question}
      input={v.input}
          inputStore={v.inputStore}
      level={run.level}
      combo={run.combo}
      feedback={v.feedback}
      scale={questionScale(!!desktop,roomy)}
      stableLayout={!desktop}
      // App điện thoại/iPad: cùng cỡ phép tính với chơi đơn (72/96), khung cố định vẫn giữ bàn phím đứng yên (QA 40, Huy hỏi Đấu hạng chữ nhỏ).
      nativeArena={Platform.OS!=='web'&&!desktop}
      onSkip={desktop&&playing ? () => v.skip({ version: v.inputVersion }) : undefined}
      skipCost="mất combo"
    />
  );

  if (desktop) {
    return (
      <View style={styles.dRoot}>
        <HeatBackground combo={run.combo} fixed />
        <View style={styles.dTop}>
          <Pressable onPress={onForfeit} style={(st) => [styles.dQuit, isHovered(st) && styles.dQuitHover]}>
            <Text style={styles.forfeit}>← Bỏ cuộc</Text>
          </Pressable>
          <Text style={styles.dTitle}>Đấu 1v1 · phòng {v.room?.code}</Text>
          <View style={styles.dQuit} />
        </View>
        <View style={styles.dMain}>
          <View
            style={{ width: sideW }}
            onLayout={(e) => {
              const l = e.nativeEvent.layout;
              setMePt({ x: l.x + l.width / 2, y: l.y + 110 });
            }}
          >
            <PlayerPanel
              label="Bạn"
              badge={badgeOf(meLobby)}
              name={meLobby?.name ?? t('Bạn')}
              remaining={myRemaining}
              total={myTotal}
              debt={myDebt}
              combo={run.combo}
              isMe
              hitId={hitCount.current}
            />
            <EnergyMeter combo={run.combo} pressured={pressured} big />
            <RemainingBreakdown target={v.target} debt={myDebt} correct={myCorrect} big />
          </View>
          <View style={styles.dCenter}>{board}</View>
          <View
            style={{ width: sideW }}
            onLayout={(e) => {
              const l = e.nativeEvent.layout;
              setOppPt({ x: l.x + l.width / 2, y: l.y + 110 });
            }}
          >
            <PlayerPanel
              label="Đối thủ"
              badge={badgeOf(oppLobby)}
              name={oppName}
              remaining={oppRemaining}
              total={oppTotal}
              debt={oppDebt}
              combo={oppLive?.combo ?? 0}
            />
          </View>
          <AttackOrb fx={fx} me={mePt} opp={oppPt} />
        </View>
        <View style={styles.dLegend}>
          <Kbd>0–9</Kbd>
          <Text style={styles.dLegendText}>nhập</Text>
          <Kbd>delete</Kbd>
          <Text style={styles.dLegendText}>xoá một số</Text>
          <Kbd>Space</Kbd>
          <Text style={styles.dLegendText}>xoá hết</Text>
          <Kbd>Tab</Kbd>
          <Text style={styles.dLegendText}>bỏ qua</Text>
        </View>
        <HitFlash fx={fx} />
        <HeatBanner combo={run.combo} big />
        <AttackBanner fx={fx} oppName={oppName} />
        {v.phase === 'countdown' && <Countdown value={v.countdown} />}
      </View>
    );
  }

  const hud=(<View style={styles.hud}>
    <View style={(landscape||compact)?styles.hudColumns:undefined}>
      <View style={(landscape||compact)?{flex:1,minWidth:0}:undefined} onLayout={e=>{const l=e.nativeEvent.layout;setOppPt({x:l.x+l.width-40,y:l.y+24});}}>
        <PlayerStrip compact stable dense={landscape||compact} name={oppName} badge={stripBadge(oppLobby)} remaining={oppRemaining} total={oppTotal} debt={oppDebt} combo={oppLive?.combo??0} />
      </View>
      <View style={(landscape||compact)?{flex:1,minWidth:0}:undefined} onLayout={e=>{const l=e.nativeEvent.layout;setMePt({x:l.x+l.width-40,y:l.y+24});}}>
        <PlayerStrip compact stable dense={landscape||compact} name={meLobby?.name??t('Bạn')} badge={stripBadge(meLobby)} remaining={myRemaining} total={myTotal} debt={myDebt} combo={run.combo} isMe hitId={hitCount.current}/>
      </View>
    </View>
    {!compact&&!landscape&&<Text numberOfLines={1} style={styles.mobileProgress}>Đã giải {myCorrect}/{myTotal} câu · {myDebt} câu phạt</Text>}
    <EnergyMeter combo={run.combo} pressured={pressured} compact />
  </View>);
  const controls=(<View style={[styles.controls,landscape&&{height:44}]}>
    <CopyPressable accessibilityRole="button" accessibilityLabel="Bỏ qua câu này, mất combo" disabled={!playing}
      {...(Platform.OS==='web'?{onPointerDown:(e:import('react-native').PointerEvent)=>{skipStamp.current={version:v.inputVersion,at:inputEventTime(e.timeStamp)};},onPointerCancel:()=>{skipStamp.current=null;}}:{onTouchStart:()=>{skipStamp.current={version:v.inputVersion,at:inputNow()};},onTouchCancel:()=>{skipStamp.current=null;}})}
      onPress={()=>{const stamp=skipStamp.current??{version:v.inputVersion};skipStamp.current=null;v.skip(stamp);}} style={({pressed})=>[styles.mobileSkip,pressed&&{backgroundColor:colors.keyPressed},!playing&&{opacity:0.5}]}>
      <Text style={styles.skipLabel}>Bỏ qua <Text style={{color:colors.redPen}}>· mất combo</Text></Text>
    </CopyPressable>
  </View>);
  return (
    <View style={styles.root}>
      <HeatBackground combo={run.combo} />
      <View style={styles.top}>
        <Pressable onPress={onForfeit} hitSlop={12}>
          <Text style={styles.forfeit}>Bỏ cuộc</Text>
        </Pressable>
        {safety}<AudioToggle />
      </View>

      {!landscape&&hud}
      <PlaySurface board={landscape?<View style={{flex:1,minHeight:0}}>{hud}{board}</View>:board}
        controls={controls} minimumBoardHeight={compact?148:180}
        pad={<NumPad inputVersion={v.inputVersion} onPress={v.press} disabled={!playing} />} />

      <AttackOrb fx={fx} me={mePt} opp={oppPt} />
      <HitFlash fx={fx} />
      <HeatBanner combo={run.combo} />
      <AttackBanner fx={fx} oppName={oppName} />
      {v.phase === 'countdown' && <Countdown value={v.countdown} />}
    </View>
  );
}

const styles = StyleSheet.create({
  hud:{flexShrink:0},hudColumns:{flexDirection:'row'},mobileProgress:{height:18,lineHeight:18,fontSize:12,color:colors.inkSoft,paddingHorizontal:12,...num},
  controls:{height:56,flexDirection:'row',justifyContent:'flex-end',alignItems:'center',paddingHorizontal:12},
  mobileSkip:{height:44,paddingHorizontal:14,borderRadius:22,borderWidth:1.5,borderColor:colors.gridMajor,backgroundColor:colors.paper,justifyContent:'center'},
  skipLabel:{fontSize:14,fontWeight:'700',color:colors.inkSoft},
  root: { flex: 1 },
  top: { flexDirection: 'row', paddingHorizontal: 20, height: 44, alignItems: 'center', justifyContent: 'space-between' },
  forfeit: { fontSize: 16, color: colors.inkSoft, fontWeight: '600' },
  meWrap: { marginTop: 2 },
  dRoot: { flex: 1, paddingVertical: 20 },
  dTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 40 },
  dQuit: { width: 130, paddingVertical: 6, paddingHorizontal: 10 },
  dQuitHover: { backgroundColor: 'rgba(28,42,74,0.06)', borderRadius: 8 },
  dTitle: { fontSize: 18, fontWeight: '800', color: colors.ink, ...num },
  dMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 28 },
  dCenter: { flex: 1, alignSelf: 'stretch' },
  dLegend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingTop: 12 },
  dLegendText: { fontSize: 14, color: colors.ink, marginRight: 10 },
});
