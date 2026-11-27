import { createRun, applyAnswer } from './src/engine/run';
import { SKILLS } from './src/engine/skills';
import { PACE_LADDER } from './src/engine/modes';
import { readFileSync } from 'node:fs';
const newD = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], 'utf8')) : null;
if (newD) for (const s of SKILLS) if (newD[s.id]) s.d = newD[s.id];
if (process.argv[3]) (PACE_LADDER as any).initialDifficultyGain = Number(process.argv[3]);
const run: any = createRun(Number(process.argv[4] ?? 424242), 'sprint', 1);
const out: string[] = [];
while (run.correct < 20) { out.push(run.question.text); applyAnswer(run, String(run.question.answer), 1500); }
console.log(out.join('  ·  '));
