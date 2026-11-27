import React,{useState,useEffect,useReducer,useRef,useMemo} from 'react';
import * as E from './engine.js';
import{VisualModel}from'./VisualModels.jsx';
import{modelState}from'./visual-models.js';
import{addSubIntro,addSubTaskLabel}from'./AddSubSequence.jsx';
import{usesBridgeSequence,usesStepSequence}from'./sequence-scope.js';
import{bridgeIntro,bridgeTaskLabel}from'./BridgeSequence.jsx';
import{progressiveState}from'./progressive-state.js';
import{usesReviewedLayout,reviewedIntro}from'./review-scope.js';
import{DETAILED_IDS}from'./lesson-program.js';
import{chainTaskLabel,ChainExplanation}from'./ChainStages.jsx';
import{scale25TaskLabel}from'./Scale25Plan.jsx';
import{useStepMotion,useArmedAction,useIso}from'./motion.js';
import{PRAISE,SOLVED,pick,wrongText,examText}from'./feedback-voice.js';
import{PassCelebration}from'./celebrate.jsx';
import{modelKind,modelStatus,MODEL_STATUS_LABELS,batchIds,previewModelState,visualReviewVersion,visualReviewStatus}from'./visual-models.js';
// Audit 26/10: clearer wording for step labels that read as jargon or repeat the instruction (display only).
const STEP_COPY={'Nhớ và tự trả lời':'Nhớ kết quả (chỉnh hình để kiểm tra)','Ghép các tích thành phần':'Cộng hai tích lại','Ghép hai phần tích':'Cộng hai tích lại','Tìm ứng viên căn chính phương':'Số nào nhân chính nó ra số này?','Cộng hai phần thương':'Cộng hai kết quả chia','Kiểm tra độ chênh với mốc':'Mỗi số cách mốc bao nhiêu?','Hoàn thành ngoặc':'Tính xong trong ngoặc','Hoàn thành cụm nhân 25':'Nhân 100 để xong phần ×25','Tìm phần hơn mốc chục':'Số này hơn mốc chục bao nhiêu?','Ghép ô vuông mốc và dải bên phải':'Cộng ô vuông mốc với dải bên phải','Đưa về tích tròn':'Nhân để ra số tròn','Lấy số phần theo tử số':'Lấy đủ số phần ở tử số','Tìm một phần theo mẫu số':'Chia ra một phần theo mẫu số'};
const ADVANCE_MS={solved:950,qualified:850,miss:1700};
const STORAGE='nham-library-review-v1:',NOTES='nham-library-feedback-v1';
const labels={qualified:'Đúng, kịp!',wrong:'Chưa đúng',slow:'Đúng nhưng chậm',timeout:'Hết thời gian',assisted:'Đã dùng gợi ý',interrupted:'Đã tạm dừng'};
const feedbackLabels={unreviewed:'Chưa review',reviewing:'Đang xem',changes:'Cần sửa',approved:'Đồng ý bản thử'};
const btn=(secondary=false)=>'button'+(secondary?' secondary':'');
const Button=({secondary=false,children,...props})=><button className={btn(secondary)} {...props}>{children}</button>;
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
// Mastery across the library (Huy 26/10): read each lesson's saved completion (existing storage, read-only).
// A form is mastered when its test was passed; the 12 small domains have no pass mark yet and are counted apart.
export function libraryMastery(data,current){
 const rows=data.courses.map(c=>{const done=current&&current.id===c.id?current.completion:read(STORAGE+c.id,null)?.completion?.[c.id];return {id:c.id,title:c.title,group:c.group,pending:!!c.assessment.pending,learn:!!done?.learn,practice:!!done?.practice,exam:!!done?.exam}});
 const eligible=rows.filter(r=>!r.pending);
 return {rows,total:eligible.length,mastered:eligible.filter(r=>r.exam).length,practiced:rows.filter(r=>r.practice&&!r.exam).length,started:rows.filter(r=>(r.learn||r.practice)&&!r.exam).length,pending:rows.length-eligible.length,next:eligible.find(r=>!r.exam&&r.id!==current?.id&&(r.practice||r.learn))??eligible.find(r=>!r.exam&&r.id!==current?.id)};
}
const masteryState=r=>r.exam?'mastered':r.practice?'practiced':r.learn?'started':'new';
const MASTERY_LABEL={mastered:'Đã master',practiced:'Đã tập',started:'Đang học',new:'Chưa thử'};
function MasteryBoard({m,compact=false}){
 const share=m.total?m.mastered/m.total:0,title=share>=1?'Master toàn bộ! Gáy cả thư viện đi.':m.mastered===0?'Chưa master dạng nào. Cày thôi!':share>=.5?'Hơn nửa chặng rồi, cày tiếp!':'Cày đều tay nào!';
 return <section className={'lp-mastery-board'+(compact?' is-compact':'')} aria-label={`Đã master ${m.mastered} trên ${m.total} dạng`}>
  <div className="lp-mastery-head"><span className="eyebrow">HÀNH TRÌNH MASTER</span><strong><b>{m.mastered}</b>/{m.total} dạng</strong><small>{title}</small></div>
  <div className="lp-mastery-bar" aria-hidden="true"><i className="is-mastered" style={{width:`${share*100}%`}}/><i className="is-practiced" style={{width:`${(m.total?m.practiced/m.total:0)*100}%`}}/></div>
  <div className="lp-mastery-legend"><span><i className="is-mastered"/>Đã master {m.mastered}</span><span><i className="is-practiced"/>Đã tập {m.practiced}</span><span><i/>Chưa đạt {m.total-m.mastered-m.practiced}</span></div>
  {(groups=><>{compact?<details className="lp-mastery-more"><summary>Xem theo nhóm</summary>{groups}</details>:groups}</>)(<div className="lp-mastery-groups">{Object.entries(E.GROUPS).map(([g,label])=>{const rs=m.rows.filter(r=>r.group===g&&!r.pending),done=rs.filter(r=>r.exam).length;return <div key={g}><span>{label}</span><div className="lp-mastery-mini"><i style={{width:`${rs.length?done/rs.length*100:0}%`}}/></div><b>{done}/{rs.length}</b></div>})}</div>)}
  {m.pending>0&&<p className="fine">{m.pending} dạng miền nhỏ chưa chốt ngưỡng đạt nên chưa tính vào master.</p>}
 </section>;
}
// Practice home (Huy 26/10, replaces the per-mode goal tabs of the earlier concept): the selector's directions
// appear directly, each form once with small tags for the modes it serves (a form can carry two), plus mastery.
// The prototype has no selector or player log, so these six rows are sample data for the layout only.
export const HOME_MODES={burn:'Cháy Não',sprint:'Nước Rút',tower:'Leo Tháp'};
export const HOME_SUGGESTIONS=[
 {id:'P2-75',skill:'Phần trăm',expression:'75% của 268',modes:['sprint'],reason:'Còn sai, nên mất thêm thời gian.',cta:'Luyện phần trăm',top:true},
 {id:'C8',skill:'Cộng qua hàng trăm',expression:'268 + 57',modes:['sprint','tower'],reason:'Bạn đã làm được. Giờ luyện nhanh hơn.',speed:['4,97','3,67']},
 {id:'M6',skill:'Nhân hai chữ số có nhớ',expression:'68 × 7',modes:['burn'],reason:'Hay quên cộng phần nhớ ở hàng chục.',cta:'Luyện nhân'},
 {id:'D6',skill:'Chia cho số hai chữ số',expression:'432 ÷ 18',modes:['burn','tower'],reason:'Hay bỏ qua câu chia, mất lượt leo.',cta:'Luyện chia'},
 {id:'X2-sub',skill:'Nhân trước, trừ sau',expression:'80 − 5 × 8',modes:['tower'],reason:'Hay trừ trước rồi mới nhân.',cta:'Luyện thứ tự tính'},
 {id:'C9',skill:'Trừ qua hàng trăm',expression:'267 − 78',modes:['sprint'],reason:'Đúng rồi, nhưng còn chậm.',speed:['6,10','4,20'],cta:'Luyện trừ'}];
