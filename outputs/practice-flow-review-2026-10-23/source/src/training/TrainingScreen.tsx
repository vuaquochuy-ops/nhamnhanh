import type { InputStamp } from "../engine/inputGuard";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  AppState,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "../account/api";
import { QuestionBoard } from "../components/QuestionBoard";
import { NumPad } from "../components/NumPad";
import { PlaySurface } from "../components/PlaySurface";
import { GridPaper } from "../components/GridPaper";
import { useKeyboardKeys, useShortcuts } from "../components/useKeyboardKeys";
import { questionScale } from "../components/questionTypography";
import { applyKey, type Key } from "../engine/input";
import { colors } from "../theme";
import { TrainingFixtures } from './TrainingFixtures';
import { SuggestionEvidence } from './SuggestionEvidence';
import { PRACTICE_BATCH } from './batchPolicy';
import { nextPracticeStep } from './pathFlow';
import {PracticePath,questionExample} from './PracticePath';
import {GuidedPracticeLesson} from './GuidedPracticeLesson';
import {PracticeTitle,PrepCard,RecommendationCard,p as presentation} from './PracticePresentation';
import {
  seconds,
  type CatalogItem,
  type Command,
  type Mode,
  type SessionView,
  type Stage,
  type Suggestion,
  type TrainingState,
} from "./types";
const id = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
function Action({
  children,
  onPress,
  primary = false,
  disabled = false,
  quiet = false,
  compact = false,
  fill = false,
}: {
  children: React.ReactNode;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
  quiet?: boolean;
  compact?: boolean;
  fill?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        s.action,
        fill&&{flex:1},
        compact && {minHeight:44,paddingHorizontal:8,paddingVertical:8},
        primary && s.primary,
        quiet && s.quiet,
        disabled && { opacity: 0.45 },
      ]}
    >
      <Text style={[s.actionText,quiet&&{fontSize:14,fontWeight:"500",color:colors.inkSoft},compact&&{fontSize:fill?16:14,lineHeight:20}]}>{children}</Text>
    </Pressable>
  );
}
function DesktopKeys({
  press,
  skip,
  disabled,
  version,
}: {
  press: (k: Key, stamp?: InputStamp) => void;
  skip: (stamp?: InputStamp) => void;
  disabled: boolean;
  version: number;
}) {
  useKeyboardKeys(press, disabled, undefined, skip, version);
  return null;
}
const completionKey = (item: string, stage: string) =>
  ["free", item, stage, "sprint-path-2026-10-21-v1"].join("|");
