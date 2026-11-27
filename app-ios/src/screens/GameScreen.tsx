import {GroupTimeoutSmash} from '../group/GroupTimeoutSmash';
import {useAndroidBackAction} from '../native/useAndroidBack';
import {AppState, Pressable, View, Platform, StyleSheet, useWindowDimensions} from 'react-native';
import {t, localeTag} from '../i18n/core';

import {Pressable as CopyPressable, Text} from '../i18n/ui';

import {useSixSeven} from '../effects/useSixSeven';
import {mobileSoloLayout} from '../components/soloPlayLayout';




import {SafeAreaView} from 'react-native-safe-area-context';
import {PlaySurface} from '../components/PlaySurface';
import {AudioToggle} from '../components/AudioToggle';
import {NumPad} from '../components/NumPad';
import {GridPaper} from '../components/GridPaper';
import {BoardFeedback, QuestionBoard} from '../components/QuestionBoard';
import {Countdown} from '../components/Countdown';
import {type MasteryPlayContext} from '../engine/sprintMastery';
import {useGame} from '../engine/useGame';
import {ModeId, RunResult, formatTime} from '../engine/modes';
import {colors, GRID, num} from '../theme';
import {useIsDesktop} from '../components/layout';
import {DesktopGame} from './DesktopGame';
import {useGhost} from '../components/GhostInfo';
import {GhostLineLive, GhostMarkerLive, LiveTime, ProgressTrack, TimeTrack} from '../components/live';
import {HeatBackground, HeatBanner} from '../components/HeatBackground';
import {useMusicScene} from '../audio/useMusicScene';
import {ZenBar} from '../components/ZenBar';
import {Celebration, CelebrationSpec} from '../components/Celebration';
import {useEffect, useRef, useState} from 'react';
import {play} from '../audio/sounds';
import {type Challenge} from '../engine/challenge';
import {RulesGate} from '../components/RulesCard';
import {useRecordBreak} from '../engine/useRecordBreak';
import {RecordStage} from '../components/RecordSlam';
import {PenaltyTicker} from '../components/PenaltyTicker';
import {NativeGameHeader} from '../native/NativeGameHeader';
import {nativeColors} from '../native/palette';
import {usePencilPreference} from '../pencil/preference';
import {PencilAnswer} from '../pencil/PencilAnswer';

const NATIVE=Platform.OS!=='web';

interface Props {
  /** Link vào chơi và restart đi thẳng đếm ngược; không đánh dấu đã đọc luật. */
  skipRules?: boolean;
  mastery?: MasteryPlayContext;
  mode: ModeId;
  seed?: number;
  onFinish: (r: RunResult) => void;
  onAbandon?: (r:RunResult)=>void;
  onQuit: (reason?: 'background') => void;
  onRestart: () => void;
  /** Đang chơi theo lời thách đấu: dùng đúng bộ đề và bóng ma của người thách */
  challenge?: Challenge | null;
  /** Kỷ lục điểm cần phá (null nếu chưa có) — vượt qua thì hiện hiệu ứng "VÃI!" */
  best?: number | null;
}

/** Vào từ menu xem luật lần đầu; link vào chơi và restart đi thẳng đếm ngược. */

/** Leo Tháp: hết giờ là trừ tim và sang câu ngay, nên chữ NGU rơi nằm ở lớp riêng ngoài khung câu (như Đua nhóm) để đổi câu không xoá mất (QA 39 #1, Huy: "như Nước Rút, Cháy Não"). */
function useTowerNgu(mode:string,feedback:{id:number;kind:string;reason?:string}){
  const [anchor,setAnchor]=useState<{x:number;y:number}|null>(null);
  const event=mode==='zen'&&feedback.kind==='wrong'&&feedback.reason==='timeout'&&feedback.id?'tower-ngu-'+feedback.id:null;
  return {onSmashAnchor:mode==='zen'?setAnchor:undefined,overlay:<GroupTimeoutSmash key="tower-ngu" event={event} anchor={anchor}/>};
}

export function GameScreen(props: Props) {
  useAndroidBackAction(props.onQuit);
  if (props.skipRules) return <GamePlay {...props} />;
  return (
    <RulesGate mode={props.mode} onBack={props.onQuit}>
      <GamePlay {...props} />
    </RulesGate>
  );
}

