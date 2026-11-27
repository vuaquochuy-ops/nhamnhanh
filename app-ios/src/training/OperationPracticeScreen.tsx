import {usePracticeTablet} from '../components/tabletLayout';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import { ActivityIndicator, AppState, Modal, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text, Pressable } from './localized/ui';
import {SafeAreaView} from 'react-native-safe-area-context';
import {api} from '../account/api';
import {GridPaper} from '../components/GridPaper';
import {applyKey,type Key} from '../engine/input';
import type {InputStamp} from '../engine/inputGuard';
import {colors} from '../theme';
import {useIsDesktop} from '../components/layout';
import {PracticeTitle,p} from './PracticePresentation';
import {TrainingFixtures} from './TrainingFixtures';
import {OperationPlay} from './OperationPlay';
import {OperationReview} from './OperationReview';
import {OperationHub} from './OperationHub';
import {OperationCatalog,practiceName} from './OperationCatalog';
import {OperationPrep,OperationStepCard} from './OperationPrep';
import {defaultMethod,defaultEntry,savedForStep,firstUnpassed} from './operationFlow';
import type {Suggestion} from './types';
import type {TrainingState} from './types';
import {targetGameName} from './speedGoals';
import {OPERATION_POLICY,type OperationCommand,type OperationItem,type OperationMethod,type OperationSessionView} from './operationTypes';

