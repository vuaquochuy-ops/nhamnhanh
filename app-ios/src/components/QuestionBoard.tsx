import {Pressable, View, Animated, Easing, Platform, StyleSheet, useWindowDimensions} from 'react-native';
import {t} from '../i18n/core';
import {useLanguage} from '../i18n/store';
import {AnimatedText, Pressable as CopyPressable, Text, View as CopyView} from '../i18n/ui';

import {questionFontSize, nativeQuestionFontSize} from './questionTypography';
import {fixedBoardLayout} from './fixedBoardLayout';
import {fitNativeQuestion,fitPencilQuestion} from './nativeQuestionFit';
import {tabletQuestionGeometry,tabletBudget} from './practiceGeometry';
import {ComboFeedback} from './ComboFeedback';
import {comboFeel} from '../engine/feel';
import {memo, useCallback, useEffect, useRef, useState, type ReactNode} from 'react';

import {type Question, MAX_LEVEL, difficultyName} from '../engine/questions';
import {COMBO_MILESTONE} from '../engine/run';
import {colors, GRID, num} from '../theme';
import {webLayer} from './webLayer';
import {FLOAT_OUT, QUAKE, QUESTION_IN, TIER_OUT, useWebMotion} from './useWebMotion';

const IS_WEB = Platform.OS === 'web';
import {InputStore, useInput} from '../engine/inputStore';
import {isOff} from '../debug';
import {SpeedBar} from './SpeedBar';
import {DROP_MS, GroundSmash} from './GroundSmash';
import {play} from '../audio/sounds';
import {haptic} from '../audio/haptics';
import {SPEED_TIERS} from '../engine/speed';

import {nativeColors} from '../native/palette';

import {type BoardFeedback} from '../engine/boardFeedback';
export type {BoardFeedback} from '../engine/boardFeedback';

interface Props {
  /** Học Hành: ẩn dòng độ khó (mẫu đã duyệt không có). */
  hideDifficulty?:boolean;
  promptLabel?:string;
  questionFontOverride?:number;
  sixSevenAnchor?: boolean;
  benchmarkMs?: number;
  practiceFeedback?: {text:string;positive:boolean};
  /** Server-owned practice sends slot count without revealing the answer. */
  answerLength?: number;
  practice?: boolean;
  missingAnswer?: boolean;
  question: Question;
  input: string;
  level: number;
  combo: number;
  feedback: BoardFeedback;
  /** (không còn dùng — chữ +điểm / phạt giờ đến từ feedback.pop) */
  showPoints?: boolean;
  /** Nhãn đặc biệt trên câu hỏi, ví dụ câu trùm */
  badge?: string;
  /** Nguồn chữ số đang gõ — có thì chỉ các ô đáp án vẽ lại khi gõ (nhẹ hơn nhiều) */
  inputStore?: InputStore;
  /** Có thì hiện nút Bỏ qua cạnh ô đáp án, kèm cái giá, ví dụ "+3s" */
  onSkip?: () => void;
  skipCost?: string;
  /** Phóng to cả khối (bản máy tính dùng khoảng 1.8) */
  scale?: number;
  practiceTablet?:boolean;
  /** Có thì hiện thanh tốc độ của từng câu. Đổi giá trị = câu mới. */
  questionKey?: string;
  /** Thanh tốc độ chỉ chạy khi đang chơi */
  active?: boolean;
  durationMs?: number;
  startedAt?: number;
  timeoutLoss?: boolean;
  /** NGU! nhỏ, nhanh trong băng phản hồi khi hết giờ (Học Hành: hết giờ là sang câu ngay, không dùng NGU rơi to). */
  quickNgu?: boolean;
  stableLayout?: boolean;
  /** Native solo HUD reserves its own skip row; fit the remaining board without moving keys. */
  nativeArena?: boolean;
  /** Native Pencil canvas stays still while question/feedback animations continue. */
  answerSurface?: ReactNode | ((question:ReactNode,fontSize:number)=>ReactNode);
  freezeSpeedWhenInactive?:boolean;
  /** Điểm chạm đất theo cửa sổ, để nhóm giữ hiệu ứng khi câu/khối chơi đã chuyển. */
  onSmashAnchor?: (point:{x:number;y:number})=>void;
}

