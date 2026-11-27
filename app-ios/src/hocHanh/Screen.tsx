import {lazy,Suspense,useCallback,useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,AppState,Platform,ScrollView,View,useWindowDimensions,StyleSheet} from 'react-native';
const WEB=Platform.OS==='web';
import {Text,Pressable} from '../i18n/ui';
import {GridPaper} from '../components/GridPaper';
import {SafeAreaView} from 'react-native-safe-area-context';
import {telemetryContext,trackEngagement} from '../account/track';
import {useMusicScene} from '../audio/useMusicScene';
import {colors} from '../theme';
import {loadHocHanh,warmHocHanh,requestTicket,rememberSubmission,sendSubmission,retryPending,cacheSummary,finishMeasure} from './client';
import {scoreAttempt,buildQuestions} from './attempt';
import {HocHanhMap} from './Map';
import {LevelCard} from './LevelCard';
import {HocHanhPlay} from './Play';
import {Countdown} from '../components/Countdown';
import {Outcome} from './Outcome';
import {Award} from './Award';
import {awardFor} from './awards';
import {t} from '../i18n/core';
import {useLanguage} from '../i18n/store';
import {hocHanhText} from './i18n';
import {HHBack,HHButton,fmt,u} from './ui';
import type {Config,Progress,Receipt,Score,Submission,Ticket} from './types';
const Howto=lazy(()=>import('./Howto')),Replay=lazy(()=>import('./Replay'));
type ViewName='map'|'play'|'result'|'howto'|'replay'|'award';
export default function HocHanhScreen({owner,name,onBack,onAccount}:{owner:string|null;name:string|null;onBack:()=>void;onAccount:()=>void}){
 const {width}=useWindowDimensions(),desktop=width>=1024,warmData=useRef(warmHocHanh(owner)).current,picked=useRef(false),[config,setConfig]=useState<Config|null>(warmData?.config??null),[progress,setProgress]=useState<Progress|null>(warmData?.progress??null),[sizes,setSizes]=useState<Record<string,number>>(()=>warmData?Object.fromEntries(warmData.poolSizes.sizes.map(s=>[s.nacId,s.N])):{}),[view,setView]=useState<ViewName>('map'),[selected,setSelected]=useState(warmData?.progress.unlocked??1),[ticket,setTicket]=useState<Ticket|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[result,setResult]=useState<{submission:Submission;predicted:Score;receipt:Receipt|null;error:string}|null>(null),[reduced,setReduced]=useState(false),[award,setAward]=useState(1),[pulse,setPulse]=useState<number|undefined>(),[hideScore,setHideScore]=useState<number|undefined>(),[notice,setNotice]=useState(''),[target,setTarget]=useState<{x:number;y:number}|undefined>(),[showConfirmed,setShowConfirmed]=useState(false),[restarting,setRestarting]=useState(false),[playError,setPlayError]=useState(''),asking=useRef(false),mounted=useRef(true),sending=useRef(new Set<string>()),current=useRef({ticket,view,owner,config,progress});current.current={ticket,view,owner,config,progress};
 // Đo (17/11): số lượt theo đúng vé đã nộp, số lần gửi/thời gian chờ biên nhận, thời gian tải bản đồ.
 const attemptOf=useRef(new Map<string,number>()),saves=useRef(new Map<string,{tries:number;at:number}>()),loadMs=useRef(0),lastView=useRef('');
 useMusicScene(view==='play'?'game':'menu');
 const {language}=useLanguage(),T=hocHanhText(language);
 const load=useCallback(async()=>{setError('');const started=Date.now();try{await retryPending(owner);const data=await loadHocHanh(owner);if(!mounted.current)return;loadMs.current=warmData?1:Math.max(1,Date.now()-started);// bản đồ đã hiện ngay từ bản tải sẵn
 lastView.current='';if(data.poolSizes.configVersion!==data.config.version)throw Error('Cấu hình đã đổi. Hãy tải lại.');setConfig(data.config);setProgress(data.progress);setSizes(Object.fromEntries(data.poolSizes.sizes.map(s=>[s.nacId,s.N])));if(!picked.current)setSelected(data.progress.unlocked);await cacheSummary(owner,data.progress,data.config);}catch(e){trackEngagement('hoc_hanh_view',undefined,{hocView:'map',hocError:1,loadMs:Date.now()-started});if(mounted.current)setError((e as Error).message);}},[owner]);
 useEffect(()=>{mounted.current=true;void load();void AccessibilityInfo.isReduceMotionEnabled().then(setReduced);const motion=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);return()=>{mounted.current=false;motion.remove();};},[load]);
 const log=(type:'hoc_hanh_card'|'hoc_hanh_howto'|'hoc_hanh_start'|'hoc_hanh_finish'|'hoc_hanh_view'|'hoc_hanh_replay'|'hoc_hanh_result'|'hoc_hanh_save'|'hoc_hanh_award',extra:Record<string,any>={})=>{const l=config?.levels[(extra.levelNo??selected)-1];trackEngagement(type,undefined,{levelNo:l?.no,kind:l?.kind,nacId:l?.nac,configVersion:config?.version,...extra});};
 function choose(no:number,via:'tap'|'key'='tap'){picked.current=true;setPlayError('');setSelected(no);setView('map');log('hoc_hanh_card',{levelNo:no,hocVia:via});}
 // Xin đề: chặn bấm 2 lần (ref, không đợi render); lỗi hiện ngay trong thẻ màn cạnh nút Chơi thay vì dòng đỏ nhỏ trên cùng (QA 40 #3).
 async function play(no=selected):Promise<boolean>{if(asking.current||!progress||no>progress.unlocked)return false;asking.current=true;setBusy(true);setNotice('');setError('');setPlayError('');try{const context=await telemetryContext(),t=await requestTicket(no,context);attemptOf.current.set(t.ticketId,t.attemptNo);if(!mounted.current)return false;setTicket(t);setResult(null);setView('play');return true;}catch(e){if(mounted.current){const m=(e as Error).message,code=(e as {code?:string}).code;setPlayError(code==='API_TIMEOUT'||code==='API_TRANSPORT'?'Chưa lấy được đề vì mạng chậm. Bấm Chơi để thử lại.':m);}return false;}finally{asking.current=false;if(mounted.current)setBusy(false);}}
 async function submit(submission:Submission){
  if(sending.current.has(submission.ticketId))return;sending.current.add(submission.ticketId);
  const save=saves.current.get(submission.ticketId)??{tries:0,at:Date.now()};save.tries++;saves.current.set(submission.ticketId,save);
  try{await rememberSubmission(owner,submission);const receipt=await sendSubmission(owner,submission);
   log('hoc_hanh_save',{levelNo:receipt.levelNo,hocAction:'saved',tries:save.tries,waitMs:Date.now()-save.at});saves.current.delete(submission.ticketId);
   await cacheSummary(owner,receipt.progress,current.current.config??undefined);
   if(!mounted.current)return;setResult(old=>old?.submission.ticketId===receipt.ticketId?{...old,receipt,error:''}:old);// QA F3: biên nhận về muộn (mất mạng rồi có lại) khi người chơi đã rời màn kết quả: cập nhật bản đồ ngay; đang ở màn kết quả thì màn đó tự dùng biên nhận.
   if(submission.reason!=='complete'||current.current.view!=='result')setProgress(receipt.progress);
   log('hoc_hanh_finish',{...finishMeasure(receipt,submission),attemptNo:attemptOf.current.get(submission.ticketId),hocReceipt:'live'});
  }catch(e){log('hoc_hanh_save',{levelNo:current.current.ticket?.levelNo,hocAction:'failed',tries:save.tries,waitMs:Date.now()-save.at});if(mounted.current)setResult(old=>old?.submission.ticketId===submission.ticketId?{...old,error:(e as Error).message}:old);}finally{sending.current.delete(submission.ticketId);}
 }
 function finish(submission:Submission){
  const t=current.current.ticket;if(!t)return;let predicted:Score;try{predicted=scoreAttempt(buildQuestions(t.level,t.seed),submission);}catch(e){setError((e as Error).message);setView('map');return;}
  if(submission.reason==='complete'){setResult({submission,predicted,receipt:null,error:''});setShowConfirmed(false);setHideScore(t.levelNo);setView('result');}
  // Chơi lại: ở nguyên màn chơi, hiện số 3 ngay trong lúc lấy đề mới rồi đếm tiếp như Cháy Não; lỗi mạng mới về bản đồ.
  else if(submission.reason==='restart'){setRestarting(true);void play(t.levelNo).then(ok=>{if(!mounted.current)return;setRestarting(false);if(!ok)setView('map');});}
  else {setView('map');setNotice(submission.reason==='hidden'?'Lượt vừa rồi đã dừng vì bạn rời màn hình':'Lượt vừa rồi đã dừng.');}
  void submit(submission);
 }
 // Thông báo lượt dừng chỉ hiện thoáng qua, không chiếm chỗ bản đồ (web e6b918f).
 useEffect(()=>{if(!notice)return;const id=setTimeout(()=>setNotice(''),5000);return()=>clearTimeout(id);},[notice]);
 useEffect(()=>{if(!result||result.receipt)return;const retry=()=>void submit(result.submission),id=setInterval(retry,5000);
  // Web: sự kiện online. App: không có window.online, thử lại khi app trở lại foreground (cộng nhịp 5 s).
  const app=WEB?null:AppState.addEventListener('change',s=>{if(s==='active')retry();});
  if(WEB)window.addEventListener('online',retry);return()=>{clearInterval(id);app?.remove();if(WEB)window.removeEventListener('online',retry);};},[result?.submission.ticketId,result?.receipt?.ticketId]);
 useEffect(()=>{if(!WEB||!desktop||view!=='map')return;const key=(e:KeyboardEvent)=>{if(e.target instanceof HTMLElement&&['INPUT','TEXTAREA','BUTTON'].includes(e.target.tagName))return;if(e.key==='Enter'){e.preventDefault();void play();}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();choose(Math.min(config?.levels.length??1,Math.max(1,selected+(e.key==='ArrowUp'?1:-1))),'key');}else if(e.key==='Escape')choose(progress?.unlocked??1,'key');};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[desktop,view,selected,busy,progress]);
 // Mỗi lần đổi màn (bản đồ/cách làm/xem lại/kết quả/giấy khen) ghi một hoc_hanh_view; lần bản đồ đầu mang thời gian tải.
 useEffect(()=>{if(!config||view==='play'||lastView.current===view)return;lastView.current=view;log('hoc_hanh_view',{hocView:view,levelNo:view==='award'?undefined:selected,...(view==='map'&&loadMs.current?{loadMs:loadMs.current}:{}),...(view==='award'?{grade:award}:{})});if(view==='award')log('hoc_hanh_award',{grade:award,hocAction:'shown',auth:owner?'account':'guest'});loadMs.current=0;},[view,!!config]);
 useEffect(()=>{const r=result?.receipt;if(!r)return;log('hoc_hanh_result',{levelNo:r.levelNo,hocAction:'shown',result:r.result,score2:Math.round(r.score*2)});},[result?.receipt?.ticketId]);
 const outcome=(hocAction:'next'|'replay'|'map'|'retry')=>{const r=result?.receipt;log('hoc_hanh_result',{levelNo:r?.levelNo??current.current.ticket?.levelNo,hocAction,...(r?{result:r.result}:{})});};
 if(!config||!progress)return <View style={[u.root,{justifyContent:'center',alignItems:'center',padding:24,gap:20}]}><GridPaper always/><Text style={u.title}>Học Hành</Text><Text style={error?u.error:u.body}>{error||'Đang mở bản đồ…'}</Text>{!!error&&<HHButton onPress={()=>void load()}>Thử lại</HHButton>}<HHButton secondary onPress={onBack}>Về màn hình chính</HHButton></View>;
 const l=config.levels[selected-1],N=l.nac?sizes[l.nac]??20:20,currentLevel=config.levels[progress.unlocked-1],gradeLevels=config.levels.filter(l=>l.grade===currentLevel.grade),passed=progress.levels.filter(p=>p.passes),ten=passed.filter(p=>p.best_score===10).length,mean=passed.length?passed.reduce((a,p)=>a+p.best_score!,0)/passed.length:0,low=passed.filter(p=>p.best_score!<10).sort((a,b)=>a.best_score!-b.best_score!).slice(0,2),displayProgress=showConfirmed&&result?.receipt?result.receipt.progress:progress;
 const next=()=>{const receipt=result?.receipt;if(receipt){setProgress(receipt.progress);setSelected(Math.min(config.levels.length,receipt.levelNo+1));setPulse(Math.min(config.levels.length,receipt.levelNo+1));}setHideScore(undefined);setView('map');};
 // Chơi lại (QA F2): giữ nguyên khung màn chơi (cùng vị trí trong cây, không dựng lại; lượt cũ đã khoá nhập), chỉ phủ số 3 lên trong lúc lấy đề mới.
 if(view==='play'&&(ticket||restarting))return <View style={u.root}>{ticket?<HocHanhPlay key={ticket.ticketId} ticket={ticket} onFinish={finish}/>:<GridPaper always/>}{restarting&&<View pointerEvents="none" style={StyleSheet.absoluteFill}><Countdown value={3} quiet/></View>}</View>;
 if(view==='award')return <SafeAreaView edges={['top','bottom']} style={u.root}><Award grade={award} config={config} progress={result?.receipt?.progress??progress} name={name} reduced={reduced} onAccount={()=>{log('hoc_hanh_award',{grade:award,hocAction:'login',auth:owner?'account':'guest'});onAccount();}} onContinue={()=>{log('hoc_hanh_award',{grade:award,hocAction:'continue',auth:owner?'account':'guest'});if(result?.receipt)next();else setView('map');}}/></SafeAreaView>;
 const card=<LevelCard level={l} config={config} progress={displayProgress} N={N} desktop={desktop} loading={busy} error={playError} onPlay={()=>void play()} onHowto={()=>{log('hoc_hanh_howto',{hocAction:'open'});setView('howto');}} onReplay={()=>setView('replay')}/>;
 const special=view==='replay'?<Suspense fallback={<Text style={u.body}>Đang tải lượt chơi…</Text>}><Replay key={l.no} level={l} onBack={()=>setView('map')} onPlay={()=>{log('hoc_hanh_replay',{hocAction:'replay'});void play();}} onTrack={(hocAction,hocWhich)=>log('hoc_hanh_replay',{hocAction,hocWhich})}/></Suspense>:null;
 return <View style={u.root}><GridPaper always/><SafeAreaView edges={['top','bottom']} style={{flex:1,minHeight:0}}>{!!notice&&view==='map'&&<View style={[u.between,{padding:12,backgroundColor:'white'}]}><Text style={[u.small,{flex:1}]}>{notice}</Text><Pressable accessibilityRole="button" onPress={()=>{setNotice('');void play();}} style={u.link}><Text style={u.linkText}>Chơi lại</Text></Pressable></View>}{!!error&&<Text style={[u.error,{padding:12}]}>{error}</Text>}
 <View style={{flex:1,minHeight:0,flexDirection:desktop?'row':'column',gap:desktop?24:0,paddingTop:desktop?20:0,paddingHorizontal:desktop&&!WEB?24:0}}>{/* iPad ngang: web có lề từ khung trang, app thì không — thêm lề để cột trái không dính mép (QA bản 41, Huy 18/11). */}
 {desktop&&<ScrollView style={{width:360,maxWidth:360,flexShrink:0}} contentContainerStyle={{paddingBottom:24,gap:15}}><View style={u.row}><HHBack onPress={onBack} label="Về màn hình chính"/><Text style={u.title}>Học Hành</Text></View><View style={u.panel}><Text style={u.title}>{T.grade(currentLevel.grade,currentLevel.gradeLabel)}</Text><Text style={u.small}>{T.stage(currentLevel.stage)}</Text><View style={{height:8,borderRadius:4,borderWidth:1,borderColor:colors.ink,overflow:'hidden'}}><View style={{height:'100%',width:`${gradeLevels.filter(l=>passed.some(p=>p.level_no===l.no)).length/gradeLevels.length*100}%`,backgroundColor:colors.tick}}/></View><Text style={u.small}>{t('Còn {0} màn nữa là nhận {1}',{0:gradeLevels.filter(l=>!passed.some(p=>p.level_no===l.no)).length,1:(n=>language==='vi'?n.toLocaleLowerCase('vi'):n)(awardFor(currentLevel.grade,config,progress,language).name)},language)}</Text></View>{card}<View style={u.panel}><Text style={u.section}>Thành tích của bạn</Text><Text style={[u.body,{lineHeight:32}]}><Text style={u.score}>{ten}</Text>/{passed.length} màn đạt 10 điểm</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:4}}>{passed.map(p=><View key={p.level_no} style={{width:10,height:12,borderWidth:1,borderColor:p.best_score!>=9?colors.redPen:colors.inkSoft,backgroundColor:p.best_score===10?colors.redPen:p.best_score!>=9?'#ECA7A2':'white',borderRadius:3}}/>)}</View><Text style={u.small}>10 · 9–9,5 · 8–8,5</Text><View style={u.between}><Text style={u.body}>Điểm trung bình</Text><Text style={u.score}>{fmt(Math.round(mean*10)/10)}</Text></View>{low.length>0&&<Text style={u.small}>Chơi lại để lên 10</Text>}{low.map(p=><Pressable key={p.level_no} accessibilityRole="button" onPress={()=>choose(p.level_no)} style={[u.between,{minHeight:44}]}><Text style={u.body}>Màn {p.level_no}</Text><Text style={u.small}>{T.example(config.levels[p.level_no-1])??T.title(config.levels[p.level_no-1].title)}</Text><Text style={u.score}>{fmt(p.best_score!)}</Text></Pressable>)}</View></ScrollView>}
 <View style={{flex:1,minHeight:0,maxWidth:desktop?576:undefined}}>{special??<HocHanhMap config={config} progress={displayProgress} selected={selected} onSelect={choose} onBack={onBack} desktop={desktop} pulseLevel={pulse} onTarget={setTarget} hideScoreLevel={hideScore} onAward={g=>{setAward(g);setView('award');}}/>}{!desktop&&!special&&card}</View>
 </View>
 {/* Xem cách làm: thẻ phủ lên bản đồ như mẫu đã duyệt (Huy 1A 17/11), không thay chỗ bản đồ. */}{view==='howto'&&l.nac&&<Suspense fallback={null}><Howto key={l.nac} desktop={desktop} nac={config.nac.find(n=>n.id===l.nac)!} onBack={()=>setView('map')} onPlay={()=>void play()} onTrack={(hocAction,extra)=>log('hoc_hanh_howto',{hocAction,...extra})}/></Suspense>}
 {view==='result'&&result&&<Outcome key={result.submission.ticketId} predicted={result.predicted} receipt={result.receipt} error={result.error} reduced={reduced} target={target} onRetry={()=>{outcome('retry');void submit(result.submission);}} onReplay={()=>{outcome('replay');void play();}} onMap={()=>{outcome('map');if(result.receipt)setProgress(result.receipt.progress);setView('map');}} onAward={g=>{setAward(g);setView('award');}} onReveal={()=>setShowConfirmed(true)} onInk={()=>{setHideScore(undefined);if(result.receipt)setPulse(Math.min(346,result.receipt.levelNo+1));}} onNext={()=>{outcome('next');next();}}/>}
 </SafeAreaView></View>;
}
