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
const enabled = () => process.env.APP_ENV === "staging";
const initialized = new WeakSet<DatabaseSync>();
export function initTraining(db: DatabaseSync) {
  if (!enabled() || initialized.has(db)) return;
  db.exec(`CREATE TABLE IF NOT EXISTS training_owners(owner TEXT PRIMARY KEY,state TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS training_requests(owner TEXT NOT NULL,id TEXT NOT NULL,body TEXT NOT NULL,response TEXT NOT NULL,created INTEGER NOT NULL,PRIMARY KEY(owner,id));
 CREATE TABLE IF NOT EXISTS training_results(id TEXT PRIMARY KEY,owner TEXT NOT NULL,state TEXT NOT NULL,created INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS training_game_evidence(id TEXT PRIMARY KEY,owner TEXT NOT NULL,result TEXT NOT NULL,timing INTEGER NOT NULL,created INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS training_excluded_evidence(id TEXT PRIMARY KEY,reason TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS training_evidence_owner ON training_game_evidence(owner,created);`);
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
  db.prepare(
    "INSERT INTO training_game_evidence VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET result=excluded.result,timing=excluded.timing,created=excluded.created WHERE training_game_evidence.owner=excluded.owner AND json_array_length(excluded.result,'$.log')>json_array_length(training_game_evidence.result,'$.log')",
  ).run(id, owner, JSON.stringify(r), +timing, Date.now());
}
let lookup: Map<string, { skill: string; type: string; key: string; answer: number }> | null =
  null;
export function findQuestion(prompt: string, skill?: string) {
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
  }
}
export function recommendations(
  db: DatabaseSync,
  owner: string,
  now = Date.now(),
  explain = false,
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
  const sprint = parsed.filter((x) => x.r.mode === "sprint");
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
  const groups = new Map<string, Evidence[]>(),
    seen = new Set<string>();
  for (const run of main) {
    [...run.r.log].reverse().forEach((row, j) => {
      const q = findQuestion(row.q, row.skill);
      if (!q || row.timedOut || seen.has(q.skill + "|" + q.key)) return;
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
        for (const run of parsed.filter((x) => x.r.mode === mode)) {
          const equivalent = run.r.log
            .map((q,position) => ({ q, position, match: findQuestion(q.q, item.id) }))
            .filter((x) => x.match);
          if (!equivalent.length) continue;
          if (count++ >= 5) break;
          for (const { q, match, position } of equivalent) {
            if (q.timedOut || externalSeen.has(match!.key)) continue;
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
) {
  if (!enabled()) fail("Không có tính năng này.", 404);
  initTraining(db);
  const getOwner = (): Owner => {
    const saved = db
      .prepare("SELECT state FROM training_owners WHERE owner=?")
      .get(owner) as { state: string } | undefined;
    return saved ? JSON.parse(saved.state) : emptyOwner();
  };
  let preview:
    { prompt: string; steps: string[]; values: number[]; method?: string } | undefined;
  const response = (o: Owner) => ({
    environment: "staging",
    ...(preview ? { preview } : {}),
    catalog,
    session: view(o.session),
    saved: Object.values(o.saved ?? {}).map(view),
    completions: o.completions,
    suggestions: includeSuggestions ? recommendations(db, owner, recommendationAt) : [],
  });
  if (!request) return response(getOwner());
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
    if (c.action === "start") {
      if (o.session && o.session.phase !== "done")
        command(o, { ...c, action: "leave" }, now);
      start(
        o,
        c,
        randomUUID(),
        now,
        c.source === "guided" ? recommendations(db, owner, recommendationAt) : [],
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
    const r = response(o);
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
    !["sprint", "blitz"].includes(input.result.mode)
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
    target.completions = { ...source.completions, ...target.completions };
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
  db.prepare("UPDATE training_results SET owner=? WHERE owner=?").run(to, from);
  // Old guest requests cannot replay into the claimed account session.
  db.prepare("DELETE FROM training_requests WHERE owner=?").run(from);
}