function GamePlay({ mode, onFinish, onAbandon, onQuit: leave, onRestart, challenge, seed, best, mastery }: Props) {
  const sixSeven = useSixSeven();
  const g = useGame(mode, onFinish, challenge?.seed ?? seed,mastery,onAbandon,sixSeven);
  const towerNgu = useTowerNgu(mode, g.feedback);

  const backgroundAction=useRef({abandon:g.abandon,endNow:g.endNow,leave,run:g.run});
  backgroundAction.current={abandon:g.abandon,endNow:g.endNow,leave,run:g.run};
  const leftInBackground=useRef(false);
  useEffect(()=>{
    if(Platform.OS==='web')return;
    const subscription=AppState.addEventListener('change',state=>{
      if(state!=='background'||leftInBackground.current)return;
      const current=backgroundAction.current;
      if(mode==='zen'&&current.run.correct>0&&current.endNow()){leftInBackground.current=true;return;}
      if(current.abandon('background')){leftInBackground.current=true;current.leave('background');}
    });
    return()=>subscription.remove();
  },[mode]);
  const onQuit = () => { g.abandon(); leave(); };
  useAndroidBackAction(onQuit, true, 10);
  const restart = () => { if (g.poolExhausted || g.abandon('restart')) onRestart(); };
  useMusicScene("game");
  const ghost = useGhost(mode, challenge?.ghost);
  const visibleGhost=mastery&&mastery.tier>1?null:ghost;
  const desktop = useIsDesktop();
  const compactHeader = useWindowDimensions().width < 360;
  const { run, config } = g;
  const playing = g.phase === "playing";
  const pencil=usePencilPreference();
  // Freeze the chosen input for this run; a late preference/model load cannot replace live keys.
  const [writing,setWriting]=useState(()=>pencil.available&&pencil.ready&&pencil.mode==='pencil');
  const writingActive=useRef(writing);writingActive.current=writing;
  const target = config.target ?? 20;
  const ghostProps = {
    ghost:visibleGhost,
    mode,
    getElapsed: g.getElapsed,
    correct: run.correct,
    score: run.score,
    log: g.log,
    target,
    active: playing,
  };
  const levelUp = useLevelUpCelebration(g.feedback);
  const recordId = useRecordBreak(mode, run.score, best, playing);

  if (g.poolExhausted) return (
    <View style={[styles.root,{justifyContent:'center',padding:24,gap:20}]}>
      <GridPaper />
      <Text style={{fontSize:24,fontWeight:'900',color:colors.ink}}>Hết câu mới ở mức hiện tại</Text>
      <Text style={{fontSize:17,lineHeight:25,color:colors.inkSoft}}>Bạn đã làm hết các câu ở mức này. Chơi lại để bắt đầu ván mới nhé! Ván dở này không tính là hoàn thành.</Text>
      <Pressable accessibilityRole="button" onPress={restart} style={[styles.restart,{alignItems:'center'}]}><Text style={styles.restartText}>↻ Chơi lại</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={onQuit} style={{padding:12,alignItems:'center'}}><Text style={styles.topAction}>Về màn hình chính</Text></Pressable>
    </View>
  );

  if (desktop)
    return (
      <DesktopGame
        g={g}
        mode={mode}
        onQuit={onQuit}
        onRestart={restart}
        ghostProps={ghostProps}
        levelUp={levelUp}
        recordId={recordId}
      />
    );

  return (
    <RecordStage trigger={recordId} style={[styles.root,NATIVE&&styles.nativeRoot]}>
      <HeatBackground combo={run.combo} />
      <GridPaper />
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        {NATIVE?<NativeGameHeader mode={mode} tier={mastery?.tier} correct={run.correct} target={target} score={run.score} playing={playing} getElapsed={g.getElapsed} durationMs={config.durationMs} feedback={g.feedback} record={recordId>0} onQuit={mode==='zen'?g.endNow:onQuit} onRestart={restart}/>:<View style={styles.topBar}>
          <View style={styles.actions}>
            <CopyPressable accessibilityRole="button" accessibilityLabel={mode === "zen" ? "Kết thúc ván" : "Thoát về màn hình chính"} onPress={mode === "zen" ? g.endNow : onQuit} style={styles.exit}>
              <Text style={[styles.topAction,mode === "zen"&&{fontSize:11}]}>{mode === "zen" ? "Kết thúc" : "←"}</Text>
            </CopyPressable>
            <CopyPressable accessibilityRole="button" accessibilityLabel="Chơi lại ngay" onPress={restart} disabled={g.phase !== 'playing'} style={[styles.restart,g.phase !== 'playing'&&{opacity:.45}]}>
              <Text style={styles.restartText}>↻ Chơi lại</Text>
            </CopyPressable>
          </View>
          {mode === "blitz" ? (
            <LiveTime
              getElapsed={g.getElapsed}
              active={playing}
              kind="left"
              durationMs={config.durationMs}
              short
              style={[styles.headline,compactHeader&&{fontSize:14}]}
            />
          ) : (
            <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.headline,compactHeader&&{fontSize:14},mode === "zen"&&{fontSize:14}, recordId > 0 && styles.recordText]}>
              {mode === "sprint"
                ? `${mastery?`B${mastery.tier}${compactHeader?' ':' · '}`:''}${run.correct}/${target}`
                : `${run.score.toLocaleString(localeTag())}${t(String(compactHeader?"":" điểm"))}`}
            </Text>
          )}
          <View>
            {mode === "blitz" ? (
              <Text style={[styles.topStat, recordId > 0 && styles.recordText]}>
                {run.score.toLocaleString(localeTag())}
              </Text>
            ) : (
              <LiveTime
                getElapsed={g.getElapsed}
                active={playing}
                kind="up"
                style={styles.topStat}
              />
            )}
            <PenaltyTicker feedback={g.feedback} />
          </View>
          <AudioToggle />
        </View>}

        {mode === "zen" && (
          <View style={styles.trackWrap}>
            <ZenBar view={g.zen} />
          </View>
        )}
        {mode === "zen" && <GhostLineLive {...ghostProps} />}
        {mode !== "zen" && (
          <View style={styles.trackWrap}>
            {mode === "blitz" ? (
              <TimeTrack
                active={playing && !g.sixSevenActive}
                getElapsed={g.getElapsed}
                durationMs={config.durationMs ?? 60_000}
              />
            ) : (
              <ProgressTrack
                progress={run.correct / target}
                ghost={<GhostMarkerLive {...ghostProps} />}
              />
            )}
            <GhostLineLive {...ghostProps} />
          </View>
        )}

        <PlaySurface minimumBoardHeight={NATIVE?240:undefined} controls={NATIVE?<View style={[styles.nativeControls,writing&&{justifyContent:'space-between'}]}>
          {writing&&<CopyPressable accessibilityRole="button" accessibilityLabel="Chuyển sang bàn phím số" onPress={()=>{writingActive.current=false;setWriting(false);g.press('clear',{version:g.inputVersion});}} style={{minHeight:44,justifyContent:'center'}}><Text style={{fontSize:13,fontWeight:'700',color:colors.inkSoft}}>⌨ Dùng bàn phím</Text></CopyPressable>}
          <CopyPressable accessibilityRole="button" accessibilityLabel={`Bỏ qua câu này, phạt ${SKIP_COST[mode]}`} disabled={!playing||g.recovering} onPress={()=>g.skip({version:g.inputVersion})} style={({pressed})=>[styles.nativeSkip,pressed&&{backgroundColor:colors.keyPressed},(!playing||g.recovering)&&{opacity:.45}]}>
            <Text style={styles.nativeSkipText}>Bỏ qua <Text style={{color:colors.redPen}}>{SKIP_COST[mode]}</Text></Text>
          </CopyPressable>
        </View>:undefined} board={<QuestionBoard
          nativeArena={NATIVE}
          answerSurface={writing?(question,fontSize)=><PencilAnswer question={question} questionFontSize={fontSize} version={g.inputVersion} answerLength={String(run.question.answer).length} enabled={playing&&!g.recovering&&!g.sixSevenActive} onAnswer={(text,stamp)=>{if(writingActive.current)g.submitWritten(text,stamp);}} onBegin={stamp=>{if(writingActive.current)g.beginWritten(stamp);}}/>:undefined}
          questionKey={`${g.questionVersion}|${g.displayQuestion.text}`}
          sixSevenAnchor
          active={playing&&!g.sixSevenActive}
          durationMs={g.questionBudgetMs}
          timeoutLoss={mode === 'zen'}
          onSmashAnchor={towerNgu.onSmashAnchor}
          startedAt={mode === "zen" ? g.questionStartAt : undefined}
          question={g.displayQuestion}
          input={g.input}
          inputStore={g.inputStore}
          level={run.level}
          combo={run.combo}
          feedback={g.feedback}
          onSkip={!NATIVE && playing && !g.recovering ? () => g.skip({ version: g.inputVersion }) : undefined}
          skipCost={SKIP_COST[mode]}
          badge={
            mode === "zen" && g.zen.boss
              ? "👑 CÂU TRÙM · +500 điểm · +1 ❤️"
              : undefined
          }
        />} pad={writing?null:<NumPad inputVersion={g.inputVersion} onPress={g.press} blocked={g.isSixSevenLocked} disabled={!playing || g.recovering} />} />
      </SafeAreaView>

      <HeatBanner combo={run.combo} />
      <Celebration spec={levelUp} />
      {towerNgu.overlay}
      {g.phase === "countdown" && <Countdown value={g.countdown} />}
    </RecordStage>
  );
}

