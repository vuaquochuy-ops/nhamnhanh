import {GroupTimeoutSmash} from '../group/GroupTimeoutSmash';
import {desktopSoloLayout} from '../components/soloPlayLayout';
import {Pressable, View, StyleSheet} from 'react-native';
import {formatRecord} from '../i18n/format';
import {localeTag} from '../i18n/core';
import {Pressable as CopyPressable, Text} from '../i18n/ui';
import {questionScale} from '../components/questionTypography';
import {useEffect, useState, type ComponentProps} from 'react';

import {QuestionBoard} from '../components/QuestionBoard';
import {Countdown} from '../components/Countdown';
import {Kbd, isHovered, useDesktopSize} from '../components/layout';
import {useKeyboardKeys} from '../components/useKeyboardKeys';
import {type useGame} from '../engine/useGame';
import {MODES, ModeId, formatTime} from '../engine/modes';
import {getBest} from '../engine/records';
import {colors, num} from '../theme';
import {GhostLineLive, GhostMarkerLive, LiveTime, ProgressTrack, TimeTrack} from '../components/live';
import {HeatBackground, HeatBanner} from '../components/HeatBackground';
import {ZenBar} from '../components/ZenBar';
import {Celebration, CelebrationSpec} from '../components/Celebration';

import {PenaltyTicker} from '../components/PenaltyTicker';
import {SKIP_COST} from './GameScreen';
import {RecordStage} from '../components/RecordSlam';

type G = ReturnType<typeof useGame>;

/** Màn hình chơi đơn trên máy tính: câu hỏi lớn ở giữa, thông số hai bên, gõ bằng bàn phím. */
type GhostProps = ComponentProps<typeof GhostLineLive>;


/** Leo Tháp: hết giờ là trừ tim và sang câu ngay, nên chữ NGU rơi nằm ở lớp riêng ngoài khung câu (như Đua nhóm) để đổi câu không xoá mất (QA 39 #1, Huy: "như Nước Rút, Cháy Não"). */
function useTowerNgu(mode:string,feedback:{id:number;kind:string;reason?:string}){
  const [anchor,setAnchor]=useState<{x:number;y:number}|null>(null);
  const event=mode==='zen'&&feedback.kind==='wrong'&&feedback.reason==='timeout'&&feedback.id?'tower-ngu-'+feedback.id:null;
  return {onSmashAnchor:mode==='zen'?setAnchor:undefined,overlay:<GroupTimeoutSmash key="tower-ngu" event={event} anchor={anchor}/>};
}

