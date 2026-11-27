import{usesReview,REVIEW_LEVELS,REVIEW_COUNT}from'./review-ladder.js';
import{usesAmounts,AMOUNT_LEVELS,amountProgress,amountLevel,startAmount,breakAmount,amountTasks,amountReady,amountSubmit,afterAmountQuestion,expandAmount}from'./amount-practice.js';
import{trialTasks,trialReady}from'./division-trials.js';
export const ADAPTIVE_LEVELS=['Có hướng dẫn','Tự chọn mốc','Tự tính hai phần','Giải cả câu'];
export const isAdaptive=s=>s.adaptivePractice===true&&s.growingDiagram===true&&s.id==='D6';
export const practiceCount=s=>usesReview(s)?REVIEW_COUNT:isAdaptive(s)?8:20;
export const adaptiveLevel=s=>usesAmounts(s)?amountLevel(s):s.phase==='learn'||s.modelExpanded?0:Math.max(0,Math.min(3,s.supportLevel??0));
const checkpoint=s=>s.progress?.D6?.study8??{level:0,streak:0,nextOffset:0,sessions:0,directProven:false};
export const practiceProgress=s=>usesAmounts(s)?amountProgress(s):checkpoint(s);
export const practiceLevelNames=s=>usesReview(s)?REVIEW_LEVELS:usesAmounts(s)?AMOUNT_LEVELS:ADAPTIVE_LEVELS;
export function startAdaptive(s){if(usesAmounts(s))return startAmount(s);const p=checkpoint(s);return{supportLevel:p.level,supportStreak:p.streak,practiceOffset:p.nextOffset,modelExpanded:false,modelNotice:p.level>0?`Tiếp tục từ mức ${ADAPTIVE_LEVELS[p.level].toLowerCase()}.`:null};}
export const adaptiveIndependent=s=>s.questionMistakes===0&&s.questionHints===0&&!s.modelExpanded&&!s.simulated;
export function breakAdaptiveStreak(s){if(usesAmounts(s))return breakAmount(s);if(!isAdaptive(s)||s.phase!=='practice'||s.simulated)return s;const p=checkpoint(s);return{...s,supportStreak:0,progress:{...s.progress,D6:{...s.progress.D6,study8:{...p,level:s.supportLevel??0,streak:0}}}};}
const task=(id,label,expression,answer,hints,error)=>({id,label,expression,answer,hints,error});
export function adaptiveTasks(s,q){if(usesAmounts(s))return amountTasks(s,q);const l=adaptiveLevel(s),v=s.values;if(l===0&&(!s.modelExpanded||v.base===undefined))return trialTasks(s,q);
 const base=v.base??v.plan??20,chunk=v.chunk??base*q.b,left=q.a-chunk,tail=q.answer-base;
 if(l===3)return[task('final','Tự giải cả phép chia',`${q.prompt} = □`,q.answer,['Tách thành hai phần dễ chia, rồi cộng hai phần thương.','Có thể mở lại sơ đồ để ghi các phần.'],'Chưa đúng. Thử lại hoặc mở sơ đồ để chia từng phần.')];
 const result=[];
 if(l<2){result.push(task('plan','Bạn muốn lấy trước bao nhiêu nhóm?',`Lấy trước □ nhóm`,base,[`Tự thử mốc 10, 20, 30 nhóm ${q.b}. Tổng cần nhỏ hơn ${q.a}.`,`Có thể lấy 20 nhóm: ${q.b} × 20 = ${q.b*20}.`],`Chọn số nhóm tròn chục với tổng nhỏ hơn ${q.a}.`));result.push(task('chunk','Tính phần lấy trước',`${q.b} × ${v.plan??v.base??'…'} = □`,chunk,[`Bạn chọn ${base} nhóm, mỗi nhóm ${q.b}.`,`${q.b} × ${base} = ${chunk}.`],`Giữ số nhóm đã chọn là ${base}, nhân với ${q.b}.`));result.push(task('left','Còn lại bao nhiêu?',`${q.a} − ${v.chunk??'…'} = □`,left,[`Lấy tổng ${q.a} trừ phần đã lấy.`,`${q.a} − ${chunk} = ${left}.`],`Phần còn lại là ${q.a} trừ ${chunk}.`));}
 else result.push(task('base','Tự chọn phần thương đầu',`Lấy trước □ nhóm`,base,[`Tự chọn một số nhóm tròn chục, tổng nhỏ hơn ${q.a}.`,`Có thể lấy 20 nhóm, tương ứng ${q.b*20}.`],`Chọn 10, 20, 30… nhóm, với tổng nhỏ hơn ${q.a}.`));
 result.push(task('tail','Phần còn lại có bao nhiêu nhóm?',l===2?`Phần còn lại: □ nhóm`:`${v.left??'…'} ÷ ${q.b} = □`,tail,[`Đã lấy ${base} nhóm. Nhẩm phần còn lại rồi chia tiếp cho ${q.b}.`,`${q.a} − ${base*q.b} = ${left}; ${left} ÷ ${q.b} = ${tail}.`],`Sau ${base} nhóm đầu, còn ${left}; chia phần đó cho ${q.b}.`));
 result.push(task('final','Cộng hai phần thương',`${v.base??'…'} + ${v.tail??'…'} = □`,q.answer,['Cộng số nhóm của hai phần.',`${base} + ${tail} = ${q.answer}.`],'Cộng hai phần thương để được đáp án của cả câu.'));return result;
}
export function adaptiveReady(s,id){if(usesAmounts(s))return amountReady(s,id);const l=adaptiveLevel(s),v=s.values;if(l===0&&(!s.modelExpanded||v.base===undefined))return trialReady(s,id);if(id==='plan')return true;if(id==='chunk')return Object.hasOwn(v,'plan');if(id==='left')return Object.hasOwn(v,'chunk');if(id==='base')return true;if(id==='tail')return l===2?Object.hasOwn(v,'base'):Object.hasOwn(v,'left');return id==='final'&&(l===3||Object.hasOwn(v,'base')&&Object.hasOwn(v,'tail'));}
export function adaptiveSubmit(s,q,t,value){if(usesAmounts(s))return amountSubmit(s,q,t,value);const n=Number(value),numeric=/^\d+$/.test(String(value));let correct=numeric&&n===t.answer,message=t.error;
 if(t.id==='plan'||t.id==='base'){correct=numeric&&n>0&&n%10===0&&n*q.b<q.a;if(!correct&&n*q.b>=q.a)message=`${q.b} × ${n} = ${q.b*n}, đã tới hoặc vượt ${q.a}. Chọn số nhóm nhỏ hơn.`;}
 if(t.id==='select'&&!correct)message=n===10?`10 nhóm vẫn lấy được; 20 nhóm lấy được nhiều hơn và chưa vượt ${q.a}.`:n*q.b>q.a?`${q.b} × ${n} = ${q.b*n}, đã vượt ${q.a}. Chọn mốc nhỏ hơn.`:t.error;
 if(!correct){const dirty=breakAdaptiveStreak(s);return{...dirty,input:String(value),questionMistakes:s.questionMistakes+1,mistakes:s.mistakes+1,feedback:{correct:false,typed:String(value),message},modelMessage:null};}
 const values={...s.values,[t.id]:n};if(t.id==='select'){values.base=n;values.plan=n;values.chunk=values['trial'+n];}if(t.id==='plan')values.base=n;
 const next={...s,values,input:'',feedback:null,hint:0,peek:false,modelMessage:t.id.startsWith('trial')?`${n} ${n>q.a?'đã vượt':'chưa vượt'} ${q.a}.`:null};
 const pending=adaptiveTasks(next,q).findIndex(t=>!Object.hasOwn(values,t.id)&&adaptiveReady(next,t.id));if(pending>=0)return{...next,step:pending};return{...next,solved:true,progress:s.phase==='learn'&&!s.simulated?{...s.progress,D6:{...s.progress.D6,learn:true}}:s.progress};}
