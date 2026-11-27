// Guided pilot bank has quotients 21–28 (example 24): 10/20/30 brackets the target.
export const TRIAL_GROUPS=[10,20,30];
export const usesTrials=s=>s.growingDiagram===true&&s.trialScaffold===true&&(!s.adaptivePractice||s.phase==='learn'||(!s.modelExpanded&&(s.supportLevel??0)===0)||(s.modelExpanded&&s.values.base===undefined));
const t=(id,label,expression,answer,hints,error)=>({id,label,expression,answer,hints,error});
export function trialTasks(s,q){const v=s.values,groups=v.select??20,chunk=v.chunk??groups*q.b,left=q.a-chunk,tail=q.answer-groups;return[
 ...TRIAL_GROUPS.map((n,i)=>t('trial'+n,i===0?'Thử lấy 10 nhóm trước':`Thử ${n} nhóm`,`${q.b} × ${n} = □`,q.b*n,[`Mỗi nhóm có ${q.b}. Tính ${n} nhóm như nhau.`,`${q.b} × ${n/10} = ${q.b*n/10}, rồi nhân 10: ${q.b*n}.`],`Đang tính ${n} nhóm ${q.b}. Lấy ${q.b} nhân ${n}.`)),
 t('select','Lấy nhiều nhất bao nhiêu nhóm?',`Chọn số nhóm không vượt tổng ${q.a}`,20,[`So ba tổng bạn vừa tính với ${q.a}. Bỏ mốc đã vượt tổng.`,`${q.b} × 20 = ${q.b*20}, chưa vượt ${q.a}; ${q.b} × 30 = ${q.b*30}, đã vượt. Chọn 20 nhóm.`],`Chọn số nhóm nhiều nhất trong 10, 20, 30 mà tổng chưa vượt ${q.a}.`),
 t('left','Còn lại bao nhiêu?',`${q.a} − ${v.chunk??'…'} = □`,left,[`Cả thanh có ${q.a}. Đã lấy ${chunk}.`,`${q.a} − ${chunk} = ${left}.`],`Lấy tổng ${q.a} trừ phần đã chọn ${chunk}.`),
 t('tail','Phần còn lại có bao nhiêu nhóm?',`${v.left??'…'} ÷ ${q.b} = □`,tail,[`Chia phần còn lại ${left} thành các nhóm ${q.b}.`,`${q.b} × ${tail} = ${left}.`],`Tìm số nhóm ${q.b} ghép đủ ${left}, không nhập lại lượng ${left}.`),
 t('final','Cộng hai phần thương',`${v.base??'…'} + ${v.tail??'…'} = □`,q.answer,['Cộng số nhóm của hai phần.',`${groups} + ${tail} = ${q.answer}.`],'Cộng hai số nhóm, không cộng các lượng trên thanh.')
]}
export function trialReady(s,id){const v=s.values;if(id.startsWith('trial')){const index=TRIAL_GROUPS.indexOf(Number(id.slice(5)));return index>=0&&TRIAL_GROUPS.slice(0,index).every(n=>Object.hasOwn(v,'trial'+n));}if(id==='select')return TRIAL_GROUPS.every(n=>Object.hasOwn(v,'trial'+n));if(id==='left')return Object.hasOwn(v,'chunk');if(id==='tail')return Object.hasOwn(v,'left')&&Object.hasOwn(v,'base');if(id==='final')return Object.hasOwn(v,'base')&&Object.hasOwn(v,'tail');return false;}
