import { RULESET } from "./modes";
import { useRef } from "react";
import type { Run, AnswerOutcome } from "./run";
import {
  climb,
  loseTowerHeart,
  createTower,
  floorName,
  towerBudget,
  towerQuestion,
} from "./tower";
export interface ZenView {
  level: number;
  xp: number;
  need: number;
  title: string;
  boss: boolean;
  loaded: boolean;
  hearts: number;
  score: number;
}
export interface ZenSummary {
  floor: number;
  bosses: number;
  hearts: number;
  timedOut: number;
}
export function useZen(enabled: boolean, run: Run, _onChange: () => void) {
  const tower = useRef<ReturnType<typeof createTower> | null>(null);
  const timedOut = useRef(0);
  const pickNext = () => {
    const t = tower.current!;
    run.question = towerQuestion(t);
    if (t.exhausted) run.exhausted = true;
    run.level = run.question.diff;
    run.maxLevel = Math.max(run.maxLevel, run.level);
  };
  if (enabled && !tower.current) {
    tower.current = createTower(run.stream.seed, run.rules??RULESET.zen);
    pickNext();
  }
  const budget = () => towerBudget(tower.current!);
  const afterAnswer = (
    _o: AnswerOutcome,
    diff: number,
    ms: number,
    allowed: number,
  ) => {
    if (!enabled) return { pop: null, levelUp: null };
    const t = tower.current!;
    const result = climb(t, diff, run.combo, ms, allowed);
    run.score = t.score;
    pickNext();
    return {
      pop: `+${result.points} điểm`,
      levelUp: result.boss
        ? { level: t.floor, title: `${floorName(t.floor)} · +1 ❤️` }
        : null,
    };
  };
  const loseHeart = (timeout: boolean) => {
    const t = tower.current!;
    loseTowerHeart(t);
    run.combo = 0;
    if (timeout) timedOut.current++;
    run.score = t.score;
    return t.hearts === 0;
  };
  const view = (): ZenView => ({
    level: tower.current?.floor ?? 1,
    xp: tower.current?.progress ?? 0,
    need: 9,
    title: floorName(tower.current?.floor ?? 1),
    boss: tower.current?.progress === 8,
    loaded: true,
    hearts: tower.current?.hearts ?? 3,
    score: tower.current?.score ?? 0,
  });
  const summary = (): ZenSummary => ({
    floor: tower.current?.floor ?? 1,
    bosses: tower.current?.bosses ?? 0,
    hearts: tower.current?.hearts ?? 0,
    timedOut: timedOut.current,
  });
  return { afterAnswer, loseHeart, pickNext, budget, view, summary };
}
