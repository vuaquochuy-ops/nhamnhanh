import {usePracticeTablet} from '../components/tabletLayout';
import {measureId,measureGroup,practiceEvent,PracticeRunTracker} from '../practice/telemetry';
import type {PracticeMeasure} from '../engine/practiceMeasure';
import {PracticePlay} from '../practice/PracticePlay';
import {practiceCards,preview,example,errorCount} from '../practice/cards';
import {peekHistory,restoreHistory,fetchHistory} from '../practice/historyCache';
import {emptyHistory,type PracticeHistory} from '../practice/history';
import {PracticeWelcome} from '../practice/PracticeWelcome';
import {useEffect,useRef,useState} from 'react';
import {ScrollView,StyleSheet,View,useWindowDimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Pressable} from '../i18n/ui';
import {PracticeText as Text} from '../components/practiceTablet';
import {t} from '../i18n/core';
import {MODES,type ModeId} from '../engine/modes';
import {colors} from '../theme';
import {tierConfig} from '../engine/sprintMastery';
import {assess,assessAll,hasGameEvidence,type ModeIdOrAll} from '../practice/assessment';
import {emptyData,groupKey,groupName,type Attempt,type Context,type Match} from '../practice/model';
import {loadPractice,markInputError,recordAttempts} from '../practice/storage';
import {bottleneck,focusPlan,foundation,mixedPlan,nextGroups,summary,tierGroups,type Plan} from '../practice/generator';
import {PracticeSession} from '../practice/session';

