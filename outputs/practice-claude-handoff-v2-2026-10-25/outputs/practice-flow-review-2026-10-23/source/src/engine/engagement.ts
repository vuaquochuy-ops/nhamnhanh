import type {TowerQuestionMeta} from './questions';
/** Đo bổ sung, độc lập sự kiện distribute và luật chơi đã có. */
export const ENGAGEMENT_VERSION = 'engagement-v1';
export const APP_VERSION = '2026-10-20-practice-measure-v1';
export const ENGAGEMENT_EVENTS = ['screen_view','mode_select','play_ready','first_submit','result_view','result_action','page_exit','auth_flow','layout_open','layout_change','client_error','game_visit','game_interaction','mastery_view','mastery_promote','group_flow','tower_save','practice_flow'] as const;
export type EngagementEvent = typeof ENGAGEMENT_EVENTS[number];
export interface QuestionMeasure { observedAt?:number; tower?:TowerQuestionMeta; n: number; skill?: string; level?: number; d?: number; ms: number; outcome: 'correct'|'wrong'|'skip'|'timeout'; }
export interface EngagementData {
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
