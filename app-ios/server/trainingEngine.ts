import {extendedLibrary,extendedTeaching,extendedKey,drawExtendedCandidates,describeExtended} from './trainingExtended';
import {multiplicationTeaching} from './trainingArithmetic';
import {blitzBenchmark, type TargetGame} from '../src/training/speedGoals';
import rawPaths from "./training-paths.json";
import rawCatalog from "../src/training/catalog.json";
import rawPools from "./training-content.json";
import { createRng } from "../src/engine/rng";
import { PRACTICE_BATCH, type BatchPolicy } from "../src/training/batchPolicy";
import type {
  Benchmark,
  Stage,
  CatalogItem,
  Command,
  Mode,
  Result,
  SessionView,
  Source,
  Suggestion,
} from "../src/training/types";
export const CONTENT_VERSION = "sprint-path-2026-10-21-v1";
export const catalog = [...(rawCatalog as CatalogItem[]),...extendedLibrary.items].map(item=>({...item,blitzBenchmark:blitzBenchmark(item)}));
// Calibration must match the played Sprint tier and rules. A free-practice
// default is a declared reference scope, never a personalized entry decision.
export function benchmarkForTier(item: CatalogItem, tier: number, rules: string) {
  return (item.benchmarks ?? (item.benchmark ? [item.benchmark] : []))
    .find(b => (b.tier ?? 4) === tier && b.scope === `${rules}/tier${tier}/${item.id}`) ?? null;
}
export type Raw = [number, string, number | string];
const pools = {...rawPools as unknown as Record<string, Record<string, Raw[]>>,...extendedLibrary.content};
export interface Q {
  id: string;
  type: string;
  raw: Raw;
  key: string;
  prompt: string;
  answer: number;
  assisted: boolean;
  timingValid: boolean;
  started: number | null;
}
export interface Row {
  q: Q;
  typed: string | null;
  correct: boolean;
  independent: boolean;
  ms: number | null;
  timingValid: boolean;
}
interface Branch {
  id: string;
  stages: string[];
  probes: { raw: Raw; type: string }[];
  guide: string;
}
const paths = {...rawPaths as unknown as Record<string, Branch[]>,...extendedLibrary.paths};
interface Route {
  branches: Branch[];
  branch: number;
  entered: string[];
  skipped: string[];
  probes: Q[];
  probeIndex: number;
  phase: "probe" | "learn" | "foundation";
  credits: string[];
  evidence: string[];
}
export interface Session {
  targetGame?: TargetGame;
  learningRows?: Row[];
  route?: Route;
  id: string;
  revision: number;
  source: Source;
  skill: string;
  stage: string | null;
  mode: Mode;
  contentVersion: string;
  phase: SessionView["phase"];
  priorPhase?: SessionView["phase"];
  types: string[];
  completed: string[];
  questions: Q[];
  index: number;
  rows: Row[];
  benchmark: Benchmark | null;
  // Optional for sessions persisted before the eight-question policy.
  batchPolicy?: BatchPolicy;
  batchSlots?: string[][];
  confirmationStage?: string | null;
  // A combined guided goal is locked from the selector; never inferred from
  // the public free-practice reference target after learning has started.
  speedGoal?: { benchmark: Benchmark; milestones: number[] };
  flow?: {
    version: 2;
    entry: string | null;
    goal: 'accuracy' | 'speed';
    stages: Stage[];
    completed: string[];
    skipped?: string[];
    results: {stage:string;result:Result}[];
  };
  milestones: number[];
  passed: number[];
  seed: number;
  question: Q | null;
  result: Result | null;
}
export interface Owner {
  goalCompletedAt?: Record<string,number>;
  skillEvidence?: Record<string,{at:number;correct:boolean}>;
  session: Session | null;
  completions: Record<string, number>;
  exposures: Record<string, number>;
  guidedPassed: Record<string, number[]>;
  saved?: Record<string, Session>;
}
export const emptyOwner = (): Owner => ({
  session: null,
  completions: {},
  exposures: {},
  guidedPassed: {},
});
export function fail(text: string, status = 400): never {
  throw Object.assign(new Error(text), { status });
}
export function unpack(r: Raw) {
  const [a, o, b] = r,
    n = Number(b),
    [x, y] = String(b).split(",").map(Number);
  let prompt = "",
    answer = 0;
  switch (o) {
    case "engine":
      prompt=String(b);answer=a;break;
    case "+":
      prompt = `${a} + ${b}`;
      answer = a + n;
      break;
    case "−":
      prompt = `${a} − ${b}`;
      answer = a - n;
      break;
    case "×":
      prompt = `${a} × ${b}`;
      answer = a * n;
      break;
    case "÷":
      prompt = `${a} ÷ ${b}`;
      answer = a / n;
      break;
    case "%":
      prompt = `${b}% của ${a}`;
      answer = (a * n) / 100;
      break;
    case "frac": {
      const [num, den] = String(b).split("/").map(Number);
      prompt = `${b} của ${a}`;
      answer = (a * num) / den;
      break;
    }
    case "²":
      prompt = `${a}²`;
      answer = a * a;
      break;
    case "√":
      prompt = `√${a}`;
      answer = Math.sqrt(a);
      break;
    case "?+L":
      prompt = `? + ${a} = ${b}`;
      answer = n - a;
      break;
    case "?+R":
    case "+?=":
      prompt = `${a} + ? = ${b}`;
      answer = n - a;
      break;
    case "+×":
    case "−×":
      prompt = `${a} ${o[0]} ${x} × ${y}`;
      answer = o === "+×" ? a + x * y : a - x * y;
      break;
    case "(+)×":
    case "(−)×":
      prompt = `(${a} ${o[1]} ${x}) × ${y}`;
      answer = (o === "(+)×" ? a + x : a - x) * y;
      break;
    default:
      throw Error("Unsupported operation");
  }
  return { prompt, answer };
}
export function representations(r: Raw): Raw[] {
  const [a, op, b] = r;
  if (op === "+" || op === "×") return [r, [Number(b), op, a]];
  if (op === "+×" || op === "−×") {
    const [x, y] = String(b).split(",");
    return [r, [a, op, `${y},${x}`]];
  }
  if (op === "(+)×") {
    const [x, y] = String(b).split(",");
    return [r, [Number(x), op, `${a},${y}`]];
  }
  return [r];
}
export function canonical(r: Raw) {
  const [a, o, b] = r;
  if(o==='engine')return `engine:${extendedKey(String(b))}`;
  if (o === "+" || o === "×")
    return [o, ...[a, Number(b)].sort((x, y) => x - y)].join(":");
  if (["?+L", "?+R", "+?="].includes(o)) return ["missing", a, b].join(":");
  if (o === "+×" || o === "−×")
    return [
      o,
      a,
      ...String(b)
        .split(",")
        .map(Number)
        .sort((x, y) => x - y),
    ].join(":");
  if (o === "(+)×") {
    const [x, y] = String(b).split(",").map(Number);
    return [o, ...[a, x].sort((x, y) => x - y), y].join(":");
  }
  return r.join(":");
}
export function solution(q: Pick<Q, "raw" | "prompt" | "answer"> & {type?: string}, skill?: string, stageId?: string) {
  if(q.raw[1]==='engine') {
    const support=q.type==='support' || skill==='S3' && /^\d+²$/.test(q.prompt);
    const n=Number(q.prompt.replace('²',''));
    const guide=support?multiplicationTeaching(n,n):extendedTeaching(skill!,q.prompt,q.answer);
    const method=support?'Câu bình phương nền: n² = n × n.':catalog.find(i=>i.id===skill)?.stages.find(st=>st.id===stageId||st.types.includes(q.type??describeExtended(skill!,q.prompt)?.type??''))?.method;
    return {...guide,...(method?{method}:{})};
  }
  const [a, o, b] = q.raw,
    n = Number(b),
    [x, y] = String(b).split(",").map(Number);
  let steps: string[] = [],
    values: number[] = [];
  if (o === "%" && n === 25) {
    values = [a / 2, a / 4];
    steps = [`${a} ÷ 2 = ${values[0]}`, `${values[0]} ÷ 2 = ${values[1]}`];
  } else if (o === "%" && n === 20) {
    values = a % 10 === 0 ? [a / 10, q.answer] : [a * 2, q.answer];
    steps =
      a % 10 === 0
        ? [`${a} ÷ 10 = ${values[0]}`, `${values[0]} × 2 = ${q.answer}`]
        : [`${a} × 2 = ${values[0]}`, `${values[0]} ÷ 10 = ${q.answer}`];
  } else if (o === "%") {
    const divisor = n === 10 ? 10 : n === 50 ? 2 : n === 20 ? 5 : 4;
    const v = a / divisor;
    steps = [`${n === 75 ? "25" : n}% của ${a}: ${a} ÷ ${divisor} = ${v}`];
    values = [v];
    if (n === 75) {
      steps.push(`${v} × 3 = ${q.answer}`);
      values.push(q.answer);
    }
  } else if (o === "frac") {
    const [num, den] = String(b).split("/").map(Number);
    values = [a / den, q.answer];
    steps = [
      `${a} ÷ ${den} = ${values[0]}`,
      `${values[0]} × ${num} = ${q.answer}`,
    ];
  } else if (o === "+×" || o === "−×") {
    values = [x * y, q.answer];
    steps = [
      `${x} × ${y} = ${values[0]}`,
      `${a} ${o[0]} ${values[0]} = ${q.answer}`,
    ];
  } else if (o.startsWith("(")) {
    values = [o === "(+)×" ? a + x : a - x, q.answer];
    steps = [
      `${a} ${o[1]} ${x} = ${values[0]}`,
      `${values[0]} × ${y} = ${q.answer}`,
    ];
  } else if (["?+L", "?+R", "+?="].includes(o)) {
    steps = [`${b} − ${a} = ${q.answer}`];
    values = [q.answer];
  } else if (o === "+" && n >= 10) {
    const tens = Math.floor(n / 10) * 10, units = n % 10,
      partial = a + tens, gap = 10 - partial % 10;
    values = [partial]; steps = [`${a} + ${tens} = ${partial}`];
    if (units > gap) {
      values.push(partial + gap); steps.push(`${partial} + ${gap} = ${partial + gap}`);
      values.push(q.answer); steps.push(`${partial + gap} + ${units - gap} = ${q.answer}`);
    } else { values.push(q.answer); steps.push(`${partial} + ${units} = ${q.answer}`); }
  } else if (o === "−" && n >= 10) {
    const tens = Math.floor(n / 10) * 10, units = n % 10,
      partial = a - tens, available = partial % 10;
    values = [partial]; steps = [`${a} − ${tens} = ${partial}`];
    if (available < units && available > 0) {
      values.push(partial - available); steps.push(`${partial} − ${available} = ${partial - available}`);
      values.push(q.answer); steps.push(`${partial - available} − ${units - available} = ${q.answer}`);
    } else if (available === 0 && units > 0) {
      values.push(10 - units, q.answer);
      steps.push(`10 − ${units} = ${10 - units}`, `${partial - 10} + ${10 - units} = ${q.answer}`);
    } else { values.push(q.answer); steps.push(`${partial} − ${units} = ${q.answer}`); }
  } else if (o === "²") {
    values = [q.answer];
    steps = [`${a} × ${a} = ${q.answer}`];
  } else if (o === "√") {
    values = [a, q.answer];
    steps = [`${q.answer} × ${q.answer} = ${a}`, `√${a} = ${q.answer}`];
  } else if (o === "÷") {
    values = [a, q.answer];
    steps = [`${n} × ${q.answer} = ${a}`, `${a} ÷ ${n} = ${q.answer}`];
  } else if (o === "×" && a < 10 && n < 10) {
    // M1/M2 teach the multiplier in their configured domain; commuted inputs
    // still use a small factor rather than falling back to the final answer.
    const factor = skill === "M1" ? (a <= 5 ? a : n)
      : skill === "M2" ? (a >= 6 ? a : n) : Math.min(a, n),
      base = factor === a ? n : a;
    if (factor === 2) {
      values = [q.answer]; steps = [`${base} + ${base} = ${q.answer}`];
    } else if (factor === 3 || factor === 4 || factor === 8) {
      const twice = base * 2;
      values = [twice, factor === 3 ? q.answer : twice * 2];
      steps = [`${base} + ${base} = ${twice}`, factor === 3 ? `${twice} + ${base} = ${q.answer}` : `${twice} + ${twice} = ${twice * 2}`];
      if (factor === 8) { values.push(q.answer); steps.push(`${twice * 2} + ${twice * 2} = ${q.answer}`); }
    } else if (factor === 5) {
      values = [base * 10, q.answer];
      steps = [`${base} × 10 = ${values[0]}`, `${values[0]} ÷ 2 = ${q.answer}`];
    } else if (factor === 6 || factor === 7) {
      values = [base * 5]; steps = [`${base} × 5 = ${values[0]}`];
      const extra = factor === 6 ? base : base * 2;
      if (factor === 7) { values.push(extra); steps.push(`${base} × 2 = ${extra}`); }
      values.push(q.answer); steps.push(`${base * 5} + ${extra} = ${q.answer}`);
    } else {
      values = [base * 10, q.answer];
      steps = [`${base} × 10 = ${values[0]}`, `${values[0]} − ${base} = ${q.answer}`];
    }
  } else if (o === "×" && n === 11) {
    values = [a * 10, q.answer];
    steps = [`${a} × 10 = ${values[0]}`, `${values[0]} + ${a} = ${q.answer}`];
  } else if (
    o === "×" &&
    ((n === 25 && a % 4 === 0) || (n === 5 && a % 2 === 0))
  ) {
    values = n === 25 ? [a / 2, a / 4, q.answer] : [a / 2, q.answer];
    steps = n === 25
      ? [`${a} ÷ 2 = ${values[0]}`, `${values[0]} ÷ 2 = ${values[1]}`, `${values[1]} × 100 = ${q.answer}`]
      : [`${a} ÷ 2 = ${values[0]}`, `${values[0]} × 10 = ${q.answer}`];
  } else if (o === "×" && a >= 10) {
    values = [Math.floor(a / 10) * 10 * n, (a % 10) * n, q.answer];
    steps = [
      `${Math.floor(a / 10) * 10} × ${n} = ${values[0]}`,
      `${a % 10} × ${n} = ${values[1]}`,
      `${values[0]} + ${values[1]} = ${q.answer}`,
    ];
  } else if (o === "×" && n === 5) {
    values = [a * 10, q.answer];
    steps = [`${a} × 10 = ${values[0]}`, `${values[0]} ÷ 2 = ${q.answer}`];
  } else if (o === "+" && (a % 10) + n >= 10) {
    const gap = 10 - (a % 10);
    values = [a + gap, q.answer];
    steps = [
      `${a} + ${gap} = ${values[0]}`,
      `${values[0]} + ${n - gap} = ${q.answer}`,
    ];
  } else if (o === "−" && a % 10 < n) {
    const units = a % 10;
    values = units === 0 ? [a - 10, 10 - n, q.answer] : [a - units, q.answer];
    steps = units === 0
      ? [`${a} − 10 = ${values[0]}`, `10 − ${n} = ${values[1]}`, `${values[0]} + ${values[1]} = ${q.answer}`]
      : [`${a} − ${units} = ${values[0]}`, `${values[0]} − ${n - units} = ${q.answer}`];
  } else if (o === "+" && a >= 10 && n < 10) {
    values = [a % 10 + n, q.answer];
    steps = [`${a % 10} + ${n} = ${values[0]}`, `${a - a % 10} + ${values[0]} = ${q.answer}`];
  } else {
    steps = [
      `${q.prompt} = ${q.answer}`,
    ];
    values = [q.answer];
  }
  const branches = skill ? paths[skill] : undefined,
    branch = branches?.find(b => b.id === String(n)) ?? branches?.[0],
    item = catalog.find(item=>item.id===skill),
    stage = item?.stages.find(st=>st.id===stageId || st.types.includes(q.type??''))
      ?? item?.stages.find(st=>branch?.stages.includes(st.id));
  return { steps, values, ...(stage ? {method: stage.method} : {}) };
}
export function rank(r: Raw, skill: string): number[] {
  const [a, o, b] = r,
    n = Number(b),
    u = (x: number) => x % 10,
    t = (x: number) => Math.floor(x / 10) % 10;
  if (o === "+") {
    const c = +(u(a) + u(n) >= 10);
    return [+(t(a) + t(n) + c >= 10), c, u(a) + u(n), a + n];
  }
  if (o === "−") {
    const c = +(u(a) < u(n));
    return [+(t(a) - c < t(n)), c, Math.max(0, u(n) - u(a)), a - n];
  }
  const half = (v: number) => {
    let rem = 0,
      h = 0;
    const ds = String(v);
    for (let i = 0; i < ds.length; i++) {
      rem = (10 * rem + Number(ds[i])) % 2;
      if (i < ds.length - 1) h += rem;
    }
    return h;
  };
  const H = (v: number) => half(v) + half(v / 2),
    M = (v: number) => +(v >= 10 && u(v) >= 4);
  if (o === "×") {
    if (["M1", "M2"].includes(skill)) return [a * n, Math.max(a, n)];
    if (n === 11) return [t(a) + u(a), a];
    if (skill === "M5") return [n === 25 ? H(a) : half(a), a];
    return [Math.floor((u(a) * n) / 10), n, a];
  }
  if (o === "÷") return [a / n, n];
  if (o === "%") {
    if (n === 10) return [a];
    if (n === 50) return [half(a), a];
    if (n === 25) return [H(a), a];
    if (n === 75) return [H(a), M(a / 4), a];
    return [Math.floor((2 * (a % 10 === 0 ? u(a / 10) : t(a))) / 10), a];
  }
  if (o === "frac") {
    const [num, den] = String(b).split("/").map(Number),
      k = a / den;
    return [String(k).length, Math.floor((u(k) * num) / 10), k];
  }
  if (o === "√") return [Math.sqrt(a)];
  if (["?+L", "?+R", "+?="].includes(o)) return rank([n, "−", a], skill);
  const [x, y] = String(b).split(",").map(Number);
  if (o === "+×" || o === "−×")
    return [...rank([a, o[0], x * y], skill).slice(0, 2), x * y, a];
  if (o === "(+)×" || o === "(−)×") {
    const q = o === "(+)×" ? a + x : a - x;
    return [
      o === "(+)×" ? +(u(a) + u(x) >= 10) : +(u(a) < u(x)),
      Math.floor((u(q) * y) / 10),
      y,
      q,
    ];
  }
  return [a];
}
const compare = (a: number[], b: number[]) => {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d) return d;
  }
  return 0;
};
export function candidates(skill: string, type: string) {
  return pools[skill]?.[type] ?? [];
}
function choose(
  s: Session,
  o: Owner,
  type: string,
  now: number,
  filter?: (r: Raw) => boolean,
  random = false,
): Q | null {
  const seen = new Set(
    [
      ...s.questions,
      ...s.rows.map((x) => x.q),
      ...(s.question ? [s.question] : []),
    ]
      .filter(
        (q) =>
          !o.exposures[s.skill + "|" + q.key] ||
          now - o.exposures[s.skill + "|" + q.key] < 86400000,
      )
      .map((q) => q.key),
  );
  let rows = candidates(s.skill, type).filter(
    (r) =>
      !seen.has(canonical(r)) &&
      (!o.exposures[s.skill + "|" + canonical(r)] ||
        now - o.exposures[s.skill + "|" + canonical(r)] >= 86400000) &&
      (!filter || filter(r)),
  );
  if (!rows.length) {
    rows=drawExtendedCandidates(s.skill,type,(s.seed+now+s.rows.length*7919)>>>0).filter(r=>
      !seen.has(canonical(r))&&(!o.exposures[s.skill+'|'+canonical(r)]||now-o.exposures[s.skill+'|'+canonical(r)]>=86400000)&&(!filter||filter(r)));
  }
  if (!rows.length) return null;
  if (!random) {
    rows.sort((a, b) => compare(rank(a, s.skill), rank(b, s.skill)));
    rows = rows.filter(
      (r) => compare(rank(r, s.skill), rank(rows[0], s.skill)) === 0,
    );
  }
  const rng = createRng(
      (s.seed + Math.imul(s.rows.length + s.questions.length + 1, 7919)) >>> 0,
    ),
    r = rows[Math.floor(rng() * rows.length)];
  const key = canonical(r);
  return {
    id: `${s.id}:q${s.rows.length + s.questions.length}:r${s.revision}`,
    type,
    raw: r,
    key,
    ...unpack(r),
    assisted: false,
    timingValid: true,
    started: null,
  };
}
function pickAny(
  s: Session,
  o: Owner,
  types: string[],
  now: number,
  filter?: (r: Raw) => boolean,
) {
  for (const type of types) {
    const q = choose(s, o, type, now, filter, true);
    if (q) return q;
  }
  return null;
}
function batch(s: Session, o: Owner, now: number) {
  if (s.skill === "P2") {
    const slots = s.batchPolicy?.total === 8 ? [
      ["S1.1", "S1.2", "S1.3", "S1.4"],
      ["S3.1", "S3.2", "S3.3", "S3.4"],
      ["S5.3", "S5.4"],
      ["S2.1", "S2.2"],
      ["S4.1", "S4.2"],
      ["S2.4"],
      ["S4.6"],
      ["S6.5", "S6.6"],
    ] : [
      ["S1.1", "S1.2", "S1.3", "S1.4"],
      ["S3.1", "S3.2", "S3.3", "S3.4"],
      ["S5.3", "S5.4"],
      ["S2.1", "S2.2"],
      ["S4.1", "S4.2"],
      ["S6.1", "S6.2"],
      ["S2.3"],
      ["S4.3", "S4.4"],
      ["S6.3", "S6.4"],
      ["S2.4"],
      ["S4.6"],
      ["S6.5", "S6.6"],
    ];
    for (const types of slots) {
      const previous = s.questions.at(-1);
      const q = pickAny(
        s,
        o,
        types,
        now,
        (r) =>
          !(
            previous?.raw[0] === r[0] &&
            ((r[2] === 25 && previous.raw[2] === 75) ||
              (r[2] === 75 && previous.raw[2] === 25))
          ),
      );
      if (!q) return false;
      s.questions.push(q);
    }
  } else if (s.skill === "C8") {
    const types = ["A1", "B2", "A2", "B2", "B1", "B2", "A2", "B2"],
      rng = createRng(s.seed);
    for (let i = types.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [types[i], types[j]] = [types[j], types[i]];
    }
    for (const type of types) {
      const q = choose(s, o, type, now, undefined, true);
      if (!q) return false;
      s.questions.push(q);
    }
  } else {
    const slots = s.batchSlots ?? catalog.find(x => x.id === s.skill)?.speedBlueprint;
    if (!slots || slots.length !== 8) return false;
    const rng = createRng(s.seed);
    for (const alternatives of slots) {
      const types = [...alternatives];
      for (let i=types.length-1;i>0;i--) {
        const j=Math.floor(rng()*(i+1));
        [types[i],types[j]]=[types[j],types[i]];
      }
      const q=pickAny(s,o,types,now);
      if (!q) return false;
      s.questions.push(q);
    }
    for (let i=s.questions.length-1;i>0;i--) {
      const j=Math.floor(rng()*(i+1));
      [s.questions[i],s.questions[j]]=[s.questions[j],s.questions[i]];
    }
  }
  return true;
}
function minimumCorrect(s: Session): number | null {
  if (s.mode === "accuracy") return null;
  // A started batch retains its published contract across deployment/resume.
  return s.batchPolicy?.minCorrect ?? s.benchmark?.minCorrect ?? 11;
}
function expose(s: Session, o: Owner, now: number) {
  if (s.question) o.exposures[s.skill + "|" + s.question.key] = now;
}
export const sessionKey = (
  s: Pick<Session, "source" | "skill" | "stage" | "mode" | "route" | "flow" | "targetGame">,
) =>
  [
    s.source,
    s.skill,
    s.source === "guided" && s.route ? "accuracy" : s.mode,
    s.source === "guided" ? "path" : s.flow?.goal==='accuracy' ? 'path:'+s.flow.entry : (s.stage ?? "speed"),
  ].concat(s.targetGame==='blitz'?['blitz']:[]).join("|");
