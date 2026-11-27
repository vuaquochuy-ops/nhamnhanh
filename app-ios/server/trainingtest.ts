import legacyCatalog from "../src/training/catalog.json";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {
  catalog,
  benchmarkForTier,
  candidates,
  canonical,
  command,
  emptyOwner,
  solution,
  start,
  unpack,
  view,
  type Owner,
} from "./trainingEngine";
import {
  initTraining,
  trainingRequest,
  recommendations,
  recordTrainingGame,
  claimTraining,
} from "./training";
import type { Command, Suggestion } from "../src/training/types";
import type { RunResult } from "../src/engine/modes";
import { nextPracticeStep } from "../src/training/pathFlow";
process.env.APP_ENV = "staging";
let clock = 1_800_000_000_000,
  seq = 0,
  checks = 0;
const test = (name: string, fn: () => void) => {
  fn();
  checks++;
  console.log("PASS", name);
};
const cmd = (
  o: Owner,
  action: Command["action"],
  extra: Partial<Command> = {},
) => {
  const s = o.session!;
  command(
    o,
    {
      requestId: "test-" + ++seq,
      action,
      sessionId: s.id,
      revision: s.revision,
      questionId: s.question?.id,
      ...extra,
    },
    clock,
  );
};
const begin = (
  skill: string,
  mode: Command["mode"] = "accuracy",
  stage?: string,
  source: Command["source"] = "free",
  suggestions: Suggestion[] = [],
) => {
  const o = emptyOwner();
  start(
    o,
    {
      requestId: "begin-123",
      action: "start",
      source,
      skill,
      mode,
      stage: stage ?? catalog.find((x) => x.id === skill)!.stages[0].id,
    },
    "s-" + ++seq,
    clock,
    suggestions,
  );
  return o;
};
function answer(o: Owner, correct = true, ms = 1000, valid = true) {
  cmd(o, "present");
  clock += ms;
  cmd(o, "answer", {
    answer: correct ? String(o.session!.question!.answer) : "99999999",
    elapsedMs: ms,
    timingValid: valid,
  });
  cmd(o, "next");
}
function finishBatch(
  skill: string,
  mode: "speed" | "mixed",
  right: number,
  ms: number,
) {
  const o = begin(skill, mode, mode === "mixed" ? "mixed" : undefined),
    total = o.session!.questions.length;
  for (let i = 0; i < total; i++) answer(o, i < right, ms);
  return o;
}
const accuracySuggestion = (skill: string, stage: string): Suggestion => ({
  skill,
  stage,
  mode: "accuracy",
  reason: "",
  meanMs: null,
  targetMs: null,
  milestones: [],
});
test("29 original domains / 146 types / 94442 canonical questions stay unchanged", () => {
  const original=catalog.filter(item=>legacyCatalog.some(x=>x.id===item.id));
  assert.equal(original.length, 29);
  let types = 0,
    count = 0;
  for (const it of original) {
    const keys = new Set<string>();
    for (const st of it.stages)
      for (const t of st.types) {
        types++;
        const pool = candidates(it.id, t);
        assert.ok(pool.length >= 2);
        for (const r of pool) {
          assert.ok(
            Number.isSafeInteger(unpack(r).answer) && unpack(r).answer >= 0,
          );
          keys.add(canonical(r));
        }
      }
    count += keys.size;
  }
  assert.equal(types, 146);
  assert.equal(count, 94442);
});
test("free stage selection grants no completion/credits/probes", () => {
  const o = begin("C8", "accuracy", "B");
  assert.deepEqual(o.session!.completed, []);
  assert.equal(o.session!.route, undefined);
  assert.deepEqual(o.completions, {});
  answer(o);
  answer(o);
  assert.equal(o.session!.phase, "done");
  assert.equal(Object.keys(o.completions).length, 1);
  assert.ok(Object.keys(o.completions)[0].includes("|B|"));
});
test("wrong/help retain type, require fresh question", () => {
  const o = begin("C8");
  let old = o.session!.question!;
  answer(o, false);
  assert.equal(o.session!.question!.type, old.type);
  assert.notEqual(o.session!.question!.key, old.key);
  cmd(o, "present");
  cmd(o, "help");
  assert.ok(view(o.session)!.help?.steps.length);
  cmd(o, "close_help");
  old = o.session!.question!;
  answer(o);
  assert.equal(o.session!.completed.length, 0);
  assert.equal(o.session!.question!.type, old.type);
  assert.notEqual(o.session!.question!.key, old.key);
});
test("P2 mixed/speed 8/7, precise speed T=3340", () => {
  for (const item of catalog.filter(x=>x.benchmark)) {
    assert.equal(item.benchmark!.total,8);
    assert.equal(item.benchmark!.minCorrect,7);
  }
  for (const mode of ["mixed", "speed"] as const) {
    const o = begin("P2", mode, mode === "mixed" ? "mixed" : undefined);
    assert.equal(o.session!.questions.length, 8);
    assert.equal(view(o.session)!.minCorrect, 7);
    assert.equal(new Set(o.session!.questions.map(q=>q.key)).size,8);
    assert.deepEqual([25,75,20].map(n=>o.session!.questions.filter(q=>q.raw[2]===n).length),[3,3,2]);
    for (const prefix of ["S1.","S2.","S3.","S4.","S5.","S6."])
      assert.ok(o.session!.questions.some(q=>q.type.startsWith(prefix)));
  }
  assert.equal(
    finishBatch("P2", "mixed", 7, 60000).session!.result!.outcome,
    "mixed_pass",
  );
  assert.equal(
    finishBatch("P2", "mixed", 6, 1000).session!.result!.outcome,
    "mixed_fail",
  );
  assert.equal(
    finishBatch("P2", "speed", 7, 3339).session!.result!.outcome,
    "speed_pass",
  );
  assert.equal(
    finishBatch("P2", "speed", 7, 3344).session!.result!.outcome,
    "too_slow",
  );
  assert.equal(finishBatch("P2","speed",6,100).session!.result!.outcome,"insufficient_accuracy");
});
test("27 calibrated forms create fresh eight-question batches and enforce accuracy, timing, target", () => {
  const available=catalog.filter(x=>x.benchmark);
  assert.equal(available.length,27);
  for (const item of available) {
    for (let seed=0;seed<12;seed++) {
      clock+=7919;
      const o=begin(item.id,'speed');
      assert.equal(o.session!.phase,'ready',item.id);
      assert.equal(o.session!.questions.length,8,item.id);
      assert.equal(new Set(o.session!.questions.map(q=>q.key)).size,8,item.id);
      assert.equal(view(o.session)!.minCorrect,7);
    }
    const target=item.benchmark!.targetMs;
    assert.equal(finishBatch(item.id,'speed',7,target).session!.result!.outcome,'speed_pass',item.id);
    assert.equal(finishBatch(item.id,'speed',6,100).session!.result!.outcome,'insufficient_accuracy',item.id);
    assert.equal(finishBatch(item.id,'speed',8,target+10).session!.result!.outcome,'too_slow',item.id);
    const interrupted=begin(item.id,'speed');
    for(let i=0;i<8;i++) answer(interrupted,true,1000,i!==3);
    assert.equal(interrupted.session!.result!.outcome,'timing_invalid',item.id);
  }
});
test("benchmark selection never borrows another Sprint tier and is frozen at start",()=>{
  for(const item of catalog) for(let tier=1;tier<=5;tier++) {
    const b=benchmarkForTier(item,tier,'sprint-mastery-v3');
    assert.equal(b?.tier ?? null,item.benchmarks?.some(b=>b.tier===tier)?tier:null);
    assert.equal(benchmarkForTier(item,tier,'sprint-mastery-v2'),null);
    if(!b)continue;
    const g:Suggestion={skill:item.id,mode:'speed',stage:null,reason:'',meanMs:b.targetMs+1000,targetMs:b.targetMs,milestones:[b.targetMs],benchmarkId:b.id};
    const o=begin(item.id,'speed',undefined,'guided',[g]);
    assert.equal(o.session!.benchmark!.id,b.id);
    assert.equal(o.session!.benchmark!.targetMs,b.targetMs);
    assert.notEqual(o.session!.benchmark,b);
    assert.deepEqual(o.session!.batchSlots,item.speedBlueprint);
    assert.notEqual(o.session!.batchSlots,item.speedBlueprint);
  }
});
test("live recommendation wiring uses the evidence tier and never free-practice fallback",()=>{
  for(const [skill,tier] of [['C6',4],['C6',5],['M4',4]] as const) {
    const db=new DatabaseSync(':memory:');initTraining(db);
    const item=catalog.find(x=>x.id===skill)!;
    const keys=new Set<string>();
    const pool=item.stages.flatMap(st=>st.types.flatMap(t=>candidates(skill,t)))
      .filter(raw=>{const k=canonical(raw);if(keys.has(k))return false;keys.add(k);return true;});
    for(let i=0;i<2;i++) {
      const log=pool.slice(3*i,3*i+3).map(raw=>({q:unpack(raw).prompt,skill,correct:true,ms:10000}));
      recordTrainingGame(db,'g:scope','run-'+i,{mode:'sprint',rules:'s7',sprintTier:tier,masteryVersion:'sprint-mastery-v3',correct:3,wrong:0,skipped:0,durationMs:30000,penalty:0,log} as unknown as RunResult,true);
    }
    const g=recommendations(db,'g:scope')[0];
    const b=benchmarkForTier(item,tier,'sprint-mastery-v3');
    if(!b)assert.equal(g,undefined);
    else {
      assert.equal(g.mode,'speed');assert.equal(g.targetMs,b.targetMs);assert.equal(g.benchmarkId,b.id);
      const d=trainingRequest(db,'g:scope',{requestId:'scope-real-start',action:'start',source:'guided',skill,mode:'speed'});
      assert.equal(d.session!.benchmark!.id,b.id);
    }
    db.close();
  }
});
test("root domain adds 169 and confirms eight unique roots without reusing an old timing benchmark",()=>{
  const item=catalog.find(x=>x.id==='S2')!;
  assert.equal(item.benchmark,null);
  assert.deepEqual(item.benchmarks,[]);
  assert.throws(()=>begin('S2','speed'),/chưa có mốc/);
  assert.throws(()=>begin('X1','speed'),/chưa có mốc/);
  const o=begin('S2','mixed','mixed');
  assert.deepEqual(o.session!.questions.map(q=>q.answer).sort((a,b)=>a-b),[6,7,8,9,10,11,12,13]);
  for(let i=0;i<8;i++)answer(o,i<7);
  assert.equal(o.session!.result!.outcome,'mixed_pass');
  const exposed=emptyOwner();
  exposed.exposures['S2|'+canonical([169,'√',0])]=clock;
  start(exposed,{requestId:'root-exposure',action:'start',source:'free',skill:'S2',mode:'mixed',stage:'mixed'},'roots',clock);
  assert.equal(exposed.session!.phase,'empty');
  assert.equal(exposed.session!.questions.length,0);
});
test("persisted twelve-question batch keeps its locked 11/12 contract on resume", () => {
  for (const mode of ["mixed","speed"] as const) {
    const o=begin("P2",mode,mode==="mixed"?"mixed":undefined);
    // Simulate a pre-deployment session waiting for fresh questions.
    delete o.session!.batchPolicy;
    if (o.session!.benchmark) Object.assign(o.session!.benchmark,{total:12,minCorrect:11,blueprint:"p2-s7-v4"});
    o.session!.questions=[];o.session!.question=null;o.session!.phase="empty";
    const id=o.session!.id;
    cmd(o,"leave");
    start(o,{requestId:"resume-legacy",action:"start",source:"free",skill:"P2",mode,stage:mode==="mixed"?"mixed":undefined},"unused",clock);
    assert.equal(o.session!.id,id);
    assert.equal(o.session!.questions.length,12);
    assert.equal(view(o.session)!.minCorrect,11);
    for(let i=0;i<12;i++) answer(o,i<10,1000);
    assert.equal(o.session!.result!.outcome,mode==="mixed"?"mixed_fail":"insufficient_accuracy");
    assert.equal(o.session!.result!.total,12);
  }
});
test("C8 1:2:1:4 / 8:7 / mean includes slow correct", () => {
  const o = begin("C8", "speed"),
    q = o.session!.questions;
  assert.deepEqual(
    Object.fromEntries(
      ["A1", "A2", "B1", "B2"].map((t) => [
        t,
        q.filter((x) => x.type === t).length,
      ]),
    ),
    { A1: 1, A2: 2, B1: 1, B2: 4 },
  );
  for (let i = 0; i < 8; i++) answer(o, true, i === 7 ? 10000 : 3000);
  assert.equal(o.session!.result!.meanMs, 3875);
  assert.equal(o.session!.result!.outcome, "too_slow");
  assert.equal(
    finishBatch("C8", "speed", 7, 3670).session!.result!.outcome,
    "speed_pass",
  );
  assert.equal(
    finishBatch("C8", "speed", 6, 100).session!.result!.outcome,
    "insufficient_accuracy",
  );
});
test("invalid timing preserves correctness; 75% guide retains 67×3", () => {
  const o = begin("C8", "speed");
  for (let i = 0; i < 8; i++) answer(o, true, 1000, i !== 3);
  assert.equal(o.session!.result!.correct, 8);
  assert.equal(o.session!.result!.outcome, "timing_invalid");
  assert.equal(o.session!.result!.meanMs, null);
  const raw: [number, string, number] = [268, "%", 75];
  assert.deepEqual(solution({ raw, ...unpack(raw) }).values, [67, 201]);
});
test("suspend/restore preserves progress and rejects stale question", () => {
  const o = begin("C8");
  answer(o);
  const id = o.session!.id,
    q = o.session!.question!.key;
  cmd(o, "leave");
  assert.equal(o.session, null);
  start(
    o,
    {
      requestId: "restore-123",
      action: "start",
      source: "free",
      skill: "C8",
      mode: "accuracy",
      stage: "A",
    },
    "unused",
    clock,
  );
  assert.equal(o.session!.id, id);
  assert.equal(o.session!.completed.length, 1);
  assert.equal(o.session!.question!.key, q);
  cmd(o, "resume");
  cmd(o, "present");
  assert.throws(() => cmd(o, "answer", { questionId: "old", answer: "1" }));
});
test("guided speed direct, M 4970 -> 4540/4110/3670; 4050 earns two", () => {
  const suggestion: Suggestion = {
    skill: "C8",
    mode: "speed",
    reason: "",
    stage: null,
    meanMs: 4970,
    targetMs: 3670,
    milestones: [4540, 4110, 3670],
  };
  const o = begin("C8", "speed", undefined, "guided", [suggestion]);
  assert.equal(o.session!.route, undefined);
  for (let i = 0; i < 8; i++) answer(o, i !== 7, 4050);
  assert.deepEqual(o.session!.result!.passed, [4540, 4110]);
  assert.deepEqual(Object.values(o.guidedPassed)[0], [4540, 4110]);
});
test("guided C8 two failed probes -> foundation -> A, never regress on error", () => {
  const o = begin("C8", "accuracy", "A", "guided", [
    accuracySuggestion("C8", "A"),
  ]);
  assert.equal(o.session!.question!.prompt, "124 + 16");
  answer(o, false);
  assert.equal(o.session!.question!.prompt, "243 + 28");
  answer(o, false);
  assert.equal(o.session!.phase, "help");
  cmd(o, "close_help");
  const type = o.session!.question!.type;
  answer(o, false);
  assert.equal(o.session!.question!.type, type);
  assert.equal(o.session!.route!.phase, "learn");
});
test("guided C8 probes credit A then B; P2 advanced success skips foundation without completion", () => {
  const o = begin("C8", "accuracy", "A", "guided", [
    accuracySuggestion("C8", "A"),
  ]);
  answer(o);
  answer(o);
  assert.equal(o.session!.stage, "B");
  answer(o);
  answer(o);
  assert.equal(o.session!.phase, "done");
  assert.equal(o.session!.result!.correct, 4);
  const p = begin("P2", "accuracy", "S4", "guided", [
    accuracySuggestion("P2", "S4"),
  ]);
  answer(p);
  answer(p, false);
  assert.equal(p.session!.stage, "S4");
  assert.deepEqual(p.session!.route!.skipped, ["S3"]);
  assert.equal(
    p.completions["guided|P2|S3|sprint-path-2026-10-21-v1"],
    undefined,
  );
});
test("SQLite isolation, idempotency, payload/revision conflicts", () => {
  const db = new DatabaseSync(":memory:");
  initTraining(db);
  const req: Command = {
    requestId: "idempotent-start",
    action: "start",
    source: "free",
    skill: "C8",
    mode: "accuracy",
    stage: "A",
  };
  const a = trainingRequest(db, "g:a", req, clock);
  assert.deepEqual(trainingRequest(db, "g:a", req, clock + 99), a);
  assert.equal(trainingRequest(db, "g:b", null).session, null);
  assert.throws(() =>
    trainingRequest(db, "g:a", { ...req, stage: "B" }, clock),
  );
  const c = {
    requestId: "idempotent-present",
    action: "present",
    sessionId: a.session!.id,
    revision: a.session!.revision,
  };
  const b = trainingRequest(db, "g:a", c, clock);
  assert.throws(() =>
    trainingRequest(db, "g:a", { ...c, requestId: "stale-request" }, clock),
  );
  assert.deepEqual(trainingRequest(db, "g:a", c, clock), b);
  assert.equal(
    db.prepare("SELECT COUNT(*) AS n FROM training_requests").get()!.n,
    2,
  );
  db.close();
});
test("valid Sprint logs produce M; marked tests excluded", () => {
  const db = new DatabaseSync(":memory:");
  initTraining(db);
  for (let i = 0; i < 3; i++) {
    const raws = [
      ...candidates("C8", "A1").slice(i * 2, i * 2 + 2),
      candidates("C8", "B2")[i],
    ];
    const r = {
      mode: "sprint",
      rules: "s7",
      masteryVersion: "sprint-mastery-v3",
      sprintTier: 4,
      seed: i,
      correct: 3,
      wrong: 0,
      skipped: 0,
      penalty: 0,
      durationMs: 14910,
      log: raws.map((raw, j) => ({
        q: unpack(raw).prompt,
        typed: unpack(raw).answer,
        correct: true,
        skill: "C8",
        ms: 4970,
        t: (j + 1) * 4970,
      })),
    } as RunResult;
    recordTrainingGame(db, "g:a", "run-" + i, r, true);
  }
  const rec = recommendations(db, "g:a", Date.now() + 1);
  assert.equal(rec.length, 1);
  assert.equal(rec[0].meanMs, 4970);
  assert.deepEqual(rec[0].milestones, [4540, 4110, 3670]);
  db.exec(
    "INSERT INTO training_excluded_evidence VALUES('run-0','test'),('run-1','test')",
  );
  assert.deepEqual(recommendations(db, "g:a", Date.now() + 1), []);
  db.close();
});
test("exhausted pool keeps unfinished type", () => {
  const o = begin("P2", "accuracy", "S1");
  answer(o, false);
  answer(o, false);
  assert.equal(o.session!.phase, "empty");
  assert.equal(o.session!.completed.length, 0);
});
test("every free stage and every guided route terminates without invented quotas", () => {
  for (const item of catalog) {
    for (const stage of item.stages) {
      const o = begin(
        item.id,
        stage.kind === "fixed_batch" ? "mixed" : "accuracy",
        stage.id,
      );
      let count = 0;
      while (o.session!.phase !== "done" && count++ < 100) {
        assert.notEqual(o.session!.phase, "empty", item.id + stage.id);
        answer(o);
      }
      assert.equal(o.session!.phase, "done", item.id + stage.id);
    }
    const o = begin(item.id, "accuracy", item.stages[0].id, "guided", [
      accuracySuggestion(item.id, item.stages[0].id),
    ]);
    let count = 0;
    while (o.session!.phase !== "done" && count++ < 100) {
      if (o.session!.phase === "help") cmd(o, "close_help");
      else if(o.session!.phase === 'empty' && item.id==='S2' && o.session!.mode==='mixed') {
        // Exactly eight roots exist: learning exposed some; an independent
        // confirmation waits for the real 24-hour exclusion window.
        assert.equal(o.session!.questions.length,0);
        const id=o.session!.id;cmd(o,'leave');clock+=86400001;
        start(o,{requestId:'root-route-resume',action:'start',source:'guided',skill:item.id,mode:'accuracy',stage:'A'},'unused',clock,[accuracySuggestion(item.id,'A')]);
        assert.equal(o.session!.id,id);
        assert.equal(o.session!.questions.length,8);
      } else {
        assert.notEqual(o.session!.phase, "empty", item.id);
        answer(o);
      }
    }
    assert.equal(o.session!.phase, "done", item.id);
    if(item.id === "P2" || item.id === "S2") {
      assert.equal(o.session!.result!.total,8);
      assert.equal(o.session!.result!.outcome,"mixed_pass");
    }
  }
});
test("all authored examples have a usable guide; preview cannot grant credit", () => {
  const db = new DatabaseSync(":memory:");
  initTraining(db);
  for (const item of catalog)
    for (const stage of item.stages) {
      const d = trainingRequest(
        db,
        "g:preview-" + item.id,
        {
          requestId: "preview-" + stage.id,
          action: "preview",
          skill: item.id,
          stage: stage.id,
        },
        clock,
      );
      assert.ok(d.preview?.steps.length, item.id + stage.id);
      assert.ok(d.preview?.method, item.id + stage.id);
      assert.ok(d.preview?.values.every(Number.isSafeInteger));
      assert.deepEqual(d.completions, {});
    }
  const o = trainingRequest(
    db,
    "g:preview-P2",
    {
      requestId: "start-preview-test",
      action: "start",
      source: "free",
      skill: "P2",
      stage: "S1",
      mode: "accuracy",
    },
    clock,
  );
  assert.notEqual(o.session!.question!.prompt, "25% của 40");
  db.close();
});
test("all finite content guides use integer intermediates ending in the correct answer", () => {
  for (const item of catalog)
    for (const st of item.stages)
      for (const type of st.types)
        for (const raw of candidates(item.id, type)) {
          const q = unpack(raw),
            help = solution({ raw, ...q }, item.id);
          assert.ok(help.method, item.id);
          assert.equal(help.steps.length,help.values.length,q.prompt);
          for(const [i,line] of help.steps.entries()) {
            const lhs=line.slice(0,line.lastIndexOf(' = ')).split(': ').at(-1)!.trim(),
              binary=lhs.match(/^(\d+) ([+×÷−]) (\d+)$/), sqrt=lhs.match(/^√(\d+)$/);
            assert.ok(binary||sqrt,line);
            const value=sqrt?Math.sqrt(Number(sqrt[1])):(()=>{
              const a=Number(binary![1]),b=Number(binary![3]);
              return {'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[binary![2]];
            })();
            assert.equal(value,help.values[i],line);
          }
          assert.ok(
            help.values.every((v) => Number.isSafeInteger(v) && v >= 0),
            q.prompt,
          );
          assert.equal(help.values.at(-1), q.answer, q.prompt);
        }
});
test("free path continues explicitly only after pass; no credits granted by navigation", () => {
  const item=catalog.find(x=>x.id==='P2')!, o=begin('P2','accuracy','S6');
  assert.equal(nextPracticeStep(item,view(o.session)!),null);
  while(o.session!.phase!=='done') answer(o);
  const before=structuredClone(o.completions);
  assert.deepEqual(nextPracticeStep(item,view(o.session)!),{mode:'mixed',stage:'mixed',title:'Trộn các tỷ lệ'});
  assert.deepEqual(o.completions,before);
  const failed=finishBatch('P2','mixed',6,1000);
  assert.equal(nextPracticeStep(item,view(failed.session)!),null);
  const passed=finishBatch('P2','mixed',7,1000);
  assert.deepEqual(nextPracticeStep(item,view(passed.session)!),{mode:'speed',stage:null,title:'Luyện cho nhanh'});
  const guided=begin('C8','accuracy','A','guided',[accuracySuggestion('C8','A')]);
  assert.deepEqual(view(guided.session)!.route!.stages,['A','B']);
  assert.equal(nextPracticeStep(catalog.find(x=>x.id==='C8')!,view(guided.session)!),null);
});
test("specific guides teach table multiplication, division, powers, borrow and carry",()=>{
  const guide=(raw:[number,string,number|string],skill:string)=>solution({raw,...unpack(raw)},skill);
  assert.deepEqual(guide([7,'×',8],'M2').values,[40,16,56]);
  assert.deepEqual(guide([9,'×',6],'M2').values,[60,54]);
  assert.deepEqual(guide([4,'×',9],'M2').values,[40,36]);
  assert.deepEqual(guide([24,'÷',6],'D2').values,[24,4]);
  assert.equal(guide([7,'²',0],'S1').steps[0],'7 × 7 = 49');
  assert.deepEqual(guide([81,'√',0],'S2').values,[81,9]);
  assert.deepEqual(guide([268,'+',37],'C8').values,[298,300,305]);
  assert.deepEqual(guide([304,'−',18],'C9').values,[294,290,286]);
  assert.deepEqual(guide([30,'−',4],'C4').values,[20,6,26]);
});
test("every guided domain has a usable fallback after both probes fail",()=>{
  for(const item of catalog){
    const o=begin(item.id,'accuracy',item.stages[0].id,'guided',[accuracySuggestion(item.id,item.stages[0].id)]);
    answer(o,false); answer(o,false);
    if(o.session!.phase==='help') {
      assert.ok(view(o.session)!.help!.method);
      cmd(o,'close_help');
    }
    assert.equal(o.session!.stage,item.stages[0].id,item.id);
    assert.equal(o.session!.route!.phase,'learn',item.id);
    assert.equal(o.session!.completed.length,0,item.id);
    const before=structuredClone(o.completions);
    answer(o,false);
    assert.equal(o.session!.stage,item.stages[0].id,item.id);
    assert.deepEqual(o.completions,before,item.id);
  }
});
test("exhausted stage can resume for review after 24h without losing progress", () => {
  const o = begin("P2", "accuracy", "S1");
  answer(o, false);
  answer(o, false);
  assert.equal(o.session!.phase, "empty");
  const id = o.session!.id;
  cmd(o, "leave");
  clock += 86400001;
  start(
    o,
    {
      action: "start",
      requestId: "review-after-day",
      source: "free",
      skill: "P2",
      stage: "S1",
      mode: "accuracy",
    },
    "unused",
    clock,
  );
  assert.equal(o.session!.id, id);
  assert.equal(o.session!.phase, "ready");
  answer(o);
  assert.equal(o.session!.completed.length, 1);
});
test("an exhausted speed batch retries after 24h with its original target", () => {
  const o = emptyOwner();
  for (const st of catalog.find((x) => x.id === "C8")!.stages)
    for (const type of st.types)
      for (const raw of candidates("C8", type))
        o.exposures["C8|" + canonical(raw)] = clock;
  const c: Command = { action: "start", requestId: "batch-review", source: "free", skill: "C8", mode: "speed" };
  start(o, c, "frozen-batch", clock);
  assert.equal(o.session!.phase, "empty");
  const target = o.session!.benchmark!.targetMs;
  cmd(o, "leave");
  clock += 86400001;
  start(o, c, "unused", clock);
  assert.equal(o.session!.id, "frozen-batch");
  assert.equal(o.session!.phase, "ready");
  assert.equal(o.session!.questions.length, 8);
  assert.equal(o.session!.benchmark!.targetMs, target);
  for (let i = 0; i < 8; i++) answer(o);
  assert.equal(o.session!.result!.outcome, "speed_pass");
});
test("verified guest claim transfers saved practice once and separates previous guest", () => {
  const db = new DatabaseSync(":memory:");
  initTraining(db);
  const d = trainingRequest(
    db,
    "g:claimed",
    {
      requestId: "claim-start-123",
      action: "start",
      source: "free",
      skill: "C8",
      stage: "A",
      mode: "accuracy",
    },
    clock,
  );
  claimTraining(db, "g:claimed", "u:account");
  assert.equal(trainingRequest(db, "g:claimed", null).session, null);
  assert.equal(
    trainingRequest(db, "u:account", null).session!.id,
    d.session!.id,
  );
  claimTraining(db, "g:claimed", "u:account");
  assert.equal(
    trainingRequest(db, "u:account", null).session!.id,
    d.session!.id,
  );
  db.close();
});
console.log(`${checks} training acceptance groups passed`);