/** Zen: lên cấp hành trình → pháo giấy + "LÊN CẤP 8!" (+ mở khoá dạng câu mới nếu có) */
export function useLevelUpCelebration(
  feedback: BoardFeedback,
): CelebrationSpec | null {
  const [spec, setSpec] = useState<CelebrationSpec | null>(null);
  useEffect(() => {
    const lu = feedback.levelUp;
    if (!lu) return;
    play("levelup");
    setSpec({
      id: feedback.id,
      banner: `TẦNG ${lu.level}!`,
      sub: lu.unlock ? `Mở khoá: ${lu.unlock}` : lu.title,
      tone: "gold",
      fanfare: false,
      placement: "top",
    });
  }, [feedback.id, feedback.levelUp]);
  return spec;
}

/** Cái giá của nút Bỏ qua, hiện ngay trên nút */
export const SKIP_COST: Record<ModeId, string> = {
  sprint: "+3s",
  blitz: "−30",
  zen: "−1 ❤️",
};

const styles = StyleSheet.create({
  root: mobileSoloLayout.root,
  nativeRoot: { backgroundColor:nativeColors.paper },
  nativeControls:{height:44,paddingHorizontal:20,flexDirection:'row',alignItems:'center',justifyContent:'flex-end'},
  nativeSkip:{height:44,paddingHorizontal:14,borderRadius:15,borderWidth:1,borderColor:nativeColors.line,backgroundColor:nativeColors.surface,justifyContent:'center'},
  nativeSkipText:{fontSize:13,fontWeight:'700',color:colors.inkSoft},
  safe: mobileSoloLayout.safe,
  topBar: mobileSoloLayout.topBar,
  topAction: {
    fontSize: 20,
    color: colors.inkSoft,
    fontWeight: "600",
  },
  actions: {flexDirection:"row",alignItems:"center"},
  exit: {width:44,height:44,alignItems:"center",justifyContent:"center"},
  restart: {height:44,paddingHorizontal:7,justifyContent:"center",borderRadius:8},
  restartText: {fontSize:13,fontWeight:"600",color:colors.inkSoft},
  headline: { flex:1,minWidth:0,textAlign:"center",fontSize: 18, fontWeight: "800", color: colors.ink, ...num },
  /** Đã phá kỷ lục: điểm chuyển sang bút đỏ */
  recordText: { color: colors.redPen },
  topStat: {
    fontSize: 16,
    color: colors.ink,
    fontWeight: "700",
    minWidth: 56,
    textAlign: "right",
    ...num,
  },
  trackWrap: mobileSoloLayout.trackWrap,
  track: { height: 4, backgroundColor: colors.gridMajor, borderRadius: 2 },
  fill: { height: 4, backgroundColor: colors.ink, borderRadius: 2 },
});
