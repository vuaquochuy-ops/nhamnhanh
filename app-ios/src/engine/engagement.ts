import {type SprintResultMeasure} from './sprintResultTracking';
import {type TowerQuestionMeta} from './questions';
import {RANKED_HOC_EVENTS} from './rankedHocMeasure';
/** App 1.0.3 (spec 2.7): quảng cáo, gói Bỏ quảng cáo, ATT, đổi ngôn ngữ. Server cần nhận trước khi 1.0.3 live. */
export const MONETIZATION_EVENTS = ['ad_load','ad_show','ad_revenue','ad_close','ad_skipped_by_rule','iap_entry_view','iap_view','iap_tap','iap_result','att_result','language_change'] as const;
export const AD_SKIP_REASONS = ['first_open','early_games','first_game_of_open','games_gap','play_time','clock','daily_cap','not_loaded','blocked_screen','arm_c','ad_free'] as const;
export type AdSkipReason = typeof AD_SKIP_REASONS[number];
/** Đo bổ sung, độc lập sự kiện distribute và luật chơi đã có. */
export const ENGAGEMENT_VERSION = 'engagement-v1';
export const PROMPT_BUDGET_RELEASE = '2026-11-04-result-prompt-budget-v1';
/** App 1.0.2 (17/11/2026): đo đầy đủ Đấu hạng + Học Hành (ranked-hoc-measure-v1). Server production nhận nhãn này; app/web vẫn tách bằng browser='native'. 1.0.1 giữ nhãn 2026-11-04-app-1.0.1. */
export const APP_NATIVE_RELEASE = '2026-11-17-ranked-hoc-tracking';
export const APP_VERSION = '2026-11-04-group-lobby';
export const ENGAGEMENT_EVENTS = ['screen_view','mode_select','play_ready','first_submit','result_view','result_action','page_exit','auth_flow','layout_open','layout_change','client_error','game_visit','game_interaction','mastery_view','mastery_promote','group_flow','tower_save','practice_flow','library_flow','escape_flow','homescreen_flow','versus_invite','room_view','prompt_suppressed','ranked_queue_join','ranked_queue_cancel','ranked_match_found','ranked_match_end','ranked_result_action','ranked_lock','hoc_hanh_open','hoc_hanh_card','hoc_hanh_howto','hoc_hanh_start','hoc_hanh_finish',...RANKED_HOC_EVENTS,...MONETIZATION_EVENTS] as const;
export type EngagementEvent = typeof ENGAGEMENT_EVENTS[number];
export interface QuestionMeasure { observedAt?:number; tower?:TowerQuestionMeta; n: number; skill?: string; level?: number; d?: number; ms: number; outcome: 'correct'|'wrong'|'skip'|'timeout'; }
export interface EngagementData extends Partial<SprintResultMeasure> {
 bot?:number;rated?:number;rankedRating?:number;rankedRD?:number;rankedPlacement?:number;rankedWaitMs?:number;rankedGap?:number;rankedTier?:number;rankedBefore?:number;rankedAfter?:number;rankedBeforeTier?:number;rankedAfterTier?:number;rankedPromoted?:number;rankedDemoted?:number;rankedPlacedNow?:number;rankedCancelCount?:number;rankedResult?:string;rankedReason?:string;rankedAction?:string;rankedDifficulty?:string;
 rankedMatch?:string;rankedCancelVia?:string;rankedRole?:string;rankedBlock?:string;rankedPage?:string;rankedOrigin?:string;rankedFilter?:string;rankedSurface?:string;rankedResume?:string;rankedPool?:string;rankedPoolVersion?:string;rankedRequeue?:number;fromHistory?:number;rankedTries?:number;rankedViewMs?:number;rankedSkipped?:number;rankedBestCombo?:number;rankedMeanMs?:number;rankedHistoryRows?:number;leaderboardTab?:string;lang?:string;practiceVisit?:string;
 hocOrigin?:string;hocVia?:string;hocView?:string;hocWhich?:string;hocReceipt?:string;hocAction?:string;step?:number;steps?:number;tries?:number;loadMs?:number;waitMs?:number;answered?:number;timeout?:number;score2?:number;grade?:number;hocError?:number;viewMs?:number;
 levelNo?:number;nacId?:string;kind?:string;attemptNo?:number;configVersion?:string;ticketId?:string;result?:string;n?:number;counted?:number;skip?:number;late?:number;passedBefore?:boolean;
 fontScale?:number;
 updateId?:string|null;runtimeVersion?:string|null;channel?:string|null;isEmbeddedLaunch?:boolean;
 installPlatform?:string;escapeMethod?:string;fromApp?:number;browserContext?:string;hsRounds?:string;skipReason?:string;guideStage?:string;hintReason?:string;pairTotal?:string;joinVia?:string;inviteError?:string;
 displayMode?:string;guideKind?:string;source?:string;restoreReason?:string;
 inApp?:string|null;sourceInApp?:string;escapeAction?:string;escapeCompleted?:number;escapePb?:number;escapeElapsedMs?:number;
 authDefault?:string;remembered?:number;authFrom?:string;authReason?:string;authField?:string;authRule?:string;authChoice?:string;hasUsername?:number;hasNote?:number;hasPhone?:number;
 egg67?:number;egg67Discarded?:number;egg67SinceMs?:number;
 library?:import('./libraryMeasure').LibraryMeasure;
 practice?:import('./practiceMeasure').PracticeMeasure;
 towerSaveState?:string;towerSaveStage?:string;towerSaveCode?:number;towerSaveRanked?:number;
 towerMeasure?:string;towerContent?:string;towerEnd?:string;towerCurrent?:TowerQuestionMeta;towerPresented?:TowerQuestionMeta[];
 versusMeasure?:string;versusArm?:string;versusMatch?:string;versusHp?:number;versusDamage?:number;versusSelfDamage?:number;versusHealed?:number;versusDangerMs?:number;versusEscapes?:number;versusDeficit?:number;
 groupFinal?:string;groupThroneVersion?:string;groupMeasure?:string;groupAction?:string;groupSession?:string;groupRound?:string;groupRoundNo?:number;groupPlace?:number;groupAward?:number;groupTotal?:number;groupParticipants?:number;groupCopy?:string;groupView?:string;

