import{animateWebNode,TIER_OUT}from'../domMotion';
import{useEffect,useLayoutEffect,useRef}from'react';
import * as E from'./engine.js';

// Visual-only layer for the library player. It reads reducer transitions after commit and never
// dispatches, delays a commit, or reads an expected answer: values come from s.values (already accepted).
export const useIso=typeof window==='undefined'?useEffect:useLayoutEffect;
// Proposed timings (not yet approved by Huy); pop matches the game's TIER_OUT 650ms.
export const MOTION={fly:340,settle:380,focus:460,nudge:200,enter:180,stage:240,pop:650,arm:380};
const EASE='cubic-bezier(.2,.8,.2,1)';
export const reducedMotion=()=>typeof window!=='undefined'&&!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const CURRENT='[aria-current="step"],.as-part-active,.chain-part-active,.pr-active-cluster,.rv-active,.pc-active,.sq-part-active';
const STAGE='[aria-current="step"][data-co-stage],[aria-current="step"][data-chain-stage]';
const stageKey=scene=>{const n=scene?.querySelector(STAGE);return n?n.dataset.coStage??n.dataset.chainStage:null;};
const rectOf=(node,text)=>{const r=node.getBoundingClientRect();return {left:r.left,top:r.top,bottom:r.bottom,width:r.width,height:r.height,font:parseFloat(getComputedStyle(node).fontSize)||28,text};};

function play(node,frames,options){
 if(!node?.animate)return null;
 if(reducedMotion()){
  // Keep an equivalent static cue: opacity only, short, no movement.
  if(!frames.some(f=>f.opacity!==undefined))return null;
  frames=frames.map(f=>({...(f.opacity!==undefined?{opacity:f.opacity}:{}),...(f.offset!=null?{offset:f.offset}:{})}));
  options={...options,duration:Math.min(160,options.duration),delay:0};
 }
 return animateWebNode(node,frames,{fill:'none',easing:EASE,...options});
}
const visibleIn=(rect,area)=>rect.width>0&&rect.bottom>area.top+4&&rect.top<area.bottom-4;
// Deepest current markers only, so a parent stage and its active part do not both pulse.
const currentIn=scene=>{const all=[...scene.querySelectorAll(CURRENT)];return all.filter(n=>!all.some(m=>m!==n&&n.contains(m)));};