/**
 * Khối giữa màn hình: phép tính, ô đáp án và toàn bộ hiệu ứng combo.
 * Dùng chung cho chơi đơn và 1v1.
 */
export const QuestionBoard = memo(function QuestionBoard({ hideDifficulty=false, quickNgu=false, questionFontOverride, promptLabel, sixSevenAnchor, question, input, level, combo, feedback, scale:requestedScale = 1, practiceTablet=false, questionKey, active = true, onSkip, skipCost, inputStore, badge, durationMs, startedAt, timeoutLoss, stableLayout=false,nativeArena=false,answerSurface,onSmashAnchor,freezeSpeedWhenInactive=false,answerLength,practice=false,missingAnswer=false,benchmarkMs,practiceFeedback }: Props) {
  useLanguage();
  const feel = comboFeel(combo);

  // Tự tính cỡ chữ cho vừa khung. (Trình duyệt không hỗ trợ "tự thu nhỏ chữ",
  // nên nếu để mặc định, phép tính dài sẽ bị cắt thành "101 + …".)
  const [boardW, setBoardW] = useState(0);
  const [boardH, setBoardH] = useState(0);
  const scale = requestedScale;
  const big = scale !== 1;
  const viewport=useWindowDimensions();
  const tabletK=tabletBudget(viewport.width,viewport.height-44).k;
  const baseQ = nativeArena ? nativeQuestionFontSize(boardH,viewport) : questionFontSize(boardH,scale,viewport);
  const layout=stableLayout||nativeArena?fixedBoardLayout(boardH,baseQ):null;
  // Keep question and answer together as on web; a tall tablet must not push the answer to the keys.
  const fixed=nativeArena&&layout?{...layout,question:Math.min(layout.question,Math.ceil(baseQ*1.4))}:layout;
  const compact = !big && boardH > 0 && boardH < 290;
  const tiny = compact && boardH < 195;
  const denseMeta=stableLayout&&boardW>0&&boardW<400;

  // "Hulk đập đất" khi thanh tốc độ rơi xuống mức NGU
  const [smashId, setSmashId] = useState(0);
  const smashQuestion = useRef(questionKey), currentQuestion = useRef(questionKey); currentQuestion.current = questionKey;
  const [ground, setGround] = useState({ x: 0, y: 0 });
  const speedAnchor=useRef<View>(null);
  const quake = useRef(new Animated.Value(0)).current;
  const smashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (smashTimer.current) clearTimeout(smashTimer.current);
  }, []);
  useEffect(() => {
    if (smashTimer.current) clearTimeout(smashTimer.current);
    quake.stopAnimation(); quake.setValue(0);
  }, [questionKey]);
  const onNgu = useCallback(() => {
    if (isOff('fx') || timeoutLoss || benchmarkMs!==undefined) return;
    smashQuestion.current = currentQuestion.current;
    setSmashId((n) => n + 1);
    if (smashTimer.current) clearTimeout(smashTimer.current);
    smashTimer.current = setTimeout(() => {
      play('smash');
      haptic('smash');
      if (IS_WEB) return;
      quake.setValue(0);
      Animated.sequence(
        [18, -16, 13, -11, 8, -6, 4, -2, 0].map((v) =>
          Animated.timing(quake, { toValue: v, duration: 38, useNativeDriver: true }),
        ),
      ).start();
    }, DROP_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeoutLoss]);
  const avail = Math.max(0, boardW - (big ? 0 : 48));
  const qText = t(question.text);
  // Chữ số đậm rộng khoảng 0.6 cỡ chữ, khoảng trắng hẹp hơn
  const qEm = qText.replace(/ /g, '').length * 0.6 + (qText.split(' ').length - 1) * 0.3 + (answerSurface?1.2:0);
  const shortPractice = practice && tiny;
  const fittedBaseQ = shortPractice ? Math.min(baseQ, Math.max(14, (boardH - 56) / 1.2)) : baseQ;
  const fontPlatform=Platform.OS==='android'?'android':'ios';
  const tabletQuestion=practiceTablet&&boardH>0&&boardW>0?tabletQuestionGeometry(boardW,boardH,scale,qEm,!!onSkip,benchmarkMs!==undefined,IS_WEB?undefined:{text:qText,platform:fontPlatform}):null;
  // Chưa đo bề rộng (khung đầu) thì chưa fit, dùng cỡ mặc định như web; tránh cỡ chữ 0 làm Android sập màn trắng.
  const nativeFit=IS_WEB||boardW<=0?null:answerSurface
    ?typeof answerSurface==='function'?fitPencilQuestion(qText,boardW,fontPlatform):fitNativeQuestion(qText+' =',Math.max(0,boardW-48)*.44,80,fontPlatform)
    :fitNativeQuestion(qText,boardW-48,fittedBaseQ,fontPlatform);
  const qFont = questionFontOverride ?? (tabletQuestion?.font ?? (nativeFit?.font ?? (boardW ? Math.min(answerSurface?80:fittedBaseQ, (avail * (answerSurface?0.44:0.96)) / qEm) : fittedBaseQ)));

  const len = answerLength ?? String(question.answer).length;
  const baseSlot = tabletQuestion?.slot ?? (tiny ? 27 : compact ? 34 : GRID * 2) * scale;
  const gap = 6 * Math.sqrt(scale);
  // Chừa chỗ cho dấu "=" (~0.9 ô) rồi chia đều phần còn lại cho các ô đáp án
  const slotW = boardW ? Math.min(baseSlot, (avail * 0.96) / (len + (missingAnswer?1.8:0.9)) - gap) : baseSlot;
  const unit = slotW / (GRID * 2); // 1 ở cỡ gốc trên điện thoại

  const sz = {
    question: { fontSize: qFont, letterSpacing: -qFont / 64 },
    slot: { width: slotW, height: fixed?.answer??slotW * 1.25, borderBottomWidth: Math.max(3, 3 * Math.sqrt(unit)) },
    digit: { fontSize: fixed?Math.min(slotW,fixed.answer*0.85):slotW, lineHeight: fixed?fixed.answer:slotW * 1.15 },
    stampText: { fontSize: (big ? 56 : 20) * Math.sqrt(scale) },
  };
  // Dấu "=" tự vẽ bằng hai vạch, nằm đúng ngang tầm giữa chữ số trên mọi thiết bị
  const eq = {
    wrap: { width: slotW * 0.62, height: fixed?.answer??slotW * 1.25, marginRight: slotW * 0.2, paddingBottom: (fixed?.answer??slotW)*0.3 },
    bar: { height: Math.max(3, slotW * 0.1), borderRadius: slotW * 0.03 },
    gap: { height: slotW * 0.14 },
  };

  const shake = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(1)).current;
  const comboPop = useRef(new Animated.Value(1)).current;
  const pointsAnim = useRef(new Animated.Value(0)).current;
  const popValue = useRef<{ text: string; bad: boolean } | null>(null);
  const tierPop = useRef(new Animated.Value(0)).current;
  const tierPopValue = useRef(-1);
  useEffect(() => { shake.stopAnimation(); shake.setValue(0); }, [questionKey]);

  // Số combo hiển thị trên con dấu / dòng "mất combo" phải giữ nguyên trong lúc hiệu ứng chạy

  useEffect(() => {
    if (feedback.id === 0) return;
    if (isOff('fx') || IS_WEB) return; // Web dùng hoạt ảnh của trình duyệt ở dưới.

    if (feedback.kind === 'correct') {
      // Câu mới trượt vào từ bên phải
      slide.setValue(0);
      Animated.timing(slide, {
        toValue: 1,
        duration: 100,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();

      tierPopValue.current = feedback.tier;
      tierPop.setValue(0);
      Animated.timing(tierPop, { toValue: 1, duration: 650, useNativeDriver: true }).start();

      comboPop.setValue(feel.pulse + 0.1);
      Animated.spring(comboPop, { toValue: 1, friction: 4, tension: 220, useNativeDriver: true }).start();


    }

    if (feedback.pop) {
      popValue.current = feedback.pop;
      pointsAnim.setValue(0);
      Animated.timing(pointsAnim, { toValue: 1, duration: 750, useNativeDriver: true }).start();
    }

    if (feedback.kind === 'skip') {
      slide.setValue(0);
      Animated.timing(slide, { toValue: 1, duration: 100, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    }

    if (feedback.kind === 'wrong' || (feedback.kind === 'skip' && feedback.prevCombo >= COMBO_MILESTONE)) {
      if (feedback.kind === 'wrong' && !feedback.advanced) {
        shake.setValue(0);
      Animated.sequence(
          [12, -12, 8, -8, 3, 0].map((v) =>
            Animated.timing(shake, { toValue: v, duration: 40, useNativeDriver: true }),
          ),
        ).start();
      }


    }

    // Chỉ chạy khi có lần chấm mới
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedback.id]);

  // Cập nhật các con số hiển thị NGAY trong lúc vẽ (không đợi hiệu ứng chạy xong),
  // để con dấu "×5", dòng "Mất combo ×8", chữ "+42"... luôn đúng với câu vừa trả lời.
  const seenFeedback = useRef(0);
  if (feedback.id !== seenFeedback.current) {
    seenFeedback.current = feedback.id;
    if (feedback.kind === 'correct') {
      tierPopValue.current = feedback.tier;
    }
    if (feedback.pop) popValue.current = feedback.pop;

  }

  useEffect(()=>{if(!practiceFeedback||IS_WEB)return;tierPop.setValue(0);Animated.timing(tierPop,{toValue:1,duration:650,useNativeDriver:true}).start();},[feedback.id]);

  const slots = Array.from({ length: len }, (_, i) => input[i] ?? '');
  const tier = combo >= 10 ? 3 : combo >= COMBO_MILESTONE ? 2 : combo >= 2 ? 1 : 0;
  const showWrongLine = feedback.kind === 'wrong' && !feedback.advanced && input === '';
  const fx = !isOff('fx'), ok = fx && feedback.kind === 'correct' && feedback.id > 0;
  const quakeMotion = useWebMotion(!stableLayout && fx && smashId && smashQuestion.current === questionKey ? `${questionKey}:${smashId}` : null, QUAKE, { duration: 260, delay: DROP_MS });
  const slideMotion = useWebMotion<Text>(ok || (fx && feedback.kind === 'skip') ? feedback.id : null, QUESTION_IN, { duration: 100, easing: 'ease-out' });
  const comboMotion = useWebMotion(ok ? feedback.id : null, [{ transform: `rotate(${tier === 1 ? -2 : -4}deg) scale(${feel.pulse})` }, { transform: `rotate(${tier === 1 ? -2 : -4}deg) scale(1)` }], { duration: 180, easing: 'ease-out' });
  const tierMotion = useWebMotion<Text>(practiceFeedback?feedback.id:ok && feedback.tier >= 0 ? feedback.id : null, TIER_OUT, { duration: 650 });
  const shakeMotion = useWebMotion(fx && feedback.kind === 'wrong' && !feedback.advanced ? feedback.id : null, QUAKE, { duration: 220 });
  const pointsMotion = useWebMotion<Text>(fx && feedback.pop && !feedback.pop.bad ? feedback.id : null, FLOAT_OUT, { duration: 750 });
  const outlineMotion = useWebMotion(ok ? feedback.id : null, [
    {opacity:0.75,transform:'scale(0.95)'},{opacity:0,transform:`scale(${1.2+feel.stage*0.055})`},
  ], {duration:220});


  return (
    <Animated.View
      nativeID={sixSevenAnchor ? 'solo-sixseven-board' : undefined}
      ref={quakeMotion}
      {...webLayer()}
      style={[
        styles.board,
        { paddingTop: compact ? 38 : 76, paddingBottom: 6 },
        compact && styles.boardCompact,
        big && styles.boardBig,
        practice && !tiny && {paddingTop:0,paddingBottom:24},
        shortPractice && {paddingTop:8,paddingBottom:6},
        fixed&&{justifyContent:nativeArena?'center':'flex-start',paddingTop:fixed.feedback,paddingBottom:fixed.bottom},
        practiceTablet&&{paddingTop:0,paddingBottom:8},
        !!answerSurface&&{width:'100%',maxWidth:900,alignSelf:'center',justifyContent:'flex-start',paddingTop:Math.max(44,(boardH-340)*0.32),paddingBottom:0},
        !IS_WEB && !stableLayout && !answerSurface && {
          transform: [
            { translateX: quake },
            { translateY: quake.interpolate({ inputRange: [-20, 20], outputRange: [9, -9] }) },
          ],
        },
      ]}
      onLayout={(e) => { setBoardW(e.nativeEvent.layout.width); setBoardH(e.nativeEvent.layout.height); }}
    >
      <View style={[styles.metaRow,practice&&{display:'none'}, compact && styles.metaCompact,fixed&&{height:fixed.meta,minHeight:fixed.meta,flexShrink:0,flexWrap:'nowrap',display:fixed.meta?'flex':'none'},practiceTablet&&{height:benchmarkMs!==undefined?0:24,minHeight:benchmarkMs!==undefined?0:24,flexShrink:0,display:benchmarkMs!==undefined?'none':'flex'}]}>
        <CopyView style={[styles.diffRow,benchmarkMs!==undefined&&{opacity:0},hideDifficulty&&{display:'none'}]} accessibilityLabel={`Độ khó: ${t(difficultyName(question.diff))}`}>
          <Text numberOfLines={stableLayout?1:undefined} style={[styles.level,stableLayout&&{fontSize:12},practiceTablet&&{fontSize:15*tabletK}, question.diff >= 4 && styles.levelHard]}>{difficultyName(question.diff)}</Text>
          <View style={[styles.dots,denseMeta&&!!badge&&{display:'none'}]}>
            {Array.from({ length: MAX_LEVEL }, (_, i) => (
              <View key={i} style={[styles.dot, i < question.diff && styles.dotOn, i < question.diff && question.diff >= 4 && styles.dotHard]} />
            ))}
          </View>
        </CopyView>
        {badge ? (
          <View style={[styles.badge,denseMeta&&{flexShrink:1,minWidth:0}]}>
            <Text numberOfLines={denseMeta?1:undefined} style={[styles.badgeText,denseMeta&&{fontSize:11}]}>{badge}</Text>
          </View>
        ) : null}
        {tier > 0 && (
          <Animated.View
            ref={comboMotion}
            style={[
              styles.comboMark,
              tier === 2 && styles.comboMark2,
              tier === 3 && styles.comboMark3,
              IS_WEB ? { transform: [{ rotate: tier === 1 ? '-2deg' : '-4deg' }] } : { transform: [{ rotate: tier === 1 ? '-2deg' : '-4deg' }, { scale: comboPop }] },
            ]}
          >
            <Animated.View ref={outlineMotion} pointerEvents="none" style={[StyleSheet.absoluteFill,{borderWidth:feel.stage>=3?3:2,borderColor:feel.stage>=3?colors.redPen:colors.highlighter,borderRadius:6,opacity:IS_WEB?0:comboPop.interpolate({inputRange:[1,1.35],outputRange:[0,0.75],extrapolate:'clamp'})}]} />
            <Text numberOfLines={stableLayout?1:undefined} style={[styles.combo, tier >= 2 && styles.combo2, tier === 3 && styles.combo3,stableLayout&&{fontSize:boardH<240?16:19}]}>
              Combo ×{combo}
            </Text>
          </Animated.View>
        )}
      </View>

      {questionKey !== undefined ? (
        <View
          ref={speedAnchor}
          style={[big&&styles.speedWrapBig,fixed&&{height:fixed.speed,flexShrink:0},practiceTablet&&{height:56,flexShrink:0}]}
          onLayout={(e) => {
            const l = e.nativeEvent.layout;
            // Điểm chạm đất: giữa thanh tốc độ, ngay mép dưới của thanh
            setGround({ x: l.x + l.width / 2, y: l.y + l.height - 12 });
            if(onSmashAnchor)speedAnchor.current?.measureInWindow((x,y,w,h)=>onSmashAnchor({x:x+w/2,y:y+h-12}));
          }}
        >
          <SpeedBar
            benchmarkMs={benchmarkMs}
            tabletScale={practiceTablet?tabletK:undefined}
            onNgu={benchmarkMs===undefined?onNgu:undefined}
            questionKey={questionKey}
            active={active}
            level={question.diff}
            answerLength={len}
            big={big}
            compact={stableLayout||compact}
            durationMs={durationMs}
            startedAt={startedAt}
            freezeWhenInactive={freezeSpeedWhenInactive}
          />
          {(practiceFeedback||tierPopValue.current >= 0) && (
            <AnimatedText
              ref={tierMotion}
              pointerEvents="none"
              style={[
                styles.tierPop,
                big && styles.tierPopBig,
                tierPopValue.current === 0 && styles.tierPopElite,
                tierPopValue.current === SPEED_TIERS.length - 1 && styles.tierPopNgu,
                practiceFeedback&&{backgroundColor:practiceFeedback.positive?colors.tick:colors.redPen,color:colors.paper},
                IS_WEB ? { opacity: 0 } : {
                  opacity: tierPop.interpolate({ inputRange: [0, 0.12, 0.7, 1], outputRange: [0, 1, 1, 0] }),
                  transform: [
                    { translateY: tierPop.interpolate({ inputRange: [0, 1], outputRange: [6, -18] }) },
                    { rotate: '-3deg' },
                  ],
                },
              ]}
            >
              {practiceFeedback?.text??`${t(SPEED_TIERS[tierPopValue.current]?.name??'')}!`}
            </AnimatedText>
          )}
        </View>
      ) : (
        <View style={[styles.spacer,shortPractice&&{display:'none'}]} />
      )}

      {benchmarkMs===undefined&&<ComboFeedback feedback={feedback} combo={combo} compact={stableLayout||compact} quickNgu={quickNgu} />}
      <QuestionFrame height={answerSurface?Math.max(280,fixed?.question??0):fixed?.question}>
      {!!promptLabel&&<Text numberOfLines={1} adjustsFontSizeToFit style={{fontSize:13,lineHeight:19,fontWeight:"700",color:colors.inkSoft}}>{promptLabel}</Text>}
      <PencilFrame surface={answerSurface} fontSize={qFont}>
      <AnimatedText
        ref={slideMotion}
        numberOfLines={!IS_WEB||practiceTablet?1:undefined}
        {...(!IS_WEB?{adjustsFontSizeToFit:true,minimumFontScale:0.1}: {})}
        style={[
          styles.question,
          sz.question,
          !IS_WEB&&{maxWidth:'100%',width:Math.max(0,boardW-48),alignSelf:'center',textAlign:big?'center':'left'},
          practiceTablet&&{lineHeight:qFont*1.2,flexShrink:0},
          !!answerSurface&&(typeof answerSurface==='function'?{width:'100%',textAlign:'right',lineHeight:Math.ceil(qFont*1.2)}:{width:'44%',flexShrink:0,textAlign:'right'}),
          !IS_WEB && {
            opacity: slide.interpolate({ inputRange: [0, 1], outputRange: [0.65, 1] }),
            transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
          },
        ]}
      >
        {qText}{answerSurface&&typeof answerSurface!=='function'?' =':''}
      </AnimatedText>
      </PencilFrame>
      </QuestionFrame>

      {!answerSurface&&<Animated.View ref={shakeMotion} style={[styles.answerRow, compact && { marginTop: 4 },fixed&&{height:fixed.answer,marginTop:0,flexShrink:0}, !IS_WEB && { transform: [{ translateX: shake }] }]}>
        <CopyView style={[styles.eqWrap, eq.wrap]} accessibilityLabel="bằng">
          <View style={[styles.eqBar, eq.bar]} />
          <View style={eq.gap} />
          <View style={[styles.eqBar, eq.bar]} />
        </CopyView>
        {inputStore ? (
          <AnswerSlots store={inputStore} len={len} wrong={feedback.kind === 'wrong' && !feedback.advanced} slotStyle={sz.slot} digitStyle={sz.digit} />
        ) : (
          slots.map((d, i) => (
            <View key={i} style={[styles.slot, sz.slot, showWrongLine && styles.slotWrong]}>
              <Text style={[styles.digit, sz.digit]}>{d}</Text>
            </View>
          ))
        )}
      </Animated.View>}

      {onSkip && (
        <View style={[styles.skipRow, compact && { marginTop: 6 }, big && styles.skipRowBig]}>
          <CopyPressable
            onPress={onSkip}
            accessibilityRole="button"
            accessibilityLabel={skipCost ? t('Bỏ qua câu này, phạt {0}', { 0: t(String(skipCost)) }) : t('Bỏ qua câu này')}
            hitSlop={8}
            style={({ pressed }) => [styles.skipBtn,!IS_WEB&&styles.nativeSkip, pressed && styles.skipBtnPressed]}
          >
            <Text style={[styles.skipText,practiceTablet&&{fontSize:14*tabletK}]}>
              Bỏ qua{skipCost ? <Text style={styles.skipCost}>{`  ${skipCost}`}</Text> : null}
              {big&&!practiceTablet ? <Text style={styles.skipKey}>{'   Tab'}</Text> : null}
            </Text>
          </CopyPressable>
        </View>
      )}

      {popValue.current && !popValue.current.bad && (
        <AnimatedText
          ref={pointsMotion}
          pointerEvents="none"
          numberOfLines={2}
          style={[
            styles.points,
            big && styles.pointsBig,
            popValue.current.bad && styles.pointsBad,
            feedback.advanced && !popValue.current.bad && {top:compact?38:72,fontSize:14},
            IS_WEB ? { opacity: 0 } : {
              opacity: pointsAnim.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 0] }),
              transform: [{ translateY: pointsAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -32] }) }],
            },
          ]}
        >
          {popValue.current.text}
        </AnimatedText>
      )}


      {benchmarkMs===undefined && questionKey !== undefined && !isOff('fx') && (
        <View pointerEvents="none" style={answerSurface?[StyleSheet.absoluteFill,{bottom:undefined,height:Math.max(0,ground.y+28),overflow:'hidden'}]:StyleSheet.absoluteFill}>
          <GroundSmash trigger={smashId} clearKey={questionKey} originX={ground.x} originY={ground.y} big={big} />
        </View>
      )}
    </Animated.View>
  );
});

