import {SKILLS} from '../../src/engine/skills';
import {budgetMsForD} from '../../src/engine/speed';
import type {Benchmark, CatalogItem} from '../../src/training/types';

export type TargetGame = 'sprint' | 'blitz' | 'zen';
export const targetGameName = (mode?: TargetGame) => mode === 'zen' ? 'Leo Tháp' : mode === 'blitz' ? 'Cháy Não' : 'Nước Rút';

/** A rule-derived goal, not a cross-mode Sprint calibration. */
export function blitzBenchmark(item: Pick<CatalogItem,'id'|'speedBlueprint'>): Benchmark | null {
  const skill = SKILLS.find(s=>s.id===item.id);
  if (!skill || !item.speedBlueprint) return null;
  const special = item.id === 'S2' ? 'roots6-13' : item.id === 'S3' ? 'powers2-core5-foundation3' : null;
  const questionTargets:Benchmark['questionTargets']={};
  if(item.id==='S2')for(let n=6;n<=13;n++){
    const source=SKILLS.find(s=>s.id===(n<=12?'S2':'S6'))!;
    const budgetMs=budgetMsForD(source.d);
    questionTargets[`√${n*n}`]={skill:source.id,budgetMs,targetMs:0.6*budgetMs};
  }
  if(item.id==='S3')for(const n of [3,4,5]){
    const budgetMs=budgetMsForD(SKILLS.find(s=>s.id==='S1')!.d);
    questionTargets[`${n}²`]={skill:'S1',budgetMs,targetMs:0.6*budgetMs};
  }
  return {
    ...(special?{contentLabel:item.id==='S2'?'8 căn: √36 đến √169':'5 lũy thừa của 2 + 3 bình phương nền',
      targetNotes:item.id==='S2'?'√36…√144: dưới 3,90 giây; √169: dưới 7,80 giây.':'5 lũy thừa: dưới 5,46 giây; 3², 4², 5²: dưới 2,34 giây.',
      questionTargets}:{}),
    id:`blitz-b8-${item.id}-60-${special??"v1"}`, version:`blitz-b8-60-${item.id}-${special??"v1"}`,
    scope:`blitz/b8/${item.id}${special?"/"+special:""}`,targetGame:'blitz',scoring:'per_question',
    budgetMs:budgetMsForD(skill.d),targetMs:0.6*budgetMsForD(skill.d),
    rawBenchmarkMs:0.6*budgetMsForD(skill.d),total:8,minCorrect:7,
    blueprint:`${item.id}-8-blitz-b8-v1`,provisional:false,
    source:'engine/speed.ts:b8',sourceHash:'b8:2600d:min3000:strict60',
    snapshotAt:'rules-b8',profiles:0,correctQuestions:0,
  };
}
export const speedCriterion = (benchmark: Benchmark | null | undefined) =>
  benchmark?.targetNotes ? `Ít nhất ${benchmark.minCorrect}/${benchmark.total} câu đúng trước mốc riêng. ${benchmark.targetNotes}` : benchmark?.scoring === 'per_question'
    ? `Ít nhất ${benchmark.minCorrect}/${benchmark.total} câu vừa đúng vừa dưới ${(benchmark.targetMs/1000).toFixed(2).replace('.',',')} giây/câu`
    : `Trung bình ≤${((benchmark?.targetMs??0)/1000).toFixed(2).replace('.',',')} giây/câu`;
