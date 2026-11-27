import type {CatalogItem, Mode, SessionView} from '../../src/training/types';

// Navigation only: free practice never grants skipped credits or locks entry.
export function nextPracticeStep(item: CatalogItem, session: SessionView):
  {mode: Mode; stage: string | null; title: string} | null {
  if (session.source !== 'free' || !session.result ||
      !['stage_complete','mixed_pass'].includes(session.result.outcome)) return null;
  const index = item.stages.findIndex(stage => stage.id === session.stage);
  if (index < 0) return null;
  const next = item.stages[index + 1];
  if (next) return {mode: next.kind === 'fixed_batch' ? 'mixed' : 'accuracy', stage: next.id, title: next.title};
  return (session.targetGame==='blitz'?item.blitzBenchmark:item.benchmark) ? {mode: 'speed', stage: null, title: session.targetGame==='blitz'?'Luyện tốc độ Cháy Não':'Luyện cho nhanh'} : null;
}