function QuestionFrame({height,children}:{height?:number;children:ReactNode}){
  return height===undefined?<>{children}</>:<View testID="versus-question-frame" style={{height,flexShrink:0,justifyContent:'center'}}>{children}</View>;
}

function PencilFrame({surface,children,fontSize}:{surface?:Props['answerSurface'];children:ReactNode;fontSize:number}){
  if(typeof surface==='function')return surface(children,fontSize);
  return surface?<View style={{flexDirection:'row',alignItems:'center',gap:16}}>{children}{surface}</View>:<>{children}</>;
}

/** Các ô đáp án — tự vẽ lại khi gõ số, không kéo theo cả khối câu hỏi */
const AnswerSlots = memo(function AnswerSlots({
  store,
  len,
  wrong,
  slotStyle,
  digitStyle,
}: {
  store: InputStore;
  len: number;
  wrong: boolean;
  slotStyle: object;
  digitStyle: object;
}) {
  const input = useInput(store);
  const showWrong = wrong && input === '';
  return (
    <>
      {Array.from({ length: len }, (_, i) => (
        <View key={i} style={[styles.slot, slotStyle, showWrong && styles.slotWrong]}>
          <Text style={[styles.digit, digitStyle]}>{input[i] ?? ''}</Text>
        </View>
      ))}
    </>
  );
});

