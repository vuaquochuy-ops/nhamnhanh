import {towerGoalKey} from './trainingTower';
import {resolveOperationScope,operationMembers} from './trainingOperationBlueprints';
import {SKILLS} from '../src/engine/skills';
import {randomUUID} from 'node:crypto';
import {createRng} from '../src/engine/rng';
import {OPERATION_POLICY,OPERATION_TOTAL,OPERATION_MIN,type OperationCommand,type OperationSessionView,type OperationResult,type OperationStage} from '../src/training/operationTypes';
import {operationContent,operationContentVersion,allocation,surfaceKey,refreshMethod,atomicGuide,type Target,type MethodContent} from './trainingOperationsContent';
import type {Owner} from './trainingEngine';
import {firstUnpassed} from '../src/training/operationFlow';
import {operationGoalKey} from './trainingOperationGoals';

const DAY=86400000;
function reject(message:string,status=400):never{throw Object.assign(Error(message),{status});}
interface Question {sourceSkill?:string;id:string;prompt:string;answer:number;keys:string[];targetMs:number;budgetMs:number;guide:string[];assisted:boolean;timingValid:boolean;started:number|null;shownAt?:number}
interface Answer {correct:boolean;qualified:boolean;timingValid:boolean;typed:string|null;ms:number|null;q:Question}
export interface OperationSession {
  towerScopeKey?:string;
  repeatAllowed?:boolean;
  id:string;revision:number;policyVersion:typeof OPERATION_POLICY;contentVersion:string;
  skill:string;methodId:string;source:'free'|'guided';targetGame:'sprint'|'blitz'|'zen';
  phase:OperationSessionView['phase'];prior?:OperationSessionView['phase'];
  stageIndex:number;entry:number;stages:OperationStage[];completed:string[];
  batches:Question[][];rows:Answer[];index:number;result:OperationResult|null;
  history:{stage:string;result:OperationResult}[];created:number;
  unavailable:OperationSessionView['unavailable'];
}
export interface OperationStore {active:OperationSession|null;saved:Record<string,OperationSession>;exposures:Record<string,number>;completions:Record<string,number>;goalCutoffs?:Record<string,number>;preferences?:Record<string,string>}
export type OperationOwner=Owner&{operations?:OperationStore};
const store=(owner:OperationOwner)=>owner.operations??=({active:null,saved:{},exposures:{},completions:{}});