function PracticeHome({data,mastery}){
 const mastOf=Object.fromEntries(mastery.rows.map(r=>[r.id,r]));
 return <div className="app lp-home"><header><a className="lp-home-back" href="/library.html" aria-label="Về danh sách dạng">←</a><strong>Luyện tập</strong><a className="text-button" href="/library.html">Tất cả dạng</a></header>
  <main className="page lp-home-page">
   <div className="lp-home-title"><h1><mark>Luyện tập đê</mark></h1><p>{HOME_SUGGESTIONS.length} hướng nên luyện, chọn từ các ván gần đây. Tag cho biết dạng giúp chế độ nào.</p></div>
   <aside className="lp-home-side"><MasteryBoard m={mastery} compact/></aside>
   <ol className="lp-home-list">{HOME_SUGGESTIONS.map((x,i)=>{const c=data.courses.find(c=>c.id===x.id),r=mastOf[x.id];return <li key={x.id} className={'lp-home-card'+(x.top?' is-top':'')} style={{'--i':i}}>
    <div className="lp-home-body">
     <div className="lp-home-tags">{x.top&&<span className="lp-home-flag">Rào cản lớn nhất</span>}{x.modes.map(m=><span key={m} className={'lp-mode-tag is-'+m}>{HOME_MODES[m]}</span>)}{r?.exam&&<span className="lp-home-medal">🏅 Đã master</span>}</div>
     <span className="lp-home-skill">{x.skill}</span>
     <strong className="lp-home-expr">{x.expression} = ?</strong>
     <p>{x.reason}</p>
     {x.speed&&<b className="lp-home-speed">{x.speed[0]} → {x.speed[1]} giây/câu</b>}
    </div>
    <a className={'button lp-home-cta'+(x.top?'':' secondary')} href={'#'+x.id} aria-label={(x.cta??'Luyện cộng')+': '+(c?.title??x.skill)}>{x.cta??'Luyện cộng'} →</a>
   </li>})}</ol>
   <a className="lp-home-more" href="/library.html">Luyện dạng khác →</a>
   <p className="fine lp-home-note">Bản prototype: sáu hướng là dữ liệu mẫu, chưa nối bộ chọn hay log người chơi. Thống kê master đọc tiến độ đã lưu trên máy này.</p>
  </main></div>;
}
function MasteryStrip({m,justMastered,href}){
 return <div className={'lp-mastery-strip'+(justMastered?' is-new':'')}>
  {justMastered&&<span className="lp-mastery-plus">Dạng này đã master! 🏅</span>}
  <div className="lp-mastery-strip-row"><span>Master <b>{m.mastered}</b>/{m.total} dạng</span><div className="lp-mastery-bar" aria-hidden="true"><i className="is-mastered" style={{width:`${m.total?m.mastered/m.total*100:0}%`}}/></div></div>
  {m.next&&href&&<a className="button secondary lp-mastery-next" href={href(m.next.id)}>Dạng chưa master tiếp theo: {m.next.title} →</a>}
 </div>;
}
function Pad({send,disabled}){return <div className="keypad" aria-label="Bàn phím số">{['7','8','9','4','5','6','1','2','3','clear','0','del'].map(k=><button key={k} className={k.length>1?'action-key':''} disabled={disabled} onMouseDown={e=>e.preventDefault()} aria-label={k==='clear'?'Xoá hết':k==='del'?'Xoá một số':k} onClick={()=>send({type:'KEY',key:k})}>{k==='clear'?'Xoá':k==='del'?'⌫':k}</button>)}</div>}
// Game geometry (soloPlayLayout/questionTypography/NumPad/QuestionBoard): keys clamp(44,64,(h−340)/4),
// question 64/48/38 by free height, answer slots 48 (34 below 640px), desktop has no on-screen pad and scale 1.6/1.9.
function useGameGeometry(){
 const read=()=>typeof window==='undefined'?{w:390,h:844,fine:false}:{w:window.innerWidth,h:window.innerHeight,fine:!!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches};
 const[v,setV]=useState(read);
 useEffect(()=>{const on=()=>setV(read());window.addEventListener('resize',on);return()=>window.removeEventListener('resize',on)},[]);
 const landscape=v.w>v.h&&v.h<600,desktop=v.fine&&v.w>=768,scale=desktop?(v.w>=1100?1.9:1.6):1;
 const free=landscape?v.h-50:v.h-360,compact=scale===1&&free<290;
 return {landscape,desktop,scale,width:v.w,question:(compact&&free<195?38:compact?48:64)*scale,key:Math.max(44,Math.min(64,Math.floor((landscape?v.h-160:v.h-340)/4))),slot:(v.h<640?34:48)*scale};
}
// The model must fit the space left above the operation (no scrolling). Order agreed with Huy:
// density 1 = tighter spacing inside components, 2 = smaller secondary type (numbers stay readable),
// 3 = collapse work that is already finished; only then a uniform scale as the last resort.
const DENSITY_LEVELS=3;
function FitBox({children,onFit,probe,stableKey}){
 const outer=useRef(null),inner=useRef(null),sizer=useRef(null),locked=useRef({key:null,level:0,k:1});
 const fit=(commit=false)=>{const o=outer.current,i=inner.current;if(!o||!i||o.clientHeight<40)return;const nodes=[i,...(sizer.current?sizer.current.children:[])];
  nodes.forEach(n=>{n.style.transform='';n.style.setProperty('--fit-h',o.clientHeight+'px');n.style.setProperty('--fit-w',o.clientWidth+'px')});
  // Measure the current model and (hidden) the same question once finished, so the size is chosen for the
  // fullest state from the first step: the box does not shrink step after step (Huy 26/10).
  const h=()=>Math.max(...nodes.map(n=>n.offsetHeight)),w=()=>Math.max(...nodes.map(n=>n.scrollWidth));
  // A lock holds for one question at one available size; if the space itself changes (keypad bounded,
  // rotation) it is recomputed. Model content never changes the space, so steps cannot shrink the box.
  const lock=locked.current.key===stableKey&&locked.current.h===o.clientHeight&&locked.current.w===o.clientWidth?locked.current:{key:stableKey,level:0,k:1};
  const fits=()=>h()<=o.clientHeight&&w()<=o.clientWidth+1;let level=lock.level;
  for(;level<DENSITY_LEVELS;level++){nodes.forEach(n=>n.dataset.density=String(level));if(fits())break}
  if(level===DENSITY_LEVELS)nodes.forEach(n=>n.dataset.density=String(level));
  const k=Math.min(lock.k,1,o.clientHeight/Math.max(1,h()),o.clientWidth/Math.max(1,w()));
  // The lock is taken only from a settled frame, never from the first measurement while the page is still laying out.
  if(commit)locked.current={key:stableKey,h:o.clientHeight,w:o.clientWidth,level:Math.min(level,DENSITY_LEVELS),k};
  i.style.transform=k<.999?`scale(${k})`:'';i.dataset.fit=k.toFixed(3);};
 // Decide on the bounded pad only from a settled layout, not the first transient measurement.
 const settle=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{fit(true);const k=Number(inner.current?.dataset.fit);if(k)onFit?.(k)}));
 useIso(()=>fit());
 // Probes (steps ahead) arrive after mount and change per question: settle again then.
 useEffect(()=>{settle()},[stableKey,Array.isArray(probe)?probe.length:probe?1:0]);
 useEffect(()=>{settle();if(typeof ResizeObserver==='undefined')return;const ro=new ResizeObserver(()=>{fit();settle()});ro.observe(outer.current);
  // Only a real viewport change may enlarge the model again within a question.
  const unlock=()=>{locked.current={key:null,level:0,k:1}};window.addEventListener('resize',unlock);return()=>{ro.disconnect();window.removeEventListener('resize',unlock)}},[]);
 return <div className="lp-fit" ref={outer}><div className="lp-fit-inner" ref={inner}>{children}</div>{probe&&<div className="lp-fit-probes" ref={sizer} aria-hidden="true" inert="">{(Array.isArray(probe)?probe:[probe]).map((node,n)=><div key={n} className="lp-fit-inner lp-fit-probe">{node}</div>)}</div>}</div>;
}
// With no model on screen (test, or practice at "tự làm cả câu") the board shows progress to the pass mark.
const MARK={qualified:'good',slow:'slow',wrong:'bad',timeout:'bad',assisted:'help',interrupted:'help'};
// Race to the pass mark (Huy 26/10): the brain hops one rung per qualified answer, trips on a miss and
// long-jumps onto the podium when the target is reached, where ĐẠT! pops up. Purely visual; counts come from state.
function RaceTrack({count,target,pass,event,label,streak=0}){
 const k=Math.min(count,target),done=count>=target,pos=done?1:k/target;
 // Consecutive good answers make the brain run faster: speed lines from 2, a warm trail from 4, flames from 7.
 const speed=done?0:streak>=7?3:streak>=4?2:streak>=2?1:0;
 return <div className={'lp-race'+(done?' is-done':'')+(speed?' is-fast-'+speed:'')} role="img" aria-label={label} style={{'--pos':pos}}>
  <div className="lp-race-head"><span><b>{k}</b>/{target} {pass?'câu đạt':'câu'}</span><span>{done?(pass?'Đã đạt bài!':'Về đích!'):`Còn ${target-k} câu nữa`}</span></div>
  <div className="lp-race-lane">
   <div className="lp-race-rail"><i/>{Array.from({length:target-1},(_,n)=><b key={n} className={n<k?'is-passed':''} style={{left:`${(n+1)/target*100}%`}}/>)}</div>
   <div className="lp-race-podium"><span>{pass?'ĐẠT':'ĐÍCH'}</span></div>
   <div className="lp-race-runner">{speed>0&&<span className="lp-runner-trail" aria-hidden="true"><i/><i/><i/></span>}<span key={event.key} className={'lp-runner is-'+event.kind}>🧠</span>{speed>0&&<b key={'s'+streak} className="lp-runner-streak">×{streak}</b>}</div>
   {done&&event.kind==='leap'&&<div key={'win'+event.key} className="lp-race-win" aria-hidden="true"><strong>ĐẠT!</strong>{Array.from({length:10},(_,n)=><i key={n} style={{'--a':`${n*36}deg`,'--c':['#ffe45c','#1e8c6e','#d6362f','#439cff','#956aff'][n%5]}}/>)}</div>}
  </div>
 </div>;
}
// Speed tiers of the game's SpeedBar over the remaining-time bar: Cấp 2 | Cấp 3 | Thần đồng (35%/60% of budget);
// the qualifying mark stays the existing 40% tick (target = 0.6 × budget).
function SpeedTiers({fraction}){const tier=fraction<.35?2:fraction<.6?1:0;return <div className="lp-tiers" aria-hidden="true">{[['Cấp 2',40],['Cấp 3',25],['Thần đồng',35]].map(([name,w],i)=><span key={name} className={i===tier?'is-on':''} style={{width:w+'%'}}>{name}</span>)}</div>}
// QuestionBoard answer row: drawn "=" then one underlined slot per digit.
function AnswerSlots({text,count,wrong,good,missing,label}){
 return <span className={'gm-answer lp-answer'+(wrong?' gm-answer-error':'')+(good?' lp-answer-good':'')} role="textbox" tabIndex={0} aria-label={label} aria-readonly="true">{missing?<span className="lp-missing" aria-hidden="true">?</span>:<span className="lp-eq" aria-hidden="true"><i/><i/></span>}{Array.from({length:Math.max(count,text.length,1)},(_,i)=><span key={i} className="lp-slot">{text[i]??''}</span>)}</span>;
}
export function ReviewPanel({id,notes,setNotes}){const n=notes[id]??{status:'unreviewed',text:''},status=visualReviewStatus(id,n),oldApproval=n.status==='approved'&&status!=='approved';const update=change=>setNotes({...notes,[id]:{...n,...(oldApproval?{previousReview:{status:n.status,text:n.text,updatedAt:n.updatedAt}}:{}),status,...change,reviewVersion:visualReviewVersion(id),updatedAt:new Date().toISOString()}});return <section className="lib-review"><h2>Góp ý cho {id}</h2><p>Góp ý và trạng thái chỉ lưu trên trình duyệt này.</p><>{oldApproval&&<p>Bạn đã đồng ý bản trước. Mô hình vừa đổi; ghi chú cũ vẫn được giữ để review lại.</p>}</><label>Trạng thái review<select value={status} onChange={e=>update({status:e.target.value})}>{Object.entries(feedbackLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><label>Điểm chưa hợp lý<textarea value={n.text} onChange={e=>update({text:e.target.value})} placeholder="Ví dụ: câu 5 bỏ gợi ý quá sớm; bước tìm mốc chưa rõ…" rows={4}/></label></section>}
function Scene({data,state,onExplore}){return <VisualModel data={data} state={state} onExplore={onExplore}/>;}
export function CoursePlayer({data,id,onBack,notes,setNotes,startingState,persist=true,catalogLabel='83 mục luyện',nextCourse}){
 const[s,send]=useReducer((s,a)=>E.reduce(data,s,a),startingState,x=>x??E.restore(data,typeof localStorage==='undefined'?null:localStorage.getItem(STORAGE+id),id));
 const[elapsed,setElapsed]=useState(0),[reviewOpen,setReviewOpen]=useState(false),[filter,setFilter]=useState(null);const clock=useRef({base:0,start:0}),work=useRef(null);
 const c=E.course(data,s),q=E.question(data,s),t=E.task(data,s),l=E.level(data,s),exam=s.phase==='exam',running=s.view==='run',n=E.count(data,s),intro=c.questions[c.learnIndex];
 const nearTarget=!exam,showNearTarget=nearTarget&&l<3&&!s.solved&&t?.expression!==q.prompt,WorkGroup=nearTarget?'section':React.Fragment;
 const sequence=usesStepSequence(id)||usesReviewedLayout(id),bridge=usesBridgeSequence(id),sequenceModel=usesStepSequence(id)&&!exam&&l<3?modelState(data,s):null;
 const bridgeContext=bridge?progressiveState(data,s):null;
 const rawTaskLabel=['M5-25','M5-5'].includes(id)?scale25TaskLabel(progressiveState(data,s)):id==='C12-chain'?chainTaskLabel(progressiveState(data,s)):bridge&&sequenceModel?bridgeTaskLabel(bridgeContext):sequenceModel?addSubTaskLabel({task:t},sequenceModel):t?.label;
 const taskLabel=STEP_COPY[rawTaskLabel]??rawTaskLabel;
 const introState=usesStepSequence(id)?previewModelState(data,s):null,introCopy=reviewedIntro(id,intro)??(bridge?bridgeIntro(bridgeContext):usesStepSequence(id)?addSubIntro(modelState(data,introState)):intro.intro);
 const choosingMultiple=!exam&&t?.role==='multiple'&&Boolean(t.options);
 const canType=running&&!s.solved&&!s.paused&&(exam?s.repair&&!s.repairDone||s.active&&!s.result:t?.role!=='select'&&!choosingMultiple);
 const now=()=>s.active?clock.current.base+Math.max(0,performance.now()-clock.current.start):s.elapsed;
 // While an error is shown the input still holds the rejected digits; a second Enter/tap must not count another mistake.
 const submit=()=>{if(canType&&s.input&&!s.error)send({type:'SUBMIT',elapsed:now(),token:s.runId})};
 const back=()=>{if(s.active)send({type:'PAUSE',elapsed:now()});send({type:'PREP'})};
 const start=phase=>{setFilter(null);send({type:'START',phase})};
 useEffect(()=>{if(!persist)return;try{localStorage.setItem(STORAGE+id,JSON.stringify(s))}catch{}},[s,id,persist]);
 useEffect(()=>{work.current?.scrollTo({top:0,behavior:'instant'})},[s.index,s.runId,s.view]);
 useStepMotion({data,s,work});

 useEffect(()=>{if(!running||!exam||!s.active)return;clock.current={base:s.elapsed,start:performance.now()};setElapsed(s.elapsed);const timer=setInterval(()=>{const ms=clock.current.base+performance.now()-clock.current.start;setElapsed(ms);if(ms>=E.timing(data,s).budget)send({type:'TIMEOUT'})},40);return()=>clearInterval(timer)},[running,exam,s.active,s.index]);
 useEffect(()=>{if(!s.active)setElapsed(s.elapsed)},[s.active,s.index]);
 useEffect(()=>{const hide=()=>{if(document.hidden)send({type:'PAUSE',elapsed:now()})};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide)},[s.active]);
 useEffect(()=>{const key=e=>{if(reviewOpen||!canType||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.matches('input,textarea,select')||e.key==='Enter'&&e.target.closest('button'))return;if(/^\d$/.test(e.key)){e.preventDefault();send({type:'KEY',key:e.key})}else if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();send({type:'KEY',key:'del'})}else if(e.key===' '&&!e.target.closest('button')){e.preventDefault();send({type:'KEY',key:'clear'})}else if(e.key==='Enter'){e.preventDefault();submit()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[s,canType,reviewOpen]);
 const guard=useArmedAction(`${s.phase}:${s.index}:${s.result?'result':s.solved?'solved':exam&&!s.active&&!s.paused?'begin':'entry'}`);
 const hint=()=>{if(exam)send({type:'PAUSE',elapsed:now()});send({type:'HINT'})};
 const geo=useGameGeometry(),[helpOpen,setHelpOpen]=useState(false);
 // Game bounded pad (PlaySurface minimumBoardHeight): once a model would shrink too far, keys drop toward 44px for the rest of this lesson.
 const[tightPad,setTightPad]=useState(false),keyH=tightPad?44:geo.key;
 const[mounted,setMounted]=useState(false);useEffect(()=>setMounted(true),[]);
 // Hidden sizing copies of the steps still ahead in this question (visual measurement only, never shown or credited):
 // the box is sized for the tallest of them from the start, so it does not shrink step after step.
 const ahead=useMemo(()=>{if(!mounted||s.view!=='run'||s.phase==='exam')return [];const list=[];let x=s;for(let i=0;i<40;i++){const tk=E.task(data,x);if(!tk)break;const o=tk.options?.find(o=>o.valid);x=tk.role==='select'?E.reduce(data,x,{type:'CHOOSE',id:o?.id,token:x.runId}):tk.role==='multiple'&&tk.options?E.reduce(data,x,{type:'CHOOSE_MULTIPLE',id:o?.id,token:x.runId}):E.reduce(data,x,{type:'SUBMIT',answer:tk.value});if(x.error||x.solved)break;list.push(x)}return list},[mounted,s.view,s.phase,s.index,s.expanded,s.direct]);
 const[race,setRace]=useState({key:0,kind:'idle'}),racePrev=useRef(null);
 // Huy 26/10: a finished question moves on by itself in every form; the praise pop and the completed
 // model stay on screen for a beat. A missed exam answer stays a little longer so the correct answer is read.
 useEffect(()=>{if(!running||helpOpen||reviewOpen)return;let timer;
  if(s.solved&&!exam)timer=setTimeout(()=>send({type:'NEXT'}),ADVANCE_MS.solved);
  else if(exam&&s.result&&!s.repair)timer=setTimeout(()=>send({type:'EXAM_NEXT'}),s.result.qualified?ADVANCE_MS.qualified:ADVANCE_MS.miss);
  return()=>clearTimeout(timer)},[running,exam,s.solved,s.result,s.repair,s.index,s.phase,helpOpen,reviewOpen]);
 // After the first question of a test the next one starts straight away, like Nước Rút (never while hidden or paused).
 useEffect(()=>{if(running&&exam&&s.index>0&&!s.active&&!s.paused&&!s.result&&!s.interrupted&&!helpOpen&&!reviewOpen&&!document.hidden)send({type:'BEGIN'})},[running,exam,s.index,s.active,s.paused,s.result,s.interrupted,helpOpen,reviewOpen]);
 const openHelp=()=>{if(s.active)send({type:'PAUSE',elapsed:now()});setHelpOpen(true)};
 // Like Nước Rút: a single exact answer is graded as soon as all its digits are typed. A free choice
 // (any valid multiple) has no fixed length and keeps the explicit check.
 const exact=!exam&&t&&!['select','multiple'].includes(t.role)&&!choosingMultiple&&Number.isFinite(t.value);
 const slotCount=exam?String(q.answer).length:exact?String(t.value).length:Math.min(6,Math.max(2,s.input.length+1));
 const autoLen=!canType?0:exam?String(q.answer).length:exact?slotCount:0,manualCheck=canType&&!autoLen;
 useEffect(()=>{if(autoLen&&s.input.length>=autoLen&&!s.error)submit()},[s.input,autoLen,s.error]);
 // Pop voice: praise on an accepted step, DỐT / THẾ MÀ VẪN SAI / KÉM / NGU for repeated misses on the same step.
 const[pop,setPop]=useState(null),voice=useRef({prev:null,task:null,wrong:0});
 useIso(()=>{const v=voice.current,b=v.prev;v.prev=s;if(b&&running&&s.phase==='practice'&&b.phase==='practice'&&b.view==='run'&&s.index!==b.index&&E.level(data,s)>E.level(data,b))setPop({id:9e6+s.index,kind:'level',text:'Lên mức! Bớt hỗ trợ',detail:band});
  if(!b||!running||exam||b.view!=='run'||b.index!==s.index||b.phase!==s.phase){v.task=null;v.wrong=0;return}
  if(s.mistakes>b.mistakes){if(v.task!==(t?.id??null)){v.task=t?.id??null;v.wrong=0}v.wrong++;setPop({id:s.runId*1000+s.mistakes,bad:true,text:wrongText(v.wrong),detail:t?.role==='multiple'?s.error:(/\?$/.test(taskLabel??'')?taskLabel:'Làm lại: '+(taskLabel??'').toLowerCase())});}
  else if(s.runId!==b.runId&&Object.keys(s.values).some(k=>!Object.hasOwn(b.values,k))){v.task=null;v.wrong=0;setPop({id:s.runId*1000,bad:false,text:s.solved?pick(SOLVED,s.runId+s.index):pick(PRAISE,s.runId*7+s.index)});}
 });
 useEffect(()=>{if(!pop)return;const timer=setTimeout(()=>setPop(null),pop.kind==='level'?1800:pop.bad?1600:850);return()=>clearTimeout(timer)},[pop]);
 let examStreak=0;if(s.result?.kind==='wrong'){examStreak=1;for(let i=s.examRows.length-1;i>=0&&s.examRows[i].kind==='wrong';i--)examStreak++;}
 const examPop=s.result?examText(s.result.kind,examStreak,s.index):'';
 const qualified=s.examRows.filter(r=>r.qualified).length;
 const band=c.group==='recall'&&!DETAILED_IDS.includes(id)?(l===0?'Còn gợi nhớ':'Tự nhớ kết quả'):(['Có đủ từng bước','Tự làm thêm một phần','Nhẩm trong cấu trúc','Tự làm cả câu'][l]);
 const prefix=t?.role==='root-candidate'?'n':t?.expression?.includes('□')?(id==='C1'?'Lấy mấy chấm vàng để làm đầy 10?':/\?$/.test(t.label??'')?t.label:'Số còn thiếu là bao nhiêu?'):t?.expression?.includes('k + 1')?'k':null;
 const eq=prefix?prefix:E.format(t?.expression??'',s.values);
 const avail=Math.max(160,Math.min(geo.width,geo.landscape?geo.width*.58:geo.width)-34-48);
 const questionText=exam?(!s.active&&!s.paused&&!s.result?'Sẵn sàng?':q.prompt):prefix?E.format(t.expression,s.values).replaceAll('□','…'):eq;
 const qEm=questionText.replace(/ /g,'').length*.6+(questionText.split(' ').length-1)*.3;
 const qFont=Math.min(geo.question,avail*.96/Math.max(1,qEm)),slotW=Math.max(22,Math.min(geo.slot,avail*.96/(slotCount+.9)-6));
 const missing=exam?q.prompt.includes('?')||q.prompt.includes('='):!!prefix;
 const showStrip=running&&s.phase!=='learn'&&(exam||l===3);
 const marks=Array.from({length:n},(_,i)=>{if(exam){const r=i===s.index&&s.result?s.result:s.examRows[i];return r?MARK[r.kind]:null}const r=s.rows.find(x=>x.index===i)??(i===s.index&&s.solved?{mistakes:s.mistakes,helps:s.helps}:null);return r?(r.helps?'help':r.mistakes?'slow':'good'):null});
 let raceStreak=0;for(let i=(exam?(s.result?s.index:s.index-1):(s.solved?s.index:s.index-1));i>=0&&marks[i]==='good';i--)raceStreak++;
 const raceTarget=exam?(c.assessment.pending?n:c.assessment.minQualified):n,raceCount=marks.filter(m=>m==='good').length,racePass=exam&&!c.assessment.pending;
 useEffect(()=>{const before=racePrev.current,miss=exam?(s.result&&!s.result.qualified?`${s.index}`:null):(s.mistakes?`${s.index}:${s.mistakes}`:null);racePrev.current={count:raceCount,miss,index:s.index};
  if(!before||!showStrip)return;
  if(raceCount>before.count)setRace(r=>({key:r.key+1,kind:raceCount>=raceTarget&&before.count<raceTarget?'leap':'hop'}));
  else if(miss&&miss!==before.miss)setRace(r=>({key:r.key+1,kind:'trip'}));
 },[raceCount,s.result,s.mistakes,s.index,showStrip]);
 const missing18=c.assessment.pending?0:Math.max(0,c.assessment.minQualified-qualified);
 const resultLine=c.assessment.pending?'Xong bài ngắn rồi đấy.':!missing18?'Gáy được rồi đấy!':missing18<=2?`Suýt! Thiếu đúng ${missing18} câu.`:missing18<=5?`Gáy hơi sớm. Thiếu ${missing18} câu.`:`Còn non lắm, thiếu ${missing18} câu.`;
 // Practice summary badge (game speed-tier names) by the share of questions done cleanly (no fix, no help).
 const cleanCount=s.rows.filter(r=>!r.mistakes&&!r.helps).length,cleanTotal=Math.max(1,s.rows.length),cleanShare=cleanCount/cleanTotal;
 const badge=cleanShare>=1?{tier:'gold',name:'Thần đồng',icon:'🧠',line:'Tự làm sạch cả bộ. Gáy được rồi đấy!'}:cleanShare>=.75?{tier:'silver',name:'Học sinh cấp 3',icon:'🎓',line:'Ngon, chỉ vấp vài câu.'}:cleanShare>=.5?{tier:'bronze',name:'Học sinh cấp 2',icon:'📘',line:'Cũng được đấy, tập thêm cho sạch.'}:{tier:'ngu',name:'NGU',icon:'🐢',line:'Còn vấp nhiều lắm, tập lại phát nữa đi.'};
 const mastery=s.view==='practiceDone'||s.view==='result'?libraryMastery(data,{id,completion:s.completion[id]}):null;
 const masteryHref=nid=>`/library.html#${nid}`;
 const targetText=prompt=>prompt.includes('?')||prompt.includes('=')?prompt:prompt+' = ?';
 function explainAt(qrow){const i=c.questions.findIndex(x=>x.factKey===qrow.factKey);const alt={...s,phase:'learn',values:{},expanded:true};const fake={...data,courses:data.courses.map(x=>x.id===id?{...x,learnIndex:i}:x)};return E.explanation(fake,alt)}
 const done=s.completion[id]??{},recommended=!done.learn?'learn':!done.practice?'practice':!done.exam?'exam':'practice';
 const nextLink=nextCourse&&<a className="button secondary lib-next-course" href={nextCourse.href}>Dạng tiếp theo: {nextCourse.title} →</a>;
 const assessText=c.assessment.pending?`${c.assessment.count} câu · tham số bài ngắn đang thử`:`${c.assessment.count} câu · cần ${c.assessment.minQualified} câu đạt`;
 return <div className={'app tp-app tp-grow-app sp-app lib-player'+(sequence?' lib-sequence-player':'')}><header><button className="text-button" onClick={s.view==='prep'?onBack:back}>{s.view==='prep'?catalogLabel:'Về lộ trình'}</button><strong>{c.title}</strong>{running&&!reviewOpen?<button className="text-button" onClick={openHelp}>Trợ giúp</button>:<button className="text-button" onClick={()=>{if(s.active)send({type:'PAUSE',elapsed:now()});setReviewOpen(!reviewOpen)}}>Góp ý</button>}</header>
 {reviewOpen?<main className="page"><ReviewPanel id={id} notes={notes} setNotes={setNotes}/><Button onClick={()=>setReviewOpen(false)}>Quay lại bài đang thử</Button></main>:<>
 {s.view==='prep'&&<main className="page tp-prep"><div className="page-heading"><span className="eyebrow">{id} · {E.GROUPS[c.group]} · Bản thử</span><h1><mark>{c.title}</mark></h1></div><section className="sp-overview"><h2>{targetText(intro.prompt)}</h2><p>{introCopy}</p>{modelKind(id)?<><VisualModel data={data} state={previewModelState(data,s)} preview/><details className="lib-model-reference"><summary>Xem các phép tính trong ví dụ</summary>{id==='C12-chain'?<ChainExplanation c={progressiveState(data,introState,true)}/>:<ol className="lib-intro-steps">{explainAt(intro).map((line,i)=><li key={i}>{line}</li>)}</ol>}</details></>:<ol className="lib-intro-steps">{explainAt(intro).map((line,i)=><li key={i}>{line}</li>)}</ol>}</section><p className={"lib-model-tag lib-model-tag-"+modelStatus(c)}>{MODEL_STATUS_LABELS[modelStatus(c)]}</p>
 {c.assessment.pending&&<p className="lib-draft-note">Miền nhỏ: dùng {c.assessment.count} câu để thử trải nghiệm. Số câu/ngưỡng đạt chưa chốt; lượt thử này không cấp dấu đạt kỹ năng.</p>}
 {s.hasSession&&<Button onClick={()=>send({type:'RESUME_RUN'})}>Tiếp tục {s.phase==='learn'?'ví dụ':`câu ${s.index+1}/${n}`}</Button>}
 <div className="tp-route">{[['learn','1 · Hiểu cách làm','Một ví dụ tự điền, có hướng dẫn.'],['practice','2 · Tập làm',`${c.practiceIndices.length} câu không tính giờ. ${c.group==='recall'?'Gợi nhớ trước, rồi tự nhớ lại.':'Bớt hỗ trợ từng lớp, kết thúc bằng tính thẳng.'}`],['exam','3 · Tự làm',assessText]].map(([phase,title,description])=><section key={phase} aria-current={phase===recommended?'step':undefined}><div className="row"><h2>{title}</h2>{s.completion[id]?.[phase]&&<span className="pill success">{phase==='exam'?'Đã đạt bản thử':'Đã hoàn thành'}</span>}</div><p>{description}</p>{phase==='exam'&&<p className="fine">Mốc từng câu theo nguồn hiện có; có giúp hoặc tạm dừng thì không tính đạt độc lập.</p>}<Button secondary={s.hasSession||phase!==recommended} onClick={()=>start(phase)}>{phase==='learn'?'Cùng làm một câu':phase==='practice'?`Tập ${c.practiceIndices.length} câu`:'Thử tự làm'}</Button></section>)}</div>
 <details className="sp-review-tools"><summary>Thử nhanh mức hỗ trợ và xem phạm vi</summary><div className="sp-jumps">{[...new Set([0,2,4,6,c.practiceIndices.length-2].filter(i=>i>=0&&i<c.practiceIndices.length))].map(index=><Button secondary key={index} onClick={()=>send({type:'JUMP',index})}>Câu {index+1}</Button>)}</div><p className="fine">Lịch và số câu là cấu hình prototype để review. Nhảy mức không ghi dấu đạt.</p><p>{c.variants}</p><p className="fine">Nguồn: {c.sourceIds.join(', ')} · kho snapshot {c.poolSize} fact · {id}</p><a href={'/curriculum-review.html#'+id}>Đối chiếu nội dung biên soạn trước</a>{c.legacyPilot&&<p><a href={`/three-part.html?course=${id}&session=try&model=bar&review=ladder`}>Mở mẫu trước đã thử</a></p>}</details><ReviewPanel id={id} notes={notes} setNotes={setNotes}/>{nextLink}</main>}
 {running&&<main className={'tp-run tp-guided-run tp-grow-run lib-play'+(geo.landscape?' lp-landscape':'')+(geo.desktop?' lp-desktop':'')} style={{'--lp-key':keyH+'px','--lp-q':qFont+'px','--lp-slot':slotW+'px','--lp-q-base':geo.question+'px','--lp-slot-base':geo.slot+'px'}}><section className={'gm-shell lib-workspace'+(nearTarget?' lib-close-target':'')+(sequence&&!exam?' lib-add-sub-sequence':'')}>
 <div className="gm-top"><span className="as-top-support">{exam?`Tự làm · mốc dưới ${(q.targetMs/1000).toLocaleString('vi-VN')} giây`:s.solved?'Bạn đã hoàn thành câu đích!':taskLabel}</span><span><span className="lp-band">{exam?'':s.phase==='learn'?'Ví dụ có hướng dẫn · ':band+' · '}</span>{s.phase==='learn'?'Ví dụ':`Câu ${s.index+1}/${n}`}{exam&&!c.assessment.pending?` · Đạt ${s.examRows.filter(r=>r.qualified).length+(s.result?.qualified?1:0)}/${c.assessment.minQualified}`:''}</span></div>
 {exam?<><SpeedTiers fraction={elapsed/E.timing(data,s).budget}/><div className="timer-track">{s.result&&<span key={s.index} className={'lib-exam-pop '+(s.result.qualified?'is-good':'is-bad')} aria-hidden="true">{examPop}</span>}<div className="timer-fill" style={{width:`${Math.max(0,100-elapsed/E.timing(data,s).budget*100)}%`}}/><span className="benchmark-tick" style={{left:'40%'}}/></div></>:<div className="lp-progress" aria-hidden="true"><i style={{width:`${s.phase==='learn'?0:s.index/n*100}%`}}/></div>}
 <div className="lp-surface"><div className="gm-work-area" ref={work}>
 {!exam&&pop&&<div key={pop.id} className={'lp-voice '+(pop.kind==='level'?'is-level':pop.bad?'is-bad':'is-good')} role="status"><strong>{pop.text}</strong>{pop.detail&&<small>{pop.detail}</small>}</div>}
 {showStrip&&<RaceTrack streak={raceStreak} count={raceCount} target={raceTarget} pass={racePass} event={race} label={racePass?`Đạt ${Math.min(raceCount,raceTarget)}/${raceTarget} câu cần để qua bài`:`${Math.min(raceCount,raceTarget)}/${raceTarget} câu tự làm không cần sửa`}/>}
 <WorkGroup {...(nearTarget?{className:'lib-task-group','aria-label':'Câu đích và bước đang làm'}:{})}>
 {nearTarget&&<>{showNearTarget&&<div className="lib-near-target"><span>Đang giải</span><strong>{targetText(q.prompt)}</strong></div>}<FitBox stableKey={`${s.phase}:${s.index}:${s.expanded?1:0}:${s.direct?1:0}`} probe={ahead.length?ahead.map((x,n)=><Scene key={n} data={data} state={x}/>):null} onFit={k=>{if(k<.8&&!tightPad&&geo.key>44)setTightPad(true)}}><Scene data={data} state={s} onExplore={()=>send({type:'EXPLORE_MODEL'})}/></FitBox></>}
 {E.offerDirect(data,s)&&<button className="text-button sp-direct" onClick={()=>send({type:'DIRECT'})}>Tôi thử tính thẳng câu này</button>}
 {s.result?<div className="gm-prompt sp-exam-result"><div className="lp-question">{q.prompt}</div><div className="lp-answer-row"><AnswerSlots text={s.repair&&!s.repairDone?s.input:s.result.typed??''} count={slotCount} wrong={!s.result.correct&&!(s.repair&&!s.repairDone)||!!s.error} good={s.result.correct&&!s.repair} missing={missing} label={s.repair?'Đáp án sửa':'Đáp án đã nhập'}/></div>
  <p className="lp-result-line" role="status"><strong className={s.result.qualified?'sp-qualified':'sp-not-qualified'}>{labels[s.result.kind]}</strong> Đáp án {q.answer} · {(s.result.elapsed/1000).toFixed(2)} giây</p>
  {s.repair?<p className="lp-error" role="alert">{s.repairDone?'Đã sửa đúng. Điểm lần đầu được giữ.':s.error??'Nhập lại đáp án, không tính giờ.'}</p>:null}
  <div className="lp-actions">{!s.result.qualified&&!s.repair&&<Button secondary onClick={()=>{send({type:'REPAIR'});setHelpOpen(true)}}>Dừng lại xem cách làm</Button>}{s.repair&&<Button onClick={guard(()=>send({type:'EXAM_NEXT'}))}>{s.index===n-1?'Xem kết quả':'Câu tiếp theo'}</Button>}</div></div>
 :<div className="gm-prompt">
  {!exam&&t?.role==='select'?<div className="sp-select">{(s.index%2?[...t.options].reverse():t.options).map(o=><button key={o.id} onClick={()=>send({type:'CHOOSE',id:o.id,token:s.runId})}>{o.label}</button>)}</div>
  :choosingMultiple?<div className="lib-multiple-choices" role="group" aria-label="Chọn một tích đã tìm được">{t.options.map(o=><button key={o.id} aria-label={o.label} onClick={()=>send({type:'CHOOSE_MULTIPLE',id:o.id,token:s.runId})}><span>{q.config.b} × {o.factor}</span><strong>= {o.value}</strong></button>)}</div>
  :s.solved?<><div className="lp-question lp-solved">{q.prompt.includes('=')||q.prompt.includes('?')?'Đáp án':q.prompt} = {q.answer}</div><div className="lp-advance" aria-hidden="true"><i/></div></>
  :exam&&!s.active&&!s.paused?<><div className="lp-question">Sẵn sàng?</div><div className="lp-actions"><Button onClick={guard(()=>send({type:'BEGIN'}))}>Bắt đầu câu {s.index+1}</Button></div></>
  :exam&&s.paused?<div className="sp-pause"><h2>{s.assisted?'Đã xem cách làm':'Đang tạm dừng'}</h2><p>Câu này không tính đạt độc lập vì đã {s.assisted?'được trợ giúp':'gián đoạn'}.</p><div className="lp-actions">{s.assisted&&<Button secondary onClick={()=>setHelpOpen(true)}>Xem lại cách làm</Button>}<Button onClick={()=>{setHelpOpen(false);send({type:'BEGIN'})}}>Tiếp tục</Button></div></div>
  :<>{!exam&&prefix&&prefix.length>1&&<p className="lib-pattern-question">{prefix}</p>}<div className="lp-question">{questionText}</div><div className="lp-answer-row"><AnswerSlots text={s.input} count={slotCount} wrong={!!s.error} missing={missing} label="Đáp án đang nhập"/>{manualCheck&&<button className="lp-check" disabled={!s.input} onClick={guard(submit)}>Kiểm tra</button>}</div>{s.error&&<p className="lp-error-sr" role="alert">{s.error}</p>}</>}
 </div>}
 </WorkGroup>
 </div><div className="gm-dock">{!geo.desktop&&<Pad send={send} disabled={!canType}/>}<p className="lp-hint">{geo.desktop?'0–9 nhập · Delete xoá một số · Space xoá hết · ':''}{s.solved||s.result&&!s.repair?(s.phase==='learn'?'Xong ví dụ, đang sang phần tập…':'Đang sang câu tiếp…'):manualCheck?'Gõ xong bấm Kiểm tra hoặc Enter.':canType?'Gõ đủ số, đáp án tự chấm.':choosingMultiple||t?.role==='select'?'Chọn ở trên.':' '}</p></div></div>
 {helpOpen&&<div className="lp-sheet-backdrop" onClick={()=>setHelpOpen(false)}><section className="lp-sheet" role="dialog" aria-modal="true" aria-label="Trợ giúp" onClick={e=>e.stopPropagation()}><div className="row"><h2>Trợ giúp</h2><button className="text-button" onClick={()=>setHelpOpen(false)}>Đóng</button></div>
  {!exam&&!s.solved&&<div className="lp-sheet-actions"><Button secondary onClick={hint}>{s.hint===1?'Xem bước mẫu':'Gợi ý'}</Button>{l>0&&<Button secondary onClick={()=>{send({type:'EXPAND'});setHelpOpen(false)}}>Hiện lại từng bước</Button>}{E.microGuide(data,s).length>0&&<Button secondary onClick={()=>send({type:'MICRO'})}>Cách tính phép này</Button>}</div>}
  {!exam&&s.hint>0&&!s.solved&&<p className="sp-hint" role="status">{E.hintText(data,s)}</p>}{!exam&&s.micro&&!s.solved&&<ol className="lib-micro">{E.microGuide(data,s).map((line,i)=><li key={i}>{line}</li>)}</ol>}
  {exam&&!s.result&&!s.assisted&&<><p className="fine">Mở gợi ý thì câu này không tính đạt độc lập.</p><Button secondary onClick={hint}>Xem cách làm câu này</Button></>}
  {exam&&(s.assisted&&!s.result||s.repair)&&<ol className="lib-micro">{E.explanation(data,s).map((line,i)=><li key={i}>{line}</li>)}</ol>}
  <button className="text-button" onClick={()=>{setHelpOpen(false);setReviewOpen(true)}}>Góp ý cho bài này</button></section></div>}
 </section></main>}
 {(s.view==='learnDone'||s.view==='practiceDone')&&<main className="page tp-transition"><section className="result-hero"><span className="eyebrow">{s.view==='learnDone'?'ĐÃ HIỂU VÍ DỤ':'XONG PHẦN TẬP LÀM'}</span>{s.view==='practiceDone'&&<div className={'lp-badge is-'+badge.tier} role="img" aria-label={`Huy hiệu ${badge.name}: ${cleanCount}/${cleanTotal} câu tự làm sạch`}><div className="lp-badge-medal"><span className="lp-badge-ribbon" aria-hidden="true"/><span className="lp-badge-icon" aria-hidden="true">{badge.icon}</span></div><strong>{badge.name}</strong><span className="lp-badge-count"><b>{cleanCount}</b>/{cleanTotal} câu tự làm sạch</span><small>{badge.line}</small></div>}<h1>{s.view==='learnDone'?'Giờ tự làm thêm một chút.':'Bạn thấy cách học này thế nào?'}</h1><p>{s.view==='learnDone'?`${c.practiceIndices.length} câu tiếp theo để tập trong cùng cấu trúc, rồi tự giữ nhiều phần hơn trong đầu.`:`${s.rows.filter(r=>r.mistakes).length} câu có nhập sửa · ${s.rows.filter(r=>r.helps).length} câu có trợ giúp.`}</p>{s.view==='practiceDone'&&<p>Hai câu cuối: {s.rows.slice(-2).filter(r=>r.level===3&&!r.helps&&!r.mistakes).length}/2 tự làm không cần sửa hay giúp. Phần tập không cấp đạt bài kiểm tra.</p>}{s.view==='practiceDone'&&mastery&&<MasteryStrip m={mastery} href={masteryHref}/>}<Button onClick={()=>start(s.view==='learnDone'?'practice':'exam')}>{s.view==='learnDone'?`Tập ${c.practiceIndices.length} câu`:'Thử tự làm'}</Button><Button secondary onClick={()=>start(s.view==='learnDone'?'learn':'practice')}>Thử lại phần này</Button><button className="text-button" onClick={back}>Về lộ trình</button></section><ReviewPanel id={id} notes={notes} setNotes={setNotes}/><Button secondary onClick={onBack}>Về {catalogLabel}</Button>{nextLink}</main>}
 {s.view==='result'&&<main className="page result-page"><section className={'result-hero lp-result '+(c.assessment.pending?'is-done':qualified>=c.assessment.minQualified?'is-pass':'is-fail')}>{!c.assessment.pending&&qualified>=c.assessment.minQualified&&<PassCelebration/>}<span className="eyebrow">KẾT QUẢ BẢN THỬ</span><h1>{resultLine}</h1><div className="lp-score-wrap"><div className="score">{qualified}<span>/{c.assessment.count}</span></div><span className="lp-result-stamp" aria-hidden="true">{c.assessment.pending?'XONG':qualified>=c.assessment.minQualified?'ĐẠT':'TRƯỢT'}</span>{!c.assessment.pending&&qualified>=c.assessment.minQualified&&<span className="lp-result-confetti" aria-hidden="true">{Array.from({length:14},(_,n)=><i key={n} style={{'--a':`${n*26}deg`,'--d':`${60+n%4*14}px`,'--c':['#ffe45c','#1e8c6e','#d6362f','#439cff','#956aff'][n%5]}}/>)}</span>}</div><p>{c.assessment.pending?'Số câu đúng và kịp mốc. Ngưỡng đạt miền nhỏ chưa chốt; không cấp dấu đạt.':`Câu tự làm đúng và kịp mốc · cần ${c.assessment.minQualified} câu.`}</p>{mastery&&<MasteryStrip m={mastery} justMastered={!c.assessment.pending&&qualified>=c.assessment.minQualified&&!s.simulated} href={masteryHref}/>}<Button onClick={()=>start('exam')}>Thử lại bài tự làm</Button><Button secondary onClick={()=>start('practice')}>Quay lại tập có hỗ trợ</Button></section><section className="result-review"><h2>Xem chỗ còn vướng</h2><div className="result-tiles">{['wrong','timeout','slow'].map(kind=><button key={kind} onClick={()=>setFilter(kind)}><strong>{s.examRows.filter(r=>r.kind===kind).length}</strong><span>{labels[kind]}</span></button>)}</div><button className="text-button" onClick={()=>setFilter('all')}>Xem tất cả {c.assessment.count} câu</button>{filter&&<div className="review-list">{s.examRows.filter(r=>filter==='all'||r.kind===filter).length?s.examRows.filter(r=>filter==='all'||r.kind===filter).map((r,i)=><details key={i}><summary>{r.question.prompt} · {labels[r.kind]}</summary><p>Bạn nhập {r.typed??'chưa trả lời'}; đáp án {r.question.answer}.</p><ol>{explainAt(r.question).map((x,j)=><li key={j}>{x}</li>)}</ol></details>):<p>Không có câu trong nhóm này.</p>}</div>}</section><ReviewPanel id={id} notes={notes} setNotes={setNotes}/><Button secondary onClick={onBack}>Về {catalogLabel}</Button>{nextLink}</main>}
 </>}
 </div>;
}
export function LibraryApp({data}){
 const hash=()=>decodeURIComponent(typeof location==='undefined'?'':location.hash.slice(1));const[id,setId]=useState(hash),[search,setSearch]=useState(''),[unmastered,setUnmastered]=useState(false),[group,setGroup]=useState('all'),[status,setStatus]=useState('all'),[batch,setBatch]=useState(()=>typeof location!=='undefined'?new URLSearchParams(location.search).get('batch')??'all':'all'),[notes,setNotes]=useState(()=>read(NOTES,{}));
 useEffect(()=>{const change=()=>setId(hash());window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[]);
 useEffect(()=>{try{localStorage.setItem(NOTES,JSON.stringify(notes))}catch{}},[notes]);
 const c=data.courses.find(c=>c.id===id),scope=batchIds(batch),scopeCourses=scope?scope.map(id=>data.courses.find(c=>c.id===id)):data.courses;
 const changeBatch=value=>{setBatch(value);const url=new URL(location.href);if(value==='all')url.searchParams.delete('batch');else url.searchParams.set('batch',value);history.replaceState(null,'',url)};
 const courseIndex=scopeCourses.findIndex(c=>c.id===id),next=courseIndex>=0?scopeCourses[courseIndex+1]:null;
 const open=id=>{location.hash=id;setId(id)};const back=()=>{location.hash='';setId('')};
 function exportNotes(){const payload={version:E.VERSION,exportedAt:new Date().toISOString(),notes};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='nham-nhanh-library-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 if(c)return <CoursePlayer key={id} data={data} id={id} onBack={back} notes={notes} setNotes={setNotes} catalogLabel={scope?`${scope.length} mục đang xem`:'83 mục luyện'} nextCourse={next?{title:next.title,href:`/library.html${scope?'?batch='+batch:''}#${next.id}`}:null}/>;
 const mastery=libraryMastery(data),mastOf=Object.fromEntries(mastery.rows.map(r=>[r.id,r]));
 if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('view')==='home')return <PracticeHome data={data} mastery={mastery}/>;
 const shown=scopeCourses.filter(c=>(!unmastered||!mastOf[c.id].exam)&&(group==='all'||c.group===group)&&(status==='all'||visualReviewStatus(c.id,notes[c.id])===status)&&normalize(c.id+' '+c.title).includes(normalize(search)));
 return <div className="app lib-catalog"><header><a className="text-button" href="/">4 mẫu ban đầu</a><strong>Review toàn thư viện</strong><button className="text-button" onClick={exportNotes}>Xuất góp ý</button></header><main className="page"><div className="page-heading"><span className="eyebrow">83 MỤC · HỌC → TẬP → TỰ LÀM</span><h1><mark>Bạn muốn thử dạng nào?</mark></h1><p>Chơi thử trọn luồng, rồi ghi góp ý ngay trong từng bài.</p><a className="button secondary" href="/library.html?batch=2">Mở 10 mục batch 2</a> <a className="button" href="/library.html?view=home">Xem màn vào luyện tập</a></div><MasteryBoard m={mastery}/><div className="lib-review-overview"><span>{data.courses.filter(c=>visualReviewStatus(c.id,notes[c.id])==='approved').length}/83 đồng ý bản thử</span><span>{data.courses.filter(c=>visualReviewStatus(c.id,notes[c.id])==='changes').length} mục cần sửa</span></div><label className="lib-search">Tìm tên hoặc mã bài<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nhân 11, lũy thừa, D6…"/></label><div className="lib-filters" role="group" aria-label="Nhóm kỹ năng">{[['all','Tất cả'],...Object.entries(E.GROUPS)].map(([value,label])=><button key={value} className={group===value?'active':''} onClick={()=>setGroup(value)}>{label}</button>)}<button className={unmastered?'active':''} aria-pressed={unmastered} onClick={()=>setUnmastered(!unmastered)}>Chưa master</button></div><label className="lib-status-filter">Trạng thái<select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">Tất cả trạng thái</option>{Object.entries(feedbackLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><label className="lib-batch-filter">Bộ đang xem<select value={scope?batch:'all'} onChange={e=>changeBatch(e.target.value)}><option value="2">10 mục mới · batch 2</option><option value="1">23 mục trước · batch 1</option><option value="ready">33 mục của hai batch trước</option><option value="all">Toàn bộ 83 mục</option></select></label><p className="lib-model-scope">{batch==='2'?'Batch 2: qua chục, nhân gần 100, nhân 5/25 và các phần trăm cơ bản. Mở từng bài, góp ý rồi sang dạng tiếp theo.':'Cả 83 mục dùng câu đích gần bước đang làm và lời giải hiện dần. Đây là bản prototype chờ review từng bài.'}</p><p className="fine">{shown.length}/83 mục · Bản nháp local, chưa lên staging. Miền nhỏ có nhãn riêng.</p><div className="lib-course-grid">{shown.map(c=><button key={c.id} className="course-card" data-mastery={masteryState(mastOf[c.id])} onClick={()=>open(c.id)}><span className={'lp-card-medal is-'+masteryState(mastOf[c.id])} title={MASTERY_LABEL[masteryState(mastOf[c.id])]}>{mastOf[c.id].exam?'🏅':mastOf[c.id].practice?'✓':mastOf[c.id].learn?'•':''}<em>{MASTERY_LABEL[masteryState(mastOf[c.id])]}</em></span><div className="row"><span className="eyebrow">{c.id} · {E.GROUPS[c.group]}</span><span className={'pill'+(visualReviewStatus(c.id,notes[c.id])==='approved'?' success':'')}>{feedbackLabels[visualReviewStatus(c.id,notes[c.id])]}</span></div><span className={"lib-model-tag lib-model-tag-"+modelStatus(c)}>{MODEL_STATUS_LABELS[modelStatus(c)]}</span><div className="course-expression">{c.questions[c.learnIndex].prompt}</div><h2>{c.title}</h2><p>{reviewedIntro(c.id,c.questions[c.learnIndex])??(c.id==='C6'?addSubIntro(modelState(data,previewModelState(data,E.initial('C6')))):c.questions[c.learnIndex].intro)}</p><div className="card-footer">{c.assessment.pending?'Miền nhỏ · ngưỡng đang thử':`${c.practiceIndices.length} câu tập · ${c.assessment.count} câu tự làm`}<span>Mở bài</span></div></button>)}</div>{shown.length===0&&<p>Không có mục khớp bộ lọc. Thử tìm theo tên khác hoặc chọn tất cả.</p>}<p className="fine">Nhóm phân loại và nội dung là bản đề xuất để review. Góp ý lưu local; dùng “Xuất góp ý” để giữ bản sao. Không nối tài khoản hay đóng mục tiêu thật.</p></main></div>;
}
