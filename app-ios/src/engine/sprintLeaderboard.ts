import type { SprintMasteryState } from './sprintMastery';
import { MASTERY_VERSION } from './sprintMastery';
import type { SprintModeBoard, SprintBoardTier } from './sprintLeaderboardTypes';
import { localeTag } from '../i18n/core';

export function rankedSprintTier(state?:SprintMasteryState):Exclude<SprintBoardTier,'all'> {
 const best=state?.version===MASTERY_VERSION?state.best:{};
 const tier=state?.tier??1;
 return (best?.[tier]>0?tier:Math.max(1,...Object.keys(best??{}).filter(k=>Number(k)>=1&&Number(k)<=5&&best[k]>0).map(Number))) as Exclude<SprintBoardTier,'all'>;
}
export function sprintBoardGoal(board:SprintModeBoard|null,tier:SprintBoardTier,currentTier:number,locale=localeTag()) {
 const mine=board?.me;
 if(!mine){
  if(tier!=='all'&&tier>currentTier)return `Đạt chuẩn ở Bậc ${currentTier} để mở Bậc ${Math.min(5,currentTier+1)}.`;
  return 'Chơi một ván ở bậc này để đặt kỷ lục đầu tiên.';
 }
 if(mine.rank===1)return tier==='all'?'Bạn đang đứng đầu đền. Giữ ngôi đi!':`Bạn đang đứng đầu Bậc ${tier}. Giữ ngôi đi!`;
 const goal=mine.goal;if(!goal)return 'Thử phá kỷ lục của chính mình!';
 if('tierUp' in goal){const g=goal.tierUp;return `Lên Bậc ${g.tier} là nhảy lên khoảng hạng #${g.landingRank} (vượt ${g.passed} người).`;}
 const seconds=(goal.value/1000).toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2});
 return goal.bracket===1?`Nhanh hơn ${seconds} giây để lên #1.`:`Nhanh hơn ${seconds} giây để vào Top ${goal.bracket}.`;
}