const styles = StyleSheet.create({
  board: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  boardCompact: { paddingHorizontal: 16 },
  metaCompact: { minHeight: 22 },
  boardBig: { alignItems: 'center', paddingHorizontal: 0 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, rowGap: 6, minHeight: 36, flexWrap: 'wrap' },
  level: { fontSize: 15, color: colors.inkSoft, fontWeight: '700' },
  levelHard: { color: colors.redPen },
  badge: { backgroundColor: colors.ink, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, transform: [{ rotate: '-2deg' }] },
  badgeText: { color: colors.highlighter, fontSize: 13, fontWeight: '900' },
  diffRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dots: { flexDirection: 'row', gap: 3 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.gridMajor },
  dotOn: { backgroundColor: colors.ink },
  dotHard: { backgroundColor: colors.redPen },
  comboMark: { backgroundColor: colors.highlighter, paddingHorizontal: 8, paddingVertical: 2 },
  comboMark2: { paddingHorizontal: 10, paddingVertical: 3 },
  comboMark3: { backgroundColor: colors.redPen },
  combo: { fontSize: 15, color: colors.ink, fontWeight: '800', ...num },
  combo2: { fontSize: 19 },
  combo3: { fontSize: 21, color: colors.paper },
  spacer: { height: 12 },
  speedWrapBig: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  tierPop: {
    position: 'absolute',
    right: 0,
    top: -30,
    fontSize: 16,
    fontWeight: '900',
    color: colors.ink,
    backgroundColor: colors.highlighter,
    paddingHorizontal: 6,
    overflow: 'hidden',
  },
  tierPopBig: { fontSize: 20, top: -38 },
  tierPopElite: { color: colors.paper, backgroundColor: colors.redPen },
  tierPopNgu: { color: colors.paper, backgroundColor: colors.inkSoft },
  question: { fontSize: 64, fontWeight: '800', color: colors.ink, letterSpacing: -1, ...num },
  answerRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginTop: 12 },
  eqWrap: { justifyContent: 'flex-end' },
  eqBar: { backgroundColor: colors.inkSoft, width: '100%' },
  slot: {
    width: GRID * 2,
    height: GRID * 2.5,
    borderBottomWidth: 3,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  slotWrong: { borderColor: colors.redPen },
  digit: { fontSize: 48, fontWeight: '800', color: colors.ink, ...num },
  breakWrap: { position: 'absolute', top: 2, right: 24, justifyContent: 'center' },
  breakWrapBig: { alignSelf: 'center' },
  breakText: { fontSize: 17, fontWeight: '700', color: colors.redPen },
  breakLine: { position: 'absolute', height: 2.5, backgroundColor: colors.redPen, top: '52%' },
  points: { position: 'absolute', right: 24, top: 78, fontSize: 18, fontWeight: '900', color: colors.tick },
  pointsBig: { fontSize: 34, right: '8%' },
  pointsBad: { color: colors.redPen },
  previousFeedback: { top: 4, left: 24, right: 24, fontSize: 14, textAlign: 'right' },
  skipRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12 },
  skipRowBig: { justifyContent: 'center', marginTop: 20 },
  skipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.gridMajor,
    backgroundColor: colors.paper,
  },
  skipBtnPressed: { backgroundColor: colors.keyPressed },
  nativeSkip:{backgroundColor:nativeColors.surface,borderColor:nativeColors.line,borderWidth:1},
  skipText: { fontSize: 14, fontWeight: '700', color: colors.inkSoft },
  skipCost: { color: colors.redPen, fontWeight: '800' },
  skipKey: { color: colors.gridMajor, fontWeight: '700' },
  stamp: {
    position: 'absolute',
    borderWidth: 4,
    borderColor: colors.redPen,
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 4,
  },
  stampSmall: { top: 2, right: 16, paddingHorizontal: 6, paddingVertical: 0, borderWidth: 2 },
  stampBig: { bottom: '4%', right: '2%' },
  stampText: { fontSize: 56, fontWeight: '900', color: colors.redPen, ...num },
});
