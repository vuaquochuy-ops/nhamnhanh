import { QuestionStream, type Question } from "./questions";
import { isQuestionPoolExhausted } from "./questionHistory";
import { newProgression, advanceDifficulty, easeDifficulty, type Progression } from './progression';
import { budgetMs } from "./speed";
import {makeSampler,newTowerContent,contract,type TowerContentState} from './towerContent';
import {SKILLS,tierOfD} from './skills';
export const TOWER_RULES='t4';
export const TOWER_CHUNK_SIZE=250;
export const TOWER_REGULAR_QUESTIONS=8, TOWER_MAX_HEARTS=3, TOWER_BOSS_BONUS=500;
/** Hiệu ứng mất tim không giữ câu hay khóa bàn phím. */
export const RECOVERY_MS = 0;
export const FLOOR_NAMES = [
  "Lớp học",
  "Thư viện",
  "Phòng thi",
  "Học viện",
  "Đài quan sát",
  "Phòng thí nghiệm",
  "Đỉnh trí tuệ",
  "Thiên hà",
  "Vũ trụ",
  "Huyền thoại",
];
export interface Tower {
  rules: string;
  content?:TowerContentState;
  attempt:number;
  issuedFor?:string;
  exhausted?: boolean;
  question?: Question;
  pacing: Progression;
  floor: number;
  progress: number;
  hearts: number;
  score: number;
  bosses: number;
  stream: QuestionStream;
}
export function createTower(seed: number, rules: string | boolean = TOWER_RULES): Tower {
  const version=typeof rules==='boolean'?(rules?'t3':'t2'):rules;
  if(!['t2','t3',TOWER_RULES].includes(version))throw Error('Luật tháp không hợp lệ.');
  return {
    rules:version,attempt:0,...(version===TOWER_RULES?{content:newTowerContent(seed)}:{}),
    pacing: newProgression(),
    floor: 1,
    progress: 0,
    hearts: TOWER_MAX_HEARTS,
    score: 0,
    bosses: 0,
    stream: new QuestionStream(seed, undefined, version==='t3' ? [] : undefined),
  };
}
export function floorName(floor: number) {
  return (
    FLOOR_NAMES[Math.min(floor, 10) - 1] + (floor > 10 ? ` +${floor - 10}` : "")
  );
}
export function towerQuestion(t: Tower) {
  if(t.content){
   const key=`${t.floor}:${t.progress}:${t.attempt}`;
   if(t.issuedFor===key&&t.question)return t.question;
   const q=makeSampler(t.content.seed,t.content)(t.floor,t.progress+1);
   const source=SKILLS.find(s=>s.id===q.source.split('→')[0])!;
   t.issuedFor=key;
   return t.question={text:q.text,answer:q.answer,skill:source.id,d:source.d,diff:tierOfD(source.d),tower:{floor:t.floor,slot:t.progress+1,profile:q.profileId,task:q.task,band:q.band,attempt:t.attempt,budgetMs:Math.round(q.seconds*1000),role:contract(t.floor).rows[t.progress].role,features:q.features}};
  }
  if (t.exhausted) return t.question!;
  try { return t.question = t.stream.nextAt(t.pacing.ladder); }
  catch (error) {
    if (!isQuestionPoolExhausted(error) || !t.question) throw error;
    t.exhausted = true;
    return t.question;
  }
}
/** t4 retains the floor contract; legacy replays retain their adaptive drop. */
export function loseTowerHeart(t: Tower) {
  t.hearts = Math.max(0, t.hearts - 1);
  if(t.content)t.attempt++;else easeDifficulty(t.pacing);
}

export function survivalBudget(diff: number, digits: number, stage: number) {
  return Math.round(
    budgetMs(diff, digits) * Math.max(1, 2 - 0.18 * Math.log1p(stage - 1)),
  );
}
export function survivalPoints(
  diff: number,
  combo: number,
  ms: number,
  budget: number,
) {
  const base = [100, 150, 200, 250, 300][Math.min(5, Math.max(1, diff)) - 1];
  return Math.round(
    base *
      (1 + 0.3 * (1 - Math.min(1, Math.max(0, ms / budget)))) *
      (1 + Math.min(10, combo) * 0.05),
  );
}
export function climb(
  t: Tower,
  diff: number,
  combo: number,
  ms: number,
  budget: number,
) {
  let points = survivalPoints(diff, combo, ms, budget);
  const boss = t.progress === TOWER_REGULAR_QUESTIONS;
  if (boss) {
    points += TOWER_BOSS_BONUS;
    t.bosses++;
    t.floor++;
    t.progress = 0;
    t.hearts = Math.min(TOWER_MAX_HEARTS, t.hearts + 1);
  } else t.progress++;
  if(t.content)t.attempt=0;else advanceDifficulty(t.pacing);
  t.score += points;
  return { points, boss };
}

export function towerBudget(t:Tower){const q=t.question??towerQuestion(t);return q.tower?.budgetMs??survivalBudget(q.diff,String(q.answer).length,t.floor);}