/** Canonical aliases keep equivalent facts unique; frozen sessions retain legacy exposure. */
function aliases(skill:string,prompt:string){
  const keys=[`surface|${surfaceKey(prompt)}`,`${skill}|engine:${surfaceKey(prompt)}`];
  const binary=/^(\d+) ([+−×÷]) (\d+)$/.exec(prompt);
  if(binary){let a=+binary[1],b=+binary[3];if(['+','×'].includes(binary[2])&&a>b)[a,b]=[b,a];keys.push(`${skill}|${[binary[2]==='+'||binary[2]==='×'?binary[2]:a,binary[2]==='+'||binary[2]==='×'?a:binary[2],b].join(':')}`);}
  const p=/^(\d+)% của (\d+)$/.exec(prompt);if(p)keys.push(`${skill}|${p[2]}:%:${p[1]}`);
  const power=/^(\d+)²$/.exec(prompt);if(power)keys.push(`${skill}|${power[1]}:²:0`);
  const root=/^√(\d+)$/.exec(prompt);if(root)keys.push(`${skill}|${root[1]}:√:0`);
  const missing=/^(?:\? \+ (\d+) = (\d+)|(\d+) \+ \? = (\d+))$/.exec(prompt);if(missing)keys.push(`${skill}|missing:${missing[1]??missing[3]}:${missing[2]??missing[4]}`);
  const frac=/^(\d+)\/(\d+) của (\d+)$/.exec(prompt);if(frac)keys.push(`${skill}|${frac[3]}:frac:${frac[1]}/${frac[2]}`);
  const expr=/^(\d+) ([+−]) (\d+) × (\d+)$/.exec(prompt);if(expr)keys.push(`${skill}|${expr[2]}×:${expr[1]}:${[+expr[3],+expr[4]].sort((a,b)=>a-b).join(':')}`);
  const paren=/^\((\d+) ([+−]) (\d+)\) × (\d+)$/.exec(prompt);if(paren)keys.push(paren[2]==='+'?`${skill}|(+)×:${[+paren[1],+paren[3]].sort((a,b)=>a-b).join(':')}:${paren[4]}`:`${skill}|${paren[1]}:(−)×:${paren[3]},${paren[4]}`);
  return keys;
}
function projected(skill:string,method:MethodContent,target:Target,stage:OperationStage):Question {
  const atom=target.atoms.find(a=>a.id===stage.id),prompt=stage.integrated?target.prompt:atom!.prompt,answer=stage.integrated?target.answer:atom!.answer;
  const sourceSkill=target.sourceSkill??skill,times=allocation(target,method.weights,stage.id),keys=aliases(sourceSkill,prompt);
  if(stage.integrated||answer===target.answer)keys.push(...aliases(sourceSkill,target.prompt));
  let guide=stage.integrated&&target.atoms.length?target.atoms.map(a=>`${a.prompt} = ${a.answer}`):atomicGuide(sourceSkill,prompt,answer);
  if(skill==='G_SQUARE_METHOD'&&stage.integrated){
    const n=Number(prompt.slice(0,-1)),base=sourceSkill==='S4'?10:25,delta=n-base;
    // Explain the method without disclosing a different scored square (delta²).
    guide=[`${n} = ${base} + ${delta}`,`${n}² = ${base}² + 2 × ${base} × ${delta} + ${delta}² = ${answer}`];
  }
  return {sourceSkill,id:randomUUID(),prompt,answer,keys:[...new Set(keys)],...times,guide,assisted:false,timingValid:true,started:null};
}
function fresh(owner:OperationOwner,q:Question,now:number,reserved:Set<string>,repeat=false){
  const state=store(owner);
  return q.keys.every(key=>!reserved.has(key)&&(repeat||now-(Math.max(state.exposures[key]??-Infinity,owner.exposures[key]??-Infinity))>=DAY));
}
function draw(owner:OperationOwner,skill:string,method:MethodContent,stage:OperationStage,now:number,reserved:Set<string>,seed:number,earlier:OperationStage[]=[],repeat=false){
  const rng=createRng(seed),groups=new Map<string,Question[]>();
  for(const target of method.targets){
    if(!stage.integrated&&!target.atoms.some(a=>a.id===stage.id))continue;
    const q=projected(skill,method,target,stage);if(!fresh(owner,q,now,reserved,repeat))continue;
    const variant=skill.startsWith('G_')||stage.integrated||stage.weight>1?target.variant:stage.id;
    groups.set(variant,[...(groups.get(variant)??[]),q]);
  }
  for(const qs of groups.values())for(let i=qs.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[qs[i],qs[j]]=[qs[j],qs[i]];}
  if(repeat)for(const qs of groups.values())qs.sort((a,b)=>Math.max(...b.keys.map(k=>Math.max(store(owner).exposures[k]??0,owner.exposures[k]??0)))-Math.max(...a.keys.map(k=>Math.max(store(owner).exposures[k]??0,owner.exposures[k]??0))));
  const selected:Question[]=[],seen=new Set(reserved),names=[...groups.keys()].sort();
  function keepsCapacity(candidate:Question){
    if(method.targets.length>100||!earlier.length)return true;
    const blocked=new Set([...seen,...candidate.keys]);
    return earlier.every(previous=>{
      const distinct=new Set<string>();
      for(const target of method.targets){
        if(!target.atoms.some(a=>a.id===previous.id))continue;
        const projectedQuestion=projected(skill,method,target,previous);
        if(fresh(owner,projectedQuestion,now,blocked,repeat))distinct.add(surfaceKey(projectedQuestion.prompt));
      }
      return distinct.size>=OPERATION_TOTAL;
    });
  }
  let more=true;
  while(selected.length<OPERATION_TOTAL&&more){more=false;
    for(const name of names){const candidates=groups.get(name)!;
      let q:Question|undefined;while(candidates.length){const next=candidates.pop()!;if(fresh(owner,next,now,seen,repeat)&&keepsCapacity(next)){q=next;break;}}
      if(!q)continue;more=true;selected.push(q);q.keys.forEach(k=>seen.add(k));if(selected.length===OPERATION_TOTAL)break;
    }
  }
  if(skill.startsWith('G_')&&operationMembers(skill).some(member=>!selected.some(q=>q.sourceSkill===member)))return [];
  return selected;
}
function missing(session:OperationSession,available:number){session.phase='empty';session.unavailable={code:'insufficient_pool',available,required:OPERATION_TOTAL,message:`Cần ${OPERATION_TOTAL} câu độc lập và đủ kho cho các bước sau; hiện phân bổ được ${available}. Nếu do đề đã xem, có thể quay lại sau cửa sổ 24 giờ hoặc tiếp tục bài đã lưu. Nếu do miền nhỏ, cần biên soạn/phạm vi hoặc policy riêng; chờ không tự tạo thêm đề.`};}
function reserveSaved(state:OperationStore,except?:string){const reserved=new Set<string>();for(const s of Object.values(state.saved)){if(s.id===except)continue;for(const batch of s.batches.slice(s.stageIndex))for(const q of batch)if(q.shownAt===undefined)q.keys.forEach(k=>reserved.add(k));}return reserved;}
function plan(owner:OperationOwner,s:OperationSession,now:number,onlyCurrent=false){
  if(s.contentVersion!==operationContentVersion)reject('Bài đã khóa theo phiên bản cũ. Giữ bài đã lưu hoặc bắt đầu lượt mới; không tự đổi mốc.',409);
  const method=refreshMethod(s.skill,operationContent.find(x=>x.view.id===s.skill)!.methods.find(x=>x.id===s.methodId)!,s.created+s.revision+now);
  const reserved=s.repeatAllowed?new Set<string>():reserveSaved(store(owner),s.id),batches=onlyCurrent?s.batches.map(b=>[...b]):s.stages.map(()=>[] as Question[]);
  // Reserve the final questions first, so giving an intermediate result cannot
  // consume the only available independent questions for the final stage.
  if(onlyCurrent&&!s.repeatAllowed)for(const batch of s.batches.slice(s.stageIndex+1))for(const q of batch)q.keys.forEach(k=>reserved.add(k));
  const indices=onlyCurrent?[s.stageIndex]:s.stages.map((_,i)=>i).filter(i=>i>=s.entry).reverse();
  for(const i of indices){
    const drawn=draw(owner,s.skill,method,s.stages[i],now,reserved,(s.created+i*7919+s.revision*101)>>>0,onlyCurrent?[]:s.stages.slice(s.entry,i),s.repeatAllowed===true);
    if(drawn.length<OPERATION_TOTAL){missing(s,drawn.length);s.unavailable!.message=`${s.stages[i].title}: ${s.unavailable!.message}`;return false;}
    if(s.repeatAllowed){const rng=createRng((s.created+s.revision*101+i*7919)>>>0);for(let n=drawn.length-1;n>0;n--){const j=Math.floor(rng()*(n+1));[drawn[n],drawn[j]]=[drawn[j],drawn[n]];}for(const q of drawn){const match=/^(\d+) ([+×]) (\d+)$/.exec(q.prompt);if(match&&rng()<.5)q.prompt=`${match[3]} ${match[2]} ${match[1]}`;}}
    batches[i]=drawn;drawn.forEach(q=>q.keys.forEach(k=>reserved.add(k)));
  }
  s.batches=batches;s.unavailable=null;s.phase='stage_ready';return true;
}
function suspend(s:OperationSession){
  if(['active','ready','help','feedback'].includes(s.phase)){s.prior=s.phase;s.phase='paused';const q=s.batches[s.stageIndex]?.[s.index];if(q&&s.prior!=='feedback')q.timingValid=false;}
  s.revision++;
}
const current=(s:OperationSession)=>s.batches[s.stageIndex]?.[s.index];
function expose(owner:OperationOwner,q:Question,now:number){q.shownAt??=now;for(const key of q.keys)store(owner).exposures[key]=now;}
export function operationView(s:OperationSession|null|undefined):OperationSessionView|null {
  if(!s)return null;const q=current(s),last=s.rows.at(-1);
  return {id:s.id,revision:s.revision,createdAt:s.created,policyVersion:s.policyVersion,contentVersion:s.contentVersion,skill:s.skill,title:operationContent.find(i=>i.view.id===s.skill)?.view.title??SKILLS.find(i=>i.id===s.skill)?.name??s.skill,methodId:s.methodId,targetGame:s.targetGame,source:s.source,phase:s.phase,stageIndex:s.stageIndex,stages:s.stages,completed:s.completed,index:s.index,total:OPERATION_TOTAL,minQualified:OPERATION_MIN,
    repeatAllowed:s.repeatAllowed===true,
    review:s.phase==='done'?s.rows.map(r=>({assisted:r.q.assisted,prompt:r.q.prompt,typed:r.typed,answer:String(r.q.answer),correct:r.correct,qualified:r.qualified,timingValid:r.timingValid,ms:r.ms,targetMs:r.q.targetMs,steps:r.q.guide})):undefined,
    positions:s.rows.map(r=>r.qualified?'qualified':r.correct?'correct-slow':r.q.assisted?'assisted':'incorrect'),
    question:q&&!['stage_ready','empty','done'].includes(s.phase)?{id:q.id,prompt:q.prompt,slots:String(q.answer).length,budgetMs:q.budgetMs,targetMs:q.targetMs,timingValid:q.timingValid,assisted:q.assisted}:null,
    feedback:s.phase==='feedback'&&last?{correct:last.correct,qualified:last.qualified,answer:String(last.q.answer),steps:last.q.guide,timingValid:last.timingValid,assisted:last.q.assisted,unanswered:last.typed===null}:null,
    help:s.phase==='help'&&q?{steps:q.guide}:null,result:s.result,unavailable:s.unavailable};
}
export function operationState(owner:OperationOwner){
  const completions=owner.operations?.completions??{},progress:Record<string,Record<string,string[]>>={};
  for(const item of operationContent)for(const method of item.methods){
    const passed=method.stages.filter(stage=>Object.hasOwn(completions,[operationContentVersion,item.view.id,method.id,stage.id].join('|'))).map(stage=>stage.id);
    if(passed.length)(progress[item.view.id]??={})[method.id]=passed;
  }
  const preferences:Record<string,string>={};
  for(const s of [...Object.values(owner.operations?.saved??{}),...(owner.operations?.active?[owner.operations.active]:[])].filter(s=>s.contentVersion===operationContentVersion).sort((a,b)=>a.created-b.created))preferences[s.skill]=s.methodId;
  Object.assign(preferences,owner.operations?.preferences??{});
  return {operationSession:operationView(owner.operations?.active),operationSaved:Object.values(owner.operations?.saved??{}).map(s=>operationView(s)!),operationCompletions:completions,operationContentVersion,operationProgress:progress,operationPreferences:preferences};
}
export function operationCommand(owner:OperationOwner,c:OperationCommand,now:number,suggestions:{skill:string;mode:string;targetGame?:string;operationMethodId?:string;tower?:{scopeKey:string}}[]=[]){
  if(c.policyVersion!==OPERATION_POLICY)reject('Phiên bản luyện không hợp lệ.');
  const state=store(owner);
  if(c.action==='start'){
    const resolved=resolveOperationScope(c.skill??'',c.methodId),item=operationContent.find(x=>x.view.id===resolved.skill)??reject('Dạng luyện không hợp lệ.');
    if(c.targetGame!=='sprint'&&c.targetGame!=='blitz'&&c.targetGame!=='zen')reject('Chọn chế độ luyện.');
    const source=c.source==='guided'?'guided':'free',suggestion=suggestions.find(g=>g.skill===resolved.skill&&(g.targetGame??'sprint')===c.targetGame);
    if(source==='guided'&&!suggestion)reject('Gợi ý đã thay đổi, hãy tải lại.',409);
    const wanted=source==='guided'?suggestion?.operationMethodId:resolved.methodId;
    const method=item.methods.find(x=>x.id===wanted)??(!wanted?item.methods[0]:undefined)??reject('Phương pháp không hợp lệ.');
    const passed=method.stages.filter(st=>Object.hasOwn(state.completions,[operationContentVersion,item.view.id,method.id,st.id].join('|'))).map(st=>st.id);
    const next=firstUnpassed(method.stages,passed);
    const entry=source==='guided'?(suggestion!.mode==='speed'||next<0?method.stages.length-1:next):c.stage?method.stages.findIndex(st=>st.id===c.stage):Math.max(0,next);
    if(entry<0)reject('Bước luyện không hợp lệ.');
    if(state.active&&state.active.phase!=='done'){suspend(state.active);state.saved[state.active.id]=state.active;}
    const s:OperationSession={...(source==='guided'&&c.targetGame==='zen'&&suggestion?.tower?{towerScopeKey:suggestion.tower.scopeKey}:{}),repeatAllowed:true,id:randomUUID(),revision:0,policyVersion:OPERATION_POLICY,contentVersion:operationContentVersion,skill:item.view.id,methodId:method.id,source,targetGame:c.targetGame,phase:'stage_ready',stageIndex:entry,entry,stages:structuredClone(method.stages),completed:[],batches:[],rows:[],index:0,result:null,history:[],created:now,unavailable:null};
    state.active=s;(state.preferences??={})[s.skill]=s.methodId;plan(owner,s,now);return;
  }
  if(c.action==='resume_saved'){
    const saved=c.sessionId&&Object.hasOwn(state.saved,c.sessionId)?state.saved[c.sessionId]:reject('Không tìm thấy bài đã lưu.',404);
    if(c.revision!==saved.revision)reject('Bài đã thay đổi ở cửa sổ khác.',409);
    if(state.active&&state.active.phase!=='done'&&state.active.id!==saved.id){suspend(state.active);state.saved[state.active.id]=state.active;}
    state.active=saved;(state.preferences??={})[saved.skill]=saved.methodId;delete state.saved[saved.id];saved.revision++;return;
  }
  const s=state.active??reject('Không có bài luyện đang mở.',404);
  if(c.sessionId!==s.id||c.revision!==s.revision)reject('Bài đã thay đổi ở cửa sổ khác. Hãy tải lại.',409);
  const q=current(s);
  if(c.questionId&&c.questionId!==q?.id)reject('Câu đã thay đổi.',409);
  if(c.action==='leave'){
    if(s.phase!=='done'){if(s.phase!=='empty'&&s.phase!=='stage_ready'){s.prior=s.phase;s.phase='paused';if(q&&s.prior!=='feedback')q.timingValid=false;}s.revision++;state.saved[s.id]=s;}
    state.active=null;return;
  }
  if(c.action==='recover'||c.action==='pause'){
    if(['active','ready','help','feedback'].includes(s.phase)){s.prior=s.phase;s.phase='paused';if(q&&s.prior!=='feedback')q.timingValid=false;}
    s.revision++;return;
  }
  if(c.action==='resume'){
    if(s.phase!=='paused')reject('Bài không tạm dừng.');s.phase=s.prior==='feedback'?'feedback':s.prior==='help'?'help':'ready';s.revision++;return;
  }
  if(c.action==='retry_stage'){
    if(s.phase!=='done'&&s.phase!=='empty')reject('Chưa thể luyện lại bước này.');
    s.rows=[];s.index=0;s.result=null;s.revision++;
    plan(owner,s,now,s.batches.length>0);return;
  }
  if(c.action==='begin_stage'){
    if(s.phase!=='stage_ready'||!q)reject('Bước chưa sẵn sàng.');if(!s.repeatAllowed&&s.batches[s.stageIndex].some(row=>!fresh(owner,row,now,new Set()))){s.revision++;plan(owner,s,now,true);return;}s.phase='ready';s.revision++;return;
  }
  if(c.action==='present'){
    if(s.phase!=='ready'||!q)reject('Câu chưa sẵn sàng.');q.started=now;s.phase='active';expose(owner,q,now);s.revision++;return;
  }
  if(c.action==='help'){
    if(s.phase!=='active'||!q)reject('Chưa mở được hướng dẫn.');q.assisted=true;q.timingValid=false;s.phase='help';s.revision++;return;
  }
  if(c.action==='close_help'){
    if(s.phase!=='help'||!q)reject('Hướng dẫn chưa mở.');
    s.rows.push({q:structuredClone(q),typed:null,correct:false,qualified:false,timingValid:false,ms:null});s.phase='feedback';
  }
  if(c.action==='answer'){
    if(s.phase!=='active'||!q||c.questionId!==q.id)reject('Câu đã được trả lời.',409);
    if(c.answer!==null&&(typeof c.answer!=='string'||!/^\d{1,8}$/.test(c.answer)))reject('Nhập đáp án bằng số.');
    const valid=c.timingValid===true&&q.timingValid&&q.started!==null&&Number.isFinite(c.elapsedMs)&&c.elapsedMs!>=0&&c.elapsedMs!<=now-q.started+2000;
    const correct=c.answer!==null&&Number(c.answer)===q.answer;
    s.rows.push({q:structuredClone(q),typed:c.answer??null,correct,qualified:correct&&!q.assisted&&valid&&c.elapsedMs!<q.targetMs,timingValid:valid,ms:valid?c.elapsedMs!:null});s.phase='feedback';s.revision++;return;
  }
  if(c.action==='next'||c.action==='close_help'){
    if(s.phase==='done'){
      const completed=s.stages.filter(st=>s.completed.includes(st.id)||((s.source!=='guided'||!st.integrated)&&Object.hasOwn(state.completions,[s.contentVersion,s.skill,s.methodId,st.id].join('|')))).map(st=>st.id);
      const next=firstUnpassed(s.stages,completed,s.stageIndex+1);
      if(!s.result?.passed||next<0)reject('Chưa thể chuyển bước.');
      s.stageIndex=next;s.index=0;s.rows=[];s.result=null;s.phase='stage_ready';s.revision++;return;
    }
    if(s.phase!=='feedback')reject('Chưa thể chuyển câu.');
    s.index++;if(s.index===OPERATION_TOTAL){
      const result={correct:s.rows.filter(r=>r.correct).length,qualified:s.rows.filter(r=>r.qualified).length,total:OPERATION_TOTAL,passed:s.rows.filter(r=>r.qualified).length>=OPERATION_MIN,timingInvalid:s.rows.filter(r=>!r.timingValid&&!r.q.assisted).length};
      s.result=result;s.phase='done';s.history.push({stage:s.stages[s.stageIndex].id,result:structuredClone(result)});
      if(result.passed){if(s.stages[s.stageIndex].integrated){if(s.targetGame!=='zen')(state.goalCutoffs??={})[operationGoalKey(s.targetGame,s.skill,s.methodId,s.contentVersion)]=now;else if(s.towerScopeKey)(state.goalCutoffs??={})[towerGoalKey(s.towerScopeKey,s.methodId,s.contentVersion)]=now;}const stage=s.stages[s.stageIndex].id;if(!s.completed.includes(stage))s.completed.push(stage);state.completions[[s.contentVersion,s.skill,s.methodId,stage].join('|')]??=now;}
    }else s.phase='ready';s.revision++;return;
  }
  reject('Thao tác luyện không hợp lệ.');
}

export function mergeOperationOwners(into:OperationOwner,from:OperationOwner){
  if(!from.operations)return;const a=store(into),b=from.operations;
  for(const [k,v]of Object.entries(b.exposures))a.exposures[k]=Math.max(v,a.exposures[k]??0);
  for(const [k,v]of Object.entries(b.completions))a.completions[k]=Math.min(v,a.completions[k]??Infinity);
  for(const [k,v]of Object.entries(b.goalCutoffs??{}))(a.goalCutoffs??={})[k]=Math.max(v,a.goalCutoffs?.[k]??0);
  a.preferences={...(b.preferences??{}),...(a.preferences??{})};Object.assign(a.saved,b.saved);if(b.active){if(a.active?.id!==b.active.id)suspend(b.active);if(!a.active)a.active=b.active;else if(a.active.id!==b.active.id)a.saved[b.active.id]=b.active;}
}
