import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createRun, applyAnswer } from "../src/engine/run";
const dir = mkdtempSync(join(tmpdir(), "nham-training-staging-")),
  path = join(dir, "staging.sqlite");
const child = spawn(process.execPath, ["--import", "tsx", "boot.ts"], {
  cwd: import.meta.dirname,
  env: {
    ...process.env,
    NODE_ENV: "test",
    APP_ENV: "staging",
    DB_PATH: path,
    PORT: "0",
    STAGING_WEB_ROOT: resolve(import.meta.dirname, "../dist"),
  },
  stdio: ["ignore", "pipe", "pipe"],
});
let output = "";
child.stderr.on("data", (b) => (output += String(b)));
try {
  const port = await new Promise<number>((resolvePort, reject) => {
    const timeout = setTimeout(
      () => reject(Error("Local server did not start: " + output)),
      15000,
    );
    child.stdout.on("data", (b) => {
      output += String(b);
      const match = output.match(/Kiểm thử ở cổng (\d+)/);
      if (match) {
        clearTimeout(timeout);
        resolvePort(Number(match[1]));
      }
    });
    child.on("exit", (code) => {
      clearTimeout(timeout);
      reject(Error("Local server exited " + code + ": " + output));
    });
  });
  const base = "http://127.0.0.1:" + port;
  const first = await fetch(base + "/api/training"),
    cookie = first.headers.get("set-cookie")!.split(";")[0];
  assert.ok(cookie.startsWith("nham_guest="));
  assert.equal(first.status, 200);
  let seq = 0;
  const request = async (body?: unknown, as = cookie, origin = base) => {
    const r = await fetch(base + "/api/training", {
      method: body ? "POST" : "GET",
      headers: {
        cookie: as,
        origin,
        "x-nham-client": "1",
        "content-type": "application/json",
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    return { status: r.status, data: (await r.json()) as any };
  };
  const initial = await request({
    requestId: "http-start-123",
    action: "start",
    source: "free",
    skill: "C8",
    stage: "B",
    mode: "accuracy",
  });
  assert.equal(initial.status, 200);
  let session = initial.data.session;
  assert.equal(session.completed.length, 0);
  assert.equal(session.stage, "B");
  assert.equal(session.question.answer, undefined);
  const operation = (action: string, extra = {}) => ({
    requestId: "http-command-" + ++seq,
    action,
    sessionId: session.id,
    revision: session.revision,
    questionId: session.question?.id,
    ...extra,
  });
  const active = await request(operation("present"));
  assert.equal(active.status, 200);
  session = active.data.session;
  const wrong = operation("answer", {
    answer: "999",
    elapsedMs: 1,
    timingValid: true,
  });
  const saved = await request(wrong);
  assert.equal(saved.status, 200);
  session = saved.data.session;
  assert.equal(session.feedback.kind, "incorrect");
  assert.deepEqual((await request(wrong)).data, saved.data);
  assert.equal(
    (await request({ ...wrong, requestId: "stale-answer-request" })).status,
    409,
  );
  const next = await request(operation("next"));
  assert.equal(next.status, 200);
  session = next.data.session;
  assert.equal(session.completed.length, 0);
  assert.notEqual(session.question.id, initial.data.session.question.id);
  session = (await request(operation("pause"))).data.session;
  assert.equal(session.phase, "paused");
  assert.equal((await request()).data.session.id, session.id);
  const leave = await request(operation("leave"));
  assert.equal(leave.data.session, null);
  assert.equal(leave.data.saved.length, 1);
  const restored = await request({
    requestId: "http-resume-123",
    action: "start",
    source: "free",
    skill: "C8",
    stage: "B",
    mode: "accuracy",
  });
  assert.equal(restored.data.session.id, session.id);
  const other = await request(undefined, "");
  assert.equal(other.data.session, null);
  assert.deepEqual(other.data.saved, []);
  assert.equal(
    (
      await request(
        { requestId: "foreign-origin-123", action: "leave" },
        cookie,
        "https://nham-nhanh.vercel.app",
      )
    ).status,
    403,
  );
  const forged = await request(
    {
      requestId: "forged-owner-123",
      action: "present",
      sessionId: session.id,
      revision: restored.data.session.revision,
      owner: cookie,
    },
    "",
  );
  assert.notEqual(forged.status, 200);
  const db = new DatabaseSync(path);
  for (const table of ["runs", "ratings", "sprint_mastery_attempts"])
    assert.equal(db.prepare(`SELECT COUNT(*) n FROM ${table}`).get()!.n, 0);
  const start = await fetch(base + "/api/start", {
    method: "POST",
    headers: {
      cookie,
      origin: base,
      "x-nham-client": "1",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      mode: "sprint",
      masteryVersion: "sprint-mastery-v3",
    }),
  });
  assert.equal(start.status, 200);
  const ticket = (await start.json()) as any;
  const run = createRun(
      ticket.seed,
      "sprint",
      ticket.sprintTier,
      ticket.masteryVersion,
    ),
    log = [];
  for (let i = 0; i < 3; i++) {
    const q = run.question;
    log.push({
      q: q.text,
      typed: q.answer,
      correct: true,
      ms: 100,
      t: (i + 1) * 100,
    });
    applyAnswer(run, String(q.answer), 100);
  }
  const partial = {
    mode: "sprint",
    seed: ticket.seed,
    rules: ticket.rules,
    sprintTier: ticket.sprintTier,
    masteryVersion: ticket.masteryVersion,
    durationMs: 300,
    correct: 3,
    wrong: 0,
    score: 0,
    maxLevel: 1,
    bestCombo: 3,
    skipped: 0,
    penalty: 0,
    log,
    trainingTimingValid: true,
  };
  const partialRequest = () =>
    fetch(base + "/api/training-game", {
      method: "POST",
      headers: {
        cookie,
        origin: base,
        "x-nham-client": "1",
        "content-type": "application/json",
      },
      body: JSON.stringify({ ticket: ticket.id, result: partial }),
    });
  const partialResponse = await partialRequest();
  assert.equal(partialResponse.status, 200, await partialResponse.text());
  assert.equal((await partialRequest()).status, 200);
  assert.equal(
    db.prepare("SELECT COUNT(*) n FROM training_game_evidence").get()!.n,
    1,
  );
  assert.equal(db.prepare("SELECT COUNT(*) n FROM runs").get()!.n, 0);
  const health = (await fetch(base + "/health").then((r) => r.json())) as any;
  assert.equal(health.environment, "staging");
  const web = await fetch(base);
  assert.equal(web.headers.get("x-robots-tag"), "noindex, nofollow");
  assert.match(await web.text(), /Nhẩm Nhanh/);
  // The new teaching transition must be durable and idempotent through HTTP,
  // not only correct when called directly in an in-memory engine test.
  const journeyGuest=await fetch(base+'/api/training');
  const journeyCookie=journeyGuest.headers.get('set-cookie')!.split(';')[0];
  let journey=(await request({action:'start',flowVersion:2,requestId:'http-journey-start',source:'free',skill:'M4',stage:'A',mode:'accuracy'},journeyCookie)).data.session;
  assert.deepEqual(journey.path.steps.map((s:any)=>s.title),['Nhân 11 không nhớ','Nhân 11 có nhớ']);
  const journeyAct=async(action:string,extra={})=>{
    const body={action,flowVersion:2,requestId:'http-journey-'+(++seq),sessionId:journey.id,revision:journey.revision,questionId:journey.question?.id,...extra};
    const response=await request(body,journeyCookie);assert.equal(response.status,200,JSON.stringify(response.data));journey=response.data.session;return {body,response};
  };
  await journeyAct('begin_stage');await journeyAct('present');await journeyAct('help');
  const taught=journey.question;
  const lesson=await journeyAct('finish_lesson');
  assert.notEqual(journey.question.id,taught.id);assert.equal(journey.question.type,taught.type);
  assert.equal(journey.question.assisted,false);assert.equal(journey.completed.length,0);
  assert.deepEqual((await request(lesson.body,journeyCookie)).data,lesson.response.data);
  await journeyAct('leave');
  const journeySaved=(await request(undefined,journeyCookie)).data.saved.find((x:any)=>x.skill==='M4');
  assert.equal(journeySaved.question.id,lesson.response.data.session.question.id);
  const resumed=await request({action:'start',flowVersion:2,requestId:'http-journey-resume',source:'free',skill:'M4',stage:'A',mode:'accuracy'},journeyCookie);
  assert.equal(resumed.data.session.question.id,journeySaved.question.id);assert.equal(resumed.data.session.completed.length,0);
  console.log('PASS HTTP new journey: full A/B path, fresh question after teaching, no credit, exact retry and durable resume');
  db.close();
  console.log(
    "PASS HTTP: cookies, ownership, CSRF, revision, idempotency, persist/resume, no ranked writes, verified partial game, isolated health/static web",
  );
} finally {
  child.kill("SIGTERM");
  await new Promise<void>((resolveExit) => {
    if (child.exitCode !== null) return resolveExit();
    child.once("exit", () => resolveExit());
    setTimeout(() => {
      child.kill("SIGKILL");
      resolveExit();
    }, 3000).unref();
  });
  rmSync(dir, { recursive: true, force: true });
}
