import { createRun, applyAnswer } from './src/engine/run';
import { SKILLS } from './src/engine/skills';
import { PACE_LADDER } from './src/engine/modes';
if (process.argv[4]) (PACE_LADDER as any).initialDifficultyGain = Number(process.argv[4]);
import { readFileSync } from 'node:fs';
const newD = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], 'utf8')) : null;
const exclude = new Set((process.argv[3] ?? '').split(',').filter(Boolean));
if (newD) for (const s of SKILLS) if (newD[s.id]) s.d = newD[s.id];
if (exclude.size) for (const s of SKILLS) if (exclude.has(s.id)) s.d = 999;
const mix: Record<string, number> = {};
for (let seed = 1; seed <= 3000; seed++) {
  const run: any = createRun(seed * 7919, 'sprint', 1);
  let guard = 0;
  while (run.correct < 20 && guard++ < 60) { const k = run.question.skill; mix[k] = (mix[k] ?? 0) + 1; applyAnswer(run, String(run.question.answer), 1500); }
}
console.log(JSON.stringify(mix));
