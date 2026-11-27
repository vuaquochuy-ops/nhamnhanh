import { GROUP_RULESET } from '../src/engine/modes';
import { WebSocket } from "ws";
import assert from "node:assert/strict";
import type {
  GroupClient,
  GroupServer,
  GroupSnapshot,
} from "../src/net/groupProtocol";
class Bot {
  ws!: WebSocket;
  id = "";
  state?: GroupSnapshot;
  waiters: {
    pred: (m: GroupServer) => boolean;
    done: (m: GroupServer) => void;
  }[] = [];
  async connect() {
    this.ws = new WebSocket(
      process.env.TEST_SERVER_URL ?? "ws://localhost:3002",
    );
    this.ws.on("message", (d) => {
      const m = JSON.parse(String(d));
      if (m.t === "g_welcome") this.id = m.id;
      if (m.t === "g_state") this.state = m;
      this.waiters = this.waiters.filter((w) => {
        if (!w.pred(m)) return true;
        w.done(m);
        return false;
      });
    });
    await this.wait((m) => m.t === "g_welcome");
  }
  wait(pred: (m: GroupServer) => boolean, ms = 12000): Promise<GroupServer> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("timeout")), ms);
      this.waiters.push({
        pred,
        done: (m) => {
          clearTimeout(timer);
          resolve(m);
        },
      });
    });
  }
  send(m: GroupClient) {
    this.ws.send(JSON.stringify(m.t === "g_create" || m.t === "g_join" ? { rules: GROUP_RULESET, ...m } : m));
  }
  async action(
    m: GroupClient,
    pred: (m: GroupServer) => boolean = (m) => m.t === "g_state",
  ) {
    const p = this.wait(pred);
    this.send(m);
    return await p;
  }
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const bots: Bot[] = [];
try {
  for (let i = 0; i < 9; i++) {
    const b = new Bot();
    bots.push(b);
    await b.connect();
  }
  const a = bots[0];
  await a.action({ t: "g_create", name: "An", rules: "g1" }, m => m.t === "g_error");
  assert.equal(a.state, undefined);
  await a.action({ t: "g_create", name: "An" });
  assert.equal(a.state!.rules, GROUP_RULESET);
  const code = a.state!.code;
  assert.match(code,/^[0-9]{6}$/, 'Phòng nhóm có sáu chữ số');
  for (let i = 1; i < 8; i++)
    await bots[i].action({
      t: "g_join",
      name: `Bạn ${i}`,
      code: code.toLowerCase(),
    });
  assert.equal(bots[7].state!.members.length, 8);
  await bots[8].action(
    { t: "g_join", name: "Người thứ 9", code },
    (m) => m.t === "g_error",
  );
  console.log("✓ Phòng 8 người, chặn người thứ 9");
  for (const b of bots.slice(0, 8))
    await b.action(
      { t: "g_ready", ready: true },
      (m) =>
        m.t === "g_state" &&
        (m.status === "playing" ||
          m.members.find((x) => x.id === b.id)?.ready === true),
    );
  if (String(a.state!.status) !== "playing")
    await a.wait((m) => m.t === "g_state" && m.status === "playing");
  assert.equal(a.state!.status, "playing");
  assert.equal(new Set(a.state!.racers.map((p) => p.question.text)).size, 1);
  await a.wait(
    (m) => m.t === "g_state" && m.racers.every((p) => p.hearts === 2),
  );
  console.log("✓ Server tự trừ 1 tim khi tất cả chạm NGU");
  await sleep(1100);
  bots[7].send({ t: "g_leave" });
  await sleep(100);
  assert.equal(a.state!.status, "playing");
  for (let guard = 0; guard < 100 && a.state!.status === "playing"; guard++) {
    const p = a.state!.racers.find((x) => x.id === a.id)!;
    if (p.recoveryUntil) {
      await sleep(100);
      continue;
    }
    await sleep(100);
    const next = a.wait(
      (m) =>
        m.t === "g_state" &&
        (m.status === "ended" ||
          m.racers.find((x) => x.id === a.id)!.feedbackId > p.feedbackId),
    );
    a.send({
      t: "g_answer",
      value: String(p.question.answer),
      questionId: p.questionId,
    });
    await next;
    if (a.state!.racers.find((x) => x.id === a.id)!.finishedAt !== null) break;
  }
  if (String(a.state!.status) !== "ended")
    await a.wait((m) => m.t === "g_state" && m.status === "ended");
  assert.equal(a.state!.racers[0].id, a.id);
  console.log("✓ Trận 8 người kết thúc, An thắng, có kết quả và điểm");
  for (const b of bots.slice(1, 7)) b.send({ t: "g_leave" });
  await sleep(200);
  a.send({ t: "g_leave" });
  await sleep(100);
  const x = bots[8];
  await x.action({ t: "g_create", name: "X" });
  await a.action({ t: "g_join", name: "An", code: x.state!.code });
  await x.action(
    { t: "g_ready", ready: true },
    (m) =>
      m.t === "g_state" && m.members.find((p) => p.id === x.id)?.ready === true,
  );
  await a.action(
    { t: "g_ready", ready: true },
    (m) => m.t === "g_state" && m.status === "playing",
  );
  if (String(x.state!.status) !== "playing")
    await x.wait((m) => m.t === "g_state" && m.status === "playing");
  await x.wait((m) => m.t === "g_state" && m.status === "ended", 35000);
  assert.equal(x.state!.reason, "all_dead");
  assert(x.state!.racers.every((p) => p.hearts === 0));
  console.log("✓ Tất cả chết vì NGU: tự kết thúc, không treo phòng");
  await x.action(
    { t: "g_ready", ready: true },
    (m) =>
      m.t === "g_state" && m.members.find((p) => p.id === x.id)?.ready === true,
  );
  await a.action(
    { t: "g_ready", ready: true },
    (m) => m.t === "g_state" && m.status === "playing",
  );
  if (String(x.state!.status) !== "playing")
    await x.wait((m) => m.t === "g_state" && m.status === "playing");
  assert.equal(x.state!.racers[0].hearts, 3);
  assert.equal(x.state!.racers[0].score, 0);
  console.log("✓ Đấu lại đặt lại tim và điểm");
} finally {
  bots.forEach((b) => b.ws?.close());
}