// The number travels from the entry line into its slot; the slot itself stays the source of truth.
function fly(from,target,text){
 const to=target.getBoundingClientRect(),style=getComputedStyle(target),ghost=document.createElement('span');
 ghost.className='lib-motion-ghost';ghost.textContent=text;ghost.setAttribute('aria-hidden','true');
 ghost.style.cssText=`left:${from.left+from.width/2}px;top:${from.top+from.height/2}px;font-size:${from.font}px`;
 (document.querySelector('.practice-library-v2')??document.body).appendChild(ghost);
 const dx=to.left+to.width/2-(from.left+from.width/2),dy=to.top+to.height/2-(from.top+from.height/2),scale=(parseFloat(style.fontSize)||from.font)*(to.height/Math.max(1,target.offsetHeight))/from.font; // the model may be fitted (scaled) to the board
 const flight=animateWebNode(ghost,[{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${scale})`,opacity:1}],{duration:MOTION.fly,easing:EASE,fill:'forwards'});
 const done=()=>ghost.remove();if(flight){flight.onfinish=done;flight.oncancel=done}else done();
 animateWebNode(target,[{opacity:0},{opacity:0,offset:.82},{opacity:1}],{duration:MOTION.fly});
 settle(target,MOTION.fly-40);
 return flight;
}
function settle(node,delay=0,fade=false){
 play(node,[{...(fade?{opacity:.45}:{}),transform:'scale(.94)',boxShadow:'0 0 0 0 rgba(30,140,110,0)'},{transform:'scale(1.04)',boxShadow:'0 0 0 5px rgba(30,140,110,.22)',offset:.45},{...(fade?{opacity:1}:{}),transform:'scale(1)',boxShadow:'0 0 0 0 rgba(30,140,110,0)'}],{duration:MOTION.settle,delay});
}

export function useStepMotion({data,s,work}){
 const popup=useRef(null);
 const prev=useRef(null),answer=useRef(null),choice=useRef(null),stage=useRef(null),flights=useRef([]);
 const cancel=()=>{flights.current.forEach(f=>f?.cancel());flights.current=[];};
 // A tapped product choice (D4–D7) is the source of the value it submits.
 useEffect(()=>{
  const area=work.current;if(!area)return;
  const pick=e=>{const b=e.target.closest?.('.lib-multiple-choices button');if(!b)return;const value=b.querySelector('strong')?.textContent.match(/\d+/)?.[0];if(value)choice.current=rectOf(b.querySelector('strong')??b,value);};
  area.addEventListener('pointerdown',pick,true);area.addEventListener('click',pick,true);
  const hidden=()=>{if(document.hidden)cancel();};document.addEventListener('visibilitychange',hidden);
  return()=>{area.removeEventListener('pointerdown',pick,true);area.removeEventListener('click',pick,true);document.removeEventListener('visibilitychange',hidden);};
 });
 useIso(()=>{
  const area=work.current,before=prev.current;prev.current=s;
  const shown=area?.querySelector('.lp-voice,.lib-exam-pop');
  if(shown&&popup.current!==shown){popup.current=shown;shown.style.animation='none';animateWebNode(shown,TIER_OUT,{duration:shown.classList.contains('lib-exam-pop')?650:shown.classList.contains('is-bad')?1600:shown.classList.contains('is-level')?1800:850});}
  const entry=area?.querySelector('.gm-answer .lp-slot')?.parentElement??area?.querySelector('.gm-answer');
  // Remember where the typed number sits, so the next accepted value can start from there.
  const remember=()=>{if(entry&&s.input)answer.current=rectOf(entry,s.input);};
  if(!area||!before||s.view!=='run'){remember();return;}
  const scene=area.querySelector('.pr-scene'),bounds=area.getBoundingClientRect(),lastStage=stage.current;stage.current=stageKey(scene);
  const sameQuestion=before.view==='run'&&before.index===s.index&&before.phase===s.phase&&before.courseId===s.courseId;
  if(!sameQuestion){
   // New question or phase: one quiet entrance, no replay of old results.
   play(area.querySelector('.lib-task-group')??area.querySelector('.gm-prompt'),[{opacity:.4,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:MOTION.enter});
   cancel();answer.current=null;choice.current=null;remember();return;
  }
  const added=Object.keys(s.values).filter(k=>!Object.hasOwn(before.values,k));
  if(added.length){
   flights.current=flights.current.filter(f=>f?.playState==='running');
   const task=E.task(data,before),last=E.program(data,s).at(-1)?.id,typed=answer.current,picked=choice.current;choice.current=null;
   for(const key of added){
    const id=key==='final'?last:key,target=scene?.querySelector(`[data-model-node="${CSS.escape(id)}"]`);
    if(!target)continue;const rect=target.getBoundingClientRect();
    // Only the answer the learner just typed flies; derived/given values settle in place.
    const mine=task?.id===key||task?.id===id||key==='final'&&before.input,text=String(s.values[key]);
    const from=mine&&(typed&&typed.text===text?typed:picked&&picked.text===text?picked:null);
    if(from&&!reducedMotion()&&visibleIn(rect,bounds)&&visibleIn(from,bounds))flights.current.push(fly(from,target,text));
    else settle(target,0,true);
   }
   // Moving to the next stage: the new stage opens with a short lift, old results stay where they are.
   if(scene&&stage.current&&lastStage&&stage.current!==lastStage)play(scene.querySelector(STAGE),[{opacity:.5,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:MOTION.stage,delay:MOTION.fly-160});
   if(!s.solved&&scene)for(const node of currentIn(scene))play(node,[{boxShadow:'0 0 0 0 rgba(255,228,92,0)'},{boxShadow:'0 0 0 6px rgba(255,228,92,.55)',offset:.4},{boxShadow:'0 0 0 0 rgba(255,228,92,0)'}],{duration:MOTION.focus,delay:MOTION.fly-120});
   play(area.querySelector('.gm-prompt'),[{opacity:.55,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:MOTION.enter,delay:s.solved?0:60});
  }
  if(s.error&&!before.error)play(entry,[{transform:'translateX(0)'},{transform:'translateX(-4px)',offset:.25},{transform:'translateX(3px)',offset:.55},{transform:'translateX(-1px)',offset:.8},{transform:'translateX(0)'}],{duration:MOTION.nudge,easing:'ease-out'});
  if(s.error&&s.error!==before.error)play(area.querySelector('.gm-feedback-error'),[{opacity:0,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],{duration:160});
  if(scene&&(s.expanded&&!before.expanded||E.level(data,s)!==E.level(data,before)))play(scene,[{opacity:.35},{opacity:1}],{duration:MOTION.enter});
  remember();
 });
 // A ghost never outlives the player.
 useEffect(()=>cancel,[]);
}

// A CTA that replaces another in the same place ignores taps for a moment, so a double tap on
// “Kiểm tra” cannot also press “Câu tiếp theo” or start the next timed question.
export function useArmedAction(key){
 const armed=useRef({key:null,at:0});
 if(armed.current.key!==key)armed.current={key,at:(typeof performance==='undefined'?0:performance.now())+MOTION.arm};
 return fn=>event=>{if(performance.now()<armed.current.at){event?.preventDefault?.();return;}fn(event);};
}
