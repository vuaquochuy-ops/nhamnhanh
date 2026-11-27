/**
 * Nhẩm Nhanh — UI adapter contract, 22 Oct 2026.
 * Integration target, NOT a description of existing backend endpoints.
 * UI renders engine-owned progress/outcomes; never awards progress from a local counter.
 */
export type TrainingMode = 'accuracy' | 'mixed' | 'speed';
export type QuestionStatus = 'pending' | 'current' | 'correct' | 'incorrect' | 'assisted' | 'skipped';
export type PersistenceStatus = 'saved' | 'saving' | 'retry_required';

export interface TrainingCatalogItem {
  id: string;
  title: string;
  group: string;
  example: { prompt: string; answerKind: 'result' | 'missing_operand' };
  contentVersion: string;
  stages: StageConfig[];
  speed: { available: true; benchmark: SpeedBenchmark } |
    { available: false; reason: 'benchmark_missing' | 'batch_unavailable' };
}
export interface StageConfig {
  id: string;
  title: string;
  example: string;
  methodSummary: string;
  guidanceAvailable: boolean;
  // No prerequisite lock in free practice. Stage selection never grants credit.
  completion: { kind: 'distinct_types'; requiredTypeIds: string[] } |
    { kind: 'fixed_batch'; total: number; minCorrect: number; batchBlueprintId: string };
}
export interface SpeedBenchmark {
  id: string;
  version: string;
  scopeId: string;
  batchBlueprintId: string;
  targetMeanMs: number;
  total: number;
  minCorrect: number;
  provisional: boolean;
  source: string;
}
export interface StageProgress {
  stageId: string;
  completedTypeIds: string[];
  completedAt: string | null;
  // Historical completion survives a later unsuccessful run.
  persistence: PersistenceStatus;
}
export interface QuestionView {
  id: string;
  typeId: string;
  prompt: string;
  answerKind: 'result' | 'missing_operand';
  input: { slots: number; allowedKeys: string[]; autoSubmit: boolean };
  assistanceUsed: boolean;
  // Never ship a new question's answer only to draw the UI. Feedback supplies it after reveal.
}
export type ProgressView =
  { kind: 'distinct_types'; total: number; completedTypeIds: string[];
    positions: { typeId: string; ordinal: number; status: 'pending' | 'current' | 'completed' }[] }
  | { kind: 'batch'; total: number; currentQuestionNumber: number; minCorrect: number;
    positions: { questionId: string; ordinal: number; status: QuestionStatus }[] };

export interface SessionView {
  id: string;
  revision: number;
  source: 'free_practice';
  typeId: string;
  stageId: string | null;
  mode: TrainingMode;
  contentVersion: string;
  benchmark: SpeedBenchmark | null; // Freeze version for the whole speed run.
  progress: ProgressView;
  question: QuestionView;
  inputEnabled: boolean;
  questionElapsedMs: number | null;
  timerState: 'not_used' | 'running' | 'paused' | 'invalid';
  saveStatus: PersistenceStatus;
}
export interface FeedbackView {
  questionId: string;
  kind: 'correct' | 'incorrect' | 'assisted' | 'skipped';
  creditedTypeId: string | null;
  answer: string;
  workedSteps: string[];
  // Incorrect: default 5000ms, pause/read and continue available. Correct: short transition.
  advanceAfterMs: number | null;
  canPause: boolean;
  canContinue: boolean;
}
export interface HelpContext {
  origin: 'preparation' | 'active_question';
  returnTo: { sessionId: string; questionId: string } | { typeId: string; stageId: string | null };
  title: string;
  workedExample: string;
  steps: string[];
  // Only active-question help marks that question assisted; preparatory reading does not.
  marksCurrentQuestionAssisted: boolean;
}
export interface GuidanceView {
  parentQuestion: string;
  stepNumber: number;
  stepPrompt: string;
  carriedValues: { label: string; value: string }[];
  independentCredit: false;
}
export type ResultView = {
  sessionId: string;
  mode: TrainingMode;
  outcome: 'stage_complete' | 'speed_pass' | 'too_slow' | 'insufficient_accuracy' | 'timing_invalid';
  total: number;
  correctCount: number;
  minCorrect: number | null;
  meanCorrectMs: number | null;
  targetMeanMs: number | null;
  benchmarkId: string | null;
  provisional: boolean;
  stageCompletedAt: string | null;
  persistence: PersistenceStatus;
};
export type TransportView =
  { status: 'ready' } | { status: 'loading'; scope: 'catalog' | 'session' | 'next_question' | 'result' } |
  { status: 'error'; scope: 'catalog' | 'session' | 'next_question' | 'result'; retryable: boolean; message: string } |
  { status: 'empty_pool'; completedTypeIds: string[] };

export type TrainingCommand =
  | { type: 'session.start'; typeId: string; stageId: string | null; mode: TrainingMode; requestId: string }
  | { type: 'answer.submit'; sessionId: string; questionId: string; revision: number;
      answer: string; timingToken: string | null; requestId: string }
  | { type: 'question.skip' | 'help.open' | 'help.close'; sessionId: string; questionId: string; requestId: string }
  | { type: 'feedback.pause' | 'feedback.continue' | 'session.pause' | 'session.resume' |
      'session.leave' | 'session.retry'; sessionId: string; requestId: string };

/** Display only: backend comparison must use unrounded values, not this string. */
export function formatSeconds(milliseconds: number | null): string {
  if (milliseconds === null || !Number.isFinite(milliseconds) || milliseconds < 0) return '—';
  return (milliseconds / 1000).toFixed(2).replace('.', ',');
}
export function answerPrefix(kind: QuestionView['answerKind']): '=' | '? =' {
  return kind === 'missing_operand' ? '? =' : '=';
}