export function afterAdaptiveQuestion(s){if(usesAmounts(s))return afterAmountQuestion(s);if(s.simulated)return{supportLevel:s.supportLevel??0,supportStreak:0,modelExpanded:false,modelMessage:null,modelNotice:null};const old=checkpoint(s),independent=adaptiveIndependent(s),level=s.supportLevel??0;let nextLevel=level,streak=independent?(s.supportStreak??0)+1:0,notice=null,directProven=old.directProven;
 if(level===3&&streak>=2)directProven=true;
 if(level<3&&streak>=2){nextLevel++;streak=0;notice=['','Giờ bạn tự chọn mốc nhé.','Giờ tự nhẩm hai phần; sơ đồ chỉ giữ số nhóm.','Thử giải cả câu nhé. Cần thì mở lại sơ đồ.'][nextLevel];}
 const study8={level:nextLevel,streak:Math.min(streak,2),nextOffset:((s.practiceOffset??0)+s.index+1)%20,sessions:(old.sessions??0)+(s.index===7?1:0),directProven};
 return{supportLevel:nextLevel,supportStreak:study8.streak,modelExpanded:false,modelMessage:null,modelNotice:notice,progress:{...s.progress,D6:{...s.progress.D6,study8}}};}
export function expandAdaptive(s,q){if(usesAmounts(s))return expandAmount(s,q);if(s.solved||s.modelExpanded)return s;const dirty=breakAdaptiveStreak(s),values={...s.values};if(values.base!==undefined)values.plan=values.base;const next={...dirty,values,modelExpanded:true,input:'',feedback:null,hint:0,peek:false,questionHints:s.questionHints+1,modelMessage:null,modelNotice:'Sơ đồ đã mở lại. Các số bạn tìm được vẫn giữ nguyên.'};return{...next,step:adaptiveTasks(next,q).findIndex(t=>!Object.hasOwn(values,t.id)&&adaptiveReady(next,t.id))};}
