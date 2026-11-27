/** Only bounded display metadata; never names, answers or keystrokes. Shared with ingestion. */
export interface SprintResultMeasure {
  resultLayout: 'sprint-v1' | 'blitz-v1' | 'tower-v1';
  positionKind: 'percent' | 'count' | 'fastest' | 'first';
  behindPct?: number; abovePct?: number; faster?: number; fieldTotal?: number;
  fieldSource: 'ticket' | 'cache' | 'bundle' | 'none';
  fieldAgeMs?: number;
  roastId: string;
  goalNear: 'class' | 'tier' | 'floor' | 'record';
  shareUp: boolean; titleUp: boolean;
  insightMs: number;
}
const roastIds = ['machine','prodigy','valedictorian','title_up','worse','record_same','stale','good','middle','first_low','never_give_up','tower_top','tower_timeout','tower_record','tower_worse','tower_stale','tower_wind','tower_high','tower_stairs','tower_again','tower_library','tower_classroom'];
export function cleanSprintResultMeasure(raw: Record<string, unknown>): Partial<SprintResultMeasure> {
  if (typeof raw.resultLayout !== 'string' || !['sprint-v1','blitz-v1','tower-v1'].includes(raw.resultLayout)) return {};
  const out: Partial<SprintResultMeasure> = { resultLayout: raw.resultLayout as SprintResultMeasure['resultLayout'] };
  if (typeof raw.positionKind === 'string' && ['percent','count','fastest','first'].includes(raw.positionKind)) out.positionKind = raw.positionKind as SprintResultMeasure['positionKind'];
  if (typeof raw.fieldSource === 'string' && ['ticket','cache','bundle','none'].includes(raw.fieldSource)) out.fieldSource = raw.fieldSource as SprintResultMeasure['fieldSource'];
  if (typeof raw.roastId === 'string' && roastIds.includes(raw.roastId)) out.roastId = raw.roastId as string;
  if (raw.goalNear === 'class' || raw.goalNear === 'tier' || raw.goalNear === 'floor' || raw.goalNear === 'record') out.goalNear = raw.goalNear;
  for (const key of ['shareUp', 'titleUp'] as const) if (typeof raw[key] === 'boolean') out[key] = raw[key];
  for (const key of ['behindPct','abovePct','faster','fieldTotal','fieldAgeMs','insightMs'] as const) {
    const value = raw[key];
    const max = key.endsWith('Pct') ? 99 : key === 'fieldAgeMs' ? Number.MAX_SAFE_INTEGER : key === 'insightMs' ? 3_600_000 : 100_000_000;
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= max && (key === 'insightMs' || Number.isSafeInteger(value))) out[key] = value;
  }
  return out;
}