function Progress({ session, stage, title }: { session: SessionView; stage?: Stage; title?:string }) {
  const [showPath,setShowPath]=useState(false);
  const count =
    session.mode === "accuracy"
      ? session.completed.length
      : session.positions.filter((x) => x === "correct").length;
  return (
    <View style={{gap:8}}>
      {session.path&&session.mode!=='speed'&&<>
        <Modal visible={showPath} transparent animationType="fade" onRequestClose={()=>setShowPath(false)}>
          <SafeAreaView style={s.overlay}><ScrollView contentContainerStyle={{padding:32,gap:16,maxWidth:624,width:'100%',alignSelf:'center',backgroundColor:'#fff'}}>
            <PracticeTitle>{title??"Lộ trình luyện tập"}</PracticeTitle>
            <PracticePath stages={session.path.steps} steps={session.path.steps} current={session.stage}/><Action primary onPress={()=>setShowPath(false)}>Tiếp tục luyện →</Action>
          </ScrollView></SafeAreaView>
        </Modal>
      </>}
      <View style={s.progress}>
      <View style={s.between}>
        <Text accessibilityRole={session.path?"button":undefined} accessibilityLabel={session.path?`${stage?.title??"Luyện tập"}. Xem lộ trình luyện tập`:undefined} onPress={()=>session.path&&setShowPath(true)} style={s.stageTitle}>
          {session.route?.phase === "probe"
            ? `Hai câu thử · ${session.route.probeIndex + 1}/2`
            : (stage?.title ?? "Luyện cho nhanh")}
        </Text>
        <Text style={s.count}>
          {session.mode === "accuracy"
            ? `${count}/${session.total} kiểu câu`
            : `Câu ${Math.min(session.index + 1, session.total)}/${session.total}`}
        </Text>
      </View>
      <View style={s.boxes}>
        {Array.from({ length: session.total }, (_, i) => {
          const status =
            session.mode === "accuracy"
              ? session.completed.includes(session.types[i])
                ? "correct"
                : session.question?.type === session.types[i]
                  ? "current"
                  : "pending"
              : (session.positions[i] ??
                (session.index === i ? "current" : "pending"));
          return (
            <View
              key={i}
              accessibilityLabel={`${session.mode === "accuracy" ? "Kiểu" : "Câu"} ${i + 1}: ${status === "correct" ? "đã đúng" : status === "current" ? "đang làm" : status === "pending" ? "chưa làm" : "chưa đúng độc lập"}`}
              style={[
                s.box,
                status === "correct" && s.boxCorrect,
                status === "current" && s.boxCurrent,
              ]}
            >
              <Text style={s.boxText}>
                {status === "correct" ? "✓" : i + 1}
              </Text>
            </View>
          );
        })}
      </View>
      <Text style={s.note}>
        {session.mode === "accuracy"
          ? "Mỗi kiểu: 1 câu mới đúng, không gợi ý."
          : session.mode === "speed"
            ? `Đúng ít nhất ${session.benchmark!.minCorrect}/${session.total} · Trung bình ≤${seconds(session.benchmark!.targetMs)} giây/câu`
            : `Đúng ít nhất ${session.minCorrect ?? (session.total === 12 ? 11 : PRACTICE_BATCH.minCorrect)}/${session.total} câu.`}
      </Text>
      </View>
    </View>
  );
}
const resultTitle = (s: SessionView) => {
  const r = s.result!;
  return {
    stage_complete: "Hoàn thành chặng!",
    mixed_pass: "Hoàn thành bài trộn!",
    mixed_fail: "Thiếu chút nữa thôi",
    speed_pass:
      s.source === "guided" ? "Đạt mục tiêu luyện tốc độ!" : "Đạt mốc tốc độ!",
    too_slow: r.passed.length
      ? `Đã vượt ${r.passed.length} mốc tốc độ!`
      : "Đã đủ đúng, luyện thêm tốc độ",
    insufficient_accuracy: "Thiếu chút nữa thôi",
    timing_invalid: "Chưa xác nhận tốc độ",
  }[r.outcome];
};
export function TrainingScreen({
  onBack,
  onPlay,
  owner,
}: {
  onBack: () => void;
  onPlay: (mode: "sprint") => void;
  owner: string | null;
}) {
  const { width, height } = useWindowDimensions(),
    desktop = width >= 1000,
    landscape = width > height && height < 600;
  const [data, setData] = useState<TrainingState | null>(null),
    [page, setPage] = useState<"hub" | "catalog" | "setup" | "play">("hub");
  const [selected, setSelected] = useState<string | null>(null),
    [mode, setMode] = useState<Mode | null>(null),
    [stageId, setStageId] = useState<string | null>(null),
    [picker, setPicker] = useState(false),
    [guided, setGuided] = useState<Suggestion | null>(null);
  const [intro,setIntro]=useState<TrainingState["preview"]>(undefined);
  const introRequest=useRef("");
  const beginWithHelp=useRef(false);
  const [guidedHelp,setGuidedHelp]=useState(false);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [input, setInput] = useState(""),
    [preHelp, setPreHelp] = useState(false),
    [readPaused, setReadPaused] = useState(false);
  const current = useRef<TrainingState | null>(null),
    pending = useRef<Command | null>(null),
    locked = useRef(false),
    alive = useRef(true),
    started = useRef(0),
    timerValid = useRef(true),
    inputRef = useRef("");
  const pendingKey = `nham-staging-training-pending:${owner ?? "guest"}`;
  const savePending = (c: Command | null) => {
    pending.current = c;
    try {
      if (c) localStorage.setItem(pendingKey, JSON.stringify(c));
      else localStorage.removeItem(pendingKey);
    } catch {}
  };
  const accept = (d: TrainingState) => {
    current.current = d;
    if (alive.current) setData(d);
  };
  async function send(c: Command) {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError("");
    c = {...c,...(!c.fixtureCase&&current.current?.fixture?{fixtureCase:current.current.fixture.selected,fixtureRevision:current.current.fixture.revision??0}:{})};
    savePending(c);
    try {
      const d = await api<TrainingState>("training", c);
      if (!alive.current) return;
      savePending(null);
      accept(d);
      if (
        c.action === "answer" ||
        c.action === "next" ||
        c.action === "start"
      ) {
        setInput("");
        inputRef.current = "";
      }
      return d;
    } catch (e) {
      if (alive.current)
        setError(
          e instanceof Error
            ? e.message
            : "Chưa lưu được. Thử lại để giữ nguyên đáp án.",
        );
    } finally {
      locked.current = false;
      if (alive.current) setBusy(false);
    }
  }
  const act = (action: Command["action"], extra: Partial<Command> = {}) => {
    const ss = current.current?.session;
    return send({
      requestId: id(),
      flowVersion: 2,
      action,
      ...(ss
        ? {
            sessionId: ss.id,
            revision: ss.revision,
            questionId: ss.question?.id,
          }
        : {}),
      ...extra,
    });
  };
  const load = async (resume = true) => {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError("");
    try {
      const d = await api<TrainingState>("training?hub=1");
      if (!alive.current) return;
      accept(d);
      if (resume && d.session) {
        setPage("play");
        setSelected(d.session.skill);
        setMode(d.session.mode);
        setStageId(d.session.stage);
      }
      return d;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa tải được bài luyện.");
    } finally {
      locked.current = false;
      setBusy(false);
    }
  };
  const selectFixture = async (caseId:string,reset=false) => {
    if (locked.current || pending.current || !current.current?.fixture) return;
    locked.current=true;setBusy(true);setError('');
    try {
      const d=await api<TrainingState>('training-fixtures',{caseId,previousCase:current.current.fixture.selected,...(reset?{reset:true,previousRevision:current.current.fixture.revision??0}:{})});
      savePending(null);accept(d);beginWithHelp.current=false;setGuidedHelp(false);setIntro(undefined);setGuided(null);setSelected(null);setMode(null);setStageId(null);setPage('hub');setInput('');inputRef.current='';
    } catch(e) {setError(e instanceof Error?e.message:'Chưa đổi được hồ sơ.');}
    finally {locked.current=false;setBusy(false);}
  };
  useEffect(() => {
    alive.current = true;
    void (async () => {
      const initial = await load();
      if(!initial)return;
      let d = initial;
      let c: Command | null = null;
      try {
        c = JSON.parse(localStorage.getItem(pendingKey) ?? "null");
      } catch {}
      if (c) {
        if(c.fixtureCase&&(initial?.fixture?.selected!==c.fixtureCase || (c.fixtureRevision??0)!==(initial?.fixture?.revision??0))) savePending(null);
        else {await send(c);d = await load() ?? d;}
      }
      if (d?.session && d.session.phase !== "done") await act("recover");
    })();
    return () => {
      alive.current = false;
    };
  }, [owner]);
  const session = data?.session,
    catalogItem = data?.catalog.find(
      (x) => x.id === (session && page === "play" ? session.skill : selected),
    ),
    item = catalogItem && guided?.mode === 'speed'
      ? {...catalogItem, benchmark: catalogItem.benchmarks?.find(b => b.id === guided.benchmarkId) ?? catalogItem.benchmark}
      : catalogItem,
    stage = (page === 'play' ? session?.path?.steps : undefined)?.find(x=>x.id===session?.stage) ?? item?.stages.find(
      (x) => x.id === (page === "play" ? session?.stage : stageId),
    );
  useEffect(()=>{
    if(page!=='play'||session?.phase!=='stage_ready'||session.mode==='speed'||session.route?.phase==='probe')return;
    const key=session.id+':'+session.stage+':'+session.revision;
    if(introRequest.current===key)return;
    introRequest.current=key;setIntro(undefined);
    void act('preview',{skill:session.skill,stage:session.stage??undefined}).then(d=>{if(d?.preview)setIntro(d.preview);else introRequest.current='';});
  },[page,session?.id,session?.stage,session?.phase]);
  useEffect(()=>{
    if(beginWithHelp.current&&session?.phase==='active'&&!busy&&!error){beginWithHelp.current=false;setGuidedHelp(true);void act('help');}
  },[session?.phase,busy,error]);
  useEffect(() => {
    if (page === "play" && session?.phase === "ready" && !busy && !error)
      void act(
        typeof document !== "undefined" && document.hidden
          ? "pause"
          : "present",
      );
  }, [session?.id, session?.revision, page, busy, error]);
  useLayoutEffect(() => {
    if (session?.phase === "active") {
      started.current = performance.now();
      timerValid.current =
        session.timingValid &&
        (typeof document === "undefined" || !document.hidden);
    }
  }, [session?.id, session?.question?.id, session?.phase]);
  useEffect(() => {
    setReadPaused(false);
  }, [session?.question?.id]);
  useEffect(() => {
    if (session?.phase !== "feedback" || readPaused || busy || error) return;
    const timer = setTimeout(
      () => void act("next"),
      session.feedback?.delay ?? 5000,
    );
    return () => clearTimeout(timer);
  }, [session?.phase, session?.revision, readPaused, busy, error]);
  useEffect(() => {
    const pause = () => {
      const ss = current.current?.session;
      if (ss && ["active", "ready", "help"].includes(ss.phase)) {
        timerValid.current = false;
        if (!locked.current) void act("pause");
      }
      setReadPaused(true);
    };
    const sub = AppState.addEventListener("change", (v) => {
      if (v !== "active") pause();
    });
    const hidden = () => {
      if (document.hidden) pause();
    };
    if (typeof document !== "undefined")
      document.addEventListener("visibilitychange", hidden);
    return () => {
      sub.remove();
      if (typeof document !== "undefined")
        document.removeEventListener("visibilitychange", hidden);
    };
  }, []);
  const blocked = busy || !!error || session?.phase !== "active";
  const answer = (value: string | null, stamp?: InputStamp) => {
    if (
      blocked ||
      locked.current ||
      (stamp &&
        (stamp.version !== session?.revision ||
          (stamp.at !== undefined && stamp.at < started.current)))
    )
      return;
    void act("answer", {
      answer: value,
      elapsedMs: Math.max(0, performance.now() - started.current),
      timingValid: timerValid.current,
    });
  };
  const press = (key: Key, stamp?: InputStamp) => {
    if (
      blocked ||
      locked.current ||
      !session?.question ||
      (stamp &&
        (stamp.version !== session.revision ||
          (stamp.at !== undefined && stamp.at < started.current)))
    )
      return;
    const next = applyKey(inputRef.current, key, session.question.slots);
    const typed = next.submit ?? next.input;
    inputRef.current = typed;
    setInput(typed);
    if (next.submit !== null) answer(next.submit);
  };
  useShortcuts(
    {
      enter: () => {
        if (inputRef.current) answer(inputRef.current);
      },
      escape: () => void act("pause"),
    },
    page === "play" && !blocked,
  );
  const start = () => {
    if (!item || !mode) return;
    void act("start", {
      skill: item.id,
      stage: stageId ?? undefined,
      mode,
      source: guided ? "guided" : "free",
    }).then(async(d) => {
      if(d){
        if(d.session?.phase==='stage_ready')await act('begin_stage');
        setPage('play');
      }
    });
  };
  const exit = async (target: "hub" | "setup" | "catalog") => {
    const d = await act("leave");
    if (d) {
      setPage(target);
      if (target !== "setup") setGuided(null);
      if (target === "hub") void load(false);
      return true;
    }
    return false;
  };
  const choose = (it: CatalogItem) => {
    setSelected(it.id);
    setMode(null);
    setStageId(null);
    setGuided(null);
    setPage("setup");
  };
  const chooseSuggestion = (g: Suggestion) => {
    setSelected(g.skill);
    setMode(g.mode);
    setStageId(g.stage);
    setGuided(g);
    setPicker(false);
    void act('start',{skill:g.skill,mode:g.mode,stage:g.stage??undefined,source:'guided'}).then(d=>{if(d)setPage('play');});
  };
  const helpPanel = preHelp ? data?.preview : session?.help;
  const showPreview = () => {
    if (!item) return;
    setGuidedHelp(false);
    void act("preview", { skill: item.id, stage: stageId ?? undefined }).then(
      (d) => {
        if (d?.preview) {
          setPreHelp(true);
        }
      },
    );
  };
  const notice = error ? (
    <View accessibilityRole="alert" style={s.error}>
      <Text style={s.errorText}>{error}</Text>
      <Text style={s.note}>
        Đáp án và tiến độ được giữ nguyên. Chỉ ghi nhận khi máy chủ lưu thành
        công.
      </Text>
      <Action
        onPress={() =>
          pending.current ? void send(pending.current) : void load()
        }
      >
        Thử lại
      </Action>
      <Action
        quiet
        onPress={() => {
          savePending(null);
          void load().then((d) => {
            if (d?.session) void act("recover");
          });
        }}
      >
        Tải trạng thái đã lưu
      </Action>
    </View>
  ) : null;
  const header = desktop && (page!=="play" || session?.phase==='stage_ready' || session?.phase==='done' || session?.phase==='empty') ? null : (
    <View style={s.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Quay lại"
        style={s.back}
        onPress={() => {
          if (page === "play") {
            if (session?.phase === "done" || session?.phase === "empty" || session?.phase === 'stage_ready')
              void exit("hub");
            else void act("pause");
          } else if (page === "hub") onBack();
          else if (page === "catalog") {setPage("hub");void load(false);}
          else if (picker) setPicker(false);
          else setPage(guided ? "hub" : "catalog");
        }}
      >
        <Text style={s.backText}>←</Text>
      </Pressable>
      <Text style={s.headerText}>
        {page === "play" ? item?.title : page === "hub"
          ? "Luyện tập"
          : page === "catalog"
            ? "Chọn dạng"
            : guided
              ? "Luyện theo gợi ý"
              : "Luyện tự do"}
      </Text>
      <View style={{width:44}}/>
    </View>
  );
  const guideModal = (
    <Modal
      visible={
        preHelp || (session?.phase === "help"&&!guidedHelp) || session?.phase === "paused"
      }
      transparent
      animationType="fade"
      onRequestClose={() =>
        preHelp
          ? setPreHelp(false)
          : void act(session?.phase === "help" ? "close_help" : "resume")
      }
    >
      <SafeAreaView style={[s.overlay,session?.phase==='help'&&height>=700&&{justifyContent:'flex-start',paddingTop:Math.min(180,height*0.21)}]}>
        <View
          accessibilityViewIsModal
          style={[s.sheet, { maxHeight: height - 32 }]}
        >
          <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
            {session?.phase === "paused" ? (
              <>
                <Text style={s.h2}>Đã tạm dừng</Text>
                <Text style={s.note}>
                  Tiến độ được giữ lại.
                  {session.mode === "speed"
                    ? " Lượt có gián đoạn sẽ chưa xác nhận tốc độ."
                    : ""}
                </Text>
                <Action
                  primary
                  disabled={busy}
                  onPress={() => {
                    setReadPaused(false);
                    void act("resume");
                  }}
                >
                  Tiếp tục luyện
                </Action>
                <Action onPress={() => void exit("hub")}>Về luyện tập</Action>
              </>
            ) : (
              <>
                <Text style={[s.eyebrow,{alignSelf:'flex-start',backgroundColor:'#fff6c9',paddingHorizontal:22,paddingVertical:8,borderRadius:6,color:colors.ink}]}>CÁCH NHẨM</Text>
                {helpPanel ? (
                  <>
                      <Text style={s.stageTitle}>{stage?.title}</Text>
                      <Text style={[s.example,{fontSize:30,lineHeight:38,marginVertical:0}]}>{questionExample(preHelp?data?.preview?.prompt??'':session?.question?.prompt??'').replace(/ = \?$/,` = ${helpPanel.values[helpPanel.values.length-1]}`)}</Text>
                      <View style={{gap:6,marginVertical:8}}>{helpPanel.steps.map((line,i)=><Text key={i} style={[s.body,{fontSize:18,lineHeight:26}]}>{line}</Text>)}</View>
                      <Text style={s.note}>{preHelp?'Ví dụ đã xem không dùng để ghi tiến độ ngay sau đó.':'Câu có gợi ý chưa hoàn thành kiểu này.'}</Text>
                      <View style={{marginTop:16}}><Action primary onPress={()=>preHelp?setPreHelp(false):void act('close_help')}>{preHelp?'Quay lại chuẩn bị':'Quay lại làm bài'}</Action></View>
                  </>
                ) : null}
              </>
            )}
            {notice}
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
  if (page === "play" && session && item) {
    const q = session.question;
    const nextStep = nextPracticeStep(item, session);
    const done = session.phase === "done",
      feedback = session.feedback;
    const board = q ? (
      <View style={{ flex: 1, minHeight: desktop ? 260 : 0 }}>
        {session.phase === "ready" ? (
          <ActivityIndicator style={{ flex: 1 }} color={colors.ink} />
        ) : (
          <QuestionBoard
            practice
            missingAnswer={q.missing}
            question={{ text: q.prompt, answer: 0, diff: 1 }}
            answerLength={q.slots}
            input={input}
            level={1}
            combo={0}
            feedback={{
              id: 0,
              kind: "none",
              prevCombo: 0,
              milestone: false,
              points: 0,
              tier: -1,
              pop: null,
            }}
            scale={questionScale(desktop, width >= 1280)}
            active={!blocked}
          />
        )}
      </View>
    ) : null;
    const controls = (
      <View style={[s.controls, desktop && { paddingHorizontal: 24 },!desktop&&!landscape&&{paddingHorizontal:16,paddingTop:0,paddingBottom:26,gap:12},landscape&&{gap:6,paddingHorizontal:6}]}>
        <Action compact={!desktop||landscape} fill={!desktop&&!landscape} disabled={blocked} onPress={() => {setGuidedHelp(false);void act("help");}}>
          Xem cách nhẩm
        </Action>
        <Action compact={!desktop||landscape} fill={!desktop&&!landscape} disabled={blocked} onPress={() => answer(null)}>
          Bỏ qua câu này →
        </Action>
      </View>
    );
    return (
      <SafeAreaView style={[s.root,desktop&&{marginHorizontal:-32}]}>
        <View pointerEvents="none" style={[StyleSheet.absoluteFill,{opacity:0.14}]}><GridPaper always /></View>
        {header}
        <View style={[s.play, { maxWidth: desktop ? 1120 : 600 }]}>
          {notice}
          {session.phase==='help'&&guidedHelp&&session.help&&q?<GuidedPracticeLesson prompt={q.prompt} steps={session.help.steps} values={session.help.values} onFinish={()=>{setGuidedHelp(false);void act('close_help');}} onRead={()=>setGuidedHelp(false)}/> : session.phase==='stage_ready' ? (
            <ScrollView contentContainerStyle={[s.content,{maxWidth:1120,width:'100%',alignSelf:'center',paddingTop:desktop?38:24}]}>
              {desktop&&<Pressable accessibilityRole="button" onPress={()=>void exit('hub')} style={{height:20}}><Text style={{fontSize:14,lineHeight:18,color:colors.inkSoft}}>← Luyện tập</Text></Pressable>}
              <View style={{flexDirection:desktop?'row':'column',gap:desktop?64:24,alignItems:'flex-start'}}>
                {session.mode!=='speed'&&<View style={{width:desktop?320:'100%'}}>
                  <PracticeTitle>{item.title}</PracticeTitle>
                  <PracticePath stages={session.path?.steps??item.stages} steps={session.path?.steps} current={session.stage} speedTarget={item.benchmark?.targetMs}/>
                </View>}
                <View style={{flex:1,width:desktop?undefined:'100%',gap:16,paddingTop:desktop?20:0}}>
                  <View style={[presentation.prep,{padding:desktop?30:20,minHeight:desktop?500:0}]}>
                    {session.mode==='speed'?<>
                      <Text style={s.eyebrow}>MỤC TIÊU LƯỢT NÀY</Text>
                      <Text style={s.h2}>Luyện cho nhanh</Text>
                      <Text style={[presentation.question,{marginTop:20}]}>≤{seconds(session.benchmark!.targetMs)} giây/câu</Text>
                      <Text style={[s.body,{marginTop:20}]}>{session.total} câu · Đúng ít nhất {session.minCorrect}/{session.total}</Text>
                      <Text style={s.note}>Trung bình tất cả câu đúng, không phải thời hạn từng câu.</Text>
                      {session.milestones.length>1&&<Text style={[s.stageTitle,{marginVertical:24}]}>{session.milestones.map(seconds).join(' → ')} giây/câu</Text>}
                      <Action primary disabled={busy} onPress={()=>void act('begin_stage')}>Bắt đầu luyện →</Action>
                    </>:session.route?.phase==='probe'?<>
                      <Text style={s.eyebrow}>CHỌN ĐIỂM BẮT ĐẦU</Text><Text style={[s.h2,{marginVertical:24}]}>Thử 2 câu để chọn bài phù hợp.</Text><Text style={[s.body,{marginBottom:32}]}>Câu tự làm đúng sẽ được tính vào tiến độ. Chưa yêu cầu tốc độ.</Text><Action primary disabled={busy} onPress={()=>void act('begin_stage')}>Bắt đầu 2 câu →</Action>
                    </>:<>
                      <Text style={s.eyebrow}>CÁCH NHẨM</Text>
                      <Text style={[presentation.question,{marginTop:18,fontSize:desktop?42:30,lineHeight:desktop?50:38}]}>{questionExample(intro?.prompt??stage?.example.q??item.example.q)}</Text>
                      <View style={{borderTopWidth:1,borderColor:'#e3d9a0',marginTop:18,paddingTop:24,gap:22,marginBottom:36,paddingRight:desktop&&item.id==='P2'&&stage?.title.startsWith('75%')?150:0}}>
                        {desktop&&item.id==='P2'&&stage?.title.startsWith('75%')&&<Image source={require('../../assets/practice/percentage-three-quarters.png')} accessibilityLabel="75% bằng ba phần tư" style={{position:'absolute',right:0,top:24,width:120,height:168}}/>}
                        {intro?.steps.length?intro.steps.map((line,i)=><View key={i} style={{flexDirection:'row',gap:16,alignItems:'center'}}><Text style={s.lessonNumber}>{i+1}</Text><View style={{flex:1,gap:6}}>{line.includes(':')&&<Text style={s.note}>{line.split(':')[0]}</Text>}<Text style={[s.lessonMath,{fontSize:desktop?32:26}]}>{line.includes(':')?line.slice(line.indexOf(':')+1).trim():line}</Text></View></View>):<Text style={s.body}>{stage?.method}</Text>}
                      </View>
                      <Action primary disabled={busy} onPress={()=>{beginWithHelp.current=true;void act('begin_stage');}}>Làm thử có hướng dẫn →</Action>
                    </>}
                  </View>
                  {session.mode!=='speed'&&session.route?.phase!=='probe'&&<Action quiet compact disabled={busy} onPress={()=>void act('begin_stage')}>Đã biết cách? Tự làm luôn →</Action>}
                </View>
              </View>
            </ScrollView>
          ) : done ? (
            <ScrollView
              contentContainerStyle={[
                s.content,
                { maxWidth: 704, width: "100%", alignSelf: "center",paddingTop:desktop?96:64 },
              ]}
            >
              <Text style={presentation.badge}>{session.mode==='speed'?'LUYỆN CHO NHANH':'LUYỆN CHO ĐÚNG'}</Text>
              <Text style={[s.title,{fontSize:desktop?42:30,lineHeight:desktop?50:38,marginBottom:36}]}>{resultTitle(session)}</Text>
              <View style={[s.result,{backgroundColor:['stage_complete','mixed_pass','speed_pass'].includes(session.result!.outcome)?'#e0f1e8':'#fff6c9',marginBottom:36,minHeight:160}]}>
                <Text style={s.stageTitle}>{stage?.title??item.title}</Text>
                <Text style={s.resultNumber}>
                  {session.result!.correct}/{session.result!.total}{" "}
                  {session.mode === "accuracy" ? "kiểu câu" : "câu đúng"}
                </Text>
                {session.mode === "speed" && (
                  <>
                    <Text style={s.body}>
                      Trung bình {seconds(session.result!.meanMs)} giây/câu
                    </Text>
                    <Text style={s.note}>
                      Mục tiêu ≤{seconds(session.result!.targetMs)} giây/câu ·
                      Mốc tham khảo Nước Rút bậc {session.benchmark?.tier ?? 4}
                    </Text>
                    {session.result!.achieved.length > 0 && (
                      <Text style={s.body}>
                        ✓ Các mốc đã đạt:{" "}
                        {session.result!.achieved.map(seconds).join(" · ")}{" "}
                        giây/câu
                      </Text>
                    )}
                  </>
                )}
                <Text style={s.saved}>✓ Đã lưu</Text>
              </View>
              {nextStep && (
                <Action primary disabled={busy} onPress={() => {
                  setMode(nextStep.mode);
                  setStageId(nextStep.stage);
                  setPicker(false);
                  void exit('setup');
                }}>
                  {nextStep.mode === 'speed' ? nextStep.title : `Chặng tiếp theo: ${nextStep.title}`} →
                </Action>
              )}
              <Action
                primary={!nextStep}
                onPress={() => {
                  if(session.path){void act('retry_stage');return;}
                  setMode(session.mode);
                  setStageId(session.stage);
                  void exit("setup");
                }}
              >
                {session.path?'Luyện lại bước này':'Luyện lại'}
              </Action>
              <Action onPress={() => void exit("catalog")}>
                Chọn dạng khác
              </Action>
              <Action
                quiet
                onPress={() => {
                  void exit("hub").then((ok) => {
                    if (ok) onPlay("sprint");
                  });
                }}
              >
                {session.source === "guided" ? "Thử sức Nước Rút" : "Về chơi →"}
              </Action>
            </ScrollView>
          ) : session.phase === "empty" ? (
            <View style={s.content}>
              <Text style={s.h2}>Chưa có câu mới phù hợp</Text>
              <Text style={s.body}>
                Tiến độ được giữ lại. Bạn có thể nghỉ rồi quay lại sau hoặc chọn
                chặng khác.
              </Text>
              <Text style={s.note}>
                Câu đã xem hoặc đã làm trong 24 giờ được loại khỏi bộ mới.
                {session.skill === 'S2' ? ' Miền căn bậc hai có đúng 8 đề; cần đủ cả 8 đề chưa lộ để bắt đầu bộ trộn.' : ''}
              </Text>
              <Action onPress={() => void exit("setup")}>
                Chọn chặng khác
              </Action>
            </View>
          ) : (
            <>
              {!landscape && <View
                style={{
                  paddingHorizontal: desktop ? 136 : 16,
                  paddingTop: desktop ? 24 : 12,
                }}
              >
                <Progress session={session} stage={stage} title={item.title}/>
              </View>}
              {desktop ? (
                <>
                  {board}
                  {controls}
                  <View style={s.shortcuts}>
                    <Text style={s.note}>
                      0–9 nhập · Delete xoá một số · Space xoá hết · Tab bỏ qua
                      · Gõ đủ số là tự chấm
                    </Text>
                  </View>
                  <DesktopKeys
                    press={press}
                    skip={(stamp) => answer(null, stamp)}
                    disabled={blocked}
                    version={session.revision}
                  />
                </>
              ) : (
                <PlaySurface
                  minimumBoardHeight={150}
                  board={landscape ? <View style={{flex:1,minHeight:0}}><View style={{paddingHorizontal:12,paddingTop:8}}><Progress session={session} stage={stage} title={item.title}/></View>{board}</View> : board}
                  controls={controls}
                  pad={
                    <View><NumPad
                      maxKeyHeight={54}
                      onPress={press}
                      inputVersion={session.revision}
                      disabled={blocked}
                      onSkip={(stamp) => answer(null, stamp)}
                    /><Text style={{fontSize:12,lineHeight:18,color:colors.inkSoft,textAlign:'center',paddingTop:4,paddingBottom:landscape?0:16}}>Gõ đủ số, đáp án tự chấm.</Text></View>
                  }
                />
              )}
              {feedback && (
                <View
                  accessibilityLiveRegion="polite"
                  style={[s.feedback, desktop && s.feedbackDesktop]}
                >
                  <Text
                    style={[
                      s.h2,
                      {
                        color:
                          feedback.kind === "correct"
                            ? colors.tick
                            : colors.ink,
                      },
                    ]}
                  >
                    {feedback.kind === "correct"
                      ? "Chuẩn rồi!"
                      : feedback.kind === "assisted"
                        ? "Câu có gợi ý"
                        : `Đáp án: ${feedback.answer}`}
                  </Text>
                  {feedback.kind !== "correct" && (
                    <>
                      <Text style={s.body}>{feedback.steps.join("\n")}</Text>
                      <View style={s.controls}>
                        <Action onPress={() => setReadPaused(!readPaused)}>
                          {readPaused ? "Tự chuyển tiếp" : "Dừng để đọc"}
                        </Action>
                        <Action
                          primary
                          disabled={busy}
                          onPress={() => void act("next")}
                        >
                          Tiếp tục →
                        </Action>
                      </View>
                      {!readPaused && (
                        <Text style={s.note}>Tự chuyển sau 5 giây</Text>
                      )}
                    </>
                  )}
                </View>
              )}
            </>
          )}
          {busy && (
            <Text accessibilityLiveRegion="polite" style={s.saving}>
              Đang lưu…
            </Text>
          )}
        </View>
        {guideModal}
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={[s.root,desktop&&{marginHorizontal:-32}]}>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill,{opacity:0.14}]}><GridPaper always /></View>
      {header}
      <ScrollView
        contentContainerStyle={[
          s.content,
          {
            maxWidth: desktop ? 1120 : 600,
            paddingTop:desktop?(page==='hub'?76:38):20,
            width: "100%",
            alignSelf: "center",
          },
        ]}
      >
        {notice}
        {!data ? (
          <ActivityIndicator />
        ) : page === "hub" ? (
          <>
            <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
              <PracticeTitle>Luyện tập đê</PracticeTitle>
              {desktop&&<View style={{alignItems:'center',gap:10}}><Text style={s.note}>Nước Rút · Mục tiêu lên bậc</Text><Text style={s.tierTarget}>{data.fixture?.cases.find(c=>c.id===data.fixture?.selected)?.tier??1} → {Math.min(5,(data.fixture?.cases.find(c=>c.id===data.fixture?.selected)?.tier??1)+1)}</Text></View>}
            </View>
            <View style={s.modeTabs}>{['Tổng hợp','Cháy Não','Nước Rút','Leo Tháp'].map(label=><View key={label} accessibilityLabel={label==='Nước Rút'?'Nước Rút, đang chọn':label+', chưa mở trong bản thử này'} style={[s.modeTab,label==='Nước Rút'&&s.selected]}><Text style={[s.note,{fontWeight:'700',color:label==='Nước Rút'?colors.ink:colors.inkSoft,fontSize:desktop?16:13}]}>{label}</Text></View>)}</View>
            <Text style={s.note}>Gỡ chỗ đang vướng để lên bậc tiếp theo.</Text>
            {data.saved?.map((saved) => (
              <Action
                key={saved.id}
                onPress={() => {
                  setSelected(saved.skill);
                  setMode(saved.mode);
                  setStageId(saved.stage);
                  void act("start", {
                    skill: saved.skill,
                    mode: saved.mode,
                    stage: saved.path?.entry ?? saved.stage ?? undefined,
                    source: saved.source,
                  }).then((d) => {
                    if (d) setPage("play");
                  });
                }}
              >
                Tiếp tục {data.catalog.find((x) => x.id === saved.skill)?.title}
              </Action>
            ))}
            {data.session && data.session.phase!=='done' && (
              <Action primary onPress={() => setPage("play")}>
                Tiếp tục lượt đang luyện
              </Action>
            )}
            {data.suggestions.length ? (
              data.suggestions.map((g,index) => {
                const it = data.catalog.find((x) => x.id === g.skill)!;
                return <RecommendationCard key={g.skill} suggestion={g} item={it} first={index===0} busy={busy} onStart={()=>chooseSuggestion(g)}><SuggestionEvidence suggestion={g} compact/></RecommendationCard>;
              })
            ) : (
              <View style={s.card}>
                <Text style={s.body}>Chơi Nước Rút để có gợi ý phù hợp.</Text>
                {data.fixture&&<Text style={s.note}>Bộ lịch sử này chưa có dạng đủ điều kiện gợi ý: cần lỗi ở ít nhất 2 ván Nước Rút, hoặc 1 ván Nước Rút kèm ít nhất 2 ván ở chế độ khác trên nội dung tương đương. Lịch sử thiếu thông tin đồng hồ gián đoạn cũng chưa đủ để gợi ý tốc độ.</Text>}
                <Action onPress={() => onPlay("sprint")}>
                  Thử sức Nước Rút →
                </Action>
              </View>
            )}
            <View style={{alignItems:'flex-end'}}><Action quiet onPress={()=>{setPage('catalog');setGuided(null);}}>Chọn dạng khác →</Action></View>
            {data.fixture&&<TrainingFixtures key={data.fixture.selected+':'+(data.fixture.revision??0)} data={data} busy={busy} onSelect={caseId=>void selectFixture(caseId)} onReset={()=>void selectFixture(data.fixture!.selected,true)} />}
          </>
        ) : page === "catalog" ? (
          <>
            <PracticeTitle>Luyện dạng khác</PracticeTitle>
            {[...new Set(data.catalog.map((x) => x.group))].map((group) => (
              <View key={group} style={{ gap: 12 }}>
                <Text style={s.h2}>{group}</Text>
                <View style={s.catalog}>
                  {data.catalog
                    .filter((x) => x.group === group)
                    .map((it) => (
                      <Pressable
                        accessibilityRole="button"
                        key={it.id}
                        onPress={() => choose(it)}
                        style={[s.card, { width: desktop ? "31.5%" : "100%" }]}
                      >
                        <Text style={s.stageTitle}>{it.title}</Text>
                        <Text style={s.example}>
                          {it.example.q}
                          {it.example.q.includes("?") ? "" : " = ?"}
                        </Text>
                        <Text style={s.note}>{it.stages.length} chặng</Text>
                      </Pressable>
                    ))}
                </View>
              </View>
            ))}
          </>
        ) : item ? (
          <>
            {desktop&&<Pressable accessibilityRole="button" onPress={()=>setPage('catalog')} style={{height:20}}><Text style={{fontSize:14,lineHeight:18,color:colors.inkSoft}}>← Luyện dạng khác</Text></Pressable>}
            <PracticeTitle>{item.title}</PracticeTitle>
            {!mode&&<Text style={[s.example,{marginBottom:12}]}>{questionExample(item.example.q)}</Text>}
            {!guided&&<View style={[s.goals,!desktop&&{gap:12,marginBottom:16}]}>
              {(["accuracy", "speed"] as const).map((goal) => (
                <Pressable
                  key={goal}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: goal === (mode === "mixed" ? "accuracy" : mode),
                  }}
                  disabled={!!guided}
                  onPress={() => {
                    setMode(
                      goal === "accuracy" && stage?.kind === "fixed_batch"
                        ? "mixed"
                        : goal,
                    );
                    setPicker(goal === "accuracy" && !stageId);
                  }}
                  style={[
                    s.goal, mode&&{paddingVertical:12,paddingHorizontal:desktop?16:8}, !mode&&{minHeight:168,padding:24},
                    goal === (mode === "mixed" ? "accuracy" : mode) &&
                      s.selected,
                  ]}
                >
                  <Text style={[s.stageTitle,{textAlign:mode?'center':'left',fontSize:mode?(desktop?18:14):25}]}>
                    {goal === "accuracy" ? "Luyện cho đúng" : "Luyện cho nhanh"}
                  </Text>
                  {!mode && (
                    <>
                      <Text style={s.note}>
                        {goal === "accuracy"
                          ? "Tập từng phần, tự chọn chặng"
                          : item.benchmark
                            ? `Trung bình ≤${seconds(item.benchmark.targetMs)} giây/câu`
                            : "Chưa có mốc tốc độ"}
                      </Text>
                      {goal === "speed" && item.benchmark && (
                        <>
                          <Text style={s.note}>
                            Đúng ít nhất {item.benchmark.minCorrect}/
                            {item.benchmark.total}
                          </Text>
                          <Text style={s.note}>Mốc tham khảo</Text>
                        </>
                      )}
                    </>
                  )}
                </Pressable>
              ))}
            </View>}
            {mode === "speed" ? (
              item.benchmark ? (
                <View style={{width:'100%',maxWidth:672,alignSelf:'center',gap:20,marginTop:12}}>
                  <View style={{backgroundColor:'#fff6c9',borderWidth:1,borderColor:colors.gridMajor,borderRadius:12,padding:20,gap:22}}>
                    <Text style={s.h2}>Mục tiêu lượt này</Text>
                    <Text style={s.body}>{item.benchmark.total} câu · {item.id==='P2'?'Trộn 25% · 75% · 20%':'Trộn các kiểu đã học'}</Text>
                    <Text style={[s.h2,{marginTop:8}]}>Đúng ít nhất {item.benchmark.minCorrect}/{item.benchmark.total} câu</Text>
                    <Text style={[s.h2,{fontWeight:'900'}]}>Trung bình ≤ {seconds(item.benchmark.targetMs)} giây/câu</Text>
                    <Text style={s.note}>Mốc tham khảo</Text>
                    <View style={{marginTop:14}}><Action primary disabled={busy} onPress={start}>Bắt đầu luyện →</Action></View>
                  </View>
                  <Action quiet compact onPress={showPreview}>Xem cách nhẩm</Action>
                  <Text style={[s.note,{fontSize:12}]}>Mốc Nước Rút bậc {item.benchmark.tier??4}, đúng phạm vi bộ này. {item.benchmark.provisional?'Mẫu tham khảo tạm thời.':''}</Text>
                </View>
              ) : (
                <View style={s.card}>
                  <Text style={s.h2}>Chưa có mốc tốc độ phù hợp</Text>
                  <Text style={s.note}>
                    {item.speedUnavailable ?? "Bạn vẫn có thể luyện cách giải ở các chặng."}
                  </Text>
                  <Action
                    onPress={() => {
                      setMode("accuracy");
                      setPicker(true);
                    }}
                  >
                    Luyện cho đúng
                  </Action>
                </View>
              )
            ) : mode ? (
              <>
                {!desktop&&stage&&!picker&&<View style={s.between}><Text style={s.stageTitle}>Chặng đang chọn</Text><Action quiet compact onPress={()=>setPicker(true)}>Đổi chặng</Action></View>}
                {(desktop||picker||!stage)&&<Text style={s.stageTitle}>Chọn chặng muốn tập</Text>}
                <View style={{flexDirection:desktop?'row':'column',gap:desktop?64:20,alignItems:'flex-start'}}>
                  {(desktop||picker||!stage)&&<ScrollView style={{width:desktop?360:'100%',flexGrow:0,flexShrink:0,maxHeight:desktop?444:undefined}} contentContainerStyle={{paddingBottom:12}}>
                    <PracticePath stages={item.stages} progress={Object.fromEntries(item.stages.map(st=>[st.id,Math.max(0,...[...(data.saved??[]),...(data.session?[data.session]:[])].filter(ss=>ss.source==='free'&&ss.skill===item.id&&ss.stage===st.id).map(ss=>ss.completed.filter(t=>st.types.includes(t)).length))]))} completed={item.stages.filter(st=>data.completions[completionKey(item.id,st.id)]).map(st=>st.id)} current={stage?.id} onSelect={st=>{setStageId(st.id);setMode(st.kind==='fixed_batch'?'mixed':'accuracy');setPicker(false);}}/>
                  </ScrollView>}
                  {stage&&(desktop||!picker)&&<View style={{flex:1,width:desktop?undefined:'100%',gap:12}}><PrepCard stage={stage} busy={busy} onStart={start}/><Action quiet compact onPress={showPreview}>Xem hướng dẫn từng bước</Action></View>}
                </View>
              </>
            ) : null}
            {guided && (
              <>
              {guided.mode === 'accuracy' && <View style={s.card}>
                <Text style={s.stageTitle}>Các chặng trong dạng này</Text>
                {item.stages.map((st, i) => <Text key={st.id} style={s.note}>
                  {i + 1}. {st.title} · {st.kind === 'fixed_batch' ? `${PRACTICE_BATCH.total} câu, đúng ≥${PRACTICE_BATCH.minCorrect}` : `${st.types.length} kiểu cần làm được`}
                </Text>)}
                <Text style={s.note}>Câu đã làm và câu thử giúp chọn điểm vào từng nhánh. Các chặng đã đạt được giữ lại.</Text>
              </View>}
              <Text style={s.note}>
                {guided.evidenceQuality === "supplemented"
                  ? "Có bằng chứng bổ sung từ chế độ khác. "
                  : ""}
                {guided.budgetMeasured
                  ? ""
                  : "Chưa đo được đóng góp vào thời gian toàn ván. "}
                {guided.mode === "accuracy"
                  ? "Bắt đầu theo các câu đã làm; nếu cần, hai câu thử sẽ chọn điểm vào."
                  : ""}
              </Text>
              </>
            )}

          </>
        ) : null}
      </ScrollView>
      {guideModal}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f4f7fb" },
  header: {
    height: 56,
    backgroundColor: "white",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  back: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  backText: { fontSize: 24, color: colors.ink },
  headerText: { fontSize: 17, fontWeight: "700", color: colors.ink },
  content: { padding: 16, paddingTop: 26, gap: 16, paddingBottom: 40 },
  lessonNumber:{width:30,height:30,borderRadius:15,textAlign:"center",lineHeight:30,fontSize:18,fontWeight:"700",backgroundColor:colors.highlighter,color:colors.ink},
  lessonMath:{lineHeight:42,fontWeight:"700",color:colors.ink,flex:1},
  tierTarget:{fontSize:28,fontWeight:"900",color:colors.ink},
  modeTabs:{flexDirection:"row",backgroundColor:"#e9eff6",borderRadius:10,minHeight:48},
  modeTab:{flex:1,alignItems:"center",justifyContent:"center",paddingVertical:10,borderRadius:9},
  title: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "900",
    color: colors.ink,
    marginBottom: 8,
  },
  h2: { fontSize: 23, lineHeight: 30, fontWeight: "800", color: colors.ink },
  stageTitle: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: "700",
    color: colors.ink,
    flexShrink: 1,
  },
  body: { fontSize: 16, lineHeight: 24, color: "#566a88" },
  note: { fontSize: 14, lineHeight: 21, color: "#566a88" },
  eyebrow: { fontSize: 12, fontWeight: "700", color: "#566a88" },
  example: {
    fontSize: 25,
    lineHeight: 34,
    fontWeight: "800",
    color: colors.ink,
  },
  prepExample: {
    fontSize: 32,
    lineHeight: 41,
    fontWeight: "900",
    color: colors.ink,
    marginVertical: 8,
  },
  card: {
    backgroundColor: "white",
    borderColor: "#cad5e3",
    borderWidth: 1,
    borderRadius: 12,
    padding: 20,
    gap: 12,
  },
  catalog: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  goals: { flexDirection: "row", gap: 24, marginBottom:24 },
  goal: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#cad5e3",
    borderRadius: 12,
    backgroundColor: "white",
    padding: 16,
    gap: 10,
    minHeight: 48,
  },
  selected: { backgroundColor: colors.highlighter, borderColor: colors.ink },
  prep: {
    backgroundColor: "#fff6c9",
    borderColor: colors.ink,
    borderWidth: 1.2,
    borderTopWidth: 5,
    borderTopColor: colors.highlighter,
    borderRadius: 12,
    padding: 20,
    gap: 14,
    maxWidth: 816,
  },
  action: {
    minHeight: 48,
    borderRadius: 9,
    borderWidth: 1.2,
    borderColor: colors.ink,
    backgroundColor: "white",
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  actionText: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "700",
    color: colors.ink,
    textAlign: "center",
  },
  primary: {
    backgroundColor: colors.highlighter,
    shadowColor: colors.ink,
    shadowOpacity: 1,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 2 },
  },
  quiet: {
    backgroundColor: "transparent",
    borderWidth: 0,
    alignItems: "flex-start",
    paddingHorizontal: 0,
  },
  between: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  link: { fontSize: 16, fontWeight: "700", color: colors.ink },
  play: { flex: 1, width: "100%", alignSelf: "center" },
  progress: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#cad5e3",
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  count: { fontSize: 16, fontWeight: "700", color: colors.ink },
  boxes: { flexDirection: "row", gap: 5 },
  box: {
    flex: 1,
    minHeight: 28,
    borderWidth: 1,
    borderColor: "#cad5e3",
    backgroundColor: "#e9eff6",
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  boxCorrect: { backgroundColor: "#dcf2e8", borderColor: colors.tick },
  boxCurrent: { backgroundColor: colors.highlighter, borderColor: colors.ink },
  boxText: { fontSize: 16, fontWeight: "700", color: colors.ink },
  controls: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  shortcuts: { padding: 24, alignItems: "center" },
  feedback: {
    position: "absolute",
    left: 16,
    right: 16,
    top: 190,
    zIndex: 10,
    borderRadius: 12,
    padding: 20,
    gap: 12,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#cad5e3",
  },
  feedbackDesktop: { top: 240, left: 136, right: 136 },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    backgroundColor: "rgba(28,42,74,.28)",
  },
  sheet: {
    width: "100%",
    maxWidth: 624,
    backgroundColor: "white",
    borderRadius: 12,
    borderWidth: 1,
    borderTopWidth:5,
    borderTopColor:colors.highlighter,
    borderColor: "#cad5e3",
  },
  carried: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: "700",
    color: colors.tick,
    backgroundColor: "#f0f8f4",
    padding: 12,
    borderRadius: 8,
  },
  stepInput: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.ink,
    borderRadius: 8,
    padding: 10,
    fontSize: 24,
    color: colors.ink,
  },
  result: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#cad5e3",
    borderRadius: 12,
    padding: 24,
    gap: 18,
  },
  resultNumber: { fontSize: 32, fontWeight: "800", color: colors.ink },
  saved: { fontSize: 14, fontWeight: "600", color: colors.tick },
  saving: {
    position: "absolute",
    bottom: 4,
    right: 16,
    fontSize: 12,
    color: colors.inkSoft,
  },
  error: {
    padding: 16,
    backgroundColor: "#fff3ef",
    gap: 10,
    borderRadius: 10,
    margin: 12,
  },
  errorText: { fontSize: 16, lineHeight: 23, color: colors.redPen },
});