export function DesktopGame({
  g,
  mode,
  onQuit,
  onRestart,
  ghostProps,
  levelUp,
  recordId = 0,
}: {
  g: G;
  mode: ModeId;
  onQuit: () => void;
  onRestart: () => void;
  ghostProps: GhostProps;
  levelUp: CelebrationSpec | null;
  /** 0 → 1 khi vừa phá kỷ lục ("VÃI!") */
  recordId?: number;
}) {
  const { run, config } = g;
  const towerNgu = useTowerNgu(mode, g.feedback);
  useKeyboardKeys(g.press, g.phase !== 'playing' || g.recovering, undefined, g.skip, g.inputVersion, g.isSixSevenLocked);
  const { roomy, side } = useDesktopSize();

  const [pb, setPb] = useState<number | null>(null);
  useEffect(() => {
    void getBest(mode).then(setPb);
  }, [mode]);

  const playing = g.phase === 'playing';
  const primaryLabel = mode === 'blitz' ? 'Còn lại' : 'Thời gian';

  const stats: [string, string][] = [];
  if (mode === 'sprint') stats.push(['Câu đúng', `${run.correct} / ${config.target}`]);
  else stats.push(['Câu đúng', `${run.correct}`]);
  if (mode !== 'sprint') stats.push(['Điểm', run.score.toLocaleString(localeTag())]);
  stats.push(['Câu sai', `${run.wrong}`]);
  stats.push(['Combo dài nhất', `${run.bestCombo}`]);
  if (MODES[mode].better !== 'none' && !(mode==='sprint'&&(g.masteryTier??1)>1))
    stats.push(['Kỷ lục', recordId > 0 ? `VÃI! ${formatRecord(mode, run.score)}` : pb == null ? '—' : formatRecord(mode, pb)]);

  const recent = g.log.slice(-9).reverse();

  return (
    <RecordStage trigger={recordId} style={styles.root}>
      <HeatBackground combo={run.combo} fixed />
      <View style={styles.top}>
        <Pressable
          onPress={mode === 'zen' ? g.endNow : onQuit}
          style={(st) => [styles.quit, isHovered(st) && styles.quitHover]}
        >
          <Text style={styles.quitText}>{mode === 'zen' ? 'Kết thúc' : '← Thoát'}</Text>
        </Pressable>
        <Text style={styles.mode}>{config.name}{run.mode==='sprint'&&g.masteryTier?` · Bậc ${g.masteryTier}/5`:''}</Text>
        <CopyPressable accessibilityRole="button" accessibilityLabel="Chơi lại ngay" onPress={onRestart} disabled={!playing} style={(st)=>[styles.quit,styles.restart,isHovered(st)&&styles.restartHover,!playing&&{opacity:.45}]}>
          <Text style={styles.restartText}>↻ Chơi lại</Text>
        </CopyPressable>
      </View>

      <View style={styles.main}>
        <View style={{ width: side }}>
          <Text style={styles.primaryLabel}>{primaryLabel}</Text>
          <View>
            <LiveTime
              getElapsed={g.getElapsed}
              active={playing}
              kind={mode === 'blitz' ? 'left' : 'up'}
              durationMs={config.durationMs}
              short={mode === 'blitz'}
              style={styles.primary}
            />
            {mode === 'sprint' && <PenaltyTicker feedback={g.feedback} big />}
          </View>
          {mode !== 'zen' && (
            <View style={styles.trackGap}>
              {mode === 'blitz' ? (
                <TimeTrack active={playing && !g.sixSevenActive} getElapsed={g.getElapsed} durationMs={config.durationMs ?? 60_000} height={6} />
              ) : (
                <ProgressTrack progress={run.correct / (config.target ?? 20)} height={6} ghost={<GhostMarkerLive {...ghostProps} />} />
              )}
            </View>
          )}
          <GhostLineLive {...ghostProps} big />
          {mode === 'zen' && (
            <View style={styles.trackGap}>
              <ZenBar view={g.zen} big />
            </View>
          )}
          <View style={styles.stats}>
            {stats.map(([k, v]) => (
              <View key={k} style={styles.statRow}>
                <Text style={styles.statLabel}>{k}</Text>
                <Text style={[styles.statValue, k === 'Kỷ lục' && recordId > 0 && styles.statRecord]}>{v}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.center}>
          <QuestionBoard
            questionKey={`${g.questionVersion}|${g.displayQuestion.text}`}
            sixSevenAnchor
            active={g.phase === 'playing' && !g.sixSevenActive}
            durationMs={g.questionBudgetMs}
          timeoutLoss={mode === 'zen'}
          onSmashAnchor={towerNgu.onSmashAnchor}
            startedAt={mode === 'zen' ? g.questionStartAt : undefined}
            question={g.displayQuestion}
            input={g.input}
          inputStore={g.inputStore}
            level={run.level}
            combo={run.combo}
            feedback={g.feedback}
            scale={questionScale(true,roomy)}
            onSkip={playing && !g.recovering ? () => g.skip({ version: g.inputVersion }) : undefined}
            skipCost={SKIP_COST[mode]}
            badge={mode === 'zen' && g.zen.boss ? '👑 CÂU TRÙM · +500 điểm · +1 ❤️' : undefined}
          />
        </View>

        {roomy && (
        <View style={{ width: side }}>
          <Text style={styles.feedTitle}>Vừa trả lời</Text>
          {recent.length === 0 && <Text style={styles.feedEmpty}>Chưa có câu nào.</Text>}
          {recent.map((e, i) => (
            <View key={g.log.length - i} style={[styles.feedRow, { opacity: 1 - i * 0.09 }]}>
              <Text style={[styles.feedQ, !e.correct && styles.feedWrong, e.skipped && styles.feedSkip]} numberOfLines={1}>
                {e.skipped ? `${e.q} · bỏ qua` : `${e.q} = ${e.typed}`}
              </Text>
              <Text style={[styles.feedMark, e.correct ? styles.feedOk : styles.feedWrong, e.skipped && styles.feedSkip]}>
                {e.correct ? '✓' : e.skipped ? '↷' : '✗'}
              </Text>
            </View>
          ))}
        </View>
        )}
      </View>

      <View style={styles.legend}>
        <Kbd>0–9</Kbd>
        <Text style={styles.legendText}>nhập</Text>
        <Kbd>delete</Kbd>
        <Text style={styles.legendText}>xoá một số</Text>
        <Kbd>Space</Kbd>
        <Text style={styles.legendText}>xoá hết</Text>
        <Kbd>Tab</Kbd>
        <Text style={styles.legendText}>bỏ qua</Text>
        <Text style={styles.legendHint}>Gõ đủ số là tự chấm.</Text>
      </View>

      <HeatBanner combo={run.combo} big />
      <Celebration spec={levelUp} />
      {towerNgu.overlay}
      {g.phase === 'countdown' && <Countdown value={g.countdown} />}
    </RecordStage>
  );
}

const SIDE = 240;

const styles = StyleSheet.create({
  root: desktopSoloLayout.root,
  top: desktopSoloLayout.top,
  quit: { width: 120, minHeight:44, justifyContent:'center', paddingHorizontal: 10 },
  restart:{alignItems:'center',borderRadius:8},
  restartHover:{backgroundColor:'rgba(28,42,74,0.06)'},
  restartText:{fontSize:15,fontWeight:'600',color:colors.inkSoft},
  quitHover: { backgroundColor: 'rgba(28,42,74,0.06)', borderRadius: 8 },
  quitText: { fontSize: 16, fontWeight: '600', color: colors.inkSoft },
  mode: { fontSize: 18, fontWeight: '800', color: colors.ink },
  main: desktopSoloLayout.main,
  side: { width: SIDE },
  center: desktopSoloLayout.center,
  primaryLabel: { fontSize: 14, fontWeight: '600', color: colors.inkSoft },
  primary: { fontSize: 52, fontWeight: '900', color: colors.ink, letterSpacing: -1, ...num },
  trackGap: { marginTop: 8 },
  track: { height: 6, backgroundColor: colors.gridMajor, borderRadius: 3, marginTop: 8 },
  fill: { height: 6, backgroundColor: colors.ink, borderRadius: 3 },
  stats: { marginTop: 24, borderTopWidth: 2, borderColor: colors.ink },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 44,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.inkSoft,
  },
  statLabel: { fontSize: 15, color: colors.inkSoft },
  statValue: { fontSize: 18, fontWeight: '800', color: colors.ink, ...num },
  /** Vừa phá kỷ lục: dòng "Kỷ lục" chuyển sang bút đỏ */
  statRecord: { color: colors.redPen },
  feedTitle: { fontSize: 14, fontWeight: '600', color: colors.inkSoft, marginBottom: 8 },
  feedEmpty: { fontSize: 15, color: colors.inkSoft },
  feedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 38,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.gridMajor,
  },
  feedQ: { fontSize: 17, fontWeight: '700', color: colors.ink, flex: 1, ...num },
  feedMark: { fontSize: 17, fontWeight: '900', marginLeft: 8 },
  feedOk: { color: colors.tick },
  feedWrong: { color: colors.redPen },
  feedSkip: { color: colors.inkSoft },
  legend: desktopSoloLayout.legend,
  legendText: { fontSize: 14, color: colors.ink, marginRight: 10 },
  legendHint: { fontSize: 14, color: colors.inkSoft, marginLeft: 8 },
});
