import { SKILLS, tierOfD } from './skills';
import { createRng } from './rng';
import type { Question } from './questions';

/** Bậc sản phẩm tách khỏi level câu hỏi; bậc 1 giữ lộ trình s6, thêm chống lặp của s7. */
export const LEGACY_MASTERY_VERSION = 'sprint-mastery-v1';
export const PREVIOUS_MASTERY_VERSION = 'sprint-mastery-v2';
export const MASTERY_VERSION = 'sprint-mastery-v3';
export const isMasteryVersion=(v:unknown):v is string=>v===MASTERY_VERSION||v===PREVIOUS_MASTERY_VERSION||v===LEGACY_MASTERY_VERSION;
const LEGACY_TIERS = [
  { tier:1, core:20, seconds:50, name:'Khởi động', skills:[] as string[] },
  { tier:2, core:16, seconds:55, name:'Tăng tốc', skills:['C6','X3'] },
  { tier:3, core:13, seconds:60, name:'Linh hoạt', skills:['C6','X3','X2'] },
  { tier:4, core:10, seconds:65, name:'Bứt phá', skills:['C6','X3','X2','M5','P2'] },
  { tier:5, core:8, seconds:70, name:'Chinh phục', skills:['C6','X3','X2','M5','P2'] },
] as const;
/** Mỗi danh sách là số vị trí cần giải đúng; hai câu đầu vẫn dùng đường đề s6. */
const V2_TIERS = [
 {tier:1,core:20,seconds:45,name:'Khởi động',skills:[] as string[],plan:[] as string[]},
 {tier:2,core:14,seconds:49,name:'Tăng tốc',skills:['C6','X3'],plan:['C6','X3','C6','X3','C6','X3']},
 {tier:3,core:10,seconds:53,name:'Linh hoạt',skills:['C6','X3','X2','C7','M6'],plan:['C6','X3','X2','C6','X3','C7','C6','X3','X2','M6']},
 {tier:4,core:6,seconds:55,name:'Bứt phá',skills:['C6','X3','X2','C7','M6','C8','M5','P2'],plan:['C6','X3','C8','X2','M5','C7','P2','M6','C6','C8','X3','M5','X2','P2']},
 {tier:5,core:4,seconds:60,name:'Chinh phục',skills:['C6','X3','X2','C7','M6','C8','M5','P2','C9','X5','P3'],plan:['C6','X3','C9','X2','X5','C7','P3','M6','C8','C9','M5','X5','P2','P3','X2','M6']},
] as const;
/** V3 giảm số vị trí mới, giữ mốc thời gian; bậc 4 không dồn nhân vào cuối ván. */
export const SPRINT_TIERS = [
 {tier:1,core:20,seconds:45,name:'Khởi động',skills:[] as string[],plan:[] as string[]},
 {tier:2,core:15,seconds:49,name:'Tăng tốc',skills:['C6','X3'],plan:['C6','X3','C6','X3','C6']},
 {tier:3,core:12,seconds:53,name:'Linh hoạt',skills:['C6','X3','X2','C7','M6'],plan:['C6','X3','X2','C6','X3','C7','X2','M6']},
 {tier:4,core:9,seconds:55,name:'Bứt phá',skills:['C6','X3','X2','C7','M6','C8','M5','P2'],plan:['C6','X3','C8','X2','M5','C7','P2','M6','C8','X3','P2']},
 {tier:5,core:6,seconds:60,name:'Chinh phục',skills:['C6','X3','X2','C7','M6','C8','M5','P2','C9','X5','P3'],plan:['C6','X3','C9','X2','X5','C7','P3','M6','C8','C9','M5','X5','P2','P3']},
] as const;
export const tierConfig=(tier:number,version:string=MASTERY_VERSION)=>(version===LEGACY_MASTERY_VERSION?LEGACY_TIERS:version===PREVIOUS_MASTERY_VERSION?V2_TIERS:SPRINT_TIERS)[Math.max(0,Math.min(4,tier-1))];
export interface SprintMasteryState {
 version:string; tier:number; completed:boolean; passes:number; recent:boolean[];
 best:Record<string,number>; attempts:number; verified:boolean;
 previousBest?:Record<string,number>;previousCompleted?:boolean;
}
export const emptyMastery=():SprintMasteryState=>({version:MASTERY_VERSION,tier:1,completed:false,passes:0,recent:[],best:{},attempts:0,verified:true});
export const MASTERY_MEASURE_VERSION = 'mastery-measure-v1';
export interface MasteryProgress { version:string; tier:number; passes:number; recent:boolean[]; completed:boolean }
export const masteryProgress=(s:SprintMasteryState):MasteryProgress=>({version:s.version,tier:s.tier,passes:s.passes,recent:[...s.recent],completed:s.completed});
export interface MasteryObservation { version:string; ticket:string; finishedAt:number; before:MasteryProgress|null; after:MasteryProgress; promoted:boolean; completedNow:boolean }
export interface MasteryPlayContext { tier:number; ticket?:string; passes?:number; completed?:boolean; verified?:boolean }
export interface MasteryResult { tier:number; passed:boolean; promoted:boolean; completedNow:boolean; state:SprintMasteryState; observation?:MasteryObservation }
/** Số vị trí câu mới cố định theo câu đúng, sai không giúp né hết phần thử thách. */
export function isMasterySlot(tier:number,correct:number,version:string=MASTERY_VERSION){
 if(tier<=1||correct<2||correct>=20)return false;
 const count=20-tierConfig(tier,version).core,slot=correct-2;
 return Math.floor((slot+1)*count/18)>Math.floor(slot*count/18);
}
export function masteryQuestion(base:Question,seed:number,tier:number,correct:number,attempt:number,version:string=MASTERY_VERSION,retry=0):Question {
 if(!isMasterySlot(tier,correct,version))return base;
 const cfg=tierConfig(tier,version),rng=createRng((seed^Math.imul(attempt+1,0x45d9f3b)^Math.imul(retry,0x27d4eb2d))>>>0);
 // Giữ nguyên thuật toán v1 để chấm ván đang chơi hoặc còn trong hàng đợi cũ.
 const newBefore=Math.floor((correct-2)*(20-cfg.core)/18);
 const advanced=tier>=4&&newBefore>=(tier===4?8:8);
 const ids=advanced?['M5','P2']:cfg.skills.filter(id=>id!=='M5'&&id!=='P2');
 const skillId=version===LEGACY_MASTERY_VERSION?ids[newBefore%ids.length]:(version===PREVIOUS_MASTERY_VERSION?V2_TIERS:SPRINT_TIERS)[tier-1].plan[newBefore];
 const skill=SKILLS.find(s=>s.id===skillId)!;
 return {...skill.gen(rng),skill:skill.id,d:skill.d,diff:tierOfD(skill.d)};
}