type Page='hub'|'review'|'choose'|'play'|'summary';
type Filter='need'|'assisted'|'all'|'wrong'|'skipped'|'timedOut'|'slow'|'unanswered'|`q:${string}`;
type BaseFilter=Exclude<Filter,`q:${string}`>;
interface Props {measureVisit?:string;measureSource?:'menu'|'result'|'internal';sourcePlay?:string;historyChecking?:boolean;historyEnabled?:boolean;owner:string|null;tier:number;match?:Match;initial?:'hub'|'review'|'weak';initialScope?:ModeIdOrAll;onRefreshHistory?:()=>void;onBack:()=>void;onPlay:(mode:ModeId)=>void}
const labels:Record<BaseFilter,string>={need:'Cần xem lại',assisted:'Có hướng dẫn',all:'Tất cả',wrong:'Sai',skipped:'Bỏ qua',timedOut:'Hết giờ câu',slow:'Đúng nhưng chậm',unanswered:'Chưa trả lời'};
const sec=(ms:number)=>(ms/1000).toFixed(1);
// Post-game review (Huy 26/10): overview first, then exactly where it went wrong.
type RowKind='ok'|'slow'|'wrong'|'skipped'|'timedOut'|'unanswered'|'assisted'|'typo';
const rowKind=(r:Attempt):RowKind=>r.inputError?'typo':r.status==='correct'?(r.ms!==undefined&&r.ms>r.targetMs?'slow':'ok'):r.status as RowKind;
const kindTone:Record<RowKind,{bg:string;fg:string;label:string}>={ok:{bg:'#DFF3EA',fg:colors.tick,label:'Đúng, kịp mốc'},slow:{bg:'#FFF2C2',fg:'#7A5B00',label:'Đúng nhưng chậm'},wrong:{bg:'#FDE3E1',fg:colors.redPen,label:'Sai'},skipped:{bg:'#E9EFF6',fg:colors.inkSoft,label:'Bỏ qua'},timedOut:{bg:'#FFE7D1',fg:'#B4570F',label:'Hết giờ câu'},unanswered:{bg:'#E9EFF6',fg:colors.inkSoft,label:'Chưa trả lời'},assisted:{bg:'#E9EFF6',fg:colors.inkSoft,label:'Có hướng dẫn'},typo:{bg:'#E9EFF6',fg:colors.inkSoft,label:'Đã đánh dấu nhập nhầm'}};
const matches=(r:Attempt,f:Filter)=>f==='all'||(f==='need'?rowKind(r)!=='ok':f.startsWith('q:')?r.id===f.slice(2):f==='slow'?rowKind(r)==='slow':r.status===f&&!r.inputError||f==='wrong'&&r.inputError===true);
function Button({children,onPress,primary=false,disabled=false}:{children:React.ReactNode;onPress:()=>void;primary?:boolean;disabled?:boolean}){return <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} style={[styles.button,primary&&styles.primary,disabled&&{opacity:.45}]}><Text style={[styles.buttonText,primary&&{color:'white'}]}>{children}</Text></Pressable>;}
function Chip({children,onPress,selected}:{children:React.ReactNode;onPress:()=>void;selected:boolean}){return <Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={onPress} style={[styles.chip,selected&&styles.chipSelected]}><Text style={[styles.chipText,selected&&styles.chipTextSelected]}>{children}</Text></Pressable>;}
export function PracticeScreen({owner,tier,match,initial='hub',initialScope='all',historyEnabled=true,historyChecking=false,measureVisit,measureSource='internal',sourcePlay,onRefreshHistory,onBack,onPlay}:Props){
 const tablet=usePracticeTablet();
 const {width}=useWindowDimensions();
 const visit=useRef(measureVisit??measureId()).current;
 const cardSignature=useRef('');
 const measure=useRef<PracticeRunTracker|null>(null);
 const log=(action:PracticeMeasure['action'],extra:Partial<PracticeMeasure>={})=>practiceEvent(action,visit,{visit,source:measureSource,sourcePlay,initial,...extra},owner);
 useEffect(()=>{log('open',{scope:initialScope});return()=>{measure.current?.finish(false,'unmount');};},[owner]);
 const [showNew,setShowNew]=useState(false);
 const [data,setData]=useState(emptyData),[loadedOwner,setLoadedOwner]=useState<string|null|undefined>(undefined),[error,setError]=useState('');
 const [history,setHistory]=useState<PracticeHistory>(()=>peekHistory(owner)??emptyHistory(owner)),[historyState,setHistoryState]=useState<'loading'|'ready'|'error'>(()=>peekHistory(owner)?'ready':'loading'),[historyRetry,setHistoryRetry]=useState(0);
 const loaded=loadedOwner===owner;
 const ownerRef=useRef(owner);ownerRef.current=owner;
 const [page,setPage]=useState<Page>(initial==='review'?'review':initial==='weak'?'choose':'hub'),[scope,setScope]=useState<ModeIdOrAll>(initialScope),[expanded,setExpanded]=useState(false),[filter,setFilter]=useState<Filter>(()=>initial==='review'&&match?.rows.some(r=>rowKind(r)!=='ok')?'need':'all');
 const [reviewBack,setReviewBack]=useState<Page|'external'>(initial==='review'?'external':'hub'),[review,setReview]=useState<Match|undefined>(match);
 const [pace,setPace]=useState<'train'|'target'>('train'),[,force]=useState(0);
 const sessionRef=useRef<PracticeSession|null>(null),session=sessionRef.current;
 const alive=useRef(true),pendingRows=useRef(new Map<string,Attempt>());
 useEffect(()=>{let cancelled=false;alive.current=true;setLoadedOwner(undefined);const cached=historyEnabled?peekHistory(owner):undefined;setHistory(cached??emptyHistory(owner));setHistoryState(cached?'ready':!historyEnabled&&!historyChecking?'error':'loading');
  void loadPractice(owner,'hub').then(d=>{if(!cancelled){setData(d);setLoadedOwner(owner);}});
  if(historyEnabled)void restoreHistory(owner).then(h=>{if(cancelled)return;if(h){setHistory(h);setHistoryState('ready');}
   void fetchHistory(owner,historyRetry>0).then(fresh=>{if(!cancelled){setHistory(fresh);setHistoryState('ready');}}).catch(()=>{if(!cancelled)setHistoryState('error');});
  });
  return()=>{cancelled=true;alive.current=false;};},[owner,historyRetry,historyEnabled,historyChecking]);
 const accept=(promise:ReturnType<typeof recordAttempts>)=>{void promise.then(d=>{if(alive.current&&ownerRef.current===owner)setData(d);}).catch(()=>{if(alive.current&&ownerRef.current===owner){log('error',{reason:'storage'});setError('Chưa lưu được tiến trình. Bạn vẫn có thể tiếp tục luyện.');void loadPractice(owner).then(d=>{if(alive.current&&ownerRef.current===owner)setData(d);});}});};
 const flushRows=()=>{measure.current?.checkpoint();const rows=[...pendingRows.current.values()];pendingRows.current.clear();if(rows.length)accept(recordAttempts(owner,rows));};
 const start=(plan:()=>Plan,location:PracticeMeasure['location']='encountered')=>{try{
  const next=new PracticeSession(plan(),pace),parent=measure.current?.id;measure.current?.finish(false,'replaced');
  sessionRef.current=next;measure.current=new PracticeRunTracker(next,owner,visit,data.attempts,location,sourcePlay,parent);
  setError('');setPage('play');force(n=>n+1);
 }catch(e){log('error',{reason:'create',location});setError(e instanceof Error?e.message:'Không tạo được bài luyện. Hãy chọn dạng khác.');}};
 const startFocus=(c:Context,location:PracticeMeasure['location']='encountered')=>{log('select',{scope,location,group:measureGroup(c)});start(()=>focusPlan(c,[...data.attempts,...(session?.rows??[])],Date.now()>>>0,'focus',undefined,[preview(c)]),location);};
 const choose=(c:Context,back:Page)=>{startFocus(c,back==='review'?'review':back==='summary'?'summary':'encountered');};
 const startFoundation=()=>{if(!session?.plan.target)return;const easier=foundation(session.plan.target);if(!easier)return;const original=session.plan.original??session.plan.target;measure.current?.action('foundation',{group:measureGroup(easier)});start(()=>focusPlan(easier,data.attempts,Date.now()>>>0,'foundation',original),'foundation');};
 const openReview=(m:Match,back:Page)=>{log('review',{page:'review',count:m.rows.length});setReview(m);setReviewBack(back);setFilter(m.rows.some(r=>rowKind(r)!=='ok')?'need':'all');setPage('review');};
 useEffect(()=>{if(loaded)log('view',{page,scope});},[page,loaded,scope]);
 useEffect(()=>{if(!loaded||page!=='hub')return;
  const all=practiceCards(data.attempts,history,scope),primary=all.filter(c=>c.rank<99).slice(0,2),rest=all.filter(c=>!primary.includes(c));
  const visible=hasScopedGame||all.some(c=>c.historical)?[...primary,...rest.slice(0,expanded?rest.length:5),...(showNew&&(scope==='all'||scope==='sprint')?[...new Map([...tierGroups(tier),...nextGroups(tier)].map(c=>[groupKey(c),c])).values()].map(context=>({context,historical:false,errors:0,label:'Dạng mới',rank:99,latest:0})):[])]:[];
  const signature=JSON.stringify([scope,historyState,visible.map(c=>[groupKey(c.context),c.errors,c.historical])]);if(signature===cardSignature.current)return;cardSignature.current=signature;
  // Bounded payloads without losing cards when an expanded list exceeds one batch.
  for(let offset=0;offset<Math.max(1,visible.length);offset+=32)log('cards',{page:'hub',scope,status:historyState==='loading'?'loading':historyState==='error'?'unavailable':visible.length?'ready':'empty',cards:visible.slice(offset,offset+32).map((c,i)=>({...measureGroup(c.context),position:offset+i+1,recommended:+primary.includes(c),historical:+c.historical,errors:c.errors}))});
 },[loaded,page,scope,expanded,showNew,historyState,history,data.attempts]);
 const playMode=(mode:ModeId)=>{log('return_select',{group:measure.current?measureGroup(measure.current.session.plan.original??measure.current.session.plan.target??measure.current.session.question.context):undefined,scope:mode,page});onPlay(mode);};
 if(page==='play'&&session&&loaded)return <PracticePlay key={session.id} session={session} tracker={measure.current??undefined} onRows={rows=>{for(const row of rows)pendingRows.current.set(row.id,row);}} onCheckpoint={flushRows} onPace={setPace} onDone={()=>{flushRows();setPage('summary');}} onExit={()=>{flushRows();measure.current?.finish(false,'manual');setPage('hub');}} error={error} onFoundation={foundation(session.plan.target??session.question.context)?startFoundation:undefined}/>;
 const hasRemoteHistory=history.account===owner&&history.knownModes.length>0;
 const hasAnyGame=hasGameEvidence(data.attempts)||history.suggestions.some(h=>data.attempts.some(a=>a.mode===h.mode&&a.skill===h.skill&&a.at>h.latest&&!a.inputError&&!a.interrupted&&a.status!=='unanswered'));
 const hasScopedGame=hasGameEvidence(data.attempts,scope)||history.suggestions.some(h=>(scope==='all'||h.mode===scope)&&data.attempts.some(a=>a.mode===h.mode&&a.skill===h.skill&&a.at>h.latest&&!a.inputError&&!a.interrupted&&a.status!=='unanswered'));
 const assessed=assessAll(data.attempts,scope);
 const bottleneckContext=scope==='sprint'?bottleneck(data.attempts,data.matches,tier):null;
 if(bottleneckContext){const found=assessed.find(a=>groupKey(a.context)===groupKey(bottleneckContext));if(found&&found.rank>3){found.context=bottleneckContext;found.rank=3;found.status='bottleneck';found.label='Rút thời gian ở dạng đã vững';found.reason='Ba lượt cùng bậc chưa kịp mốc. Dạng này chiếm nhiều thời gian trả lời đúng nhất.';assessed.sort((a,b)=>a.rank-b.rank||b.latest-a.latest||b.frequency-a.frequency);}}
 const currentReview=review?data.matches.find(m=>m.id===review.id)??{...review,rows:review.rows.map(r=>data.attempts.find(a=>a.id===r.id)??r)}:undefined;
 const focusMatch=match?data.matches.find(m=>m.id===match.id)??match:undefined;
 const weakGroups=focusMatch?[...new Map(focusMatch.rows.filter(r=>!r.inputError&&!r.interrupted&&!r.exactRetry&&(r.status==='wrong'||r.status==='skipped'||r.status==='timedOut'||r.status==='correct'&&r.ms!==undefined&&r.ms>r.targetMs)).map(r=>[groupKey(r),r])).values()]:[];
 const contextCard=(c:Context,index?:number)=>{
  const a=assessed.find(item=>groupKey(item.context)===groupKey(c))??assess(data.attempts,c,scope),priority=index!==undefined,hasSeen=a.frequency>0;
  return <Pressable key={groupKey(c)} accessibilityRole="button" accessibilityLabel={t('Luyện dạng này: {0}',{0:t(groupName(c))})} onPress={()=>choose(c,page)} style={({pressed})=>[styles.card,priority&&styles.priorityCard,pressed&&styles.pressedCard]}>
   <View style={styles.cardHead}><Text style={[styles.cardTag,priority&&styles.priorityTag]}>{hasSeen?(a.n||a.rank<99?a.label:'Cần thêm lần gặp'):'Dạng mới'}</Text><Text style={styles.cardArrow}>↗</Text></View>
   <Text style={styles.cardTitle}>{groupName(c)}</Text>
   <Text verbatim style={styles.example}>{t(example(c))}</Text>
   <View style={styles.cardMeta}><Text style={styles.small}>{t('{count} lỗi đã gặp',{count:errorCount(data.attempts,c,scope)})}</Text><Text style={styles.small}>{t('Mốc')} {sec(c.targetMs)}s</Text></View>
   {c.tower&&<Text style={styles.small}>{MODES[c.mode].name} · {t('Tầng')} {c.tower.floor}</Text>}
  </Pressable>;
 };
 const goBack=()=>{log('exit',{page,reason:'navigation'});if(page==='review'){if(reviewBack==='external')onBack();else setPage(reviewBack);}else if(page==='choose')onBack();else if(page==='hub')onBack();else setPage('hub');};
 return <View style={styles.root}><SafeAreaView style={{flex:1}}><ScrollView contentContainerStyle={[styles.scroll,tablet.enabled&&{width:'100%',maxWidth:tablet.width,alignSelf:'center'}]} keyboardShouldPersistTaps="handled">
  <View style={styles.pageHeader}><Pressable accessibilityRole="button" onPress={goBack} style={styles.backLink}><Text style={styles.backText}>← Quay lại</Text></Pressable><Text style={styles.pageLabel}>Góc luyện tập</Text></View>
  {!!error&&<Text accessibilityRole="alert" style={{color:colors.redPen}}>{error}</Text>}
  {!loaded?<Text style={styles.body}>Đang tải tiến trình luyện…</Text>:<>
  {page==='hub'&&<>
   {(hasAnyGame||hasRemoteHistory)&&<>
    <View style={styles.hero}><Text style={styles.title}>Luyện chỗ hay vướng</Text><Text style={styles.body}>Nhận ra dạng. Luyện số mới. Chơi tốt hơn.</Text></View>
    <View style={styles.filters}>{(['all','sprint','blitz','zen'] as const).map(m=><Pressable key={m} accessibilityRole="button" accessibilityState={{selected:scope===m}} onPress={()=>{log('filter',{scope:m});setScope(m);setExpanded(false);}} style={[styles.modeFilter,width<400?styles.modeFilterNarrow:styles.modeFilterWide,scope===m&&styles.modeFilterSelected]}><Text style={[styles.modeFilterText,scope===m&&styles.modeFilterTextSelected]}>{m==='all'?'Tất cả':MODES[m].name}</Text></Pressable>)}</View>
   </>}
   {historyState==='loading'&&<Text style={styles.small}>Đang tìm dạng bạn hay vướng…</Text>}
   {historyState==='error'&&<Pressable accessibilityLabel="Thử lại ↻" accessibilityRole="button" onPress={()=>{if(!historyEnabled)onRefreshHistory?.();setHistoryRetry(n=>n+1);}} style={styles.historyRow}><Text style={styles.small}>Chưa cập nhật được lịch sử.</Text><Text style={styles.backText}>Thử lại ↻</Text></Pressable>}
   {(()=>{const cards=practiceCards(data.attempts,history,scope,Date.now(),assessed),usable=hasScopedGame||cards.some(c=>c.historical),primary=usable?cards.filter(c=>c.rank<99).slice(0,2):[],rest=usable?cards.filter(c=>!primary.includes(c)):[];
    const card=(entry:typeof cards[number],recommended=false)=><Pressable key={groupKey(entry.context)+entry.context.mode} accessibilityRole="button" accessibilityLabel={t('Luyện dạng này: {0}',{0:t(groupName(entry.context))})} onPress={()=>startFocus(entry.context,entry.label==='Dạng mới'?'new':recommended?'recommendation':'encountered')} style={({pressed})=>[styles.card,recommended&&styles.priorityCard,pressed&&styles.pressedCard]}>
     <View style={styles.cardHead}><Text style={styles.cardTag}>{entry.label}</Text><Text style={styles.small}>{MODES[entry.context.mode].name}</Text></View>
     <Text style={styles.cardTitle}>{groupName(entry.context)}</Text><Text verbatim adjustsFontSizeToFit numberOfLines={1} style={styles.example}>{t(example(entry.context))}</Text>
     <View style={styles.cardMeta}><Text style={styles.small}>{entry.errors?t('{count} lỗi đã gặp',{count:entry.errors}):'Số mới · cùng dạng'}</Text><Text style={styles.backText}>Luyện ngay · 6 câu →</Text></View>
    </Pressable>;
    return <>
     {!!primary.length&&<View style={styles.sectionGroup}><Text style={styles.section}>Nên luyện ngay</Text>{primary.map(c=>card(c,true))}</View>}
     {usable&&<>
      {!!assessed.length&&<Pressable accessibilityRole="button" onPress={()=>{log('select',{scope,location:'mixed'});start(()=>mixedPlan(data.attempts,scope,Date.now()>>>0),'mixed');}} style={styles.mixedEntry}><View style={styles.flexCopy}><Text style={styles.cardTitle}>Luyện tổng hợp</Text><Text style={styles.small}>8 câu từ các dạng đã gặp</Text></View><Text style={styles.cardArrow}>→</Text></Pressable>}
      {!!rest.length&&<View style={styles.sectionGroup}><Text style={styles.section}>Các dạng đang gặp</Text>{rest.slice(0,expanded?rest.length:5).map(c=>card(c))}{rest.length>5&&<Button onPress={()=>{log('expand',{flag:+!expanded});setExpanded(!expanded);}}>{expanded?'Thu gọn':'Chọn dạng khác'}</Button>}</View>}
      <View style={styles.row}><Text style={styles.small}>Nhịp lượt luyện</Text><Chip selected={pace==='train'} onPress={()=>{log('pace',{pace:'train'});setPace('train');}}>Nhịp tập</Chip><Chip selected={pace==='target'} onPress={()=>{log('pace',{pace:'target'});setPace('target');}}>Nhịp mục tiêu</Chip></View>
      {(scope==='all'||scope==='sprint')&&<View style={styles.sectionGroup}><Pressable accessibilityRole="button" accessibilityLabel="Dạng mới & hành trình" accessibilityState={{expanded:showNew}} onPress={()=>{log('expand',{location:'new',flag:+!showNew});setShowNew(!showNew);}} style={styles.optionalRow}><View style={styles.flexCopy}><Text style={styles.optionalTitle}>{t('Dạng mới & hành trình bậc {tier}',{tier})}</Text><Text style={styles.small}>Tự chọn khi muốn thử thêm</Text></View><Text style={styles.cardArrow}>{showNew?'−':'+'}</Text></Pressable>{showNew&&[...new Map([...tierGroups(tier),...nextGroups(tier)].map(c=>[groupKey(c),c])).values()].map(c=>card({context:c,errors:errorCount(data.attempts,c,scope),label:'Dạng mới',historical:false,rank:99,latest:0}))}</View>}
      {!!data.matches.length&&<View style={styles.sectionGroup}><Text style={styles.section}>Xem lại ván gần đây</Text>{data.matches.slice(-5).reverse().map(m=><Pressable key={m.id} accessibilityRole="button" onPress={()=>openReview(m,'hub')} style={styles.historyRow}><Text style={styles.historyName}>{MODES[m.mode].name}</Text><Text style={styles.small}>{m.rows.length} {t('câu')} →</Text></Pressable>)}</View>}
      <Text style={styles.footnote}>Gợi ý từ 30 ngày gần đây. Luyện tập không cộng điểm, NQ hoặc mở bậc.</Text>
     </>}
     {!usable&&historyState!=='loading'&&<PracticeWelcome scope={scope} hasOtherModes={scope!=='all'&&(hasAnyGame||history.suggestions.some(h=>h.mode!==scope))} returning={hasRemoteHistory} unavailable={historyState==='error'} onPlay={playMode} onAll={()=>setScope('all')}/>}
    </>;
   })()}
  </>}
  {page==='choose'&&(!hasGameEvidence(data.attempts,focusMatch?.mode??scope)?<PracticeWelcome scope={focusMatch?.mode??scope} hasOtherModes={hasAnyGame} onPlay={playMode} onAll={()=>{setScope('all');setPage('hub');}}/>:<>
   <Text style={styles.title}>Luyện từ ván vừa chơi</Text><Text style={styles.body}>Chọn một dạng để luyện 6 câu mới. Mốc thời gian và mức khó giữ theo ván nguồn.</Text>
   {weakGroups.map(c=>contextCard(c))}
   {!weakGroups.length&&<Text style={styles.body}>Ván này chưa có câu sai, bỏ qua, hết giờ câu hoặc đúng chậm. Bạn có thể luyện tổng hợp các dạng đã gặp.</Text>}
   <Button primary onPress={()=>{setScope(focusMatch?.mode??'all');setPage('hub');}}>Mở góc luyện theo chế độ</Button>
  </>)}
  {page==='review'&&currentReview&&(()=>{
   const rows=currentReview.rows,n=rows.length,count=(k:RowKind)=>rows.filter(r=>rowKind(r)===k).length,ok=count('ok'),correct=ok+count('slow'),need=rows.filter(r=>rowKind(r)!=='ok');
   const hardest=[...need.filter(r=>rowKind(r)!=='typo'&&rowKind(r)!=='unanswered').reduce((m,r)=>m.set(groupKey(r),[...(m.get(groupKey(r))??[]),r]),new Map<string,Attempt[]>()).values()].sort((a,b)=>b.length-a.length)[0];
   const shown=rows.filter(r=>matches(r,filter)),chips=(Object.keys(labels) as BaseFilter[]).map(f=>({f,c:rows.filter(r=>matches(r,f)).length})).filter(x=>x.c>0||x.f==='all');
   return <>
   <Text style={styles.title}>Xem lại bài</Text>
   <View style={styles.reviewHero}>
    <Text style={styles.eyebrow}>{currentReview.mode?MODES[currentReview.mode].name.toUpperCase():''} · {n} {t('câu')}</Text>
    <View style={styles.reviewScoreRow}><Text style={styles.reviewScore}>{correct}<Text style={styles.reviewScoreOf}>/{n}</Text></Text><View style={{flex:1,gap:2}}><Text style={styles.reviewScoreLabel}>câu đúng</Text><Text style={styles.body}>{need.length===0?'Không câu nào vướng. Gáy được rồi!':`${ok} câu kịp mốc · ${need.length} câu cần xem lại`}</Text></View></View>
    <View style={styles.reviewStrip}>{rows.map((r,i)=>{const k=rowKind(r),tone=kindTone[k],on=filter===`q:${r.id}`;return <Pressable key={r.id} accessibilityRole="button" accessibilityLabel={`Câu ${i+1}: ${tone.label}`} accessibilityState={{selected:on}} onPress={()=>setFilter(on?(need.length?'need':'all'):`q:${r.id}`)} style={[styles.reviewCell,{backgroundColor:tone.bg},on&&styles.reviewCellOn]}><Text style={[styles.reviewCellText,{color:tone.fg}]}>{i+1}</Text></Pressable>;})}</View>
    <View style={styles.reviewLegend}>{(['ok','slow','wrong','timedOut','skipped','unanswered'] as RowKind[]).filter(k=>count(k)>0).map(k=><View key={k} style={styles.reviewLegendItem}><View style={[styles.reviewDot,{backgroundColor:kindTone[k].fg}]}/><Text style={styles.small}>{kindTone[k].label} {count(k)}</Text></View>)}</View>
    {hardest&&<View style={styles.reviewFocus}><View style={{flex:1,gap:2}}><Text style={styles.eyebrow}>HAY VƯỚNG NHẤT</Text><Text style={styles.cardTitle}>{groupName(hardest[0])}</Text><Text style={styles.small}>{hardest.length} câu sai, chậm hoặc bỏ lỡ trong ván này</Text></View><Button primary onPress={()=>choose(hardest[0],'review')}>Luyện dạng này</Button></View>}
   </View>
   <View style={styles.row}>{chips.map(({f,c})=><Chip key={f} selected={filter===f} onPress={()=>{if(f!=='need')log('filter',{filter:f,page:'review'});setFilter(f);}}>{`${labels[f]} ${c}`}</Chip>)}</View>
   {shown.filter(r=>rowKind(r)!=='ok').map(r=>{const k=rowKind(r),tone=kindTone[k],i=rows.indexOf(r),late=r.ms!==undefined&&r.ms>r.targetMs;return <View key={r.id} style={[styles.card,styles.reviewCard,{borderLeftColor:tone.fg}]}>
    <View style={styles.cardHead}><Text style={styles.small}>Câu {i+1}{r.tower?` · Tầng ${r.tower.floor} · ${r.tower.slot}/9`:''}{r.ms===undefined?'':` · ${sec(r.ms)}s / mốc ${sec(r.targetMs)}s`}</Text><View style={[styles.reviewPill,{backgroundColor:tone.bg}]}><Text style={[styles.reviewPillText,{color:tone.fg}]}>{tone.label}</Text></View></View>
    <Text verbatim style={styles.equation}>{t(r.q)} = {r.answer}</Text>
    <View style={styles.reviewCompare}>
     <View style={styles.reviewCompareCell}><Text style={styles.small}>Bạn nhập</Text><Text style={[styles.reviewCompareValue,r.status==='wrong'&&!r.inputError&&{color:colors.redPen,textDecorationLine:'line-through'}]}>{r.typed===null?'—':r.typed}</Text></View>
     <View style={styles.reviewCompareCell}><Text style={styles.small}>Đáp án</Text><Text style={[styles.reviewCompareValue,{color:colors.tick}]}>{r.answer}</Text></View>
    </View>
    <Text style={styles.small}>{r.status==='unanswered'?'Chưa trả lời không được tính thành lỗi kỹ năng.':r.hint?'Có hướng dẫn · không tính tự làm đúng.':groupName(r)}</Text>
    <View style={styles.reviewActions}><View style={{flexGrow:1,flexBasis:180}}><Button onPress={()=>choose(r,'review')}>Luyện số mới cùng dạng</Button></View>
    {(r.status==='wrong'||r.inputError)&&<Pressable accessibilityRole="button" onPress={()=>{if(!measure.current?.markTypo(r.id,!r.inputError))log('typo',{group:measureGroup(r),flag:+!r.inputError});accept(markInputError(owner,r.id,!r.inputError));}} style={styles.reviewLink}><Text style={styles.reviewLinkText}>{r.inputError?'Bỏ dấu nhập nhầm':'Tôi chỉ nhập nhầm'}</Text></Pressable>}</View>
   </View>;})}
   {shown.some(r=>rowKind(r)==='ok')&&<View style={styles.card}><Text style={styles.eyebrow}>ĐÚNG VÀ KỊP MỐC · {shown.filter(r=>rowKind(r)==='ok').length}</Text>{shown.filter(r=>rowKind(r)==='ok').map(r=><View key={r.id} style={styles.reviewOkRow}><Text style={styles.reviewOkIndex}>{rows.indexOf(r)+1}</Text><Text verbatim style={styles.reviewOkEq}>{t(r.q)} = {r.answer}</Text><Text style={styles.small}>{r.ms===undefined?'':`${sec(r.ms)}s`}</Text><Text style={styles.reviewOkMark}>✓</Text></View>)}</View>}
   {shown.length===0&&<Text style={styles.body}>Không có câu trong nhóm này.</Text>}
  </>;})()}
  {page==='summary'&&session&&<>
   <Text style={styles.title}>Luyện xong một lượt</Text><Text style={styles.body}>{t('{count} câu tự làm đúng',{count:session.rows.filter(r=>r.status==='correct'&&!r.hint&&!r.exactRetry).length})} · {t('{count} câu cần cách giải',{count:session.rows.filter(r=>r.hint||r.helpOpened).length})}</Text>
   <Button primary onPress={()=>playMode(session.plan.original?.mode??session.plan.target?.mode??session.question.context.mode)}>Quay lại chế độ · chơi ngay</Button>
   <Button onPress={()=>startFocus(summary(session.rows).find(g=>g.problems>0)?.context??session.plan.target??session.question.context,'summary')}>Luyện tiếp chỗ còn vướng</Button>
   {summary(session.rows).map(g=><View key={groupKey(g.context)} style={styles.card}><Text style={styles.cardTitle}>{groupName(g.context)}</Text><Text style={styles.body}>{g.correct}/{g.n} {t('tự làm đúng')} · {g.fast}/{g.n} {t('kịp mốc')}</Text><Text style={styles.small}>{assess(data.attempts,g.context).label}</Text></View>)}
   <Button onPress={()=>openReview({id:session.id,at:Date.now(),mode:session.question.context.mode,rows:[...session.rows]},'summary')}>Xem lại lượt luyện</Button>
   {session.needsFoundation&&foundation(session.plan.target!)&&<Button onPress={startFoundation}>Thử bước nền dễ hơn</Button>}
   {session.plan.original&&<Button primary onPress={()=>{log('return_target',{group:measureGroup(session.plan.original!)});startFocus(session.plan.original!,'summary');}}>Quay lại mục tiêu ban đầu</Button>}
   <Button onPress={()=>setPage('hub')}>Về góc luyện</Button>
  </>}
  </>}
 </ScrollView></SafeAreaView></View>;
}
const styles=StyleSheet.create({
 reviewHero:{backgroundColor:'white',borderWidth:1.5,borderColor:colors.ink,borderBottomWidth:4,borderRadius:16,padding:18,gap:14},reviewScoreRow:{flexDirection:'row',alignItems:'center',gap:14},reviewScore:{fontSize:52,lineHeight:58,fontWeight:'900',color:colors.ink,letterSpacing:-1.5},reviewScoreOf:{fontSize:24,color:colors.inkSoft,fontWeight:'800'},reviewScoreLabel:{fontSize:16,lineHeight:22,fontWeight:'800',color:colors.ink},
 reviewStrip:{flexDirection:'row',flexWrap:'wrap',gap:6},reviewCell:{width:34,height:34,borderRadius:9,alignItems:'center',justifyContent:'center',borderWidth:1.5,borderColor:'transparent'},reviewCellOn:{borderColor:colors.ink,borderBottomWidth:3},reviewCellText:{fontSize:13,fontWeight:'800'},
 reviewLegend:{flexDirection:'row',flexWrap:'wrap',gap:12},reviewLegendItem:{flexDirection:'row',alignItems:'center',gap:6},reviewDot:{width:9,height:9,borderRadius:5},
 reviewFocus:{flexDirection:'column',alignItems:'stretch',gap:10,backgroundColor:'#FFF6C9',borderRadius:12,padding:14},
 reviewCard:{borderLeftWidth:5,gap:10},reviewPill:{borderRadius:999,paddingHorizontal:10,paddingVertical:4},reviewPillText:{fontSize:12,lineHeight:16,fontWeight:'800'},
 reviewCompare:{flexDirection:'row',flexWrap:'wrap',gap:10},reviewCompareCell:{flex:1,minWidth:110,backgroundColor:'#F4F7FC',borderRadius:10,padding:10,gap:2},reviewCompareValue:{fontSize:22,lineHeight:29,fontWeight:'900',color:colors.ink},
 reviewActions:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:10},reviewLink:{minHeight:44,justifyContent:'center',paddingHorizontal:6},reviewLinkText:{fontSize:14,lineHeight:20,fontWeight:'700',color:colors.inkSoft,textDecorationLine:'underline'},
 reviewOkRow:{flexDirection:'row',alignItems:'center',gap:10,minHeight:40,borderTopWidth:1,borderColor:colors.gridLine},reviewOkIndex:{width:24,fontSize:12,fontWeight:'800',color:colors.inkSoft},reviewOkEq:{flex:1,fontSize:18,lineHeight:26,fontWeight:'800',color:colors.ink},reviewOkMark:{fontSize:16,fontWeight:'900',color:colors.tick},
 root:{flex:1,backgroundColor:colors.paper},scroll:{paddingHorizontal:24,paddingTop:12,paddingBottom:36,gap:24,maxWidth:720,width:'100%',alignSelf:'center'},
 pageHeader:{minHeight:44,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12,paddingBottom:12,borderBottomWidth:1,borderColor:colors.gridMajor},backLink:{minHeight:44,justifyContent:'center',paddingRight:12},backText:{fontSize:14,lineHeight:20,fontWeight:'700',color:colors.ink},pageLabel:{fontSize:13,lineHeight:20,fontWeight:'700',color:colors.inkSoft,flexShrink:1},header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10},row:{flexDirection:'row',flexWrap:'wrap',gap:8,alignItems:'center'},
 hero:{gap:6},title:{fontSize:26,lineHeight:33,letterSpacing:-.5,fontWeight:'900',color:colors.ink},section:{fontSize:18,lineHeight:25,fontWeight:'800',color:colors.ink},eyebrow:{fontSize:11,lineHeight:16,fontWeight:'800',color:colors.inkSoft},cardTitle:{fontSize:18,lineHeight:25,fontWeight:'800',color:colors.ink},body:{fontSize:15,lineHeight:23,color:colors.inkSoft},small:{fontSize:13,lineHeight:20,color:colors.inkSoft},
 filters:{flexDirection:'row',flexWrap:'wrap',gap:4,padding:4,backgroundColor:'white',borderWidth:1,borderColor:colors.gridMajor,borderRadius:12},modeFilter:{minHeight:42,alignItems:'center',justifyContent:'center',paddingHorizontal:6,paddingVertical:10,borderRadius:8},modeFilterNarrow:{flexBasis:'48%',flexGrow:1},modeFilterWide:{flex:1,minWidth:0},modeFilterSelected:{backgroundColor:colors.ink},modeFilterText:{fontSize:12,lineHeight:18,fontWeight:'600',color:colors.inkSoft,textAlign:'center'},modeFilterTextSelected:{color:'white',fontWeight:'800'},
 sectionGroup:{gap:12},sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:12},card:{backgroundColor:'white',borderWidth:1,borderColor:colors.gridMajor,borderRadius:14,padding:16,gap:8},priorityCard:{borderColor:colors.ink,borderLeftWidth:3},pressedCard:{backgroundColor:colors.keyPressed},cardHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:12},cardTag:{fontSize:11,lineHeight:17,fontWeight:'700',color:colors.inkSoft},priorityTag:{color:colors.ink},cardArrow:{fontSize:20,lineHeight:26,color:colors.inkSoft},cardReason:{fontSize:14,lineHeight:21,color:colors.inkSoft},cardMeta:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:6},mixedEntry:{backgroundColor:colors.highlighter,borderRadius:14,padding:16,minHeight:80,flexDirection:'row',alignItems:'center',gap:14},flexCopy:{flex:1,minWidth:0,gap:3},optionalRow:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:14,borderTopWidth:1,borderBottomWidth:1,borderColor:colors.gridMajor},optionalTitle:{fontSize:15,lineHeight:22,fontWeight:'700',color:colors.ink},historyRow:{minHeight:48,flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:12,borderBottomWidth:1,borderColor:colors.gridMajor,paddingVertical:12},historyName:{fontSize:14,lineHeight:21,fontWeight:'600',color:colors.ink},footnote:{fontSize:12,lineHeight:19,color:colors.inkSoft},
 button:{minHeight:46,borderWidth:1,borderColor:colors.gridMajor,borderRadius:10,paddingVertical:12,paddingHorizontal:16,alignItems:'center',justifyContent:'center',backgroundColor:'white'},primary:{backgroundColor:colors.ink,borderColor:colors.ink},buttonText:{fontSize:14,lineHeight:20,fontWeight:'800',color:colors.ink,textAlign:'center'},chip:{minHeight:44,paddingVertical:10,paddingHorizontal:12,borderWidth:1,borderColor:colors.gridMajor,borderRadius:10,backgroundColor:'white'},chipSelected:{backgroundColor:colors.ink,borderColor:colors.ink},chipText:{fontSize:13,lineHeight:20,color:colors.inkSoft},chipTextSelected:{color:'white',fontWeight:'700'},example:{fontSize:34,lineHeight:48,fontWeight:'900',textAlign:'center',color:colors.ink,marginVertical:8},equation:{fontSize:32,lineHeight:44,fontWeight:'900',color:colors.ink,textAlign:'center',flexShrink:1},input:{fontSize:32,fontWeight:'800',color:colors.ink,textAlign:'center',minHeight:44},clock:{fontSize:28,fontWeight:'900',textAlign:'center',color:colors.ink}
});
