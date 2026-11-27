/** @jsxImportSource ../localized */
import{libraryGeometry}from'../../components/practiceGeometry';
import{PracticeLocale}from'../localized/jsx-runtime';
import{matchesPracticeCourse}from'../localized/text';
import{practiceHidden}from'../domRuntime';
import{questionScale,questionFontSize}from'../../components/questionTypography';
import{KEYBOARD_LAYOUTS,useKeyboardLayout}from'../../keyboardLayoutStore';
import{useServerPlayer}from'./backend.jsx';
import {usePracticeAndroidBack} from '../androidBack';
import React,{useState,useEffect,useLayoutEffect,useReducer,useRef,useMemo,useContext} from 'react';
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
import{PRAISE,SOLVED,pick as pickFeedback,wrongText,examText}from'./feedback-voice.js';
import{PassCelebration,EntryCountdown,playGo}from'./celebrate.jsx';
import{modelKind,modelStatus,MODEL_STATUS_LABELS,batchIds,previewModelState,visualReviewVersion,visualReviewStatus}from'./visual-models.js';
// Audit 26/10: clearer wording for step labels that read as jargon or repeat the instruction (display only).
const STEP_COPY={'Nhớ và tự trả lời':'Nhớ kết quả (chỉnh hình để kiểm tra)','Ghép các tích thành phần':'Cộng hai tích lại','Ghép hai phần tích':'Cộng hai tích lại','Tìm ứng viên căn chính phương':'Số nào nhân chính nó ra số này?','Cộng hai phần thương':'Cộng hai kết quả chia','Kiểm tra độ chênh với mốc':'Mỗi số cách mốc bao nhiêu?','Hoàn thành ngoặc':'Tính xong trong ngoặc','Hoàn thành cụm nhân 25':'Nhân 100 để xong phần ×25','Tìm phần hơn mốc chục':'Số này hơn mốc chục bao nhiêu?','Ghép ô vuông mốc và dải bên phải':'Cộng ô vuông mốc với dải bên phải','Đưa về tích tròn':'Nhân để ra số tròn','Lấy số phần theo tử số':'Lấy đủ số phần ở tử số','Tìm một phần theo mẫu số':'Chia ra một phần theo mẫu số'};
// Huy 27/10: a test answer moves on almost at once, right or wrong; mistakes are read in the review afterwards.
const ADVANCE_MS={solved:800,qualified:250,miss:450};
const STORAGE='nham-library-review-v1:',NOTES='nham-library-feedback-v1';
const labels={qualified:'Đúng, kịp!',wrong:'Chưa đúng',slow:'Đúng nhưng chậm',timeout:'Hết thời gian',assisted:'Đã dùng gợi ý',interrupted:'Đã tạm dừng'};
const feedbackLabels={unreviewed:'Chưa review',reviewing:'Đang xem',changes:'Cần sửa',approved:'Đồng ý bản thử'};
const btn=(secondary=false)=>'button'+(secondary?' secondary':'');
const Button=({secondary=false,children,...props})=><button className={btn(secondary)} {...props}>{children}</button>;
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
// Mastery comes only from authenticated server completion; local notes never grant credit.
// Every approved course, including finite domains, uses its own assessment rule.
export function libraryMastery(data,current){
 const rows=data.courses.map(c=>{const done=data.serverCompletion?.[c.id];return {id:c.id,title:c.title,group:c.group,pending:!!c.assessment.pending,learn:!!done?.learn,practice:!!done?.practice,exam:!c.assessment.pending&&!!done?.exam}});
 const eligible=rows.filter(r=>!r.pending);
 return {rows,total:eligible.length,mastered:eligible.filter(r=>r.exam).length,practiced:eligible.filter(r=>r.practice&&!r.exam).length,started:rows.filter(r=>(r.learn||r.practice)&&!r.exam).length,pending:rows.length-eligible.length,next:eligible.find(r=>!r.exam&&r.id!==current?.id&&(r.practice||r.learn))??eligible.find(r=>!r.exam&&r.id!==current?.id)};
}
// P1 (27/10): danh mục lọc theo phép tính; gộp Căn vào Lũy thừa và Câu ghép vào Biểu thức.
const CATEGORY_MERGE={'Bình phương & lũy thừa':'Lũy thừa & căn','Căn chính phương':'Lũy thừa & căn','Biểu thức & tìm số':'Biểu thức','Câu ghép':'Biểu thức'};
const CATEGORY_ORDER=['Cộng & trừ','Nhân','Chia','% & phân số','Lũy thừa & căn','Biểu thức'];
const categoryOf=c=>CATEGORY_MERGE[c.category]??c.category;
const masteryState=r=>r.exam?'mastered':r.practice?'practiced':r.learn?'started':'new';
const MASTERY_LABEL={mastered:'Đã master',practiced:'Đã tập',started:'Đang học',new:'Chưa thử'};
function MasteryBoard({m,compact=false,openGroups=false}){
 const share=m.total?m.mastered/m.total:0,title=share>=1?'Master toàn bộ! Gáy cả thư viện đi.':m.mastered===0?'Chưa master dạng nào. Cày thôi!':share>=.5?'Hơn nửa chặng rồi, cày tiếp!':'Cày đều tay nào!';
 return <section className={'lp-mastery-board'+(compact?' is-compact':'')} aria-label={`Đã master ${m.mastered} trên ${m.total} dạng`}>
  <div className="lp-mastery-head"><span className="eyebrow">HÀNH TRÌNH MASTER</span><strong><b>{m.mastered}</b>/{m.total} dạng</strong><small>{title}</small></div>
  <div className="lp-mastery-bar" aria-hidden="true"><i className="is-mastered" style={{width:`${share*100}%`}}/><i className="is-practiced" style={{width:`${(m.total?m.practiced/m.total:0)*100}%`}}/></div>
  <div className="lp-mastery-legend"><span><i className="is-mastered"/>Đã master {m.mastered}</span><span><i className="is-practiced"/>Đã tập {m.practiced}</span><span><i/>Chưa đạt {m.total-m.mastered-m.practiced}</span></div>
  {(groups=><>{compact?<details className="lp-mastery-more" open={openGroups}><summary>Xem theo nhóm</summary>{groups}</details>:groups}</>)(<div className="lp-mastery-groups">{Object.entries(E.GROUPS).map(([g,label])=>{const rs=m.rows.filter(r=>r.group===g&&!r.pending),done=rs.filter(r=>r.exam).length;return <div key={g}><span>{label}</span><div className="lp-mastery-mini"><i style={{width:`${rs.length?done/rs.length*100:0}%`}}/></div><b>{done}/{rs.length}</b></div>})}</div>)}
  {m.pending>0&&<p className="fine">{m.pending} dạng luyện tự do chưa tính vào master.</p>}
 </section>;
}
// Practice home (Huy 26/10, replaces the per-mode goal tabs of the earlier concept): the selector's directions
// appear directly, each form once with small tags for the modes it serves (a form can carry two), plus mastery.
// Directions and reasons are supplied by the authenticated staging selectors; no sample rows are used.
export const HOME_MODES={blitz:'Cháy Não',sprint:'Nước Rút',zen:'Leo Tháp'};
function PracticeHome({data,mastery,onCatalog,onExit}){
 const directions=data.serverDirections??[];
 const mastOf=Object.fromEntries(mastery.rows.map(r=>[r.id,r]));
 return <div className="app lp-home"><header><a className="lp-home-back" href="#" onClick={e=>{e.preventDefault();onExit()}} aria-label="Quay lại trò chơi">←</a><strong>Luyện tập</strong><button className="text-button" onClick={onCatalog}>Tất cả dạng</button></header>
  <main className="page lp-home-page">
   <div className="lp-home-title"><span className="lp-home-mascot" aria-hidden="true">🧠</span><h1><mark>Luyện tập đê</mark></h1><p>{directions.length?`${directions.length} hướng nên luyện, chọn từ các ván gần đây. Tag cho biết dạng giúp chế độ nào.`:'Gợi ý được cập nhật từ các ván chơi gần đây của bạn.'}</p></div>
   <aside className="lp-home-side"><MasteryBoard m={mastery} compact openGroups={typeof window!=='undefined'&&window.innerWidth>=900}/></aside>
   {!directions.length&&<section className="lp-home-card"><h2>{data.serverUnavailable?.length?'Đang cập nhật hướng luyện phù hợp':'Chưa có hướng cần luyện lúc này'}</h2><p>{data.serverUnavailable?.length?'Một số gợi ý chưa có dạng tương ứng. Bạn có thể tự chọn trong thư viện.':'Chơi thêm để cập nhật gợi ý, hoặc tự chọn dạng muốn luyện.'}</p><button className="button" onClick={onCatalog}>Tự chọn dạng luyện</button></section>}<ol className="lp-home-list">{directions.map((x,i)=>{const c=data.courses.find(c=>c.id===x.id),r=mastOf[x.id];return <li key={x.id} data-measure-course={x.id} data-measure-position={i} data-measure-origin="guided" className={'lp-home-card'+(i===0?' is-top':'')} style={{'--i':i}}>
    <div className="lp-home-body">
     <div className="lp-home-tags">{i===0&&directions.length>1&&<span className="lp-home-flag">Ưu tiên nhất</span>}{x.modes.map(m=><span key={m} className={'lp-mode-tag is-'+m}>{HOME_MODES[m]}</span>)}{r?.exam&&<span className="lp-home-medal">🏅 Đã master</span>}</div>
     <span className="lp-home-skill">{x.skill}</span>
     <strong className="lp-home-expr">{x.expression} = ?</strong>
     <p>{/[.!?…]$/.test(x.reason??'')?x.reason:(x.reason??'')+'.'}</p>
     {x.speed&&<b className="lp-home-speed">{x.speed[0]} → {x.speed[1]} giây/câu</b>}
    </div>
    <a className={'button lp-home-cta'+(i===0?'':' secondary')} href={'#'+x.id} onClick={()=>{data.serverMeter?.event('select',{course:x.id,origin:'guided',position:i});data.serverChooseGoal(x)}} aria-label={'Luyện '+(c?.title??x.skill)}>Luyện ngay →</a>
   </li>})}</ol>
   <button className="text-button lp-home-more" onClick={onCatalog}>Luyện dạng khác →</button>
   {data.serverPlay&&<button className="button secondary" onClick={data.serverPlay}>Quay lại chơi {HOME_MODES[data.serverReturnMode]}</button>}
   <p className="fine lp-home-note">Gợi ý đến từ các ván chơi thật của bạn. Hành trình master đọc tiến độ đã lưu trên server.</p>
  </main></div>;
}
function MasteryStrip({m,justMastered,href,onOpen,primary=false}){
 return <div className={'lp-mastery-strip'+(justMastered?' is-new':'')}>
  {justMastered&&<span className="lp-mastery-plus">Dạng này đã master! 🏅</span>}
  <div className="lp-mastery-strip-row"><span>Master <b>{m.mastered}</b>/{m.total} dạng</span><div className="lp-mastery-bar" aria-hidden="true"><i className="is-mastered" style={{width:`${m.total?m.mastered/m.total*100:0}%`}}/></div></div>
  {m.next&&href&&<a className={'button lp-mastery-next'+(primary?'':' secondary')} href={href(m.next.id)} onClick={()=>onOpen?.(m.next.id)}>{primary?'Sang dạng tiếp theo':'Dạng chưa master tiếp theo'}: {m.next.title} →</a>}
 </div>;
}
// Cùng thứ tự phím với NumPad của game: theo setting bàn phím 789/123 người chơi đã chọn.
function Pad({send,disabled}){const layout=useKeyboardLayout();return <div className="keypad" aria-label="Bàn phím số">{KEYBOARD_LAYOUTS[layout].rows.flat().map(k=><button key={k} className={k.length>1?'action-key':''} disabled={disabled} onMouseDown={e=>e.preventDefault()} aria-label={k==='clear'?'Xoá hết':k==='del'?'Xoá một số':k} onClick={()=>send({type:'KEY',key:k})}>{k==='clear'?'Xoá':k==='del'?'⌫':k}</button>)}</div>}
// Game geometry (soloPlayLayout/questionTypography/NumPad/QuestionBoard): keys clamp(44,64,(h−340)/4),
// question 64/48/38 by free height, answer slots 48 (34 below 640px), desktop has no on-screen pad and scale 1.6/1.9.
function useGameGeometry(){
 // App truyền vùng home indicator qua --app-bottom; trừ ra để màn chơi giữ đúng bố cục như khi tài liệu dừng trên vạch home.
 const read=()=>typeof window==='undefined'?{w:390,h:844,fine:false}:{w:window.innerWidth,windowH:window.innerHeight,h:window.innerHeight-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--app-bottom'))||0),fine:!!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches};
 const[v,setV]=useState(read);
 useEffect(()=>{const on=()=>setV(read());window.addEventListener('resize',on);return()=>window.removeEventListener('resize',on)},[]);
 return libraryGeometry(v);
}
// The model must fit the space left above the operation (no scrolling). Order agreed with Huy:
// density 1 = tighter spacing inside components, 2 = smaller secondary type (numbers stay readable),
// 3 = collapse work that is already finished; only then a uniform scale as the last resort.
const DENSITY_LEVELS=3;
function FitBox({children,onFit,probe,stableKey,maxScale=1,hug=false,tablet=false}){
 const outer=useRef(null),inner=useRef(null),sizer=useRef(null),locked=useRef({key:null,level:0,k:maxScale});
 // hug (desktop): the box takes the room its parent leaves beside the operation, then shrinks to the fitted model,
  // so model and operation sit together in the middle of the screen instead of the model floating in a tall band.
  const room=o=>{if(!hug)return o.clientHeight;const p=o.parentElement,cs=getComputedStyle(p);const n=v=>parseFloat(v)||0;let used=n(cs.paddingTop)+n(cs.paddingBottom)+n(cs.rowGap)*Math.max(0,p.children.length-1);for(const c of p.children){if(c===o)continue;const st=getComputedStyle(c);if(st.position==='absolute'||st.display==='none')continue;used+=c.offsetHeight+n(st.marginTop)+n(st.marginBottom)}return Math.floor(p.clientHeight-used)};
 const fit=(commit=false)=>{const o=outer.current,i=inner.current;if(!o||!i)return;const H=room(o);if(H<40)return;const nodes=[i,...(sizer.current?sizer.current.children:[])];
  nodes.forEach(n=>{n.style.transform='';if(tablet)n.style.width=(o.clientWidth/maxScale)+'px';n.style.setProperty('--fit-h',H+'px');n.style.setProperty('--fit-w',o.clientWidth+'px')});
  // Measure the current model and (hidden) the same question once finished, so the size is chosen for the
  // fullest state from the first step: the box does not shrink step after step (Huy 26/10).
  const h=()=>Math.max(...nodes.map(n=>n.offsetHeight)),w=()=>Math.max(...nodes.map(n=>n.scrollWidth));
  // A lock holds for one question at one available size; if the space itself changes (keypad bounded,
  // rotation) it is recomputed. Model content never changes the space, so steps cannot shrink the box.
  const lock=locked.current.key===stableKey&&locked.current.h===H&&locked.current.w===o.clientWidth?locked.current:{key:stableKey,level:0,k:maxScale};
  const fits=()=>h()<=H&&w()<=o.clientWidth+1;let level=lock.level;
  for(;level<(tablet?2:DENSITY_LEVELS);level++){nodes.forEach(n=>n.dataset.density=String(level));if(fits())break}
  if(level===(tablet?2:DENSITY_LEVELS))nodes.forEach(n=>n.dataset.density=String(level));
  // Desktop may enlarge a phone-sized model up to maxScale; it never enlarges past the space available.
  const k=Math.min(lock.k,maxScale,H/Math.max(1,h()),o.clientWidth/Math.max(1,w()));
  // The lock is taken only from a settled frame, never from the first measurement while the page is still laying out.
  if(commit)locked.current={key:stableKey,h:H,w:o.clientWidth,level:Math.min(level,DENSITY_LEVELS),k};
  i.style.transform=Math.abs(k-1)>.001?`scale(${k})`:'';if(hug){o.style.flex='0 0 auto';o.style.height=Math.ceil(Math.min(H,h()*k))+'px'}else if(o.style.height){o.style.flex='';o.style.height=''}i.dataset.fit=k.toFixed(3);};
 // Decide on the bounded pad only from a settled layout, not the first transient measurement.
 const settle=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{fit(true);const k=Number(inner.current?.dataset.fit);if(k)onFit?.(k)}));
 useIso(()=>fit());
 // Probes (steps ahead) arrive after mount and change per question: settle again then.
 useEffect(()=>{settle()},[stableKey,Array.isArray(probe)?probe.length:probe?1:0]);
 useEffect(()=>{settle();if(typeof ResizeObserver==='undefined')return;const ro=new ResizeObserver(()=>{fit();settle()});ro.observe(outer.current);
  // Only a real viewport change may enlarge the model again within a question.
  const unlock=()=>{locked.current={key:null,level:0,k:maxScale}};window.addEventListener('resize',unlock);return()=>{ro.disconnect();window.removeEventListener('resize',unlock)}},[maxScale,tablet,hug]);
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
export function CoursePlayer({data,id,onBack,notes,setNotes,startingState,persist=true,catalogLabel='Các dạng',nextCourse}){
 const[s,send,syncBusy,returnToGame]=useServerPlayer(data,id);
 const[elapsed,setElapsed]=useState(0),[reviewOpen,setReviewOpen]=useState(false),[filter,setFilter]=useState(null);const clock=useRef({base:0,start:0}),work=useRef(null);
 const c=E.course(data,s),q=E.question(data,s),t=E.task(data,s),l=E.level(data,s),exam=s.phase==='exam',running=s.view==='run',n=E.count(data,s),intro=c.questions[c.learnIndex];
 const nearTarget=!exam,showNearTarget=nearTarget&&l<3&&!s.solved&&t?.expression!==q.prompt,WorkGroup=nearTarget?'section':React.Fragment;
 const sequence=usesStepSequence(id)||usesReviewedLayout(id),bridge=usesBridgeSequence(id),sequenceModel=usesStepSequence(id)&&!exam&&l<3?modelState(data,s):null;
 const bridgeContext=bridge?progressiveState(data,s):null;
 const rawTaskLabel=['M5-25','M5-5'].includes(id)?scale25TaskLabel(progressiveState(data,s)):id==='C12-chain'?chainTaskLabel(progressiveState(data,s)):bridge&&sequenceModel?bridgeTaskLabel(bridgeContext):sequenceModel?addSubTaskLabel({task:t},sequenceModel):t?.label;
 const taskLabel=STEP_COPY[rawTaskLabel]??rawTaskLabel;
 const introState=usesStepSequence(id)?previewModelState(data,s):null,introCopy=reviewedIntro(id,intro)??(bridge?bridgeIntro(bridgeContext):usesStepSequence(id)?addSubIntro(modelState(data,introState)):intro.intro);
 const choosingMultiple=!exam&&t?.role==='multiple'&&Boolean(t.options);
 const canType=!syncBusy&&running&&!s.solved&&!s.paused&&(exam?s.repair&&!s.repairDone||s.active&&!s.result:t?.role!=='select'&&!choosingMultiple);
 const now=()=>s.active?clock.current.base+Math.max(0,performance.now()-clock.current.start):s.elapsed;
 // While an error is shown the input still holds the rejected digits; a second Enter/tap must not count another mistake.
 const submit=()=>{if(canType&&s.input&&!s.error)send({type:'SUBMIT',elapsed:now(),token:s.runId})};
 const back=()=>send({type:'PREP',elapsed:now()});
 const start=phase=>{setFilter(null);send({type:'START',phase})};
 // Player state and completion are persisted by the authenticated server; browser notes stay separate.
 useEffect(()=>{work.current?.scrollTo({top:0,behavior:'instant'})},[s.index,s.runId,s.view]);
 useStepMotion({data,s,work});

 // Huy 27/10: the bar looked like ~10fps. It is painted every frame straight into a CSS variable (transform,
 // no React render); React only re-renders when the speed tier changes. A slow interval backs up TIMEOUT
 // when frames pause (hidden tab).
 const runRoot=useRef(null),tierOf=f=>f<.35?2:f<.6?1:0;
 useLayoutEffect(()=>{if(running&&exam&&!s.active)runRoot.current?.style.setProperty('--lp-left',String(Math.max(0,1-s.elapsed/E.timing(data,s).budget)))},[running,exam,s.active,s.index,s.elapsed]);
 useEffect(()=>{if(!running||!exam||!s.active)return;clock.current={base:s.elapsed,start:performance.now()};setElapsed(s.elapsed);
  const budget=E.timing(data,s).budget,ms=()=>clock.current.base+performance.now()-clock.current.start;let raf=0,tier=tierOf(s.elapsed/budget);
  const frame=()=>{const t=ms();runRoot.current?.style.setProperty('--lp-left',String(Math.max(0,1-t/budget)));const next=tierOf(t/budget);if(next!==tier){tier=next;setElapsed(t)}
   if(t>=budget){setElapsed(t);send({type:'TIMEOUT'});return}raf=requestAnimationFrame(frame)};
  raf=requestAnimationFrame(frame);const backup=setInterval(()=>{if(ms()>=budget)send({type:'TIMEOUT'})},250);
  return()=>{cancelAnimationFrame(raf);clearInterval(backup)}},[running,exam,s.active,s.index]);
 useEffect(()=>{if(!s.active)setElapsed(s.elapsed)},[s.active,s.index]);
 useEffect(()=>{const hide=()=>{if(practiceHidden())send({type:'PAUSE',elapsed:now()})};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide)},[s.active]);
 useEffect(()=>{const key=e=>{if(reviewOpen||!canType||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.matches('input,textarea,select')||e.key==='Enter'&&e.target.closest('button'))return;if(/^\d$/.test(e.key)){e.preventDefault();send({type:'KEY',key:e.key})}else if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();send({type:'KEY',key:'del'})}else if(e.key===' '&&!e.target.closest('button')){e.preventDefault();send({type:'KEY',key:'clear'})}else if(e.key==='Enter'){e.preventDefault();submit()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[s,canType,reviewOpen]);
 const guard=useArmedAction(`${s.phase}:${s.index}:${s.result?'result':s.solved?'solved':exam&&!s.active&&!s.paused?'begin':'entry'}`);
 const hint=()=>send({type:'HINT',elapsed:now()});
 const geo=useGameGeometry(),[helpOpen,setHelpOpen]=useState(false);
 useEffect(()=>{data.serverMeter?.update({course:id,page:s.view,phase:s.phase,index:s.index,running:s.view==='run',paused:s.paused||syncBusy,help:helpOpen});},[id,s.view,s.phase,s.index,s.paused,syncBusy,helpOpen]);
 useEffect(()=>{if(helpOpen)data.serverMeter?.event('help_open');return()=>{if(helpOpen)data.serverMeter?.event('help_close')};},[helpOpen]);
 // "Kết thúc" asks once more; the question disarms it after a few seconds.
 const[finishArmed,setFinishArmed]=useState(false);useEffect(()=>{if(!finishArmed)return;const timer=setTimeout(()=>setFinishArmed(false),3000);return()=>clearTimeout(timer)},[finishArmed]);useEffect(()=>setFinishArmed(false),[s.view,s.phase]);
 // Game bounded pad (PlaySurface minimumBoardHeight): once a model would shrink too far, keys drop toward 44px for the rest of this lesson.
 const[tightPad,setTightPad]=useState(false),keyH=!geo.tablet&&tightPad?44:geo.key;
 const[mounted,setMounted]=useState(false);useEffect(()=>setMounted(true),[]);
 // Hidden sizing copies of the steps still ahead in this question (visual measurement only, never shown or credited):
 // the box is sized for the tallest of them from the start, so it does not shrink step after step.
 const ahead=useMemo(()=>{if(!mounted||s.view!=='run'||s.phase==='exam')return [];const list=[];let x=s;for(let i=0;i<40;i++){const tk=E.task(data,x);if(!tk)break;const o=tk.options?.find(o=>o.valid);x=tk.role==='select'?E.reduce(data,x,{type:'CHOOSE',id:o?.id,token:x.runId}):tk.role==='multiple'&&tk.options?E.reduce(data,x,{type:'CHOOSE_MULTIPLE',id:o?.id,token:x.runId}):E.reduce(data,x,{type:'SUBMIT',answer:tk.value});if(x.error||x.solved)break;list.push(x)}return list},[mounted,s.view,s.phase,s.index,s.expanded,s.direct]);
 const[race,setRace]=useState({key:0,kind:'idle'}),racePrev=useRef(null);
 // Huy 26/10: a finished question moves on by itself in every form; the praise pop and the completed
 // model stay on screen for a beat. A missed exam answer stays a little longer so the correct answer is read.
 useEffect(()=>{if(!running||helpOpen||reviewOpen)return;let timer;
  if(s.solved&&!exam)timer=setTimeout(()=>send({type:'NEXT'}),ADVANCE_MS.solved);
  else if(exam&&s.result&&!s.repair&&!finishArmed)timer=setTimeout(()=>send({type:'EXAM_NEXT'}),s.result.qualified?ADVANCE_MS.qualified:ADVANCE_MS.miss);
  return()=>clearTimeout(timer)},[running,exam,s.solved,s.result,s.repair,s.index,s.phase,helpOpen,reviewOpen,finishArmed]);
 // After the first question of a test the next one starts straight away, like Nước Rút (never while hidden or paused).
 // Huy 27/10: no ready button at all — a test always runs on by itself. It waits only while the page is hidden,
 // help is open or the connection is recovering, and continues by itself once that clears.
 const[visible,setVisible]=useState(()=>typeof document==='undefined'||!practiceHidden());
 useEffect(()=>{const v=()=>setVisible(!practiceHidden());document.addEventListener('visibilitychange',v);return()=>document.removeEventListener('visibilitychange',v)},[]);
 useEffect(()=>{if(running&&exam&&s.index>0&&!s.active&&!s.paused&&!s.result&&!helpOpen&&!reviewOpen&&visible&&!syncBusy)send({type:'BEGIN'})},[running,exam,s.index,s.active,s.paused,s.result,s.interrupted,helpOpen,reviewOpen,visible,syncBusy]);
 // Like the game modes: entering a test counts 3-2-1 and starts by itself (no ready button).
 const[count,setCount]=useState(0),countReady=running&&exam&&!s.active&&!s.result&&(s.index===0||s.paused)&&!helpOpen&&!reviewOpen&&visible&&!syncBusy;
 useEffect(()=>{if(!countReady){setCount(0);return}let n=3;setCount(n);const timer=setInterval(()=>{n--;if(n>0){setCount(n);return}clearInterval(timer);setCount(0);if(practiceHidden())return;playGo();send({type:'BEGIN'})},1000);return()=>clearInterval(timer)},[countReady,s.runId]);
 usePracticeAndroidBack(()=>{if(helpOpen)setHelpOpen(false);else if(reviewOpen)setReviewOpen(false);else if(finishArmed)setFinishArmed(false);else if(s.view==='prep')onBack();else back();},true,10);
 const openHelp=()=>{if(s.active)send({type:'PAUSE',elapsed:now()});setHelpOpen(true)};
 // Like Nước Rút: a single exact answer is graded as soon as all its digits are typed. A free choice
 // (any valid multiple) has no fixed length and keeps the explicit check.
 const exact=!exam&&t&&!['select','multiple'].includes(t.role)&&!choosingMultiple&&Number.isFinite(t.value);
 const slotCount=E.answerDigits(q,t,exam);
 const autoLen=!canType?0:exam?String(q.answer).length:exact?slotCount:0,manualCheck=canType&&!autoLen;
 useEffect(()=>{if(autoLen&&s.input.length>=autoLen&&!s.error)submit()},[s.input,autoLen,s.error]);
 // Pop voice: praise on an accepted step, DỐT / THẾ MÀ VẪN SAI / KÉM / NGU for repeated misses on the same step.
 const[pop,setPop]=useState(null),voice=useRef({prev:null,task:null,wrong:0});
 useIso(()=>{const v=voice.current,b=v.prev;v.prev=s;if(b&&running&&s.phase==='practice'&&b.phase==='practice'&&b.view==='run'&&s.index!==b.index&&E.level(data,s)>E.level(data,b))setPop({id:9e6+s.index,kind:'level',text:'Lên mức! Bớt hỗ trợ',detail:band});
  if(!b||!running||exam||b.view!=='run'||b.index!==s.index||b.phase!==s.phase){v.task=null;v.wrong=0;return}
  if(s.mistakes>b.mistakes){if(v.task!==(t?.id??null)){v.task=t?.id??null;v.wrong=0}v.wrong++;setPop({id:s.runId*1000+s.mistakes,bad:true,text:wrongText(v.wrong),detail:t?.role==='multiple'?s.error:(/\?$/.test(taskLabel??'')?taskLabel:'Làm lại: '+(taskLabel??'').toLowerCase())});}
  else if(s.runId!==b.runId&&Object.keys(s.values).some(k=>!Object.hasOwn(b.values,k))){v.task=null;v.wrong=0;setPop({id:s.runId*1000,bad:false,text:s.solved?pickFeedback(SOLVED,s.runId+s.index):pickFeedback(PRAISE,s.runId*7+s.index)});}
 });
 useEffect(()=>{if(!pop)return;const timer=setTimeout(()=>setPop(null),pop.kind==='level'?1800:pop.bad?1600:850);return()=>clearTimeout(timer)},[pop]);
 let examStreak=0;if(s.result?.kind==='wrong'){examStreak=1;for(let i=s.examRows.length-1;i>=0&&s.examRows[i].kind==='wrong';i--)examStreak++;}
 const examPop=s.result?examText(s.result.kind,examStreak,s.index):'';
 const qualified=s.examRows.filter(r=>r.qualified).length;
 const band=c.group==='recall'&&!DETAILED_IDS.includes(id)?(l===0?'Còn gợi nhớ':'Tự nhớ kết quả'):(['Có đủ từng bước','Tự làm thêm một phần','Nhẩm trong cấu trúc','Tự làm cả câu'][l]);
 const prefix=t?.role==='root-candidate'?'n':t?.expression?.includes('□')?(id==='C1'?'Lấy mấy chấm vàng để làm đầy 10?':/\?$/.test(t.label??'')?t.label:'Số còn thiếu là bao nhiêu?'):t?.expression?.includes('k + 1')?'k':null;
 const eq=prefix?prefix:E.format(t?.expression??'',s.values);
 // Desktop plays inside the 960px board with 48px side padding, not the whole window.
 // Desktop: centre column of the 3-column board (sides 240 + gaps 32, board max 1320).
 const doneSteps=(()=>{if(exam)return [];try{return E.program(data,s).filter(x=>!x.automatic&&x.expression&&Object.hasOwn(s.values,x.id)).map(x=>({id:x.id,label:STEP_COPY[x.label]??x.label,line:x.role==='multiple'&&q.config?.b?`${q.config.b} × ${s.values[x.id]/q.config.b} = ${s.values[x.id]}`:/[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F\u1E00-\u1EFF]/.test(E.format(x.expression,s.values))?String(s.values[x.id]):E.solutionLine(x,s.values)}))}catch{return []}})();
 const deskCenter=Math.min(geo.width-48,1320)-544,hasModel=nearTarget&&l<3;
 const avail=Math.max(160,(geo.desktop?deskCenter+48:Math.min(geo.column,geo.landscape?geo.width*.58:geo.column))-34-48);
 const questionText=exam?(!s.active&&!s.paused&&!s.result?'':q.prompt):prefix?E.format(t.expression,s.values).replaceAll('□','…'):eq;
 const emOf=t=>t.replace(/ /g,'').length*.6+(t.split(' ').length-1)*.3;
 // Mobile review 10: the operation keeps one size for the whole question, set by its longest step, so it never
 // jumps between steps. Steps written in words (e.g. "Một bội của …") are excluded.
 const stepEms=(()=>{if(exam)return [];try{const nodes=E.program(data,s),vals=Object.fromEntries(nodes.map(x=>[x.id,x.value]));return nodes.filter(x=>x.expression&&!/[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F\u1E00-\u1EFF]/.test(x.expression.replace(/\{\w+\}/g,''))).map(x=>emOf(E.format(x.expression,{...vals,...s.values}).replaceAll('□','…')))}catch{return []}})();
 const qEm=Math.max(emOf(questionText),...stepEms);
 const fitFont=text=>Math.min(geo.question*(geo.desktop&&nearTarget&&l<3?1.6/geo.scale:1),avail*.96/Math.max(1,text.replace(/ /g,'').length*.6+(text.split(' ').length-1)*.3));
 // With a model on screen desktop uses the game's 1.6 scale, leaving room for the model; without one it keeps 1.9.
 const deskK=geo.desktop&&hasModel?1.6/geo.scale:1,qBase=geo.question*deskK,slotBase=geo.slot*deskK;
 const tabletFit=1;
 const qFont=Math.min(qBase*tabletFit,avail*.96/Math.max(1,qEm)),slotW=Math.max(22,Math.min(slotBase*tabletFit,avail*.96/(slotCount+.9)-6));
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
 const passNow=!s.endedEarly&&qualified>=c.assessment.minQualified;
 const missing18=c.assessment.pending?0:Math.max(s.endedEarly?1:0,c.assessment.minQualified-qualified);
 const resultLine=s.endedEarly?`Kết thúc sớm sau ${s.examRows.length}/${c.assessment.count} câu.`:c.assessment.pending?'Xong bài ngắn rồi đấy.':!missing18?'Gáy được rồi đấy!':missing18<=2?`Suýt! Thiếu đúng ${missing18} câu.`:missing18<=5?`Gáy hơi sớm. Thiếu ${missing18} câu.`:`Còn non lắm, thiếu ${missing18} câu.`;
 // Practice summary badge (game speed-tier names) by the share of questions done cleanly (no fix, no help).
 const cleanCount=s.rows.filter(r=>!r.mistakes&&!r.helps).length,cleanTotal=Math.max(1,s.rows.length),cleanShare=cleanCount/cleanTotal;
 const badge=cleanShare>=1?{tier:'gold',name:'Thần đồng',icon:'🧠',line:'Tự làm sạch cả bộ. Gáy được rồi đấy!'}:cleanShare>=.75?{tier:'silver',name:'Học sinh cấp 3',icon:'🎓',line:'Ngon, chỉ vấp vài câu.'}:cleanShare>=.5?{tier:'bronze',name:'Học sinh cấp 2',icon:'📘',line:'Cũng được đấy, tập thêm cho sạch.'}:{tier:'ngu',name:'NGU',icon:'🐢',line:'Còn vấp nhiều lắm, tập lại phát nữa đi.'};
 const mastery=s.view==='practiceDone'||s.view==='result'?libraryMastery(data,{id,completion:s.completion[id]}):null;
 const masteryHref=nid=>`#${nid}`;
 const targetText=prompt=>prompt.includes('?')||prompt.includes('=')?prompt:prompt+' = ?';
 function explainAt(qrow){const i=c.questions.findIndex(x=>x.factKey===qrow.factKey);const alt={...s,phase:'learn',values:{},expanded:true};const fake={...data,courses:data.courses.map(x=>x.id===id?{...x,learnIndex:i}:x)};return E.explanation(fake,alt)}
 const done=s.completion[id]??{},recommended=!done.learn?'learn':!done.practice?'practice':!done.exam?'exam':'practice';
 // Phương án B (Huy chốt 29/10): ba bước là một lộ trình; nút ghim đáy luôn là bước tiếp theo và ghi rõ tên bước,
 // bước khác vào bằng link "Làm lại"/"Làm thử" ngay trên thẻ. Vẫn giữ một nút chính như P1; không đổi bước nào được bắt đầu.
 const current=s.hasSession?s.phase:recommended,currentIndex=['learn','practice','exam'].indexOf(current);
 const phaseAction=phase=>phase==='learn'?'Cùng làm một câu':phase==='practice'?`Tập ${c.practiceIndices.length} câu`:'Thử tự làm';
 const nextLink=null;
 const assessText=c.assessment.pending?`${c.assessment.count} câu · luyện tự do, chưa tính master`:`${c.assessment.count} câu · cần ${c.assessment.minQualified} câu đạt`;
 return <div className={'app tp-app tp-grow-app sp-app lib-player'+(geo.tablet?' lp-tablet-player':'')+(sequence?' lib-sequence-player':'')}><header><button onClick={s.view==='prep'?onBack:back} aria-label={s.view==='prep'?(catalogLabel==='Luyện tập'?'Về luyện tập':'Về các dạng luyện'):undefined} className={'text-button'+(running?' lp-exit':'')+(s.view==='prep'?' lp-back-arrow':'')}>{s.view==='prep'?'←':running?'← Thoát':'Về lộ trình'}</button><strong>{s.view==='prep'?'Chuẩn bị':c.title}</strong>{running?<span className="lp-header-actions">{exam&&<button className={'text-button lp-finish'+(finishArmed?' is-armed':'')} onClick={()=>{if(finishArmed){setFinishArmed(false);send({type:'FINISH'})}else setFinishArmed(true)}}>{finishArmed?'Chắc chắn kết thúc?':'Kết thúc'}</button>}{!finishArmed&&<button className="text-button" onClick={openHelp}>Trợ giúp</button>}</span>:<span className="lp-header-spacer" aria-hidden="true"/>}</header>{count>0&&<EntryCountdown value={count}/>}
 {<>
 {s.view==='prep'&&<main className="page tp-prep"><div className="page-heading"><span className="eyebrow">{id} · {E.GROUPS[c.group]}</span><h1><mark>{c.title}</mark></h1></div><section className="sp-overview"><h2>{targetText(intro.prompt)}</h2><p>{introCopy}</p>{modelKind(id)?<><VisualModel data={data} state={previewModelState(data,s)} preview/><details className="lib-model-reference"><summary>Xem các phép tính trong ví dụ</summary>{id==='C12-chain'?<ChainExplanation c={progressiveState(data,introState,true)}/>:<ol className="lib-intro-steps">{explainAt(intro).map((line,i)=><li key={i}>{line}</li>)}</ol>}</details></>:<ol className="lib-intro-steps">{explainAt(intro).map((line,i)=><li key={i}>{line}</li>)}</ol>}</section>
 {c.assessment.pending&&<p className="lib-draft-note">Dạng luyện tự do: tự làm {c.assessment.count} câu để theo dõi tiến bộ, chưa tính master.</p>}
 <ol className="tp-route lp-steps" aria-label="Lộ trình ba bước">{[['learn','Hiểu cách làm','Một ví dụ tự điền, có hướng dẫn.'],['practice','Tập làm',`${c.practiceIndices.length} câu không tính giờ. ${c.group==='recall'?'Gợi nhớ trước, rồi tự nhớ lại.':'Bớt hỗ trợ từng lớp, kết thúc bằng tính thẳng.'}`],['exam','Tự làm',assessText]].map(([phase,title,description],i)=>{const passed=!!s.completion[id]?.[phase],isCurrent=phase===current;return <li key={phase} aria-current={isCurrent?'step':undefined} className={'lp-step'+(isCurrent?' is-current':'')+(passed?' is-passed':'')}><div className="row"><h2><span className="lp-step-mark" aria-hidden="true">{passed&&!isCurrent?'✓':i+1}</span>{title}</h2>{isCurrent?<span className="pill lp-step-now">{s.hasSession?'Đang làm':'Tới lượt'}</span>:passed&&<span className="pill success">{phase==='exam'?'Đã đạt':'Đã hoàn thành'}</span>}</div><p>{description}</p>{phase==='exam'&&<p className="fine">Có dùng trợ giúp hoặc tạm dừng thì câu đó không tính đạt.</p>}{!isCurrent&&<button type="button" className="text-button lp-step-link" data-phase={phase} onClick={()=>start(phase)}>{passed?'Làm lại':'Làm thử'} →</button>}</li>})}</ol>
 <div className="lp-prep-cta">{s.hasSession?<Button onClick={()=>send({type:'RESUME_RUN'})}>Tiếp tục {s.phase==='learn'?'ví dụ':`câu ${s.index+1}/${n}`}</Button>:<Button onClick={()=>start(current)}>{`Bước ${currentIndex+1} · ${phaseAction(current)}`}</Button>}</div>
 {nextLink}</main>}
 {running&&<main ref={runRoot} className={'tp-run tp-guided-run tp-grow-run lib-play'+(geo.landscape?' lp-landscape':'')+(geo.desktop?' lp-desktop':'')+(geo.tablet?' lp-tablet':'')+(!geo.desktop&&doneSteps.length>0?' lp-has-chips':'')} style={{'--lp-key':keyH+'px','--lp-q':qFont+'px','--lp-slot':slotW+'px','--lp-q-base':geo.question+'px','--lp-slot-base':geo.slot+'px',...(geo.tablet?{'--lp-k':geo.k,'--lp-guide':geo.budget.guide+'px','--lp-qa':geo.budget.qa+'px','--lp-digit':geo.budget.digit+'px','--lp-pad':geo.budget.pad+'px'}:{})}}><section className={'gm-shell lib-workspace'+(nearTarget?' lib-close-target':'')+(sequence&&!exam?' lib-add-sub-sequence':'')}>
 {!geo.desktop&&<><div className="gm-top"><span className="as-top-support">{exam?`Tự làm · mốc dưới ${(q.targetMs/1000).toLocaleString('vi-VN')} giây`:s.solved?'Bạn đã hoàn thành câu đích!':taskLabel}</span><span><span className="lp-band">{exam?'':s.phase==='learn'?'Ví dụ có hướng dẫn · ':band+' · '}</span>{s.phase==='learn'?'Ví dụ':`Câu ${s.index+1}/${n}`}{exam&&!c.assessment.pending?` · Đạt ${s.examRows.filter(r=>r.qualified).length+(s.result?.qualified?1:0)}/${c.assessment.minQualified}`:''}</span></div>
 {exam?<><SpeedTiers fraction={elapsed/E.timing(data,s).budget}/><div className="timer-track">{s.result&&<span key={s.index} className={'lib-exam-pop '+(s.result.qualified?'is-good':'is-bad')} aria-hidden="true">{examPop}</span>}<div className="timer-fill"/><span className="benchmark-tick" style={{left:'40%'}}/></div></>:<div className="lp-progress" aria-hidden="true"><i style={{width:`${s.phase==='learn'?0:s.index/n*100}%`}}/></div>}</>}
 {geo.desktop&&<aside className="lp-side lp-side-left" aria-label="Tiến độ">
  <div className="lp-side-head"><span className="lp-side-label">{exam?'Tự làm':s.phase==='learn'?'Ví dụ có hướng dẫn':'Tập làm'}</span><strong className="lp-side-primary">{s.phase==='learn'?'Ví dụ':<>{s.index+1}<small>/{n}</small></>}</strong><span className="lp-side-sub">{exam?`Mốc dưới ${(q.targetMs/1000).toLocaleString('vi-VN')} giây mỗi câu`:s.phase==='learn'?'Làm cùng hướng dẫn':band}</span></div>
  {exam?<><SpeedTiers fraction={elapsed/E.timing(data,s).budget}/><div className="timer-track">{s.result&&<span key={s.index} className={'lib-exam-pop '+(s.result.qualified?'is-good':'is-bad')} aria-hidden="true">{examPop}</span>}<div className="timer-fill"/><span className="benchmark-tick" style={{left:'40%'}}/></div></>:<div className="lp-progress" aria-hidden="true"><i style={{width:`${s.phase==='learn'?0:s.index/n*100}%`}}/></div>}
  {!exam&&<div className="lp-side-task"><span>{s.solved?'Xong câu này':'Đang làm'}</span><strong>{s.solved?'Đang sang câu tiếp…':taskLabel}</strong></div>}
  {showStrip&&<RaceTrack streak={raceStreak} count={raceCount} target={raceTarget} pass={racePass} event={race} label={racePass?`Đạt ${Math.min(raceCount,raceTarget)}/${raceTarget} câu cần để qua bài`:`${Math.min(raceCount,raceTarget)}/${raceTarget} câu tự làm không cần sửa`}/>}
  <dl className="lp-side-stats">{(exam?[['Đạt',`${qualified}/${c.assessment.pending?n:c.assessment.minQualified}`],['Chưa đúng',s.examRows.filter(r=>r.kind==='wrong').length],['Đúng nhưng chậm',s.examRows.filter(r=>r.kind==='slow').length],['Hết giờ',s.examRows.filter(r=>r.kind==='timeout').length]]:s.phase==='learn'?[]:[['Câu sạch',s.rows.filter(r=>!r.mistakes&&!r.helps).length],['Phải sửa',s.rows.filter(r=>r.mistakes).length],['Dùng trợ giúp',s.rows.filter(r=>r.helps).length]]).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
 </aside>}
 <div className="lp-surface"><div className="gm-work-area" ref={work}>
 {!exam&&pop&&<div key={pop.id} className={'lp-voice '+(pop.kind==='level'?'is-level':pop.bad?'is-bad':'is-good')} role="status"><strong>{pop.text}</strong>{pop.detail&&<small>{pop.detail}</small>}</div>}
 {showStrip&&!geo.desktop&&<RaceTrack streak={raceStreak} count={raceCount} target={raceTarget} pass={racePass} event={race} label={racePass?`Đạt ${Math.min(raceCount,raceTarget)}/${raceTarget} câu cần để qua bài`:`${Math.min(raceCount,raceTarget)}/${raceTarget} câu tự làm không cần sửa`}/>}
 <WorkGroup {...(nearTarget?{className:'lib-task-group','aria-label':'Câu đích và bước đang làm'}:{})}>
 {nearTarget&&<>{showNearTarget&&!geo.desktop&&!geo.tablet&&<div className="lib-near-target"><span>Đang giải</span><strong>{targetText(q.prompt)}</strong></div>}{!geo.desktop&&!geo.tablet&&doneSteps.length>0&&!s.solved&&<ol className="lp-chips" aria-label="Các bước đã làm" ref={el=>{if(el)el.scrollLeft=el.scrollWidth}}>{doneSteps.map((x,i)=><li key={x.id}><b>{i+1}</b>{x.line}</li>)}</ol>}<FitBox stableKey={`${s.phase}:${s.index}:${s.expanded?1:0}:${s.direct?1:0}`} probe={ahead.length?ahead.map((x,n)=><Scene key={n} data={data} state={x}/>):null} tablet={geo.tablet} maxScale={geo.desktop?1.5:geo.tablet?geo.k:1} hug={geo.desktop||(!showStrip&&!geo.tablet)} onFit={k=>{if(!geo.tablet&&k<.8&&!tightPad&&geo.key>44)setTightPad(true)}}>{showNearTarget&&geo.desktop&&<div className="lib-near-target lp-target-in-fit"><span>Đang giải</span><strong>{targetText(q.prompt)}</strong></div>}{geo.tablet&&showNearTarget&&<div className="lib-near-target"><span>Đang giải</span><strong>{targetText(q.prompt)}</strong></div>}{geo.tablet&&doneSteps.length>0&&!s.solved&&<ol className="lp-chips" aria-label="Các bước đã làm">{doneSteps.map((x,i)=><li key={x.id}><b>{i+1}</b>{x.line}</li>)}</ol>}<Scene data={data} state={s} onExplore={()=>send({type:'EXPLORE_MODEL'})}/></FitBox></>}
 {E.offerDirect(data,s)&&<button className="text-button sp-direct" onClick={()=>send({type:'DIRECT'})}>Tôi thử tính thẳng câu này</button>}
 {s.result?<div className="gm-prompt sp-exam-result"><div className="lp-question">{q.prompt}</div><div className="lp-answer-row"><AnswerSlots text={s.repair&&!s.repairDone?s.input:s.result.typed??''} count={slotCount} wrong={!s.result.correct&&!(s.repair&&!s.repairDone)||!!s.error} good={s.result.correct&&!s.repair} missing={missing} label={s.repair?'Đáp án sửa':'Đáp án đã nhập'}/></div>
  <p className="lp-result-line" role="status"><strong className={s.result.qualified?'sp-qualified':'sp-not-qualified'}>{labels[s.result.kind]}</strong> Đáp án {q.answer} · {(s.result.elapsed/1000).toFixed(2)} giây</p>
  {s.repair?<p className="lp-error" role="alert">{s.repairDone?'Đã sửa đúng. Điểm lần đầu được giữ.':s.error??'Nhập lại đáp án, không tính giờ.'}</p>:null}
  <div className="lp-actions">{s.repair&&<Button onClick={guard(()=>send({type:'EXAM_NEXT'}))}>{s.index===n-1?'Xem kết quả':'Câu tiếp theo'}</Button>}</div></div>
 :<div className="gm-prompt">
  {!exam&&t?.role==='select'?<div className="sp-select">{(s.index%2?[...t.options].reverse():t.options).map(o=><button key={o.id} onClick={()=>send({type:'CHOOSE',id:o.id,token:s.runId})}>{o.label}</button>)}</div>
  :choosingMultiple?<div className="lib-multiple-choices" role="group" aria-label="Chọn một tích đã tìm được">{t.options.map(o=><button key={o.id} aria-label={o.label} onClick={()=>send({type:'CHOOSE_MULTIPLE',id:o.id,token:s.runId})}><span>{q.config.b} × {o.factor}</span><strong>= {o.value}</strong></button>)}</div>
  :s.solved?<>{(solvedText=><div className="lp-question lp-solved" style={{fontSize:fitFont(solvedText)+'px'}}>{solvedText}</div>)(`${q.prompt.includes('=')||q.prompt.includes('?')?'Đáp án':q.prompt} = ${q.answer}`)}<div className="lp-advance" aria-hidden="true"><i/></div></>
  :exam&&!s.active&&!s.paused?<div className="lp-question lp-get-ready" aria-hidden="true">{"\u00a0"}</div>
  :exam&&s.paused?<div className="sp-pause"><h2>{s.assisted?'Đã xem cách làm':'Đang tạm dừng'}</h2><p>Câu này không tính đạt độc lập vì đã {s.assisted?'được trợ giúp':'gián đoạn'}. Tự chạy tiếp sau 3 giây.</p>{s.assisted&&<div className="lp-actions"><Button secondary onClick={()=>setHelpOpen(true)}>Xem lại cách làm</Button></div>}</div>
  :<>{!exam&&prefix&&prefix.length>1&&<p className="lib-pattern-question">{prefix}</p>}<div className="lp-question">{questionText}</div><div className="lp-answer-row"><AnswerSlots text={s.input} count={slotCount} wrong={!!s.error} missing={missing} label="Đáp án đang nhập"/>{manualCheck&&<button className="lp-check" disabled={!s.input} onClick={guard(submit)}>Kiểm tra</button>}</div>{s.error&&<p className="lp-error-sr" role="alert">{s.error}</p>}</>}
 </div>}
 </WorkGroup>
 </div><div className="gm-dock">{!geo.desktop&&<Pad send={send} disabled={!canType}/>}<p className="lp-hint">{geo.desktop&&<span className="lp-keys"><kbd>0–9</kbd>nhập<kbd>Delete</kbd>xoá một số<kbd>Space</kbd>xoá hết<kbd>Enter</kbd>kiểm tra</span>}{s.solved||s.result&&!s.repair?(s.phase==='learn'?'Xong ví dụ, đang sang phần tập…':'Đang sang câu tiếp…'):manualCheck?'Gõ xong bấm Kiểm tra hoặc Enter.':canType?'Gõ đủ số, đáp án tự chấm.':choosingMultiple||t?.role==='select'?'Chọn ở trên.':' '}</p></div></div>
 {geo.desktop&&<aside className="lp-side lp-side-right" aria-label={exam?'Vừa trả lời':'Các bước đã làm'}><h3>{exam?'Vừa trả lời':'Các bước đã làm'}</h3>{exam?(s.examRows.length?<ol className="lp-feed">{s.examRows.slice(-9).reverse().map((r,i)=><li key={s.examRows.length-i} className={'is-'+r.kind}><span>{r.question.prompt}{r.typed!=null?` = ${r.typed}`:''}</span><b>{r.qualified?'✓':r.correct?'⏱':'✗'}</b></li>)}</ol>:<p className="lp-side-empty">Chưa có câu nào.</p>):(doneSteps.length?<ol className="lp-steps-done">{doneSteps.map(x=><li key={x.id}><span>{x.label}</span><strong>{x.line}</strong></li>)}</ol>:<p className="lp-side-empty">{s.phase==='learn'?'Các bước bạn điền sẽ hiện ở đây.':'Chưa có bước nào.'}</p>)}</aside>}
 {helpOpen&&<div className="lp-sheet-backdrop" onClick={()=>setHelpOpen(false)}><section className="lp-sheet" role="dialog" aria-modal="true" aria-label="Trợ giúp" onClick={e=>e.stopPropagation()}><div className="row"><h2>Trợ giúp</h2><button className="text-button" onClick={()=>setHelpOpen(false)}>Đóng</button></div>
  {!exam&&!s.solved&&<div className="lp-sheet-actions"><Button secondary onClick={hint}>{s.hint===1?'Xem bước mẫu':'Gợi ý'}</Button>{l>0&&<Button secondary onClick={()=>{send({type:'EXPAND'});setHelpOpen(false)}}>Hiện lại từng bước</Button>}{E.microGuide(data,s).length>0&&<Button secondary onClick={()=>send({type:'MICRO'})}>Cách tính phép này</Button>}</div>}
  {!exam&&s.hint>0&&!s.solved&&<p className="sp-hint" role="status">{E.hintText(data,s)}</p>}{!exam&&s.micro&&!s.solved&&<ol className="lib-micro">{E.microGuide(data,s).filter(line=>!(s.hint>0&&line===E.hintText(data,s))).map((line,i)=><li key={i}>{line}</li>)}</ol>}
  {exam&&!s.result&&!s.assisted&&<><p className="fine">Xem cách làm thì câu này không tính đạt.</p><Button secondary onClick={hint}>Xem cách làm câu này</Button></>}
  {exam&&(s.assisted&&!s.result||s.repair)&&<ol className="lib-micro">{E.explanation(data,s).map((line,i)=><li key={i}>{line}</li>)}</ol>}
</section></div>}
 </section></main>}
 {(s.view==='learnDone'||s.view==='practiceDone')&&<main className="page tp-transition"><section className="result-hero"><span className="eyebrow">{s.view==='learnDone'?'ĐÃ HIỂU VÍ DỤ':'XONG PHẦN TẬP LÀM'}</span>{s.view==='practiceDone'&&<div className={'lp-badge is-'+badge.tier} role="img" aria-label={`Huy hiệu ${badge.name}: ${cleanCount}/${cleanTotal} câu tự làm sạch`}><div className="lp-badge-medal"><span className="lp-badge-ribbon" aria-hidden="true"/><span className="lp-badge-icon" aria-hidden="true">{badge.icon}</span></div><strong>{badge.name}</strong><span className="lp-badge-count"><b>{cleanCount}</b>/{cleanTotal} câu tự làm sạch</span><small>{badge.line}</small></div>}<h1>{s.view==='learnDone'?'Giờ tự làm thêm một chút.':'Tập xong rồi. Giờ tự làm thôi!'}</h1><p>{s.view==='learnDone'?`${c.practiceIndices.length} câu tiếp theo để tập trong cùng cấu trúc, rồi tự giữ nhiều phần hơn trong đầu.`:(m=>m.length?m.join(' · ')+'.':'Không câu nào phải sửa hay dùng trợ giúp.')([s.rows.filter(r=>r.mistakes).length&&`${s.rows.filter(r=>r.mistakes).length} câu phải sửa`,s.rows.filter(r=>r.helps).length&&`${s.rows.filter(r=>r.helps).length} câu dùng trợ giúp`].filter(Boolean))}</p>{s.view==='practiceDone'&&<p>Đạt bài tự làm {c.assessment.pending?c.assessment.count+' câu':c.assessment.minQualified+'/'+c.assessment.count+' câu'} để {c.assessment.pending?'xem mình đã nhanh tới đâu':'master dạng này'}.</p>}<Button onClick={()=>start(s.view==='learnDone'?'practice':'exam')}>{s.view==='learnDone'?`Tập ${c.practiceIndices.length} câu`:'Thử tự làm'}</Button><Button secondary onClick={()=>start(s.view==='learnDone'?'learn':'practice')}>Thử lại phần này</Button>{s.view==='practiceDone'&&mastery&&<MasteryStrip m={mastery} href={masteryHref} onOpen={data.serverChooseFree}/>}</section>{nextLink}</main>}
 {s.view==='result'&&<main className="page result-page"><section className={'result-hero lp-result '+(c.assessment.pending?'is-done':passNow?'is-pass':'is-fail')+(passNow&&s.freshPass?' is-fresh':'')}>{!c.assessment.pending&&passNow&&<PassCelebration enabled={!!s.freshPass}/>}<span className="eyebrow">KẾT QUẢ</span><h1>{resultLine}</h1><div className="lp-score-wrap"><div className="score">{qualified}<span>/{c.assessment.count}</span></div><span className="lp-result-stamp" aria-hidden="true">{c.assessment.pending?'XONG':passNow?'ĐẠT':'TRƯỢT'}</span>{!c.assessment.pending&&passNow&&<span className="lp-result-confetti" aria-hidden="true">{Array.from({length:14},(_,n)=><i key={n} style={{'--a':`${n*26}deg`,'--d':`${60+n%4*14}px`,'--c':['#ffe45c','#1e8c6e','#d6362f','#439cff','#956aff'][n%5]}}/>)}</span>}</div><p>{c.assessment.pending?'Số câu đúng và kịp mốc. Dạng này luyện tự do, chưa tính master.':`Câu tự làm đúng và kịp mốc · cần ${c.assessment.minQualified} câu.`}</p>{!c.assessment.pending&&passNow?<>{mastery&&<MasteryStrip m={mastery} justMastered={!s.simulated} href={masteryHref} onOpen={data.serverChooseFree} primary/>}<Button secondary onClick={()=>start('exam')}>Làm lại bài tự làm</Button></>:<><Button onClick={()=>start('exam')}>Thử lại bài tự làm</Button><Button secondary onClick={()=>start('practice')}>Quay lại tập có hỗ trợ</Button>{mastery&&<MasteryStrip m={mastery} href={masteryHref} onOpen={data.serverChooseFree}/>}</>}{data.serverPlay&&<button className="button secondary" disabled={syncBusy} onClick={returnToGame}>Quay lại chơi {HOME_MODES[data.serverReturnMode]}</button>}</section><section className="result-review lp-review">{(()=>{const rows=s.examRows,cnt=k=>rows.filter(r=>r.kind===k).length,miss=rows.filter(r=>!r.qualified).length;return <>
  <div className="lp-review-head"><h2>Xem lại {rows.length} câu</h2><p>{s.endedEarly?`Kết thúc sớm, ${c.assessment.count-rows.length} câu chưa làm. `:''}{miss===0?(s.endedEarly?'Các câu đã làm đều kịp mốc.':'Không câu nào trượt mốc. Gáy đi!'):`${miss} câu chưa đúng hoặc chưa kịp mốc. Chạm để xem cách làm.`}</p></div>
  <ol className="lp-review-dots" aria-label="Kết quả từng câu">{rows.map((r,i)=><li key={i}><button className={'is-'+r.kind+(filter==='q'+i?' active':'')} aria-label={`Câu ${i+1}: ${labels[r.kind]}`} onClick={()=>setFilter(filter==='q'+i?null:'q'+i)}>{i+1}</button></li>)}</ol>
  <div className="lp-review-tiles">{[['wrong','✗'],['timeout','⏱'],['slow','🐢']].map(([kind,icon])=><button key={kind} className={'is-'+kind+(cnt(kind)?'':' is-zero')+(filter===kind?' active':'')} disabled={!cnt(kind)} onClick={()=>setFilter(filter===kind?null:kind)}><i aria-hidden="true">{icon}</i><strong>{cnt(kind)}</strong><span>{labels[kind]}</span></button>)}</div>
  <button className={'lp-review-all'+(filter==='all'?' active':'')} onClick={()=>setFilter(filter==='all'?null:'all')}>{filter==='all'?'Thu gọn':`Xem tất cả ${rows.length} câu`}</button>
  {filter&&<div className="review-list lp-review-list">{(()=>{const shown=rows.map((r,i)=>({r,i})).filter(({r,i})=>filter==='all'||filter===r.kind||filter==='q'+i);return shown.length?shown.map(({r,i})=><details key={i} open={filter.startsWith('q')} className={'is-'+r.kind}><summary><b>{i+1}</b><span>{r.question.prompt}</span><em>{labels[r.kind]}</em></summary><p>Bạn nhập <strong>{r.typed??'—'}</strong> · đáp án <strong>{r.question.answer}</strong>{r.elapsed?` · ${(r.elapsed/1000).toFixed(1)} giây`:''}</p><ol>{explainAt(r.question).map((x,j)=><li key={j}>{x}</li>)}</ol></details>):<p>Không có câu trong nhóm này.</p>})()}</div>}
 </>})()}</section>{nextLink}</main>}
 </>}
 </div>;
}
export function LibraryApp({data}){
 const geometry=useGameGeometry();
 useLayoutEffect(()=>{
  const root=document.querySelector('.practice-library-v2');if(!root)return;
  root.classList.toggle('lp-tablet-library',geometry.tablet);
  root.style.setProperty('--lp-tablet-column',geometry.column+'px');root.style.setProperty('--lp-tablet-k',String(geometry.k));
  return()=>{root.classList.remove('lp-tablet-library');root.style.removeProperty('--lp-tablet-column');};
 },[geometry.tablet,geometry.column]);
 const language=useContext(PracticeLocale);
 const[home,setHome]=useState(true);
 const hash=()=>decodeURIComponent(typeof location==='undefined'?'':location.hash.slice(1));const[id,setId]=useState(hash),[search,setSearch]=useState(''),[unmastered,setUnmastered]=useState(false),[group,setGroup]=useState('all'),[status,setStatus]=useState('all'),[batch,setBatch]=useState(()=>typeof location!=='undefined'?new URLSearchParams(location.search).get('batch')??'all':'all'),[notes,setNotes]=useState(()=>read(NOTES,{}));
 useEffect(()=>{const change=()=>setId(hash());window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[]);
 useEffect(()=>{try{localStorage.setItem(NOTES,JSON.stringify(notes))}catch{}},[notes]);
 const c=data.courses.find(c=>c.id===id),scope=batchIds(batch),scopeCourses=scope?scope.map(id=>data.courses.find(c=>c.id===id)):data.courses;
 useEffect(()=>{if(!c)data.serverMeter?.update({page:home?'hub':'catalog'});},[!!c,home]);
 const measuredSearch=useRef(search);useEffect(()=>{if(search===measuredSearch.current)return;const timer=setTimeout(()=>{measuredSearch.current=search;data.serverMeter?.event('filter',{filter:'search',option:search?'nonempty':'empty',count:scopeCourses.filter(x=>(!unmastered||!libraryMastery(data).rows.find(r=>r.id===x.id)?.exam)&&(group==='all'||x.group===group)&&matchesPracticeCourse(x,search,language)).length});},500);return()=>clearTimeout(timer);},[search,group,unmastered,batch,language]);
 const changeBatch=value=>{setBatch(value);const url=new URL(location.href);if(value==='all')url.searchParams.delete('batch');else url.searchParams.set('batch',value);history.replaceState(null,'',url)};
 const courseIndex=scopeCourses.findIndex(c=>c.id===id),next=courseIndex>=0?scopeCourses[courseIndex+1]:null;
 const open=id=>{data.serverMeter?.event('select',{course:id,origin:'free'});data.serverChooseFree?.(id);location.hash=id;setId(id)};const back=()=>{location.hash='';setId('')};
 function exportNotes(){const payload={version:E.VERSION,exportedAt:new Date().toISOString(),notes};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='nham-nhanh-library-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 usePracticeAndroidBack(()=>{if(home)data.serverExit?.();else setHome(true);},!c);
 if(c)return <CoursePlayer key={id} data={data} id={id} onBack={back} notes={notes} setNotes={setNotes} catalogLabel={home?'Luyện tập':'Các dạng'} nextCourse={next?{title:next.title,href:`#${next.id}`}:null}/>;
 const mastery=libraryMastery(data),mastOf=Object.fromEntries(mastery.rows.map(r=>[r.id,r]));
 if(home)return <PracticeHome data={data} mastery={mastery} onCatalog={()=>setHome(false)} onExit={data.serverExit}/>;
 const shown=scopeCourses.filter(c=>(!unmastered||!mastOf[c.id].exam)&&(group==='all'||categoryOf(c)===group)&&matchesPracticeCourse(c,search,language));
 const filters=[['all','Tất cả',scopeCourses.length],...CATEGORY_ORDER.map(k=>[k,k,scopeCourses.filter(c=>categoryOf(c)===k).length]).filter(x=>x[2]>0)];
 return <div className="app lib-catalog"><header><a className="lp-home-back" href="#" aria-label="Về luyện tập" onClick={e=>{e.preventDefault();setHome(true)}}>←</a><strong>Các dạng luyện</strong><span className="lp-header-spacer" aria-hidden="true"/></header><main className="page"><div className="page-heading"><h1><mark>Bạn muốn luyện dạng nào?</mark></h1><p>Mỗi dạng gồm ba bước: hiểu cách làm, tập có hỗ trợ, rồi tự làm để master.</p></div><label className="lib-search">Tìm dạng toán<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nhân 11, lũy thừa, phần trăm…"/></label><div className="lib-filters" role="group" aria-label="Nhóm phép tính">{filters.map(([value,label,count])=><button key={value} className={group===value?'active':''} aria-pressed={group===value} onClick={()=>setGroup(value)}>{label} <small>{count}</small></button>)}<button className={unmastered?'active':''} aria-pressed={unmastered} onClick={()=>setUnmastered(!unmastered)}>Chưa master</button></div><p className="fine">{shown.length}/83 dạng</p><div className="lib-course-grid">{shown.map((c,i)=><button key={c.id} data-measure-course={c.id} data-measure-position={i} data-measure-origin="free" className="course-card" data-mastery={masteryState(mastOf[c.id])} onClick={()=>open(c.id)}><span className={'lp-card-medal is-'+masteryState(mastOf[c.id])} title={MASTERY_LABEL[masteryState(mastOf[c.id])]}>{mastOf[c.id].exam?'🏅':mastOf[c.id].practice?'✓':mastOf[c.id].learn?'•':''}<em>{MASTERY_LABEL[masteryState(mastOf[c.id])]}</em></span><div className="row"><span className="eyebrow">{categoryOf(c)}</span></div><div className="course-expression">{c.questions[c.learnIndex].prompt}</div><h2>{c.title}</h2><div className="card-footer">{c.assessment.pending?'Luyện tự do · chưa tính master':`${c.practiceIndices.length} câu tập · ${c.assessment.count} câu tự làm`}<span>Luyện →</span></div></button>)}</div>{shown.length===0&&<p>Không có dạng nào khớp. Thử tên khác hoặc chọn Tất cả.</p>}<p className="fine">Tiến độ học và master được lưu cùng tài khoản hoặc phiên chơi của bạn.</p></main></div>;
}
