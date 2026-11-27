import {MODES,PENALTY,type ModeId} from './modes';
import {TOWER_MAX_HEARTS,TOWER_REGULAR_QUESTIONS,TOWER_BOSS_BONUS} from './tower';
import {tierConfig,type SprintMasteryState} from './sprintMastery';
import {t} from '../i18n/core';

export type RuleLine = [string, string, string]; // biểu tượng, tiêu đề, nội dung

function baseRules(native=false):Record<ModeId,RuleLine[]>{
 const copy=(source:string,values:Record<string,string|number>)=>native?t(source,values):t(source,values,'vi');
 return {
  sprint: [
    ['🏁', 'Mục tiêu', copy('Giải đúng {0} câu nhanh nhất có thể. Câu hỏi khó dần theo nhịp của bạn.',{'0':MODES.sprint.target!})],
    ['✓', 'Đúng', 'Sang câu mới. Trả lời trước khi thanh tốc độ cạn để giữ mức Thần đồng.'],
    ['✗', 'Sai', copy('+{0} giây phạt vào đồng hồ, mất combo, sang câu mới dễ hơn để lấy lại nhịp.',{'0':PENALTY.sprintWrongMs/1000})],
    ['↷', 'Bỏ qua', copy('+{0} giây phạt, sang câu mới dễ hơn.',{'0':PENALTY.sprintSkipMs/1000})],
  ],
  blitz: [
    ['⏱', 'Mục tiêu', 'Ghi càng nhiều điểm càng tốt trong 1 phút. Câu hỏi khó dần theo nhịp của bạn.'],
    ['✓', 'Đúng', 'Câu càng khó càng nhiều điểm. Trả lời nhanh (Thần đồng) ×1.5, combo nhân thêm tới ×3.'],
    ['✗', 'Sai', copy('−{0} điểm, mất combo, sang câu mới dễ hơn để lấy lại nhịp.',{'0':PENALTY.blitzWrongPoints})],
    ['↷', 'Bỏ qua', copy('−{0} điểm, mất combo, sang câu mới dễ hơn.',{'0':PENALTY.blitzSkipPoints})],
  ],
  zen: [
    ['🏰', 'Leo tháp', 'Mỗi lượt bắt đầu tầng 1 với 3 tim. Giải đúng 8 câu rồi hạ trùm để qua tầng.'],
    ['✓', 'Điểm', 'Câu khó, trả lời nhanh và combo được thêm điểm. Bản leo tháp mới có kỷ lục riêng; thành tích cũ vẫn được giữ.'],
    ['👑', 'Câu trùm', 'Hạ trùm được +500 điểm, hồi 1 tim (tối đa 3). Trùm kiểm tra yêu cầu đã gặp trong tầng.'],
    ['❤️', 'Mất tim', 'Sai, bỏ qua hoặc hết thanh tốc độ đến NGU: mất 1 tim. Câu mới giữ yêu cầu của tầng. Hết 3 tim là kết thúc!'],
  ],
};
}
export const WEB_RULES=baseRules();

/** Native Home and first-run card share the exact same rule rows. */
export function gameRules(mode:ModeId,native=false,mastery?:SprintMasteryState):RuleLine[]{
 if(!native)return WEB_RULES[mode];
 if(mode==='zen')return [
  ['🏰','Leo tháp',t('Mỗi lượt bắt đầu từ tầng 1 với {0} tim. Mỗi tầng có {1} câu, sau đó là câu trùm 👑.',{'0':TOWER_MAX_HEARTS,'1':TOWER_REGULAR_QUESTIONS})],
  ['✓','Điểm','Câu càng khó, trả lời càng nhanh, combo càng dài thì càng nhiều điểm.'],
  ['👑','Câu trùm',t('Hạ trùm được +{0} điểm, hồi 1 tim (tối đa {1}) và lên tầng mới.',{'0':TOWER_BOSS_BONUS,'1':TOWER_MAX_HEARTS})],
  ['❤️','Mất tim',t('Khi sai, bỏ qua, hoặc để thanh tốc độ chạy hết đến NGU. Hết {0} tim là kết thúc.',{'0':TOWER_MAX_HEARTS})],
 ];
 if(mode==='sprint')return [...baseRules(true).sprint,['↗','Bậc',
  mastery?t('Đạt mốc giây ở 2 trong 3 lượt gần nhất để tự lên bậc. Bậc {0}: mốc {1} giây sau phạt.',{'0':mastery.tier,'1':tierConfig(mastery.tier,mastery.version).seconds}):'Đạt mốc giây ở 2 trong 3 lượt gần nhất để tự lên bậc.']];
 return baseRules(true)[mode];
}