function enablePath(s: Session, item: CatalogItem) {
  s.flow ??= {version:2,entry:s.stage,goal:s.mode==='speed'?'speed':'accuracy',
    stages:structuredClone(item.stages),completed:[],results:[]};
}
function freePathNext(s: Session, o: Owner, now: number) {
  finish(s,o,now);
  const flow=s.flow!;
  if(!['stage_complete','mixed_pass'].includes(s.result!.outcome))return;
  const next=flow.stages[flow.stages.findIndex(st=>st.id===s.stage)+1];
  if(!next)return;
  s.learningRows=[...(s.learningRows??[]),...s.rows];
  s.stage=next.id;s.mode=next.kind==='fixed_batch'?'mixed':'accuracy';
  s.types=[...next.types];s.rows=[];s.questions=[];s.index=0;s.result=null;
  if(s.mode==='accuracy')s.question=choose(s,o,s.types.find(t=>!s.completed.includes(t))!,now);
  else s.question=batch(s,o,now)?s.questions[0]:null;
  if(!s.question)s.questions=[];
  s.phase=s.question?'stage_ready':'empty';
}
export function start(
  o: Owner,
  c: Command,
  id: string,
  now: number,
  suggestions: Suggestion[] = [],
) {
  const item =
    catalog.find((x) => x.id === c.skill) ?? fail("Dạng luyện không hợp lệ.");
  const stage = item.stages.find((x) => x.id === c.stage);
  if (!["accuracy", "mixed", "speed"].includes(c.mode ?? ""))
    fail("Chọn mục đích luyện.");
  const targetGame = c.targetGame ?? "sprint";
  if (!["sprint","blitz"].includes(targetGame)) fail("Mục tiêu chế độ không hợp lệ.");
  const source = c.source === "guided" ? "guided" : "free",
    guided =
      source === "guided"
        ? suggestions.find(
            (x) =>
              (x.targetGame ?? "sprint") === targetGame &&
              x.skill === item.id &&
              x.mode === (c.mode === "speed" ? "speed" : "accuracy"),
          )
        : null;
  const saved = Object.values(o.saved ?? {}).find(
    (s) =>
      (s.targetGame ?? "sprint") === targetGame &&
      s.source === source &&
      s.skill === item.id &&
      (source === "guided"
        ? (s.route ? (c.mode === "mixed" ? "mixed" : "accuracy") : s.mode) ===
          c.mode
        : s.flow?.goal==='accuracy' && c.flowVersion===2
          ? s.flow.entry===c.stage && c.mode!=='speed'
          : s.mode === c.mode && s.stage === (c.mode === "speed" ? null : c.stage)),
  );
  if (saved) {
    o.session = saved;
    for (const [key, value] of Object.entries(o.saved ?? {}))
      if (value.id === saved.id) delete o.saved![key];
    if (saved.phase === "empty" && saved.mode === "accuracy") {
      saved.question = choose(
        saved,
        o,
        saved.types.find((t) => !saved.completed.includes(t))!,
        now,
      );
      saved.phase = saved.question ? "ready" : "empty";
      expose(saved, o, now);
    } else if (saved.phase === "empty") {
      // A batch is frozen only once its complete blueprint can be filled.
      // Retry after the exposure window without retaining a partial batch.
      saved.questions = [];
      if (batch(saved, o, now)) {
        saved.question = saved.questions[0];
        saved.phase = "ready";
        expose(saved, o, now);
      } else saved.questions = [];
    }
    if(c.flowVersion===2){enablePath(saved,item);if(saved.phase==='ready')saved.phase='stage_ready';}
    return saved;
  }
  if (source === "guided" && !guided)
    fail("Gợi ý đã thay đổi. Về Luyện tập để chọn lại.", 409);
  const benchmark = targetGame === "blitz" ? item.blitzBenchmark ?? null : source === "guided"
    ? (item.benchmarks ?? [item.benchmark]).find(b => b && b.id === (guided?.benchmarkId ?? item.benchmark?.id)) ?? null
    : item.benchmark;
  if (c.mode === "speed" && !benchmark)
    fail("Dạng này chưa có mốc tốc độ phù hợp.");
  if (
    c.mode !== "speed" &&
    (!stage || (c.mode === "mixed") !== (stage.kind === "fixed_batch"))
  )
    fail("Chặng không hợp lệ.");
  const s: Session = {
    id,
    targetGame,
    ...(benchmark && source === "guided" && targetGame === "blitz" ? {speedGoal:{benchmark:structuredClone(benchmark),milestones:targetGame === "blitz" ? (benchmark.questionTargets?[]:[benchmark.targetMs]) : [...(guided?.milestones??[])]}} : {}),
    revision: 0,
    source,
    skill: item.id,
    stage: c.mode === "speed" ? null : stage!.id,
    mode: c.mode!,
    contentVersion: CONTENT_VERSION,
    phase: "ready",
    types: stage?.types ?? [],
    completed: [],
    questions: [],
    index: 0,
    rows: [],
    benchmark: c.mode === "speed" ? structuredClone(benchmark) : null,
    batchPolicy: { ...PRACTICE_BATCH },
    batchSlots: structuredClone(item.speedBlueprint),
    confirmationStage: item.stages.find(st=>st.kind === "fixed_batch")?.id ?? null,
    ...(source === 'guided' && c.flowVersion === 2 && c.mode === 'accuracy' &&
      guided?.meanMs != null && guided.targetMs != null && guided.milestones.length &&
      benchmark && guided.benchmarkId === benchmark.id
      ? {speedGoal:{benchmark:structuredClone(benchmark),milestones:[...guided.milestones]}} : {}),
    milestones: source === "guided" && guided ? guided.milestones : [],
    passed:
      source === "guided" && c.mode === "speed"
        ? [...(o.guidedPassed[item.id + "|" + benchmark?.version] ?? [])]
        : [],
    seed: now >>> 0,
    question: null,
    result: null,
  };
  if(c.flowVersion===2)enablePath(s,item);
  if (s.source === "guided" && s.mode === "accuracy") {
    const branches = structuredClone(paths[s.skill]),
      weak = branches.findIndex((b) => b.stages.includes(guided!.stage ?? ""));
    if (weak > 0) branches.unshift(...branches.splice(weak, 1));
    s.completed = [...(guided?.credits ?? [])];
    s.route = {
      branches,
      branch: 0,
      entered: [],
      skipped: [],
      probes: [],
      probeIndex: 0,
      phase: "learn",
      credits: [...s.completed],
      evidence: guided?.evidence ?? [],
    };
    guidedNext(s, o, now);
  } else if (s.mode === "accuracy") {
    s.question = choose(s, o, s.types[0], now);
    if (!s.question) s.phase = "empty";
  } else {
    if (!batch(s, o, now)) {
      s.questions = [];
      s.phase = "empty";
    } else s.question = s.questions[0];
  }
  if(c.flowVersion===2 && s.phase==='ready')s.phase='stage_ready';
  o.session = s;
  expose(s, o, now);
  return s;
}
export function rowSpeedTarget(benchmark:Benchmark,prompt:string){return benchmark.questionTargets?.[prompt]?.targetMs??benchmark.targetMs;}
export function result(s: Session): Result {
  const good = s.rows.filter((r) => r.independent),
    mean =
      good.length && good.every((r) => r.ms !== null)
        ? good.reduce((n, r) => n + r.ms!, 0) / good.length
        : null;
  const perQuestion = s.benchmark?.scoring === "per_question";
  const withinTarget = perQuestion ? good.filter(r=>r.timingValid && r.ms !== null && r.ms < rowSpeedTarget(s.benchmark!,r.q.prompt)).length : 0;
  const total = s.mode === "accuracy" ? s.types.length : s.questions.length,
    min = minimumCorrect(s) ?? 0;
  let outcome: Result["outcome"] = "stage_complete";
  if (s.mode === "mixed")
    outcome = good.length >= min ? "mixed_pass" : "mixed_fail";
  if (s.mode === "speed")
    outcome =
      good.length < min
        ? "insufficient_accuracy"
        : s.rows.some((r) => !r.timingValid) || good.some((r) => r.ms === null)
          ? "timing_invalid"
          : (perQuestion ? withinTarget >= min : mean! <= s.benchmark!.targetMs)
            ? "speed_pass"
            : "too_slow";
  const passed =
    s.mode === "speed" &&
    good.length >= min &&
    !s.rows.some((r) => !r.timingValid) &&
    mean !== null
      ? s.milestones.filter((x) => perQuestion ? good.filter(r=>r.ms! < (s.benchmark!.questionTargets?rowSpeedTarget(s.benchmark!,r.q.prompt):x)).length >= min : mean <= x)
      : [];
  return {
    outcome,
    ...(perQuestion ? {withinTarget,targetGame:s.targetGame} : {}),
    correct:
      s.mode === "accuracy"
        ? s.completed.filter((t) => s.types.includes(t)).length
        : good.length,
    total,
    meanMs: s.mode === "speed" ? mean : null,
    targetMs: s.benchmark?.targetMs ?? null,
    milestones: s.milestones,
    passed,
    achieved: [...new Set([...s.passed, ...passed])],
  };
}
function finish(s: Session, o: Owner, now: number) {
  s.phase = "done";
  s.result = result(s);
  if(s.flow && s.stage) {
    s.flow.results.push({stage:s.stage,result:structuredClone(s.result)});
    if(['stage_complete','mixed_pass'].includes(s.result.outcome) && !s.flow.completed.includes(s.stage))s.flow.completed.push(s.stage);
  }
  if (["stage_complete", "mixed_pass", "speed_pass"].includes(s.result.outcome))
    o.completions[
      [s.source, s.skill, s.stage ?? "speed", CONTENT_VERSION, ...(s.targetGame==='blitz' && s.mode==='speed' ? ['blitz',s.benchmark!.version]:[])].join("|")
    ] ??= now;
  if (s.result.outcome === "speed_pass" && s.targetGame === "blitz") {
    o.goalCompletedAt ??= {};
    o.goalCompletedAt[`blitz|${s.skill}|${CONTENT_VERSION}`] = now;
  }
  if (s.source === "guided") {
    const key = s.skill + "|" + s.benchmark?.version;
    const passed = o.guidedPassed[key] ?? [];
    o.guidedPassed[key] = [...new Set([...passed, ...s.result.passed])];
    if (s.mode === 'speed') s.passed = [...o.guidedPassed[key]];
  }
  if (s.source === 'guided' && (s.flow || s.targetGame==='blitz') && s.speedGoal && s.mode !== 'speed' &&
      ['stage_complete','mixed_pass'].includes(s.result.outcome)) {
    // Preserve the authored/frozen branch order before leaving the learning route.
    if(s.route && s.flow) s.flow.stages = [...s.route.branches.flatMap(b=>b.stages),
      ...(s.confirmationStage?[s.confirmationStage]:[])]
      .map(id=>s.flow!.stages.find(st=>st.id===id)!).filter(Boolean);
    if(s.flow)s.flow.skipped=[...(s.route?.skipped??[])];
    s.learningRows=[...(s.learningRows??[]),...s.rows];
    s.route=undefined;s.stage=null;s.mode='speed';s.types=[];
    s.rows=[];s.questions=[];s.index=0;s.result=null;
    s.benchmark=structuredClone(s.speedGoal.benchmark);
    s.milestones=[...s.speedGoal.milestones];
    s.passed=[...(o.guidedPassed[s.skill+'|'+s.benchmark.version]??[])];
    s.question=batch(s,o,now)?s.questions[0]:null;
    if(!s.question)s.questions=[];
    s.phase=s.question?'stage_ready':'empty';
  }

}
export function command(o: Owner, c: Command, now: number) {
  const s = o.session ?? fail("Không có lượt đang luyện.", 404);
  if (c.sessionId !== s.id) fail("Lượt luyện đã đổi. Hãy tải lại.", 409);
  if (c.revision !== s.revision)
    fail("Tiến độ đã thay đổi ở cửa sổ khác. Hãy tải lại.", 409);
  if(c.flowVersion===2 && !s.flow) enablePath(s,catalog.find(x=>x.id===s.skill)!);
  const q = s.question;
  if (c.questionId && q?.id !== c.questionId)
    fail("Câu này đã được trả lời.", 409);
  if (c.action === "leave") {
    if (s.phase !== "done") {
      if (["active", "ready", "help"].includes(s.phase)) {
        s.priorPhase = s.phase;
        s.phase = "paused";
        if (q) q.timingValid = false;
      }
      s.revision++;
      (o.saved ??= {})[sessionKey(s)] = s;
    }
    o.session = null;
    return;
  }
  if(c.action==='begin_stage') {
    if(s.phase!=='stage_ready'||!q)fail('Bước luyện chưa sẵn sàng.');
    if(s.mode==='accuracy' && q.assisted) {
      s.question=choose(s,o,q.type,now);
      if(!s.question){s.phase='empty';s.revision++;return;}
      expose(s,o,now);
    }
    s.phase='ready';s.revision++;return;
  }
  if(c.action==='retry_stage') {
    if(s.phase!=='done'||!s.flow)fail('Chưa thể luyện lại bước này.');
    s.rows=[];s.questions=[];s.index=0;s.result=null;
    if(s.mode==='accuracy') {
      s.types=[...(s.flow.stages.find(st=>st.id===s.stage)?.types??s.types)];
      if(s.route){
        s.route.branch=s.route.branches.findIndex(branch=>branch.stages.includes(s.stage!));
        s.route.phase='learn';s.route.probes=[];s.route.probeIndex=0;
      }
      s.completed=s.completed.filter(t=>!s.types.includes(t));
      s.flow.completed=s.flow.completed.filter(st=>st!==s.stage);
      s.question=choose(s,o,s.types[0],now);
    } else s.question=batch(s,o,now)?s.questions[0]:null;
    if(!s.question)s.questions=[];
    s.phase=s.question?'stage_ready':'empty';s.revision++;expose(s,o,now);return;
  }
  if (c.action === "recover") {
    if (s.phase === "active" || s.phase === "help" || s.phase === "paused") {
      if (q) q.timingValid = false;
      s.priorPhase = s.phase === "help" ? "help" : (s.priorPhase ?? "active");
      s.phase = "paused";
    }
    s.revision++;
    return;
  }
  if (c.action === "pause") {
    if (
      s.phase === "active" ||
      s.phase === "ready" ||
      s.phase === "help" ||
      s.phase === "feedback"
    ) {
      s.priorPhase = s.phase;
      s.phase = "paused";
      if (q && s.priorPhase !== "feedback") q.timingValid = false;
    }
    s.revision++;
    return;
  }
  if (c.action === "resume") {
    if (s.phase !== "paused") fail("Lượt không tạm dừng.");
    s.phase = s.priorPhase ?? "ready";
    if (s.phase === "active") s.phase = "ready";
    s.revision++;
    return;
  }
  if (c.action === "present") {
    if (s.phase !== "ready" || !q) fail("Câu chưa sẵn sàng.");
    q.started = now;
    s.phase = "active";
    s.revision++;
    return;
  }
  if (c.action === "help") {
    if (s.phase !== "active" || !q) fail("Không mở được trợ giúp lúc này.");
    q.assisted = true;
    q.timingValid = false;
    s.phase = "help";
    s.revision++;
    return;
  }
  if (c.action === "close_help") {
    if (s.phase !== "help") fail("Trợ giúp chưa mở.");
    if (s.route?.phase === "foundation") {
      s.route.phase = "learn";
      guidedNext(s, o, now);
      if(s.flow && (s.phase as Session['phase'])==='ready')s.phase='stage_ready';
      expose(s, o, now);
    } else s.phase = "ready";
    s.revision++;
    return;
  }
  if (c.action === 'finish_lesson') {
    if(s.phase !== 'help' || !q?.assisted || s.mode !== 'accuracy' ||
       s.route?.phase === 'probe' || s.route?.phase === 'foundation')
      fail('Chưa thể chuyển sang câu tự làm.');
    // Teaching is an exposure, not an answer/credit. Keep its assisted record,
    // then move to a fresh question of the same unfinished type.
    s.rows.push({q:structuredClone(q),typed:null,correct:false,independent:false,ms:null,timingValid:false});
    s.question=choose(s,o,q.type,now);
    s.phase=s.question?'ready':'empty';s.revision++;expose(s,o,now);return;
  }
  if (c.action === "answer") {
    if (c.questionId !== q?.id) fail("Câu đã thay đổi.", 409);
    if (s.phase !== "active" || !q) fail("Câu này đã được trả lời.", 409);
    if (
      c.answer !== null &&
      (typeof c.answer !== "string" || !/^\d{1,8}$/.test(c.answer))
    )
      fail("Nhập đáp án bằng số.");
    const valid =
      c.timingValid === true &&
      q.timingValid &&
      q.started !== null &&
      Number.isFinite(c.elapsedMs) &&
      c.elapsedMs! >= 0 &&
      c.elapsedMs! <= now - q.started + 2000;
    const correct = c.answer !== null && Number(c.answer) === q.answer,
      independent = correct && !q.assisted;
    s.rows.push({
      q: structuredClone(q),
      typed: c.answer ?? null,
      correct,
      independent,
      ms: valid ? c.elapsedMs! : null,
      timingValid: valid,
    });
    o.skillEvidence ??= {};
    o.skillEvidence[[CONTENT_VERSION,s.skill,q.type].join("|")] = {at:now,correct:independent};
    if (s.mode === "accuracy" && independent && !s.completed.includes(q.type))
      s.completed.push(q.type);
    s.phase = "feedback";
    s.revision++;
    return;
  }
  if (c.action === "next") {
    if (s.phase !== "feedback") fail("Chưa thể chuyển câu.");
    const previous=[s.stage,s.route?.phase,s.route?.branch].join('|');
    if (s.route && s.mode === "accuracy") {
      guidedNext(s, o, now);
    } else if (s.mode === "accuracy") {
      const type = s.types.find((x) => !s.completed.includes(x));
      if (!type) {
        if(s.flow?.goal==='accuracy' && s.source==='free')freePathNext(s,o,now);
        else finish(s, o, now);
      }
      else {
        s.question = choose(s, o, type, now);
        s.phase = s.question ? "ready" : "empty";
      }
    } else {
      s.index++;
      if (s.index >= s.questions.length) {
        if(s.flow?.goal==='accuracy' && s.source==='free')freePathNext(s,o,now);
        else finish(s, o, now);
      }
      else {
        s.question = s.questions[s.index];
        s.phase = "ready";
      }
    }
    if(s.flow && s.phase==='ready' && previous!==[s.stage,s.route?.phase,s.route?.branch].join('|'))s.phase='stage_ready';
    expose(s, o, now);
    s.revision++;
    return;
  }
  fail("Thao tác không hợp lệ.");
}
export function view(s: Session | null): SessionView | null {
  if (!s) return null;
  const q = s.question,
    last = s.rows.at(-1),
    feedback =
      s.phase === "feedback" ||
      (s.phase === "paused" && s.priorPhase === "feedback");
  return {
    id: s.id,
    targetGame: s.targetGame ?? "sprint",
    speedGoal: s.speedGoal?.benchmark ?? s.benchmark,
    revision: s.revision,
    source: s.source,
    skill: s.skill,
    stage: s.stage,
    mode: s.mode,
    phase: s.phase,
    question: q
      ? {
          id: q.id,
          type: q.type,
          ...(s.mode==='speed'&&s.benchmark?.scoring==='per_question'?{targetMs:rowSpeedTarget(s.benchmark,q.prompt)}:{}),
          prompt: q.prompt,
          slots: String(q.answer).length,
          missing: q.prompt.includes("?"),
          assisted: q.assisted,
        }
      : null,
    types: s.types,
    completed: s.completed.filter((t) => s.types.includes(t)),
    path: s.flow ? {
      entry:s.flow.entry,goal:s.flow.goal,
      previous:s.flow.results.at(-1)??null,
      speedTarget:s.benchmark?.targetMs??s.speedGoal?.benchmark.targetMs??
        (s.source==='free'?catalog.find(x=>x.id===s.skill)?.benchmark?.targetMs:null),
      speedOptional:s.source==='free' && s.mode!=='speed',
      steps:(s.route ? [...s.route.branches.flatMap(b=>b.stages),...(s.confirmationStage?[s.confirmationStage]:[])] : s.flow.stages.map(st=>st.id))
        .map(id=>s.flow!.stages.find(st=>st.id===id)!).filter(Boolean).map((st)=>({
          ...st,branch:(s.route?.branches??paths[s.skill])?.find(branch=>branch.stages.includes(st.id))?.id??st.id,status:st.id===s.stage&&s.phase!=='done'?'current':
            (s.route?.skipped??s.flow!.skipped??[]).includes(st.id)?'skipped':
            s.flow!.completed.includes(st.id) || (s.source==='guided'&&st.types.length>0&&st.types.every(t=>s.completed.includes(t)))?'complete':
            s.source==='free'&&s.flow!.stages.findIndex(x=>x.id===st.id)<s.flow!.stages.findIndex(x=>x.id===s.flow!.entry)?'not_selected':'pending',
        })),
    } : null,
    route: s.route
      ? {
          phase: s.route.phase,
          skipped: s.route.skipped,
          probeIndex: s.route.probeIndex,
          stages: [...s.route.branches.flatMap(b => b.stages), ...(s.confirmationStage ? [s.confirmationStage] : s.skill === 'P2' ? ['mixed'] : [])],
        }
      : null,
    positions: s.rows.map((r) =>
      r.independent
        ? "correct"
        : r.q.assisted
          ? "assisted"
          : r.typed === null
            ? "skipped"
            : "incorrect",
    ),
    total: s.mode === "accuracy" ? s.types.length : s.questions.length,
    index: s.index,
    minCorrect: minimumCorrect(s),
    benchmark: s.benchmark,
    milestones: s.milestones,
    timingValid: q?.timingValid ?? false,
    feedback:
      feedback && last
        ? {
            kind: last.independent
              ? "correct"
              : last.q.assisted
                ? "assisted"
                : last.typed === null
                  ? "skipped"
                  : "incorrect",
            answer: String(last.q.answer),
            steps: solution(last.q, s.skill).steps,
            delay: last.independent ? 750 : 5000,
          }
        : null,
    help:
      (s.phase === "help" ||
        (s.phase === "paused" && s.priorPhase === "help")) &&
      q
        ? solution(q, s.skill)
        : null,
    result: s.result,
  };
}