const uid=()=>`${Date.now()}-${Math.random().toString(36).slice(2)}`;
function Button({children,onPress,disabled=false,quiet=false}:{children:React.ReactNode;onPress:()=>void;disabled?:boolean;quiet?:boolean}){
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[p.button,quiet&&{backgroundColor:'white'},disabled&&{opacity:.45}]}><Text style={p.buttonText}>{children}</Text></Pressable>;
}
export function OperationPracticeScreen({initialSkill,owner,onBack,onPlay}:{initialSkill?:string;owner:string|null;onBack:()=>void;onPlay:(mode:'sprint'|'blitz'|'zen')=>void}){
  const tablet=usePracticeTablet();
  const {width}=useWindowDimensions(),desktop=useIsDesktop();
  const [data,setData]=useState<TrainingState|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[page,setPage]=useState<'hub'|'catalog'|'setup'|'play'>('hub');
  const [targetGame,setTargetGame]=useState<'sprint'|'blitz'|'zen'>('sprint'),[selected,setSelected]=useState<string|null>(null),[methodId,setMethodId]=useState<string|null>(null),[entry,setEntry]=useState<string|null>(null);
  const [setupOrigin,setSetupOrigin]=useState<'hub'|'catalog'>('catalog');
  const [clockStarted,setClockStarted]=useState(0),[catalogGroup,setCatalogGroup]=useState('C');
  const [guided,setGuided]=useState<{mode:'sprint'|'blitz'|'zen';goal:Suggestion}|null>(null),[toolsOpen,setToolsOpen]=useState(false);
  const scrollRef=useRef<ScrollView|null>(null);
  const [input,setInput]=useState(''),[pathOpen,setPathOpen]=useState(false);
  const current=useRef<TrainingState|null>(null),pending=useRef<OperationCommand|null>(null),lock=useRef(false),epoch=useRef(0),started=useRef(0),valid=useRef(true),inputRef=useRef('');
  const pendingKey=`nham-operation-pending:${owner??'guest'}`;
  const accept=(d:TrainingState)=>{const old=current.current;d={...d,operationCatalog:d.operationCatalog??old?.operationCatalog,operationSuggestions:d.operationSuggestions??old?.operationSuggestions};current.current=d;setData(d);};
  const persist=(c:OperationCommand|null)=>{pending.current=c;try{if(c)localStorage.setItem(pendingKey,JSON.stringify(c));else localStorage.removeItem(pendingKey);}catch{}};
  async function send(command:OperationCommand){
    if(lock.current)return;const token=epoch.current;lock.current=true;setBusy(true);setError('');
    const fixture=current.current?.fixture,c={...command,...(fixture?{fixtureCase:fixture.selected,fixtureRevision:fixture.revision??0}:{})};persist(c);
    try{const d=await api<TrainingState>('training',c);if(token!==epoch.current)return;persist(null);accept(d);if(command.action!=='answer'){setInput('');inputRef.current='';}return d;}
    catch(e){if(token===epoch.current)setError(e instanceof Error?e.message:'Chưa lưu được bài luyện.');}
    finally{if(token===epoch.current){lock.current=false;setBusy(false);}}
  }
  function act(action:OperationCommand['action'],extra:Partial<OperationCommand>={}){
    const s=current.current?.operationSession;
    return send({policyVersion:OPERATION_POLICY,requestId:uid(),action,...(s?{sessionId:s.id,revision:s.revision,questionId:s.question?.id}:{}),...extra});
  }
  async function load(){
    const token=epoch.current;try{const d=await api<TrainingState>('training?hub=1');if(token!==epoch.current)return;accept(d);return d;}catch(e){if(token===epoch.current)setError(e instanceof Error?e.message:'Chưa tải được bài luyện.');}
  }
  useEffect(()=>{
    epoch.current++;lock.current=false;pending.current=null;current.current=null;setData(null);setError('');setPage('hub');
    void(async()=>{let d=await load();if(!d)return;
      try{const c=JSON.parse(localStorage.getItem(pendingKey)??'null') as OperationCommand|null;if(c?.policyVersion===OPERATION_POLICY&&(!c.fixtureCase||(c.fixtureCase===d.fixture?.selected&&c.fixtureRevision===(d.fixture.revision??0))))d=await send(c)??d;}catch{}
      if(d.operationSession&&['active','ready','help','feedback'].includes(d.operationSession.phase))await act('recover');
      if(initialSkill){const it=d.operationCatalog?.find(i=>i.id===initialSkill||i.members?.includes(initialSkill));if(it)choose(it);else{setPage('catalog');setError('Dạng câu này chưa có bài luyện riêng. Hãy chọn dạng gần nhất.');}}
    })();
    return()=>{epoch.current++;const s=current.current?.operationSession;if(s?.phase==='active'&&!lock.current){const f=current.current?.fixture;void api('training',{policyVersion:OPERATION_POLICY,requestId:uid(),action:'pause',sessionId:s.id,revision:s.revision,questionId:s.question?.id,...(f?{fixtureCase:f.selected,fixtureRevision:f.revision??0}:{})},{keepalive:true}).catch(()=>{});}};
  },[owner]);
  async function selectFixture(caseId:string,reset=false){
    const fixture=current.current?.fixture;if(!fixture||lock.current||pending.current)return;
    const token=++epoch.current;lock.current=true;setBusy(true);setError('');
    try{const d=await api<TrainingState>('training-fixtures',{caseId,previousCase:fixture.selected,previousRevision:fixture.revision??0,...(reset?{reset:true}:{})});if(token!==epoch.current)return;persist(null);accept(d);setPage('hub');setSelected(null);setEntry(null);}
    catch(e){if(token===epoch.current)setError(e instanceof Error?e.message:'Chưa đổi được hồ sơ.');}
    finally{if(token===epoch.current){lock.current=false;setBusy(false);}}
  }
  const session=data?.operationSession,q=session?.question;
  useEffect(()=>{if(page==='play'&&session?.phase==='ready'&&!busy&&!error)void act('present');},[page,session?.id,session?.revision,busy,error]);
  useLayoutEffect(()=>{if(session?.phase==='active'){started.current=performance.now();setClockStarted(Date.now());valid.current=session.question?.timingValid===true&&(typeof document==='undefined'||!document.hidden);}},[session?.id,q?.id,session?.phase]);
  useEffect(()=>{inputRef.current='';setInput('');},[q?.id]);
  useEffect(()=>{if(page!=='play'||session?.phase!=='feedback'||busy||error)return;const timer=setTimeout(()=>void act('next'),700);return()=>clearTimeout(timer);},[session?.id,session?.revision,page,busy,error]);
  useEffect(()=>{
    const pause=()=>{valid.current=false;const s=current.current?.operationSession;if(s?.phase==='active'&&!lock.current)void act('pause');};
    const visibility=()=>{if(document.hidden)pause();};if(typeof document!=='undefined')document.addEventListener('visibilitychange',visibility);
    const sub=AppState.addEventListener('change',s=>{if(s!=='active')pause();});
    return()=>{sub.remove();if(typeof document!=='undefined')document.removeEventListener('visibilitychange',visibility);};
  },[]);
  useEffect(()=>{if(page!=='play'||session?.phase!=='active'||!q||busy||error)return;const timer=setTimeout(()=>answer(null),Math.max(0,q.budgetMs-(performance.now()-started.current)));return()=>clearTimeout(timer);},[page,session?.id,q?.id,session?.phase,busy,error]);
  const blocked=busy||!!error||session?.phase!=='active';
  function answer(value:string|null,stamp?:InputStamp){const s=current.current?.operationSession;if(blocked||lock.current||!s?.question||(stamp&&(stamp.version!==s.revision||(stamp.at!==undefined&&stamp.at<started.current))))return;void act('answer',{answer:value,elapsedMs:Math.max(0,performance.now()-started.current),timingValid:valid.current});}
  function press(key:Key,stamp?:InputStamp){if(blocked||!q||(stamp&&(stamp.version!==session?.revision||(stamp.at!==undefined&&stamp.at<started.current))))return;const next=applyKey(inputRef.current,key,q.slots);inputRef.current=next.input;setInput(next.input);if(next.submit!==null)answer(next.submit,stamp);}
  const catalog=data?.operationCatalog??[],item=catalog.find(i=>i.id===(page==='play'?session?.skill:selected)),method=item?.methods.find(m=>m.id===(page==='play'?session?.methodId:methodId))??item?.methods[0],stage=session?.stages[session.stageIndex];
  function choose(it:OperationItem,goal?:{mode:'sprint'|'blitz'|'zen';goal:Suggestion}){
    const d=current.current??data!,m=it.methods.find(m=>m.id===goal?.goal.operationMethodId)??defaultMethod(it,d);
    setSelected(it.id);setMethodId(m.id);setGuided(goal??null);setSetupOrigin(goal?'hub':'catalog');setTargetGame(goal?.mode??'sprint');setEntry(goal?.goal.mode==='speed'?m.stages.at(-1)!.id:defaultEntry(it,m,d,!!goal));setPage('setup');
  }
  function chooseMethod(m:OperationMethod){if(m.id===method?.id||!item)return;setGuided(null);setMethodId(m.id);setEntry(defaultEntry(item,m,current.current??data!));}
  function chooseEntry(id:string){if(id===entry)return;setGuided(null);setEntry(id);}
  async function start(it:OperationItem,m?:OperationMethod){
    const d=await act('start',{skill:it.id,methodId:m?.id,source:guided?'guided':'free',targetGame:guided?.mode??targetGame,...(!guided&&entry?{stage:entry}:{})});if(d){setSelected(it.id);if(d.operationSession?.phase==='stage_ready')await act('begin_stage');setPage('play');}
  }
  async function advance(){await act('next');}
  async function retry(){const d=await act('retry_stage');if(d?.operationSession?.phase==='stage_ready')await act('begin_stage');}
  async function leave(next:'hub'|'catalog'='hub'){if(current.current?.operationSession){const d=await act('leave');if(!d)return false;}setPage(next);void load();return true;}
  const displayTitle=(st:{title:string;integrated:boolean})=>st.integrated?(item?.id==='M4'?'Tự tính nhân 11':'Tự tính cả phép'):st.title;
  async function resumeSaved(saved:OperationSessionView){
    // The current session is already active on the server; only archived sessions need switching.
    const d=current.current?.operationSession?.id===saved.id?current.current:await act('resume_saved',{sessionId:saved.id,revision:saved.revision});
    if(d?.operationSession){setTargetGame(d.operationSession.targetGame);if(d.operationSession.phase==='stage_ready')await act('begin_stage');setPage('play');}
  }
  const button=(label:string,fn:()=>void,quiet=false)=><Button onPress={fn} disabled={busy} quiet={quiet}>{label}</Button>;
  const stagePassed=(id:string)=>!!session&&(session.completed.includes(id)||(session.contentVersion===data?.operationContentVersion&&data?.operationProgress?.[session.skill]?.[session.methodId]?.includes(id))===true);
  const path=(stages:OperationSessionView['stages'],active:number,interactive=false)=><View style={{gap:8}}>{stages.map((st,i)=><Pressable key={st.id} accessibilityRole={interactive?'button':undefined} accessibilityState={{selected:i===active}} disabled={!interactive||!!guided} onPress={()=>setEntry(st.id)} style={[styles.pathRow,i===active&&styles.pathSelected]}><View style={[styles.number,i===active&&{backgroundColor:colors.highlighter}]}><Text style={styles.numberText}>{stagePassed(st.id)?'✓':i+1}</Text></View><View style={{flex:1,gap:3}}><Text style={styles.pathTitle}>{displayTitle(st)}</Text><Text style={[styles.small,stagePassed(st.id)&&{color:colors.tick}]}>{stagePassed(st.id)?'Đã đạt':i===active?'Đang luyện':'Chưa đạt'}</Text>{interactive&&i===active&&<Text style={styles.small}>20 câu · Đạt 18/20</Text>}</View></Pressable>)}</View>;
  const header=<View style={styles.header}><Pressable accessibilityRole="button" accessibilityLabel="Quay lại" style={styles.touch} onPress={()=>{if(page==='play')void leave();else if(page==='hub')onBack();else setPage(page==='setup'?setupOrigin:'hub');}}><Text style={styles.back}>←</Text></Pressable><Text style={styles.navTitle}>{page==='play'?(item?practiceName(item):session?.title):page==='catalog'?'Chọn dạng luyện':'Luyện tập'}</Text>{page==='play'?<Pressable accessibilityRole="button" style={styles.touch} onPress={()=>setPathOpen(true)}><Text style={styles.small}>Lộ trình</Text></Pressable>:<View style={{width:44}}/>}</View>;
  const errors=error?<View accessibilityLiveRegion="polite" style={styles.error}><Text style={p.note}>{error}</Text>{button('Thử lại thao tác',()=>pending.current?void send(pending.current):void load())}{button('Tải lại tiến độ',()=>{persist(null);setError('');void load().then(d=>{if(d?.operationSession)void act('recover');});},true)}</View>:null;
  useLayoutEffect(()=>{scrollRef.current?.scrollTo({y:0,animated:false});},[page,selected,methodId,session?.stageIndex,session?.phase==='done']);
  if(!data)return <SafeAreaView style={styles.root}>{header}{errors}<ActivityIndicator color={colors.ink}/></SafeAreaView>;
  const playing=page==='play'&&session,live=playing&&['active','ready','feedback'].includes(session.phase);
  const chosen=method?.stages.find(st=>st.id===entry)??method?.stages[0],chosenIndex=method?.stages.findIndex(st=>st.id===chosen?.id)??0;
  const result=session?.result;
  const passedIds=session?.stages.filter(s=>stagePassed(s.id)).map(s=>s.id)??[],nextIndex=session?firstUnpassed(session.stages,passedIds.filter(id=>session.source!=='guided'||!session.stages.find(s=>s.id===id)?.integrated||session.completed.includes(id)),session.stageIndex+1):-1,more=nextIndex>=0,allPassed=!!session&&passedIds.length===session.stages.length;
  const saved=item&&method&&chosen?savedForStep(data,item.id,method.id,chosen.id,{source:guided?'guided':'free',targetGame:guided?.mode??targetGame}):undefined;
  return <SafeAreaView style={[styles.root,!live&&{backgroundColor:'#F4F7FC'}]}>
    <View pointerEvents="none" style={[StyleSheet.absoluteFill,{opacity:.22}]}><GridPaper always/></View>
    {!live&&header}{errors}
    {live?<OperationPlay session={session} title={item?practiceName(item):session.title??'Luyện tập'} press={press} blocked={blocked} input={input} clockStarted={clockStarted} onLeave={()=>void leave()} onPause={()=>void act('pause')}/>:playing?<ScrollView ref={scrollRef} contentContainerStyle={[styles.resultContent,tablet.enabled&&{maxWidth:tablet.width,paddingHorizontal:0}]}>
      {session.phase==='done'&&result?<>
        <View style={[styles.resultCard,result.passed&&{backgroundColor:'#E8F5ED',borderColor:colors.tick}]}>
          <Text style={p.note}>{item?practiceName(item):session.title} · {stage&&displayTitle(stage)}</Text>
          <Text style={styles.prepEyebrow}>{result.passed?'BƯỚC NHỎ, TIẾN BỘ LỚN':'THỬ THÊM MỘT LƯỢT NHÉ'}</Text>
          <PracticeTitle>{result.passed?'Xong bước này rồi!':'Lượt này chưa đạt'}</PracticeTitle>
          <Text style={styles.score}>{result.qualified}<Text style={styles.scoreTotal}>/20</Text></Text><Text style={p.label}>câu đúng và kịp mốc</Text><Text style={p.note}>Mục tiêu: 18/20{!result.passed?` · Còn thiếu ${18-result.qualified} câu đạt.`:''}</Text>
          {!result.passed&&stagePassed(stage!.id)&&<Text style={[styles.small,{color:colors.tick}]}>✓ Thành tích đã đạt trước đó vẫn được giữ.</Text>}
          {result.passed&&more?<><Text style={p.note}>Tiếp theo: {displayTitle(session.stages[nextIndex])}</Text>{button(`Sang bước ${nextIndex+1} →`,()=>void advance())}</>:result.passed?<>
            <Text style={p.note}>{allPassed?'Bạn đã hoàn thành nhánh này. Nhẩm tự tin hơn rồi đấy!':'Bạn đã đạt bước này. Các bước khác vẫn có thể chọn để luyện.'}</Text>
            {session.source==='guided'?button(`Thử lại ${targetGameName(session.targetGame)} →`,()=>void leave().then(ok=>{if(ok)onPlay(session.targetGame);})):button('Chọn dạng luyện khác →',()=>void leave('catalog'))}
            {!allPassed&&item&&<Pressable accessibilityRole="button" disabled={busy} style={styles.touch} onPress={()=>void leave().then(ok=>{if(ok)choose(item);})}><Text style={styles.link}>Chọn bước chưa đạt</Text></Pressable>}
          </>:button('Luyện lại bước này →',()=>void retry())}
        </View>
        <OperationReview rows={session.review??[]}/>
        {result.passed&&button('Luyện lại bước này',()=>void retry(),true)}{button('Về luyện tập',()=>void leave(),true)}
      </>:session.phase==='paused'?<View style={p.prep}><PracticeTitle>Nghỉ một chút nhé</PracticeTitle><Text style={p.note}>Tiến độ đã lưu. Nếu bạn nghỉ khi câu đang mở, câu đó vẫn làm tiếp được nhưng không tính vào 18 câu đúng và kịp mốc.</Text>{button('Tiếp tục luyện',()=>void act('resume'))}{button('Lưu và về luyện tập',()=>void leave(),true)}</View>:session.phase==='stage_ready'&&item&&method&&stage?<OperationStepCard key={`${session.id}/${stage.id}`} item={item} method={{...method,stages:session.stages}} stage={stage} busy={busy} passed={stagePassed(stage.id)} onStart={()=>void act('begin_stage')}/>:session.phase==='help'?<View style={p.prep}><Text style={p.label}>Cách làm · Bài đã lưu phiên bản trước</Text>{session.help?.steps.map((line,i)=><Text key={i} style={p.method}>{line}</Text>)}{button('Làm câu tiếp theo',()=>void act('close_help'))}</View>:<View style={p.prep}><PracticeTitle>Chưa đủ câu cho bài này</PracticeTitle><Text style={p.note}>{session.repeatAllowed?'Miền bài này chưa đủ 20 phép tính khác nhau theo cơ cấu. Bạn có thể chọn một dạng khác.':session.unavailable?.message}</Text>{button('Chọn dạng khác',()=>void leave('catalog'))}</View>}
    </ScrollView>:<ScrollView ref={scrollRef} contentContainerStyle={[styles.content,{maxWidth:tablet.enabled?tablet.width:desktop?1120:720,paddingHorizontal:tablet.enabled?0:width<480?16:24}]}>
      <View style={styles.titleBlock}><Text style={[styles.flowTitle,desktop&&{fontSize:40,lineHeight:48}]}>{page==='setup'?(item?practiceName(item):'Luyện tập'):page==='catalog'?'Bạn muốn luyện gì?':'Luyện tập đê'}</Text><View style={styles.titleLine}/></View>
      {page==='hub'?<>
        <OperationHub data={data} desktop={desktop} busy={busy} onChoose={choose} onResume={saved=>void resumeSaved(saved)} onCatalog={()=>{setGuided(null);setPage('catalog');}} onPlay={mode=>void leave().then(ok=>{if(ok)onPlay(mode);})}/>
        {data.fixture&&<><Pressable accessibilityRole="button" accessibilityState={{expanded:toolsOpen}} onPress={()=>setToolsOpen(!toolsOpen)} style={styles.secondaryLink}><Text style={styles.small}>{toolsOpen?'Thu gọn công cụ kiểm thử':'Công cụ kiểm thử'}</Text></Pressable>{toolsOpen&&<TrainingFixtures data={data} busy={busy} onSelect={caseId=>void selectFixture(caseId)} onReset={()=>void selectFixture(data.fixture!.selected,true)}/>}</>}
      </>:page==='catalog'?<OperationCatalog items={catalog} group={catalogGroup} onGroup={setCatalogGroup} onChoose={it=>choose(it)} desktop={desktop} data={data}/>:item&&method&&chosen?<>
        <OperationPrep item={item} method={method} entry={entry} desktop={desktop} busy={busy} guided={!!guided} completed={data.operationProgress?.[item.id]?.[method.id]??[]} resume={saved} onResume={()=>{if(saved)void resumeSaved(saved);}} onEntry={chooseEntry} onMethod={chooseMethod} onStart={()=>void start(item,method)}/>
      </>:null}
    </ScrollView>}
    <Modal visible={pathOpen} transparent animationType="fade" onRequestClose={()=>setPathOpen(false)}><View style={styles.backdrop}><View style={[styles.modal,tablet.enabled&&{maxWidth:tablet.width}]}><Text style={p.stageTitle}>Lộ trình của bạn</Text><ScrollView>{session&&path(session.stages,session.stageIndex)}</ScrollView>{button('Đóng lộ trình',()=>setPathOpen(false))}</View></View></Modal>
    {busy&&!live&&<Text accessibilityLiveRegion="polite" style={styles.caption}>Đang lưu…</Text>}
  </SafeAreaView>;
}
const styles=StyleSheet.create({
 titleBlock:{alignSelf:'flex-start',marginBottom:0},flowTitle:{fontSize:30,lineHeight:38,fontWeight:'900',letterSpacing:-1,color:colors.ink},titleLine:{height:5,backgroundColor:colors.highlighter,marginTop:-3,borderRadius:2},prepCard:{backgroundColor:'#fff6c9',borderWidth:1,borderColor:colors.ink,borderRadius:12,padding:20,gap:14},prepEyebrow:{fontSize:12,lineHeight:18,fontWeight:'800',letterSpacing:.6,color:colors.inkSoft},prepIntro:{fontSize:18,lineHeight:26,fontWeight:'700',color:colors.ink},secondaryLink:{minHeight:44,justifyContent:'center',alignSelf:'flex-end'},
 root:{flex:1,minHeight:0,backgroundColor:colors.paper},header:{height:56,paddingHorizontal:12,flexDirection:'row',justifyContent:'space-between',alignItems:'center',backgroundColor:'white'},touch:{minHeight:44,minWidth:44,justifyContent:'center'},back:{fontSize:26,color:colors.ink},navTitle:{fontSize:18,fontWeight:'800',color:colors.ink},content:{width:'100%',alignSelf:'center',padding:20,paddingTop:24,paddingBottom:40,gap:14},small:{fontSize:14,lineHeight:20,color:colors.inkSoft},link:{fontSize:15,fontWeight:'700',color:colors.ink},tags:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:8},tag:{fontSize:12,lineHeight:18,fontWeight:'600',color:colors.inkSoft,backgroundColor:'#e7edf6',borderWidth:1,borderColor:colors.gridMajor,borderRadius:6,paddingHorizontal:8,paddingVertical:3},expression:{fontSize:30,lineHeight:40,fontWeight:'900',letterSpacing:-.6,color:colors.ink},featured:{backgroundColor:'#fff6c9',borderBottomWidth:3},skillCard:{gap:20},chooseOther:{alignSelf:'flex-end',minHeight:48,justifyContent:'center'},empty:{gap:12,paddingVertical:24},saved:{backgroundColor:'white',padding:20,borderRadius:12,borderWidth:1,borderColor:colors.gridMajor,gap:8},catalog:{flexDirection:'row',flexWrap:'wrap',gap:16},catalogCard:{backgroundColor:'white',borderWidth:1,borderColor:colors.gridMajor,borderRadius:12,padding:20,gap:12},catalogExample:{fontSize:25,lineHeight:34,fontWeight:'800',color:colors.ink},setupColumns:{alignItems:'stretch'},pathRow:{flexDirection:'row',gap:12,alignItems:'center',padding:8,borderRadius:9,minHeight:52},pathSelected:{backgroundColor:'#fff6c9',borderWidth:1,borderColor:colors.highlighter},number:{height:36,width:36,borderRadius:18,borderWidth:1,borderColor:colors.gridMajor,alignItems:'center',justifyContent:'center'},numberText:{fontSize:18,fontWeight:'800',color:colors.ink},pathTitle:{fontSize:17,lineHeight:24,fontWeight:'700',color:colors.ink},method:{borderWidth:1,borderColor:colors.gridMajor,borderRadius:8,padding:12,backgroundColor:'white'},formula:{fontSize:22,lineHeight:30,fontWeight:'800',color:colors.ink},selectedTask:{borderTopWidth:1,borderColor:colors.gridMajor,paddingTop:16,gap:8},resultContent:{padding:20,paddingVertical:28,maxWidth:740,width:'100%',alignSelf:'center',gap:20},resultCard:{backgroundColor:'#fff6c9',borderWidth:1,borderColor:colors.ink,borderRadius:12,padding:24,gap:10},score:{fontSize:80,lineHeight:94,fontWeight:'900',letterSpacing:-3,color:colors.ink},scoreTotal:{fontSize:56},caption:{fontSize:12,color:colors.inkSoft,textAlign:'center',padding:4},error:{backgroundColor:'#fff6c9',padding:12,gap:8},backdrop:{flex:1,backgroundColor:'#0006',alignItems:'center',justifyContent:'center',padding:20},modal:{width:'100%',maxWidth:640,maxHeight:'90%',backgroundColor:colors.paper,borderRadius:12,padding:20,gap:16}
});
