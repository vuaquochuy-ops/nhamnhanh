export const OPERATION_POLICY = 'practice-operation-v1';
export const OPERATION_TOTAL = 20;
export const OPERATION_MIN = 18;
export interface OperationLesson {prompt:string;answer:number;intro:string;steps:{text:string;calculation:string}[];context?:string}
export interface OperationStage {
  lesson?:OperationLesson;
  id: string;
  title: string;
  example: string;
  method: string;
  weight: number;
  targetMs: number;
  maxTargetMs: number;
  budgetMs: number;
  pool: number;
  blocked: boolean;
  integrated: boolean;
}
export interface OperationMethod {
  lesson?:OperationLesson;
  teaching?: {title:string;expression:string}[];
  id: string;
  title: string;
  stages: OperationStage[];
  pool: number;
}
export interface OperationItem {
  id: string;
  title: string;
  group: string;
  d: number;
  members?: string[];
  groupRule?: string;
  methods: OperationMethod[];
}
export interface OperationResult {
  correct: number;
  qualified: number;
  total: number;
  passed: boolean;
  timingInvalid: number;
}
export interface OperationReviewRow {assisted?:boolean;prompt:string;typed:string|null;answer:string;correct:boolean;qualified:boolean;timingValid:boolean;ms:number|null;targetMs:number;steps:string[]}
export interface OperationSessionView {
  review?: OperationReviewRow[];
  repeatAllowed?: boolean;
  id: string;
  revision: number;
  createdAt?: number;
  policyVersion: string;
  contentVersion?: string;
  skill: string;
  title?: string;
  methodId: string;
  targetGame: 'sprint'|'blitz'|'zen';
  source: 'free'|'guided';
  phase: 'stage_ready'|'ready'|'active'|'feedback'|'help'|'paused'|'done'|'empty';
  stageIndex: number;
  stages: OperationStage[];
  completed: string[];
  index: number;
  total: number;
  minQualified: number;
  positions: string[];
  question: null|{id:string;prompt:string;slots:number;budgetMs:number;targetMs:number;timingValid:boolean;assisted:boolean};
  feedback: null|{correct:boolean;qualified:boolean;answer:string;steps:string[];timingValid?:boolean;assisted?:boolean;unanswered?:boolean};
  help: null|{steps:string[]};
  result: OperationResult|null;
  unavailable: null|{code:'insufficient_pool';available:number;required:number;message:string};
}
export interface OperationCommand {
  policyVersion: typeof OPERATION_POLICY;
  requestId: string;
  action: 'start'|'present'|'begin_stage'|'answer'|'next'|'help'|'close_help'|'pause'|'resume'|'recover'|'leave'|'retry_stage'|'resume_saved';
  sessionId?: string;
  revision?: number;
  questionId?: string;
  skill?: string;
  methodId?: string;
  stage?: string;
  source?: 'free'|'guided';
  targetGame?: 'sprint'|'blitz'|'zen';
  answer?: string|null;
  elapsedMs?: number;
  timingValid?: boolean;
  fixtureCase?: string;
  fixtureRevision?: number;
}