// Guided entry is frozen per branch. It never runs for free practice.
function guidedNext(s: Session, o: Owner, now: number) {
  const r = s.route!,
    published = catalog.find((x) => x.id === s.skill)!,
    item = s.flow ? {...published,stages:s.flow.stages} : published;
  if (r.phase === "probe") {
    if (r.probeIndex < r.probes.length - 1) {
      s.question = r.probes[++r.probeIndex];
      s.phase = "ready";
      return;
    }
    const good = r.probes.some((q) => s.completed.includes(q.type));
    r.phase = "learn";
    const branch = r.branches[r.branch];
    if (s.skill === "P2" && good) r.skipped.push(branch.stages[0]);
    if (!good && s.skill !== "P2") {
      r.phase = "foundation";
      s.phase = "help";
      if (s.question) s.question.assisted = true;
      return;
    }
  }
  while (r.branch < r.branches.length) {
    const branch = r.branches[r.branch],
      first = item.stages.find(
        (x) => x.id === branch.stages[s.skill === "P2" ? 1 : 0],
      )!;
    if (!r.entered.includes(branch.id)) {
      r.entered.push(branch.id);
      const known = first.types.some((t) => s.completed.includes(t));
      if (known && s.skill === "P2") r.skipped.push(branch.stages[0]);
      if (!known) {
        r.probes = [];
        s.questions = [];
        for (const probe of branch.probes) {
          const raw = probe.raw,
            previous = r.probes[0];
          const fresh =
            !o.exposures[s.skill + "|" + canonical(raw)] ||
            now - o.exposures[s.skill + "|" + canonical(raw)] >= 86400000;
          let q: Q | null = null;
          if (fresh && !s.rows.some((x) => x.q.key === canonical(raw)))
            q = {
              id: `${s.id}:probe:${branch.id}:${r.probes.length}`,
              type: probe.type,
              raw,
              key: canonical(raw),
              ...unpack(raw),
              assisted: false,
              timingValid: true,
              started: null,
            };
          else
            q = choose(
              s,
              o,
              probe.type,
              now,
              (r) => !previous || unpack(r).answer !== previous.answer,
            );
          if (
            !q ||
            (previous &&
              (q.key === previous.key || q.answer === previous.answer))
          ) {
            r.probes = [];
            break;
          }
          r.probes.push(q);
          s.questions.push(q);
        }
        s.stage = first.id;
        s.types = first.types;
        if (r.probes.length === 2) {
          r.phase = "probe";
          r.probeIndex = 0;
          s.question = r.probes[0];
          s.phase = "ready";
          return;
        }
        // No fabricated failures when a fresh pair is unavailable. Keep the foundation route.
      }
    }
    for (const stageId of branch.stages) {
      if (r.skipped.includes(stageId)) continue;
      const st = item.stages.find((x) => x.id === stageId)!;
      const missing = st.types.find((t) => !s.completed.includes(t));
      if (missing) {
        s.stage = st.id;
        s.types = st.types;
        s.question = choose(s, o, missing, now);
        s.phase = s.question ? "ready" : "empty";
        return;
      }
      o.completions[["guided", s.skill, st.id, CONTENT_VERSION].join("|")] ??=
        now;
    }
    r.branch++;
  }
  if (s.confirmationStage || s.skill === "P2") {
    s.stage = s.confirmationStage ?? "mixed";
    s.mode = "mixed";
    s.questions = [];
    s.index = 0;
    s.learningRows = [...s.rows];
    s.rows = [];
    if (batch(s, o, now)) {
      s.question = s.questions[0];
      s.phase = "ready";
    } else {
      s.questions = [];
      s.phase = "empty";
      s.question = null;
    }
  } else {
    s.types = item.stages.flatMap((x) => x.types);
    finish(s, o, now);
  }
}
