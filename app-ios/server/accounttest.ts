import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import { createRun, applyAnswer, skipQuestion } from "../src/engine/run";
import {
  createTower,
  towerQuestion,
  towerBudget,
  climb,
  loseTowerHeart,
} from "../src/engine/tower";
import { verifyRun } from "./verifyRun";
import { RULESET } from "../src/engine/modes";
import type { RunResult, ModeId } from "../src/engine/modes";

const dir = mkdtempSync(join(tmpdir(), "nham-accounts-"));
process.env.DB_PATH = join(dir, "test.sqlite");
const { accountApi } = await import("./accounts");
const http = createServer((req, res) => {
  void accountApi(req, res);
});
await new Promise<void>((resolve) => http.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${(http.address() as any).port}/api/`;
let cookie = "";
async function request(path: string, data?: unknown, authenticated = true) {
  const response = await fetch(base + path, {
    method: data === undefined ? "GET" : "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Nham-Client": "1",
      ...(authenticated ? { Cookie: cookie } : {}),
    },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  const c = response.headers.get("set-cookie");
  if (c) cookie = c.split(";")[0];
  return { status: response.status, data: await response.json() };
}
function sample(mode: ModeId, seed: number): RunResult {
  const run = createRun(seed, mode),
    log: RunResult["log"] = [];
  let at = 0;
  if (mode === "zen") {
    const tower = createTower(seed);
    let q = towerQuestion(tower),
      combo = 0;
    for (let i = 0; i < 9; i++) {
      at += 150;
      combo++;
      const budget = towerBudget(tower);
      climb(tower, q.diff, combo, 150, budget);
      log.push({ q: q.text, typed: q.answer, correct: true, t: at, ms: 150 });
      q = towerQuestion(tower);
    }
    for (let i = 0; i < 3; i++) {
      const budget = towerBudget(tower);
      at += budget;
      log.push({
        q: q.text,
        typed: -1,
        correct: false,
        t: at,
        ms: budget,
        timedOut: true,
      });
      loseTowerHeart(tower);
      combo = 0;
      if (tower.hearts) {
        // t4 advances immediately after a lost heart.
        q = towerQuestion(tower);
      }
    }
    return {
      mode,
      rules: RULESET[mode],
      seed,
      durationMs: at,
      score: 999999,
      correct: 0,
      wrong: 0,
      skipped: 0,
      penalty: 0,
      bestCombo: 0,
      maxLevel: 1,
      log,
    };
  }
  // Includes a wrong answer and skip so penalty/timing replay is covered.
  let q = run.question;
  at += 150;
  applyAnswer(run, String(q.answer + 1), 150);
  log.push({
    q: q.text,
    typed: q.answer + 1,
    correct: false,
    t: at + (mode === "sprint" ? run.penalty : 0),
    ms: 150,
  });
  q = run.question;
  at += 150;
  skipQuestion(run);
  log.push({
    q: q.text,
    typed: -1,
    correct: false,
    skipped: true,
    t: at + (mode === "sprint" ? run.penalty : 0),
    ms: 150,
  });
  for (let i = 0; i < 20; i++) {
    q = run.question;
    at += 150;
    applyAnswer(run, String(q.answer), 150);
    log.push({
      q: q.text,
      typed: q.answer,
      correct: true,
      t: at + (mode === "sprint" ? run.penalty : 0),
      ms: 150,
    });
  }
  return {
    mode,
    rules: RULESET[mode],
    seed,
    durationMs: mode === "sprint" ? at + run.penalty : 60000,
    score: 999999,
    correct: 0,
    wrong: 0,
    skipped: 0,
    penalty: 0,
    bestCombo: 0,
    maxLevel: 1,
    log,
  };
}
try {
  assert.equal((await request("me")).data.user, null);
  const register = await request("register", {
    username: "tester", email: 'tester@example.com',
    password: "test-password-123",
    name: "Test",
  });
  assert.equal(register.status, 200);
  assert.ok(cookie);
  assert.equal(register.data.user.username, "tester");
  assert.equal(
    (
      await request("register", {
        username: "tester", email: 'tester@example.com',
        password: "test-password-123",
        name: "Test",
      })
    ).status,
    409,
  );
  assert.equal(
    (await request("login", { username: "tester", password: "wrong-password" }))
      .status,
    401,
  );
  let blitzN = 0;
  let ratedN = 0;
  for (const mode of ["zen", "blitz", "sprint"] as const) {
    const ticket = (await request("start", { mode, rules:RULESET[mode] })).data;
    assert.equal(ticket.rules, RULESET[mode]);
    const result = sample(mode, ticket.seed),
      replay = verifyRun(result);
    assert.ok(replay.score < result.score);
    assert.equal(replay.correct, mode === "zen" ? 9 : 20);
    if (mode === "zen") {
      assert.equal(replay.zen?.hearts, 0);
      assert.equal(replay.zen?.floor, 2);
      assert.equal(replay.zen?.timedOut, 3);
    }
    const corrupt = structuredClone(result);
    corrupt.log[0].q = "tampered";
    assert.throws(() => verifyRun(corrupt));
    {
      const oldClient = { ...result, rules: undefined };
      const rejected = await request('runs', { ticket: ticket.id, result: oldClient });
      assert.equal(rejected.status, 409);
      assert.match(rejected.data.error, /Luật chơi đã đổi/);
      const { DatabaseSync: Db } = await import('node:sqlite');
      const d: import("node:sqlite").DatabaseSync = new Db(process.env.DB_PATH!);
      d.prepare('UPDATE tickets SET rules=? WHERE id=?').run('old-rules', ticket.id);
      assert.equal((await request('runs', { ticket: ticket.id, result })).status, 409);
      assert.equal(d.prepare('SELECT used FROM tickets WHERE id=?').get(ticket.id)!.used, 0);
      d.prepare('UPDATE tickets SET rules=? WHERE id=?').run(RULESET[mode], ticket.id);
      d.close();
    }
    const early = await request("runs", { ticket: ticket.id, result });
    assert.equal(early.status, 400);
    // Move ticket creation into the past to exercise completion without waiting a minute.
    const { DatabaseSync } = await import("node:sqlite");
    const db = new DatabaseSync(process.env.DB_PATH!);
    db.prepare("UPDATE tickets SET started=? WHERE id=?").run(
      Date.now() - result.durationMs,
      ticket.id,
    );
    db.close();
    const first = await request("runs", { ticket: ticket.id, result });
    assert.equal(first.status, 200);
    // NQ tính từ MỌI chế độ chơi một mình, từ ván đã chấm lại. Ván đầu tiên (Leo tháp): chưa có delta, chưa xếp hạng %,
    // còn "đang ước lượng"; các ván sau có delta và cộng dồn số câu đã tính.
    const r = first.data.rating;
    assert.ok(r && r.source === "server" && r.provisional === true && r.top === null);
    assert.ok(r.rank === null && r.rankTotal === null, "chưa xếp hạng khi còn đang ước lượng");
    assert.ok(Number.isInteger(r.nq));
    assert.ok(r.n > ratedN, `${mode}: số câu đã tính phải tăng (${r.n} > ${ratedN})`);
    if (ratedN === 0) assert.equal(r.delta, null);
    else assert.equal(typeof r.delta, "number");
    ratedN = r.n;
    if (mode === "blitz") blitzN = r.n;
    const duplicate = await request("runs", { ticket: ticket.id, result });
    assert.equal(duplicate.status, 200);
    assert.equal(duplicate.data.rating.n, r.n, "nộp lại cùng một ván không được tính NQ lần nữa");
    // Ván đã lưu không biến thành bị từ chối chỉ vì ticket bị bản cũ dọn.
    const retired = new DatabaseSync(process.env.DB_PATH!);
    retired.prepare('DELETE FROM tickets WHERE id=?').run(ticket.id);
    retired.close();
    const afterCleanup = await request('runs', { ticket: ticket.id, result });
    assert.equal(afterCleanup.status, 200);
    assert.equal(afterCleanup.data.rating.n, r.n);
    const board = (await request(`leaderboard?mode=${mode}`)).data.rows;
    assert.equal(board.length, 1);
    assert.equal(board[0].plays, 1);
    assert.equal(
      board[0].value,
      mode === "sprint" ? replay.durationMs : replay.score,
    );
  }
  {
    // Hồ sơ có NQ; nộp lại ván không làm đổi số câu đã tính
    const me = (await request("me")).data;
    assert.equal(me.rating.n, ratedN);
    assert.ok(me.rating.n >= blitzN);
    assert.equal(me.rating.weekDelta, null);
    // Ván Blitz thứ hai: có delta so với ván trước, số câu tăng thêm
    const t2 = (await request("start", { mode: "blitz" })).data;
    const r2 = sample("blitz", t2.seed);
    const { DatabaseSync: Db } = await import("node:sqlite");
    const d2 = new Db(process.env.DB_PATH!);
    d2.prepare("UPDATE tickets SET started=? WHERE id=?").run(Date.now() - r2.durationMs, t2.id);
    d2.close();
    const second = await request("runs", { ticket: t2.id, result: r2 });
    assert.equal(second.status, 200);
    assert.equal(typeof second.data.rating.delta, "number");
    assert.ok(second.data.rating.n > ratedN);
    // Ván cũ (log không có d do client gửi) vẫn được tính vì server gắn d từ engine, không tin số client gửi
    assert.equal((await request("me")).data.rating.n, second.data.rating.n);
  }
  {
    // Bảng xếp hạng NQ: chỉ người đã ổn định (đủ câu), sắp theo NQ giảm dần; người mới chỉ thấy vị trí của mình
    const { DatabaseSync: Db } = await import("node:sqlite");
    const g = new Db(process.env.DB_PATH!);
    const add = (id: string, username: string, name: string, rho: number, n: number) => {
      g.prepare("INSERT INTO users VALUES(?,?,?,?,?)").run(id, username, name, "salt", "hash");
      g.prepare("INSERT INTO ratings(user_id,rho,n,updated) VALUES(?,?,?,?)").run(id, rho, n, Date.now());
    };
    add("nq-a", "nq_a", "A", 2.0, 100);
    add("nq-b", "nq_b", "B", 1.5, 100);
    add("nq-c", "nq_c", "C", 1.0, 100);
    add("nq-d", "nq_d", "D", 3.0, 20); // rất cao nhưng mới 20 câu: chưa được xếp
    // Người chơi thử đã chơi cả ba chế độ nên có thể đã đủ câu; đặt lại thành "mới 20 câu" để thử đúng trường hợp cần kiểm tra
    g.prepare("UPDATE ratings SET n=20 WHERE user_id=(SELECT id FROM users WHERE username='tester')").run();
    g.close();
    const anon = (await request("leaderboard?mode=nq", undefined, false)).data;
    assert.deepEqual(anon.rows.map((r: any) => r.username), ["nq_a", "nq_b", "nq_c"]);
    assert.ok(anon.rows[0].value > anon.rows[1].value && anon.rows[1].value > anon.rows[2].value);
    assert.equal(anon.total, 3);
    assert.equal(anon.me, null);
    assert.equal(anon.minQuestions, 60);
    const before = (await request("leaderboard?mode=nq")).data;
    assert.equal(before.me.provisional, true);
    assert.equal(before.me.rank, null);
    assert.equal(before.rows.some((r: any) => r.username === "tester"), false);
    // Cho người chơi thử đủ câu: vào bảng ở hạng 2 (giữa nq_a và nq_b)
    const g2 = new Db(process.env.DB_PATH!);
    g2.prepare("UPDATE ratings SET n=80, rho=1.7 WHERE user_id=(SELECT id FROM users WHERE username='tester')").run();
    g2.close();
    const after = (await request("leaderboard?mode=nq")).data;
    assert.deepEqual(after.rows.map((r: any) => r.username), ["nq_a", "tester", "nq_b", "nq_c"]);
    assert.equal(after.me.rank, 2);
    assert.equal(after.total, 4);
    assert.ok(after.rows[1].plays >= 2, "đếm số ván Blitz đã lưu");
    const rating = (await request("me")).data.rating;
    assert.equal(rating.rank, 2);
    assert.equal(rating.rankTotal, 4);
    assert.equal(rating.provisional, false);
  }
  const { DatabaseSync } = await import('node:sqlite');
  const secondDb = new DatabaseSync(process.env.DB_PATH!);
  secondDb.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run('second', 'another', 'Another', 'salt', 'hash');
  for (const mode of ['zen', 'blitz', 'sprint'] as const) {
    const before = (await request(`leaderboard?mode=${mode}`)).data.rows[0].value;
    const better = mode === 'sprint' ? before - 10 : before + 10;
    const insertRun = secondDb.prepare('INSERT INTO runs(id,user_id,mode,value,score,correct,duration,floor,created,rules) VALUES(?,?,?,?,?,?,?,?,?,?)');
    // Bảng chung giữ kỷ lục cũ; xem riêng luật hiện tại vẫn tách được.
    insertRun.run(mode + '-old-rules', 'second', mode, mode === 'sprint' ? 1 : 99999999, 0, 20, 1000, null, Date.now(), 'old-rules-version');
    assert.equal((await request(`leaderboard?mode=${mode}`)).data.rows[0].id, 'second');
    assert.equal((await request(`leaderboard?mode=${mode}&rules=${RULESET[mode]}`)).data.rows[0].username, 'tester');
    insertRun.run(mode + '-other', 'second', mode, better, 0, 20, 1000, null, Date.now(), RULESET[mode]);
    const board = (await request(`leaderboard?mode=${mode}`)).data.rows;
    assert.equal(board[0].id, 'second'); assert.equal(board[1].username, 'tester');
    assert.equal(board[0].plays, 2, 'bảng chung đếm cả ván luật cũ');
    assert.equal(board[0].value, mode === 'sprint' ? 1 : 99999999);
    const current = (await request(`leaderboard?mode=${mode}&rules=${RULESET[mode]}`)).data.rows;
    assert.equal(current[0].value, better); assert.equal(current[0].plays, 1);
  }
  secondDb.close();
  assert.equal((await request("me")).data.records.length, 3);
  const savedCookie = cookie;
  await request("logout", {});
  cookie = savedCookie;
  assert.equal((await request("me")).data.user, null);
  assert.equal((await request("start", { mode: "zen" })).data.userId, null);
  assert.equal(
    (
      await request("login", {
        username: "tester",
        password: "test-password-123",
      })
    ).status,
    200,
  );
  assert.equal((await request("me")).data.records.length, 3);
  console.log(
    "PASS: auth, sessions, persistent records, three leaderboards, score replay, NGU hearts, duplicate submissions, tampering.",
  );
} finally {
  http.closeAllConnections();
  await new Promise<void>((r) => http.close(() => r()));
  rmSync(dir, { recursive: true, force: true });
}
