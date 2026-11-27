import {useEffect,useRef,useState} from 'react';
import {AppState,Platform} from 'react-native';
const WEB=Platform.OS==='web';
import {InputGuard,inputNow,type InputStamp} from '../engine/inputGuard';
import type {Key} from '../engine/useGame';
import type {BoardFeedback} from '../engine/boardFeedback';
import {buildQuestions} from './attempt';
import {completeWrittenAnswer} from '../pencil/recognition';
import {play} from '../audio/sounds';
import {answerFeedback,failureFeedback} from '../audio/feedback';
import type {Answer,EndReason,Submission,Ticket} from './types';
import {api} from '../account/api';
import {trackEngagement} from '../account/track';
const empty:BoardFeedback={id:0,kind:'none',prevCombo:0,milestone:false,points:0,tier:-1,pop:null};
export function useAttempt(ticket:Ticket,onFinish:(s:Submission)=>void){
 const [questions]=useState(()=>buildQuestions(ticket.level,ticket.seed)),[phase,setPhase]=useState<'countdown'|'playing'|'feedback'|'done'>('countdown'),[countdown,setCountdown]=useState(3),[index,setIndex]=useState(0),[input,setInput]=useState(''),[rows,setRows]=useState<Answer[]>([]),[feedback,setFeedback]=useState(empty),[questionAt,setQuestionAt]=useState(0),[combo,setCombo]=useState(0);
 const guard=useRef(new InputGuard()).current,live=useRef({phase,index,input,rows,questionAt,combo});live.current={phase,index,input,rows,questionAt,combo};
 const finishRef=useRef(onFinish);finishRef.current=onFinish;
 const origin=useRef(0),shown=useRef(0),timer=useRef<ReturnType<typeof setTimeout>|null>(null),closed=useRef(false),finishTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const clear=()=>{if(timer.current)clearTimeout(timer.current);if(finishTimer.current)clearTimeout(finishTimer.current);};
 function finish(reason:EndReason,answers=live.current.rows){if(closed.current)return;closed.current=true;clear();live.current.phase='done';setPhase('done');finishRef.current({ticketId:ticket.ticketId,reason,answers});}
 function present(i:number){if(closed.current)return;const at=inputNow();shown.current=at;guard.advance();live.current.index=i;live.current.input='';live.current.phase='playing';live.current.questionAt=Date.now();setIndex(i);setInput('');setQuestionAt(live.current.questionAt);setPhase('playing');timer.current=setTimeout(()=>answer('timeout'),questions[i].budgetMs);}
 function answer(action:Answer['action']){
  const s=live.current;if(s.phase!=='playing'||closed.current)return;
  const now=inputNow(),elapsed=Math.round(now-shown.current),q=questions[s.index];
  if(elapsed<150){if(finishTimer.current)clearTimeout(finishTimer.current);finishTimer.current=setTimeout(()=>answer(action),150-elapsed);return;}
  if(timer.current)clearTimeout(timer.current);if(finishTimer.current)clearTimeout(finishTimer.current);
  // A throttled browser can dispatch a timeout a few ms early; never submit an early one.
  if(action==='timeout'&&elapsed<q.budgetMs){timer.current=setTimeout(()=>answer('timeout'),q.budgetMs-elapsed);return;}
  const shownMs=Math.round(shown.current-origin.current),answeredMs=Math.max(shownMs+(action==='timeout'?q.budgetMs:150),Math.round(now-origin.current));
  const row:Answer={nacId:q.nacId,factKey:q.factKey,typed:action==='answer'?s.input:null,shownMs,answeredMs,action};
  const next=[...s.rows,row];live.current.rows=next;live.current.phase='feedback';setRows(next);setPhase('feedback');
  const correct=action==='answer'&&Number(s.input)===q.answer&&row.answeredMs-row.shownMs<q.budgetMs;
  const tier=elapsed/q.budgetMs<.35?0:elapsed/q.budgetMs<.6?1:elapsed/q.budgetMs<1?2:3;
  // Cảm giác chơi lấy nguyên lõi Cháy Não/Leo Tháp: combo chỉ để phản hồi, không đổi luật đạt màn.
  const prevCombo=s.combo,combo=correct?prevCombo+1:0,milestone=correct&&combo%5===0,reason=action==='timeout'?'timeout':action==='skip'?'skip':'wrong';
  live.current.combo=combo;setCombo(combo);
  setFeedback(correct?{id:next.length,kind:'correct',prevCombo,milestone,points:0,tier,pop:null}:{id:next.length,kind:action==='skip'?'skip':'wrong',prevCombo,milestone:false,points:0,tier:-1,pop:null,advanced:true,reason,answer:`${q.text} = ${q.answer}`});
  if(correct)answerFeedback({ok:true,combo,prevCombo,milestone});else failureFeedback(prevCombo,reason);
  // Như Leo Tháp: sang câu ngay, phản hồi câu cũ hiện phía trên câu mới. Câu cuối chờ một nhịp rồi tổng kết.
  if(next.length===questions.length)timer.current=setTimeout(()=>finish('complete',next),correct?120:600);else present(next.length);
 }
 useEffect(()=>{
  let n=3;const count=setInterval(()=>{n--;if(n>0){setCountdown(n);}else{clearInterval(count);origin.current=inputNow();trackEngagement('hoc_hanh_start',undefined,{levelNo:ticket.levelNo,kind:ticket.level.kind,nacId:ticket.level.nac,ticketId:ticket.ticketId,configVersion:ticket.configVersion,attemptNo:ticket.attemptNo});void api('hoc-hanh',{action:'start',ticketId:ticket.ticketId}).catch(()=>{});play('go');present(0);}},1000);
  const hidden=()=>{if(typeof document!=='undefined'&&document.hidden)finish('hidden');};const pagehide=()=>finish('hidden');
  const app=AppState.addEventListener('change',s=>{if(s!=='active')finish('hidden');});
  if(WEB&&typeof document!=='undefined'){document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',pagehide);}
  return()=>{clearInterval(count);clear();app.remove();if(WEB&&typeof document!=='undefined'){document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',pagehide);}if(!closed.current){closed.current=true;finishRef.current({ticketId:ticket.ticketId,reason:'quit',answers:live.current.rows});}};
 },[]);
 function press(key:Key,stamp?:InputStamp){const s=live.current;if(s.phase!=='playing'||!guard.accepts(stamp)||closed.current)return;const q=questions[s.index];if(inputNow()-shown.current>=q.budgetMs){answer('timeout');return;}const text=key==='clear'?'':key==='del'?s.input.slice(0,-1):/^\d$/.test(key)?(s.input+key).slice(0,String(q.answer).length):s.input;s.input=text;setInput(text);if(text.length===String(q.answer).length)answer('answer');}
 /** Apple Pencil (iPad): đáp án viết là một khối, nộp nguyên số một lần — không đổ từng chữ số qua press (press cắt theo độ dài và tự nộp, dễ thừa số sang câu sau). Cùng hợp đồng useGame.submitWritten (QA 40 #6). */
 function submitWritten(written:string,stamp:InputStamp){const s=live.current;if(s.phase!=='playing'||closed.current||!guard.accepts(stamp))return;const q=questions[s.index],complete=completeWrittenAnswer(written,String(q.answer).length);if(complete===null)return;if(inputNow()-shown.current>=q.budgetMs){answer('timeout');return;}s.input=complete;setInput(complete);answer('answer');}
 /** Học Hành không đo first_input; chỉ để khớp hợp đồng PencilAnswer. */
 function beginWritten(_stamp:InputStamp){}
 return {questions,question:questions[index],index,phase,countdown,input,rows,feedback,questionAt,combo,inputVersion:guard.version,press,submitWritten,beginWritten,skip:()=>answer('skip'),finish};
}
