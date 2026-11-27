import {LIBRARY_POLICY,libraryState,libraryCommand,libraryDirections,libraryEvidenceEligible,libraryCourseFor,mergeLibraryOwners,type LibraryOwner} from './trainingLibrary';
import {initLibraryMeasure,beforeLibraryMeasure,recordLibraryMeasure} from './libraryMeasure';
import {towerRecommendations} from './trainingTower';
import {SKILLS} from '../src/engine/skills';
import {resolveOperationScope} from './trainingOperationBlueprints';
import {operationGoalCutoffs,operationEvidenceFilter,type OperationEvidenceFilter} from './trainingOperationGoals';
import {operationCatalog,decompose} from './trainingOperationsContent';
import {operationCommand,operationState,mergeOperationOwners,type OperationOwner} from './trainingOperations';
import {OPERATION_POLICY,type OperationCommand} from '../src/training/operationTypes';
import {describeExtended} from './trainingExtended';
import {blitzRecommendations, sharedCredits, startedAt as evidenceStartedAt,type SelectionEvidence} from './trainingBlitz';
import { verifyRun } from "./verifyRun";
import { tierConfig, MASTERY_VERSION } from "../src/engine/sprintMastery";
import { RULESET } from "../src/engine/modes";
import type { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import {
  catalog,
  benchmarkForTier,
  canonical,
  representations,
  emptyOwner,
  start,
  command,
  view,
  candidates,
  unpack,
  solution,
  sessionKey,
  CONTENT_VERSION,
  fail,
  type Owner,
} from "./trainingEngine";
import type { Command, Suggestion, SuggestionObservation } from "../src/training/types";
import type { RunResult } from "../src/engine/modes";
import {trainingEnabled as enabled,trainingEnvironment} from './trainingFeature';
import {initTrainingHistory,restoreTrainingHistory,historicalAccuracyNeeds,invalidateTrainingHistory,selectHistoryWindow} from './trainingHistory';
const initialized = new WeakSet<DatabaseSync>();
export function initTraining(db: DatabaseSync) {
  if (!enabled() || initialized.has(db)) return;
  db.exec(`CREATE TABLE IF NOT EXISTS training_owners(owner TEXT PRIMARY KEY,state TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS training_requests(owner TEXT NOT NULL,id TEXT NOT NULL,body TEXT NOT NULL,response TEXT NOT NULL,created INTEGER NOT NULL,PRIMARY KEY(owner,id));
 CREATE TABLE IF NOT EXISTS training_results(id TEXT PRIMARY KEY,owner TEXT NOT NULL,state TEXT NOT NULL,created INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS training_game_evidence(id TEXT PRIMARY KEY,owner TEXT NOT NULL,result TEXT NOT NULL,timing INTEGER NOT NULL,created INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS training_excluded_evidence(id TEXT PRIMARY KEY,reason TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS training_evidence_owner ON training_game_evidence(owner,created);`);
  initTrainingHistory(db);
  initLibraryMeasure(db);
  initialized.add(db);
}
export function recordTrainingGame(
  db: DatabaseSync,
  owner: string,
  id: string,
  r: RunResult,
  timing: boolean,
) {
  if (!enabled()) return;
  initTraining(db);
  // This is interruption metadata only; correctness/d/skill come from verifyRun.
  const flags=r.trainingQuestionTiming;
  r={...r,trainingQuestionTiming:Array.isArray(flags)&&flags.length===r.log.length&&flags.every(v=>typeof v==='boolean')?flags:undefined};
  db.prepare(
    "INSERT INTO training_game_evidence VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET result=excluded.result,timing=excluded.timing,created=excluded.created WHERE training_game_evidence.owner=excluded.owner AND json_array_length(excluded.result,'$.log')>json_array_length(training_game_evidence.result,'$.log')",
  ).run(id, owner, JSON.stringify(r), +timing, Date.now());
}
let lookup: Map<string, { skill: string; type: string; key: string; answer: number }> | null =
  null;
export function findQuestion(prompt: string, skill?: string) {
  if(skill){const d=describeExtended(skill,prompt);if(d)return {skill,...d};}
  if (!lookup) {
    lookup = new Map();
    for (const item of catalog)
      for (const st of item.stages)
        for (const type of st.types)
          for (const raw of candidates(item.id, type)) {
            const value = { skill: item.id, type, key: canonical(raw), answer: unpack(raw).answer };
            for (const r of representations(raw))
              lookup.set(
                item.id + "|" + unpack(r).prompt.replace(/\s/g, ""),
                value,
              );
          }
  }
  const normalized = prompt.replace(/\s/g, "");
  if (skill) return lookup.get(skill + "|" + normalized);
  for (const item of catalog) {
    const q = lookup.get(item.id + "|" + normalized);
    if (q) return q;
    const d=describeExtended(item.id,prompt);if(d)return {skill:item.id,...d};
  }
}
export function recommendations(
  db: DatabaseSync,
  owner: string,
  now = Date.now(),
  explain = false,
  operationCutoffs: Record<string,number> = {},
  operationEligible?:OperationEvidenceFilter,
  selectionEvidence?:SelectionEvidence,
  selectionRunIds?:string[],
): Suggestion[] {
  const runs = db
    .prepare(
      "SELECT * FROM training_game_evidence WHERE owner=? AND created BETWEEN ? AND ? AND id NOT IN (SELECT id FROM training_excluded_evidence) ORDER BY created DESC LIMIT 100",
    )
    .all(owner, now - 7 * 86400000, now) as {
    id: string;
    result: string;
    timing: number;
    created: number;
  }[];
  const parsed = runs
    .map((run) => ({ ...run, r: JSON.parse(run.result) as RunResult }))
    .filter((x) => x.r.log.length > 0);
  // Match the fixture history viewer, including rows excluded from recommendations.
  const runNumbers = explain ? new Map(db.prepare('SELECT id FROM training_game_evidence WHERE owner=? ORDER BY created DESC,id ASC').all(owner).map((r,i)=>[String(r.id),i+1])) : new Map<string,number>();
  const observation = (run:(typeof parsed)[number],q:RunResult['log'][number],position:number,answer:number): SuggestionObservation => ({runNumber:runNumbers.get(run.id)??0,questionNumber:position+1,mode:run.r.mode,prompt:q.q,answer,outcome:q.skipped?'skipped':q.correct?'correct':'wrong',elapsedMs:run.timing&&Number.isFinite(q.ms)&&q.ms!>=0?q.ms!:null});
  const sprint = parsed.filter((x) => x.r.mode === "sprint"&&(!selectionRunIds||selectionRunIds.includes(x.id)));
  const mastery = db
    .prepare("SELECT 1 FROM sqlite_master WHERE name='sprint_mastery_state'")
    .get()
    ? db
        .prepare(
          "SELECT tier,completed FROM sprint_mastery_state WHERE owner=?",
        )
        .get(owner)
    : null;
  if (mastery?.completed) return [];
  const tier = mastery ? Number(mastery.tier) : sprint[0]?.r.sprintTier,
    version = sprint[0]?.r.masteryVersion,
    rules = sprint[0]?.r.rules;
  if (!tier || version !== MASTERY_VERSION || rules !== RULESET.sprint)
    return [];
  const main = sprint
    .filter(
      (x) =>
        x.r.sprintTier === tier &&
        x.r.masteryVersion === version &&
        x.r.rules === rules,
    )
    .slice(0, 5);
  type Evidence = {
    ms: number | null;
    run: string;
    correct: boolean;
    type: string;
    key: string;
    at: number;
    mode: string;
    observation: string;
    detail: SuggestionObservation;
  };
  const runStarts=new Map<string,number>();
  const afterPractice=(run:{id:string;created:number;r:RunResult},skill:string,prompt?:string,answer=NaN)=>{
    const cutoff=operationCutoffs[skill];if(cutoff===undefined&&!operationEligible)return true;
    if(!runStarts.has(run.id))runStarts.set(run.id,evidenceStartedAt(db,run.id,run.created-run.r.durationMs));
    const started=runStarts.get(run.id)!;
    return (cutoff===undefined||started>cutoff)&&(!operationEligible||prompt===undefined||operationEligible('sprint',skill,prompt,answer,started));
  };
  const groups = new Map<string, Evidence[]>(),
    seen = new Set<string>();
  for (const run of main) {
    [...run.r.log].reverse().forEach((row, j) => {
      const q = findQuestion(row.q, row.skill);
      if (!q || !afterPractice(run,q.skill,row.q,q.answer) || row.timedOut || seen.has(q.skill + "|" + q.key)) return;
      seen.add(q.skill + "|" + q.key);
      const rows = groups.get(q.skill) ?? [];
      groups.set(q.skill, rows);
      rows.push({
        ms:
          run.timing && Number.isFinite(row.ms) && row.ms! >= 0
            ? row.ms!
            : null,
        run: run.id,
        correct: row.correct && !row.skipped,
        type: q.type,
        key: q.key,
        at: run.created,
        mode: "sprint",
        observation: run.id + ":" + (run.r.log.length - 1 - j),
        detail: observation(run,row,run.r.log.length-1-j,q.answer),
      });
    });
  }
  const refs = main
    .filter(
      (x) =>
        x.timing &&
        x.r.correct >= 20 &&
        x.r.log.every((q) => Number.isFinite(q.ms)) &&
        Math.abs(
          x.r.log.reduce((n, q) => n + q.ms!, 0) + x.r.penalty - x.r.durationMs,
        ) <= 1000,
    )
    .slice(0, 3);
  const remaining = refs.map((x) =>
    Math.max(0, x.r.durationMs - tierConfig(tier, version).seconds * 1000),
  );
  const choices: {
    suggestion: Suggestion;
    cost: number[];
    direct: boolean;
    repeats: number;
    latest: number;
  }[] = [];
  for (const item of catalog) {
    const rows = groups.get(item.id);
    if (!rows) continue;
    const bad = rows.filter((x) => !x.correct),
      wrongRuns = new Set(bad.map((x) => x.run));
    const supplemental = new Set<string>();
    const supplementalErrors: SuggestionObservation[] = [];
    if (wrongRuns.size === 1) {
      for (const mode of ["blitz", "zen"]) {
        let count = 0;
        const externalSeen = new Set<string>();
        for (const run of parsed.filter((x) => x.r.mode === mode && afterPractice(x,item.id))) {
          const equivalent = run.r.log
            .map((q,position) => ({ q, position, match: findQuestion(q.q, item.id) }))
            .filter((x) => x.match);
          if (!equivalent.length) continue;
          if (count++ >= 5) break;
          for (const { q, match, position } of equivalent) {
            if (q.timedOut || !afterPractice(run,item.id,q.q,match!.answer) || externalSeen.has(match!.key)) continue;
            externalSeen.add(match!.key);
            if (!q.correct || q.skipped) {
              supplemental.add(run.id);
              if(explain)supplementalErrors.push(observation(run,q,position,match!.answer));
            }
          }
        }
      }
    }
    const accuracy =
      wrongRuns.size >= 2 || (wrongRuns.size >= 1 && supplemental.size >= 2);
    const correct = rows.filter((x) => x.correct && x.ms !== null),
      b = benchmarkForTier(item, tier, version);
    const slow =
      b
        ? [...new Set(correct.map((x) => x.run))].filter((id) => {
            const rr = correct.filter((x) => x.run === id);
            return (
              rr.reduce((n, x) => n + x.ms!, 0) / rr.length > b.rawBenchmarkMs
            );
          })
        : [];
    const speed = !!b && correct.length >= 5 && slow.length >= 2;
    if (!accuracy && !speed) continue;
    selectionEvidence?.set(item.id,(accuracy?bad:correct.filter(r=>r.ms!>b!.rawBenchmarkMs)).map(r=>({prompt:r.detail.prompt,answer:r.detail.answer})));
    const mean = speed
      ? correct.reduce((n, x) => n + x.ms!, 0) / correct.length
      : null;
    const stage = item.stages.find((x) => x.types.includes(bad[0]?.type));
    const credits: string[] = [];
    const seenTypes = new Set<string>();
    // Newest evidence per type wins at initialization. It cannot alter a started route.
    for (const row of rows) {
      if (seenTypes.has(row.type)) continue;
      seenTypes.add(row.type);
      if (row.correct) credits.push(row.type);
    }
    const direct = wrongRuns.size >= 2 || (!accuracy && speed);
    const cost = refs.map((run) => {
      const rr = rows.filter((x) => x.run === run.id),
        badRows = run.r.log.filter(
          (x) =>
            findQuestion(x.q, x.skill)?.skill === item.id &&
            afterPractice(run,item.id,x.q,findQuestion(x.q,x.skill)?.answer??NaN) &&
            (!x.correct || x.skipped),
        );
      const F = accuracy
        ? badRows.reduce((n, x) => n + x.ms! + (x.skipped ? 3000 : 2000), 0)
        : 0;
      const good = rr.filter((x) => x.correct && x.ms !== null),
        H = speed
          ? Math.max(
              0,
              good.reduce((n, x) => n + x.ms!, 0) -
                good.length * b!.rawBenchmarkMs,
            )
          : 0;
      return F + H;
    });
    choices.push({
      suggestion: {
        benchmarkId: b?.id,
        skill: item.id,
        mode: accuracy ? "accuracy" : "speed",
        reason: accuracy
          ? "Còn sai, nên mất thêm thời gian"
          : "Đã làm được, còn mất nhiều thời gian",
        meanMs: mean,
        targetMs: speed ? b!.targetMs : null,
        milestones:
          mean === null
            ? []
            : [
                ...new Set(
                  [1, 2, 3].map((i) =>
                    i === 3
                      ? b!.targetMs
                      : Math.ceil(
                          (mean + ((b!.targetMs - mean) * i) / 3) / 10,
                        ) * 10,
                  ),
                ),
              ],
        stage: accuracy ? (stage?.id ?? item.stages[0].id) : null,
        credits,
        evidence: rows.map((x) => x.observation),
        evidenceQuality: direct ? "direct" : "supplemented",
        budgetMeasured: refs.length > 0,
        ...(explain?{explanation:{
          sprintRuns:main.length,questions:rows.length,correct:rows.filter(x=>x.correct).length,
          wrong:bad.filter(x=>x.detail.outcome==='wrong').length,skipped:bad.filter(x=>x.detail.outcome==='skipped').length,
          wrongRuns:wrongRuns.size,supplementalRuns:supplemental.size,
          errors:bad.map(x=>x.detail),supplementalErrors,
          laterCorrect:rows.filter((x,i)=>x.correct&&rows.slice(i+1).some(b=>!b.correct&&b.type===x.type)).map(x=>x.detail),
          latestError:bad[0]?.detail??null,stageTitle:accuracy?(stage??item.stages[0]).title:null,
          validSpeedQuestions:correct.length,slowRuns:slow.length,rank:0,rankingBasis:'recurrence' as const,
        }}:{}),
      },
      cost,
      direct,
      repeats: Math.max(wrongRuns.size, slow.length),
      latest: rows[0].at,
    });
  }
  const chosen: Suggestion[] = [];
  while (choices.length && chosen.length < 2) {
    const score = (c: (typeof choices)[number]) =>
      remaining.length
        ? c.cost.reduce((n, x, i) => n + Math.min(remaining[i], x), 0) /
          remaining.length
        : 0;
    choices.sort((a, b) => {
      const sa = score(a),
        sb = score(b),
        pa = sa > 0 ? (a.direct ? 2 : 1) : 0,
        pb = sb > 0 ? (b.direct ? 2 : 1) : 0;
      return (
        pb - pa ||
        sb - sa ||
        b.repeats - a.repeats ||
        Number(b.direct) - Number(a.direct) ||
        b.latest - a.latest ||
        a.suggestion.skill.localeCompare(b.suggestion.skill)
      );
    });
    const c = choices.shift()!;
    if(c.suggestion.explanation){c.suggestion.explanation.rank=chosen.length+1;c.suggestion.explanation.rankingBasis=score(c)>0?'budget':'recurrence';}
    chosen.push(c.suggestion);
    remaining.forEach((v, i) => (remaining[i] = Math.max(0, v - c.cost[i])));
  }
  return chosen;
}
export function trainingRequest(
  db: DatabaseSync,
  owner: string,
  request: unknown,
  now = Date.now(),
  includeSuggestions = false,
  recommendationAt = now,
  options:{compact?:boolean;timing?:{mark:(name:string)=>void}}={},
) {
  if (!enabled()) fail("Không có tính năng này.", 404);
  initTraining(db);
  if(!request||includeSuggestions)restoreTrainingHistory(db,owner,recommendationAt);
  options.timing?.mark('history');
  const getOwner = (): Owner => {
    const saved = db
      .prepare("SELECT state FROM training_owners WHERE owner=?")
      .get(owner) as { state: string } | undefined;
    const state=saved ? JSON.parse(saved.state) : emptyOwner();options.timing?.mark('state');return state;
  };
  let preview:
    { prompt: string; steps: string[]; values: number[]; method?: string } | undefined;
  const mastery = () => {
    if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='sprint_mastery_state'").get())return null;
    const row=db.prepare('SELECT tier,completed FROM sprint_mastery_state WHERE owner=?').get(owner);
    return row?{tier:Number(row.tier),completed:!!row.completed}:null;
  };
  const operationGoals=(o:Owner)=>{
    const state=o as OperationOwner;
    const hasBroadCutoffs=Object.keys(state.operations?.goalCutoffs??{}).some(k=>k.startsWith('sprint|')||k.startsWith('blitz|'));
    const archived=hasBroadCutoffs?db.prepare("SELECT state,created FROM training_results WHERE owner=? AND id LIKE 'op:%' AND json_extract(state,'$.result.passed')=1").all(owner).map(r=>({state:String(r.state),created:Number(r.created)})):[];
    const oldEligible=operationEvidenceFilter(operationGoalCutoffs(state,archived));
    const eligible:OperationEvidenceFilter=(mode,skill,prompt,answer,started)=>oldEligible(mode,skill,prompt,answer,started)&&libraryEvidenceEligible(o,mode,skill,prompt,started);
    // Legacy completion keys belong to legacy sessions. New operation goals use
    // the exact content/mode/item/method boundary, including old result recovery.
    const blitzState:Owner={...o,goalCompletedAt:{}};
    const withMethod=(goals:Suggestion[],evidence:SelectionEvidence)=>goals.map(goal=>{
      const courseVotes=new Map<string,number>();
      const votes=new Map<string,number>();
      for(const q of evidence.get(goal.skill)??[]){
        try{const method=decompose(goal.skill,q.prompt,q.answer).method;votes.set(method,(votes.get(method)??0)+1);const course=libraryCourseFor(goal.skill,q.prompt,method);if(course){const key=method+'|'+course.id;courseVotes.set(key,(courseVotes.get(key)??0)+1);}}catch{}
      }
      const method=[...votes].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]?.[0];
      const scope=resolveOperationScope(goal.skill,method);
      const libraryCourseId=[...courseVotes].filter(([key])=>key.startsWith((method??'main')+'|')).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]?.[0].split('|')[1];
      return {...goal,skill:scope.skill,operationSourceSkill:goal.skill,libraryCourseId:libraryCourseId??null,...(scope.methodId?{operationMethodId:scope.methodId}:{})};
    }).filter((goal,index,goals)=>goals.findIndex(other=>other.skill===goal.skill)===index);
    const tower=towerRecommendations(db,owner,recommendationAt,state.operations?.goalCutoffs,(source,prompt,started,scope,target)=>libraryEvidenceEligible(o,'zen',source,prompt,started,scope,target));
    const sprintEvidence:SelectionEvidence=new Map(),blitzEvidence:SelectionEvidence=new Map();
    const historyWindow=selectHistoryWindow(db,owner,recommendationAt);
    const current={sprint:withMethod(recommendations(db,owner,recommendationAt,true,{},eligible,sprintEvidence,historyWindow?.sprint.ids),sprintEvidence),blitz:withMethod(blitzRecommendations(db,owner,recommendationAt,blitzState,findQuestion,eligible,blitzEvidence,historyWindow?.blitz.ids),blitzEvidence)};
    const goals={zen:tower.suggestions,towerSelection:(({suggestions,...details})=>details)(tower),...historicalAccuracyNeeds(db,owner,o,recommendationAt,current,historyWindow)};options.timing?.mark('selection');return goals;
  };
  const response = (o: Owner) => ({
    environment: trainingEnvironment(),
    mastery:mastery(),
    ...(preview ? { preview } : {}),
    catalog,
    ...((!request||includeSuggestions)?{operationCatalog}:{}),
    ...(includeSuggestions?(()=>{const {towerSelection,...operationSuggestions}=operationGoals(o);return {operationSuggestions,towerSelection,libraryHome:libraryDirections(operationSuggestions)};})():{}),
    ...operationState(o),
    libraryV2:libraryState(o),
    session: view(o.session),
    saved: Object.values(o.saved ?? {}).map(view),
    completions: o.completions,
    suggestions: includeSuggestions ? recommendations(db, owner, recommendationAt) : [],
    blitzSuggestions: includeSuggestions ? blitzRecommendations(db,owner,recommendationAt,o,findQuestion) : [],
  });
  if (!request) {
    const o=getOwner();
    if(options.compact){const {towerSelection,...goals}=operationGoals(o);return {environment:trainingEnvironment(),libraryV2:libraryState(o),libraryHome:libraryDirections(goals)};}
    return response(o);
  }
  const c = request as Command;
  if (typeof c.requestId !== "string" || !/^[-\w]{8,100}$/.test(c.requestId))
    fail("Thiếu mã thao tác.");
  const body = JSON.stringify(c);
  db.exec("BEGIN IMMEDIATE");
  try {
    const prior = db
      .prepare(
        "SELECT body,response FROM training_requests WHERE owner=? AND id=?",
      )
      .get(owner, c.requestId) as
      { body: string; response: string } | undefined;
    if (prior) {
      if (prior.body !== body)
        fail("Mã thao tác đã dùng cho yêu cầu khác.", 409);
      db.exec("COMMIT");
      return JSON.parse(prior.response);
    }
    const o = getOwner();
    if ((c as any).policyVersion===LIBRARY_POLICY) {
      const lc=c as any;
      // 27/10: steps the player already saw arrive together, in order, in this one transaction (all or nothing).
      // Only the first step carries the revision; each later one continues from the state the previous left.
      const steps=lc.batch===undefined?[lc]:Array.isArray(lc.batch)&&lc.batch.length>0&&lc.batch.length<=24&&lc.batch.every((x:any)=>x&&typeof x==='object'&&!Array.isArray(x))?lc.batch:fail('Thao tác luyện không hợp lệ.');
      steps.forEach((step:any,i:number)=>{
        const run=(o as any).libraryV2?.sessions?.[lc.courseId];
        const measuredBefore=beforeLibraryMeasure(run);
        const x=lc.batch===undefined?lc:{...step,policyVersion:LIBRARY_POLICY,courseId:lc.courseId,revision:i?run?.revision:lc.revision,epoch:i?run?.epoch:lc.epoch};
        libraryCommand(o,x,now,x.source==='guided'?operationGoals(o):{});
        recordLibraryMeasure(db,owner,{...x,measure:lc.measure},measuredBefore,(o as any).libraryV2.sessions[lc.courseId],now,c.requestId,i);
      });
    } else if ((c as unknown as OperationCommand).policyVersion === OPERATION_POLICY) {
      const oc=c as unknown as OperationCommand;
      const goals=oc.source==='guided'?operationGoals(o)[oc.targetGame==='zen'?'zen':oc.targetGame==='blitz'?'blitz':'sprint']:[];
      operationCommand(o,oc,now,goals);
      const session=(o as OperationOwner).operations?.active;
      if(session?.phase==='done')db.prepare("INSERT OR IGNORE INTO training_results VALUES(?,?,?,?)").run(`op:${session.id}:${session.history.length}`,owner,JSON.stringify(session),now);
    } else if (c.action === "start") {
      if (o.session && o.session.phase !== "done")
        command(o, { ...c, action: "leave" }, now);
      start(
        o,
        c,
        randomUUID(),
        now,
        c.source === "guided" ? (c.targetGame === 'blitz'
          ? blitzRecommendations(db,owner,recommendationAt,o,findQuestion)
          : recommendations(db, owner, recommendationAt)).filter(g=>!g.contentPending).map(g=>({
            ...g,credits:sharedCredits(db,owner,g.skill,o,findQuestion,recommendationAt),
          })) : [],
      );
    } else if (c.action === "preview") {
      const item =
        catalog.find((x) => x.id === c.skill) ??
        fail("Dạng luyện không hợp lệ.");
      const stage = item.stages.find((x) => x.id === c.stage),
        example =
          stage?.kind === "fixed_batch"
            ? item.example
            : (stage?.example ?? item.example);
      const raw =
        item.stages
          .flatMap((st) => st.types.flatMap((t) => candidates(item.id, t)))
          .flatMap(representations)
          .find((raw) => unpack(raw).prompt === example.q) ??
        fail("Chưa có hướng dẫn cho ví dụ này.");
      o.exposures[item.id + "|" + canonical(raw)] = now;
      // A preview can coincide with a question already reserved by this or a
      // saved session. It must not subsequently earn independent credit.
      for (const session of [o.session,...Object.values(o.saved??{})]) {
        if(!session || session.skill!==item.id || session.phase==='done')continue;
        let changed=false;
        for(const q of [...session.questions,...(session.question?[session.question]:[])])
          if(q.key===canonical(raw) && !q.assisted){q.assisted=true;q.timingValid=false;changed=true;}
        if(changed)session.revision++;
      }
      preview = { prompt: example.q, ...solution({ raw, ...unpack(raw) }, item.id, stage?.id) };
    } else command(o, c, now);
    if (o.session?.phase === "done")
      db.prepare("INSERT OR IGNORE INTO training_results VALUES(?,?,?,?)").run(
        o.session.id,
        owner,
        JSON.stringify(o.session),
        now,
      );
    // Retain last exposure timestamps so an exhausted suspended stage can reuse after 24h.
    db.prepare(
      "INSERT INTO training_owners VALUES(?,?) ON CONFLICT(owner) DO UPDATE SET state=excluded.state",
    ).run(owner, JSON.stringify(o));
    options.timing?.mark('command');
    const r = (c as any).policyVersion===LIBRARY_POLICY?{environment:trainingEnvironment(),libraryV2:libraryState(o,(c as any).courseId)}:response(o);
    db.prepare("INSERT INTO training_requests VALUES(?,?,?,?,?)").run(
      owner,
      c.requestId,
      body,
      JSON.stringify(r),
      now,
    );
    db.exec("COMMIT");
    return r;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

/** An incomplete game is replayed against its own ticket; it never enters ranked storage. */
export function recordTrainingPartial(
  db: DatabaseSync,
  actor: string,
  input: any,
) {
  if (!enabled()) fail("Không có tính năng này.", 404);
  if (
    !input ||
    typeof input.ticket !== "string" ||
    !input.result ||
    !["sprint", "blitz", "zen"].includes(input.result.mode)
  )
    fail("Nhật ký không hợp lệ.");
  const ticket = actor.startsWith("u:")
    ? db
        .prepare(
          "SELECT id,seed,mode,rules,started FROM tickets WHERE id=? AND user_id=? UNION ALL SELECT id,seed,mode,rules,started FROM guest_tickets WHERE id=? AND claimed_user=?",
        )
        .get(input.ticket, actor.slice(2), input.ticket, actor.slice(2))
    : db
        .prepare(
          "SELECT id,seed,mode,rules,started FROM guest_tickets WHERE id=? AND owner=? AND claimed_user IS NULL",
        )
        .get(input.ticket, actor.slice(2));
  if (!ticket) fail("Lượt chơi không thuộc phiên này.", 403);
  if (
    ticket.mode !== input.result.mode ||
    ticket.seed !== input.result.seed ||
    ticket.rules !== input.result.rules
  )
    fail("Nhật ký không khớp lượt chơi.");
  const assignment = db
    .prepare("SELECT tier,version FROM sprint_mastery_attempts WHERE ticket=?")
    .get(input.ticket);
  if (
    assignment
      ? input.result.sprintTier !== assignment.tier ||
        input.result.masteryVersion !== assignment.version
      : input.result.sprintTier !== undefined ||
        input.result.masteryVersion !== undefined
  )
    fail("Bậc không khớp lượt chơi.");
  const result = verifyRun(input.result, { partial: true });
  if (
    result.durationMs - (result.mode === "sprint" ? result.penalty : 0) >
    Date.now() - Number(ticket.started) + 1000
  )
    fail("Thời gian không hợp lệ.");
  recordTrainingGame(
    db,
    actor,
    input.ticket,
    result,
    input.result.trainingTimingValid === true,
  );
  return { ok: true };
}
export function claimTraining(db: DatabaseSync, from: string, to: string) {
  if (!enabled()) return;
  initTraining(db);
  const old = db
    .prepare("SELECT state FROM training_owners WHERE owner=?")
    .get(from);
  if (old) {
    const prior = db
        .prepare("SELECT state FROM training_owners WHERE owner=?")
        .get(to),
      source = JSON.parse(String(old.state)) as Owner,
      target = prior
        ? (JSON.parse(String(prior.state)) as Owner)
        : emptyOwner();
    mergeOperationOwners(target,source);
    mergeLibraryOwners(target,source);
    target.completions = { ...source.completions, ...target.completions };
    target.goalCompletedAt ??= {};
    for (const [key,at] of Object.entries(source.goalCompletedAt??{}))
      target.goalCompletedAt[key]=Math.max(at,target.goalCompletedAt[key]??0);
    target.skillEvidence ??= {};
    for (const [key,evidence] of Object.entries(source.skillEvidence??{}))
      if(evidence.at>(target.skillEvidence[key]?.at??0))target.skillEvidence[key]=evidence;
    for (const [key, time] of Object.entries(source.exposures))
      target.exposures[key] = Math.max(time, target.exposures[key] ?? 0);
    for (const [key, values] of Object.entries(source.guidedPassed))
      target.guidedPassed[key] = [
        ...new Set([...(target.guidedPassed[key] ?? []), ...values]),
      ];
    target.saved = { ...source.saved, ...target.saved };
    if (source.session) {
      if (!target.session) target.session = source.session;
      else if (source.session.phase !== "done")
        target.saved[sessionKey(source.session) + "|" + source.session.id] =
          source.session;
    }
    db.prepare(
      "INSERT INTO training_owners VALUES(?,?) ON CONFLICT(owner) DO UPDATE SET state=excluded.state",
    ).run(to, JSON.stringify(target));
    db.prepare("DELETE FROM training_owners WHERE owner=?").run(from);
  }
  db.prepare("UPDATE training_game_evidence SET owner=? WHERE owner=?").run(
    to,
    from,
  );
  db.prepare('UPDATE training_history_sources SET owner=? WHERE owner=?').run(to,from);
  invalidateTrainingHistory(db,from,to);
  db.prepare("UPDATE training_results SET owner=? WHERE owner=?").run(to, from);
  // Old guest requests cannot replay into the claimed account session.
  db.prepare("DELETE FROM training_requests WHERE owner=?").run(from);
}
