// Huy's 23 October decision: the same short batch contract for mixed and speed.
export const PRACTICE_BATCH = {
  version: "practice-batch-8-2026-10-23-v1",
  total: 8,
  minCorrect: 7,
} as const;

export interface BatchPolicy {
  version: string;
  total: number;
  minCorrect: number;
}