 masteryMeasure?:string;masteryPassesBefore?:number;masteryPassesAfter?:number;masteryTierBefore?:number;masteryTierAfter?:number;masteryVerified?:number;masteryPassed?:number;masteryPromoted?:number;masteryCompletedBefore?:number;masteryFinishedAt?:number;
 playTimeMeasure?:string;inputActiveMs?:number;
 masteryTicket?:string;sprintTier?:number;masteryVersion?:string;masteryPasses?:number;masteryCompleted?:number;skipped?:number;penalty?:number;
 activation?:string;activationSession?:string;activationFirstSession?:string;activationFirstAt?:number;activationActiveAt?:number;activationStorage?:string;activationEligible?:number;activationSeq?:number;pageId?:string;interactionEvidence?:string;recordScope?:string;recordStatus?:string;recordBefore?:number;resultValue?:number;
 schema?: string; app?: string; browser?: string; auth?: string; layout?: string; screen?: string; action?: string; status?: string; origin?: string; entry?: string;
 firstInputMs?: number; firstSubmitMs?: number; acceptedInputs?: number; staleInputs?: number; duplicatePointers?: number;
 questionNo?: number; skill?: string; questionLevel?: number; questionD?: number; lastOutcome?: string; wrongStreak?: number;
 resultCopy?:string;resultCause?:string;resultWon?:number;h2hGap?:number;
 previousPlay?: string; questions?: QuestionMeasure[];
 /** 1.0.3: gắn vào mọi sự kiện + thuộc tính sự kiện quảng cáo/gói/ATT/ngôn ngữ (spec 2.7). */
 storefront?:string;adsArm?:'A'|'C'|'off';adsCfg?:number;adFree?:0|1;regionCode?:string;deviceLang?:string;tz?:string;tzOffset?:number;langSource?:string;
 adFormat?:'interstitial';adResult?:'loaded'|'failed';adError?:string;adPlacement?:'pregame_retry'|'pregame_home'|'pregame_card';gamesLifetime?:number;daysSinceFirstOpen?:number;adsToday?:number;
 valueMicros?:number;currency?:string;precision?:string;adSkip?:AdSkipReason;iapOrigin?:'home_button'|'account_row';iapAction?:'buy'|'restore';iapResult?:'purchased'|'cancelled'|'failed'|'restored'|'pending'|'not_found';priceMicros?:number;
 att?:'authorized'|'denied'|'restricted'|'not_determined';from?:'vi'|'en';to?:'vi'|'en';wasAuto?:0|1;
}
/** Chỉ gom RAM trong ván, gửi theo nhịp sẵn có. Không lưu số người chơi gõ. */
export class EngagementMetrics {
 constructor(public onInteraction?:()=>void){}
 acceptedInputs=0; staleInputs=0; duplicatePointers=0; questionNo=0; wrongStreak=0;
 currentTower?:TowerQuestionMeta; presented:TowerQuestionMeta[]=[];
 present(meta:TowerQuestionMeta){if(this.currentTower&&this.currentTower.floor===meta.floor&&this.currentTower.slot===meta.slot&&this.currentTower.attempt===meta.attempt)return;this.currentTower={...meta};this.presented.push({...meta});}
 last: QuestionMeasure | undefined; pending: QuestionMeasure[]=[];
 answer(outcome: QuestionMeasure['outcome'], ms=0, meta: {skill?:string;level?:number;d?:number;tower?:TowerQuestionMeta}={}) {
  if(outcome!=='timeout')this.onInteraction?.();
  const row={...(meta.tower?{observedAt:Date.now()}:{}),n:++this.questionNo, outcome, ms:Math.max(0,Math.round(ms)),skill:meta.skill,level:meta.level,d:meta.d,...(meta.tower?{tower:meta.tower}:{})};
  this.last=row; this.wrongStreak=outcome==='correct'?0:this.wrongStreak+1;
  this.pending.push(row);
 }
 take(): EngagementData {
  const questions=this.pending.splice(0,40),towerPresented=this.presented.splice(0,40);
  return {...(this.currentTower?{towerMeasure:'tower-measure-v2',towerContent:'tower-content-v1',towerCurrent:this.currentTower}:{}),...(towerPresented.length?{towerPresented}:{}),acceptedInputs:this.acceptedInputs,staleInputs:this.staleInputs,duplicatePointers:this.duplicatePointers,
   questionNo:this.questionNo,lastOutcome:this.last?.outcome,wrongStreak:this.wrongStreak,...(questions.length?{questions}:{})};
 }
}
let diagnostics: EngagementMetrics | null=null;
export function setInputDiagnostics(value:EngagementMetrics|null){diagnostics=value;}
export function inputDiagnostic(kind:'acceptedInputs'|'staleInputs'|'duplicatePointers'){if(diagnostics){diagnostics[kind]++;if(kind==='acceptedInputs')diagnostics.onInteraction?.();}}
