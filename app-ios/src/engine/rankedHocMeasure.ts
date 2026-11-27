import {RANKED_POOLS,RANKED_POOL_VERSION} from './rankedPools';
/**
 * Đo Đấu hạng + Học Hành (17/11/2026, Huy duyệt "Duyệt, làm hết" theo outputs/staging-qa-2026-11-16/tracking-audit.md).
 * Mọi trường là số đếm, cờ 0/1 hoặc giá trị trong danh sách cố định: không tên, mã phòng, phép tính hay số đã gõ.
 * Dùng chung app (gửi) và server (lọc) để hai phía không lệch danh sách.
 */
export const RANKED_HOC_MEASURE='ranked-hoc-measure-v1';
export const RANKED_HOC_EVENTS=['ranked_queue_blocked','ranked_match_aborted','ranked_view','ranked_search_tap','ranked_found_view','ranked_result_view','ranked_reveal','ranked_review','ranked_rematch','ranked_history_more','ranked_rules','ranked_guest_card','ranked_resume','ranked_forfeit','leaderboard_tab','hoc_hanh_view','hoc_hanh_replay','hoc_hanh_result','hoc_hanh_save','hoc_hanh_award'] as const;
const OLD_DIFFICULTY=['Tiểu học / THCS','THPT','Đại học','Học hàm'];
export const RANKED_ENUMS={
 rankedCancelVia:['button','disconnect','found_leave'],
 rankedRole:['left','left_by_other'],
 rankedBlock:['locked','other_window','other_queue','restricted','session','name','offline'],
 rankedPage:['hub','tiers','history','board','match'],
 rankedOrigin:['menu','versus','leaderboard','resume','history','hub'],
 rankedFilter:['wrong','slow','all'],
 rankedSurface:['hub','result','board'],
 rankedResume:['found','missing'],
 rankedPool:RANKED_POOLS.map(p=>p.id),
 rankedPoolVersion:[RANKED_POOL_VERSION],
 rankedDifficulty:[...OLD_DIFFICULTY,...RANKED_POOLS.map(p=>p.name)],
 // Gồm nút sau trận cũ (search_again…practice) và thao tác mới của từng sự kiện.
 rankedAction:['search_again','rematch','history','hub','practice','shown','continue','filter','practice_question','practice_weak','sent','accepted','room','expired','open','close','register','login','stay','leave','more'],
 rankedReason:['finish','leave','disconnect','question_pool_exhausted','server_update','pair_daily_limit','account_deleted','opponent_left'],
} as const;
export const RANKED_COUNTS=['rankedRequeue','fromHistory','rankedTries','rankedViewMs','rankedSkipped','rankedBestCombo','rankedMeanMs','rankedHistoryRows'] as const;
export const HOC_ENUMS={
 hocOrigin:['home_tile','desktop_nav'],
 hocVia:['tap','key'],
 hocView:['map','howto','replay','result','award'],
 hocWhich:['best','recent'],
 hocReceipt:['live','retry'],
 hocAction:['open','detail','collapse','step','complete','play','close','best','recent','all','replay','shown','next','map','retry','continue','login','failed','saved'],
} as const;
export const HOC_COUNTS=['step','steps','tries','loadMs','waitMs','answered','timeout','score2','grade','hocError','viewMs'] as const;
export const LANGS=['vi','en'] as const;
const count=(v:unknown,max=6*3600000)=>Number.isSafeInteger(v)&&(v as number)>=0&&(v as number)<=max;
/** Server: giữ đúng các trường mới hợp lệ; trường lạ hoặc sai giá trị bị bỏ, không làm hỏng cả gói. */
export function cleanRankedHoc(type:string,d:any):Record<string,unknown>{
 const out:Record<string,unknown>={};if(!d||typeof d!=='object')return out;
 if(LANGS.includes(d.lang))out.lang=d.lang;
 if(type.startsWith('ranked_')||type==='leaderboard_tab'){
  for(const [k,values] of Object.entries(RANKED_ENUMS))if((values as readonly string[]).includes(d[k]))out[k]=d[k];
  for(const k of RANKED_COUNTS)if(count(d[k]))out[k]=d[k];
  if(typeof d.rankedMatch==='string'&&/^[a-f0-9-]{36}$/.test(d.rankedMatch))out.rankedMatch=d.rankedMatch;
  if(typeof d.practiceVisit==='string'&&/^[a-f0-9]{32}$/.test(d.practiceVisit))out.practiceVisit=d.practiceVisit;
  if(typeof d.leaderboardTab==='string'&&/^[a-z0-9-]{1,20}$/.test(d.leaderboardTab))out.leaderboardTab=d.leaderboardTab;
 }
 if(type.startsWith('hoc_hanh_')){
  for(const [k,values] of Object.entries(HOC_ENUMS))if((values as readonly string[]).includes(d[k]))out[k]=d[k];
  for(const k of HOC_COUNTS)if(count(d[k]))out[k]=d[k];
 }
 return out;
}
