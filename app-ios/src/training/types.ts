import {type TargetGame} from './speedGoals';
export interface Benchmark {
  targetGame?: TargetGame;
  scoring?: 'per_question';
  budgetMs?: number;
  contentLabel?: string;
  targetNotes?: string;
  questionTargets?: Record<string,{skill:string;budgetMs:number;targetMs:number}>;
  tier?: number;
  sourceHash: string;
  snapshotAt: string;
  profiles: number;
  correctQuestions: number;
  id: string;
  version: string;
  scope: string;
  rawBenchmarkMs: number;
  targetMs: number;
  total: number;
  minCorrect: number;
  provisional: boolean;
  blueprint: string;
  source: string;
}
export interface Stage {
  id: string;
  title: string;
  example: { q: string; a: number };
  method: string;
  types: string[];
  kind: string;
}
export interface CatalogItem {
  id: string;
  title: string;
  group: string;
  example: { q: string; a: number };
  stages: Stage[];
  benchmark: Benchmark | null;
  blitzBenchmark?: Benchmark | null;
  benchmarks?: Benchmark[];
  speedBlueprint?: string[][];
  speedUnavailable?: string | null;
}
export interface PracticePathStep extends Stage {
  branch?:string;
  status: 'current' | 'complete' | 'skipped' | 'pending' | 'not_selected';
}
export interface PracticePathView {
  entry: string | null;
  goal: 'accuracy' | 'speed';
  steps: PracticePathStep[];
  previous: { stage: string; result: Result } | null;
  speedTarget?: number | null;
  speedOptional?: boolean;
}
export type Source = "free" | "guided";
export type Mode = "accuracy" | "mixed" | "speed";
export interface QuestionView {
  targetMs?: number;
  id: string;
  type: string;
  prompt: string;
  slots: number;
  missing: boolean;
  assisted: boolean;
}
export interface Result {
  outcome:
    | "stage_complete"
    | "mixed_pass"
    | "mixed_fail"
    | "speed_pass"
    | "too_slow"
    | "insufficient_accuracy"
    | "timing_invalid";
  correct: number;
  total: number;
  meanMs: number | null;
  targetMs: number | null;
  milestones: number[];
  passed: number[];
  achieved: number[];
  withinTarget?: number;
  targetGame?: TargetGame;
}
export interface SessionView {
  targetGame?: TargetGame;
  speedGoal?: Benchmark | null;
  path?: PracticePathView | null;
  route: { phase: string; skipped: string[]; probeIndex: number; stages?: string[] } | null;
  id: string;
  revision: number;
  source: Source;
  skill: string;
  stage: string | null;
  mode: Mode;
  phase: "stage_ready" | "ready" | "active" | "feedback" | "paused" | "help" | "empty" | "done";
  question: QuestionView | null;
  types: string[];
  completed: string[];
  positions: string[];
  total: number;
  index: number;
  minCorrect: number | null;
  benchmark: Benchmark | null;
  milestones: number[];
  timingValid: boolean;
  feedback: null | {
    kind: string;
    answer: string;
    steps: string[];
    delay: number;
  };
  help: null | { steps: string[]; values: number[]; method?: string };
  result: Result | null;
}
export interface Suggestion {
  selectionPolicyVersion?: string;
  /** null means routing was attempted but no compatible course was resolved. */
  libraryCourseId?: string | null;
  tower?: import('./towerTypes').TowerNeed & {priorityRank:number};
  operationMethodId?: string;
  operationSourceSkill?: string;
  /** Skill actually practised; source may name a generator before a Tower transform. */
  operationTargetSkill?: string;
  targetGame?: TargetGame;
  contentPending?: boolean;
  title?: string;
  need?: {accuracy:number;speed:number;score:number;questions:number;errors:number;timed:number;overTarget:number;ngu:number;runs:number};
  benchmarkId?: string;
  explanation?: SuggestionExplanation;
  evidenceQuality?: "direct" | "supplemented";
  historyEvidence?: {policy:string;source:'legacy-questions';timing:'unknown'};
  budgetMeasured?: boolean;
  credits?: string[];
  evidence?: string[];
  skill: string;
  mode: "accuracy" | "speed";
  reason: string;
  meanMs: number | null;
  targetMs: number | null;
  milestones: number[];
  stage: string | null;
}
export interface SuggestionObservation {
  runNumber: number;
  questionNumber: number;
  mode: 'sprint'|'blitz'|'zen';
  prompt: string;
  answer: number;
  outcome: 'correct'|'wrong'|'skipped';
  elapsedMs: number|null;
}
export interface SuggestionExplanation {
  sprintRuns: number;
  questions: number;
  correct: number;
  wrong: number;
  skipped: number;
  wrongRuns: number;
  supplementalRuns: number;
  errors: SuggestionObservation[];
  supplementalErrors: SuggestionObservation[];
  laterCorrect: SuggestionObservation[];
  latestError: SuggestionObservation|null;
  stageTitle: string|null;
  validSpeedQuestions: number;
  slowRuns: number;
  rank: number;
  rankingBasis: 'budget'|'recurrence';
}
export interface TrainingState {
  operationContentVersion?: string;
  operationProgress?: Record<string,Record<string,string[]>>;
  operationPreferences?: Record<string,string>;
  operationSuggestions?: {sprint:Suggestion[];blitz:Suggestion[];zen?:Suggestion[]};
  towerSelection?: {policyVersion:string;evaluatedAt:number;windowRunIds:string[];selected:import('./towerTypes').TowerNeed[];unavailableNeeds:(import('./towerTypes').TowerNeed&{reason:string})[];coverage:Record<string,number>;status:string};
  operationCatalog?: import('./operationTypes').OperationItem[];
  operationSession?: import('./operationTypes').OperationSessionView|null;
  operationSaved?: import('./operationTypes').OperationSessionView[];
  operationCompletions?: Record<string,number>;
  mastery?: {tier:number;completed:boolean} | null;
  fixture?: FixtureContext;
  preview?: { prompt: string; steps: string[]; values: number[]; method?: string };
  catalog: CatalogItem[];
  session: SessionView | null;
  saved: SessionView[];
  completions: Record<string, number>;
  suggestions: Suggestion[];
  blitzSuggestions?: Suggestion[];
  environment: "staging";
}
export interface Command {
  targetGame?: TargetGame;
  flowVersion?: 2;
  fixtureRevision?: number;
  fixtureCase?: string;
  requestId: string;
  action:
    | "begin_stage"
    | "retry_stage"
    | "preview"
    | "start"
    | "present"
    | "answer"
    | "next"
    | "help"
    | "close_help"
    | "finish_lesson"
    | "pause"
    | "resume"
    | "recover"
    | "leave";
  sessionId?: string;
  revision?: number;
  questionId?: string;
  skill?: string;
  stage?: string;
  mode?: Mode;
  source?: Source;
  answer?: string | null;
  elapsedMs?: number;
  timingValid?: boolean;
}
export const seconds = (n: number | null | undefined) =>
  n == null ? "—" : (n / 1000).toFixed(2).replace(".", ",");

export interface FixtureContext {
  revision?: number;
  selected: string;
  asOf: number;
  lastReceivedAt: number;
  cases: {id:string;label:string;source:'real'|'synthetic';tier:number;completed:boolean;runCount:number;questionCount:number;expected:Suggestion[]}[];
}
