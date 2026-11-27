/**
 * Tự kiểm tra server: hai bot vào phòng, đấu một trận, rồi thử trường hợp một người thoát giữa trận.
 * Chạy: npm start (ở một cửa sổ) rồi npm test (ở cửa sổ khác).
 */
import { LEGACY_VERSUS_RULESET as VERSUS_RULESET } from '../src/engine/modes';
import { WebSocket } from 'ws';
import { applyAnswer, createRun, Run } from '../src/engine/run';
import { ClientMsg, SERVER_PORT, ServerMsg } from '../src/net/protocol';

const URL = process.env.TEST_SERVER_URL ?? `ws://localhost:${SERVER_PORT}`;

class Bot {
  ws!: WebSocket;
  id = '';
  inbox: ServerMsg[] = [];
  waiters: { pred: (m: ServerMsg) => boolean; res: (m: ServerMsg) => void }[] = [];
  constructor(public name: string) {}
  async connect() {
    this.ws = new WebSocket(URL);
    this.ws.on('message', (d) => {
      const m = JSON.parse(String(d)) as ServerMsg;
      this.inbox.push(m);
      this.waiters = this.waiters.filter((w) => (w.pred(m) ? (w.res(m), false) : true));
    });
    const w = (await this.wait((m) => m.t === 'welcome')) as Extract<ServerMsg, { t: 'welcome' }>;
    this.id = w.id;
    this.send({ t: 'hello', name: this.name, rules: VERSUS_RULESET });
  }
  send(m: ClientMsg) {
    this.ws.send(JSON.stringify(m));
  }
  wait(pred: (m: ServerMsg) => boolean, ms = 8000): Promise<ServerMsg> {
    return new Promise((res, rej) => {
      const timer = setTimeout(() => rej(new Error(`${this.name}: hết giờ chờ tin nhắn`)), ms);
      this.waiters.push({ pred, res: (m) => (clearTimeout(timer), res(m)) });
    });
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error('SAI: ' + msg);
  console.log('  ✓ ' + msg);
}

async function main() {
  const a = new Bot('An');
  const b = new Bot('Bình');
  await a.connect();
  await b.connect();

  a.send({ t: 'create' });
  const room = (await a.wait((m) => m.t === 'room')) as Extract<ServerMsg, { t: 'room' }>;
  assert(/^[0-9]{6}$/.test(room.code), `tạo phòng ${room.code}`);

  b.send({ t: 'join', code: '000000' });
  const err = await b.wait((m) => m.t === 'error');
  assert(err.t === 'error', 'mã phòng sai bị báo lỗi');

  b.send({ t: 'join', code: room.code.toLowerCase() });
  await a.wait((m) => m.t === 'room' && m.players.length === 2);
  assert(true, 'người thứ hai vào phòng (mã số được nhận)');

  const startP = a.wait((m) => m.t === 'start');
  a.send({ t: 'ready', ready: true });
  b.send({ t: 'ready', ready: true });
  const start = (await startP) as Extract<ServerMsg, { t: 'start' }>;
  assert(start.target === 20, `trận bắt đầu, seed ${start.seed}`);

  // Hai bot tự tính đáp án bằng cùng seed — giống hệt cách app làm
  const runA: Run = createRun(start.seed, 'versus',1,undefined,VERSUS_RULESET);
  const runB: Run = createRun(start.seed, 'versus',1,undefined,VERSUS_RULESET);
  assert(runA.question.text === runB.question.text, 'hai người nhận cùng câu đầu tiên');

  // Trả lời trước khi hết đếm ngược phải bị bỏ qua
  a.send({ t: 'answer', value: String(runA.question.answer) });
  await sleep(2100);

  // An trả lời nhanh và đúng; Bình chậm và thỉnh thoảng sai
  let attacks = 0;
  a.inbox.length = 0;
  const endP = a.wait((m) => m.t === 'end', 30000);
  let ended = false;
  void endP.then(() => (ended = true));

  let i = 0;
  while (!ended && i < 200) {
    i++;
    const va = String(runA.question.answer);
    a.send({ t: 'answer', value: va });
    applyAnswer(runA, va, 500);
    if (i % 3 === 0) {
      // Bình: cứ 3 lần trả lời thì sai 1 lần
      const wrong = i % 9 === 0;
      const vb = String(runB.question.answer + (wrong ? 1 : 0));
      b.send({ t: 'answer', value: vb });
      applyAnswer(runB, vb, 500);
    }
    await sleep(120);
  }
  const end = (await endP) as Extract<ServerMsg, { t: 'end' }>;
  attacks = a.inbox.filter((m) => m.t === 'attack' && m.from === a.id).length;
  const statA = end.stats.find((s) => s.id === a.id)!;
  const statB = end.stats.find((s) => s.id === b.id)!;
  assert(end.winner === a.id && end.reason === 'finish', `An thắng sau ${statA.correct} câu đúng`);
  assert(statA.correct === runA.correct, `server và app đếm khớp nhau: ${statA.correct} câu (câu gửi trước đếm ngược bị bỏ qua)`);
  assert(attacks > 0 && statA.sent > 0, `An đã đẩy ${statA.sent} câu sang Bình qua ${attacks} đòn`);
  assert(statB.wrong >= 1, `Bình sai ${statB.wrong} câu và bị server chấm đúng là sai`);

  assert(
    statA.correct === 20 + statA.received,
    `người thắng giải đúng 20 + ${statA.received} câu phạt = ${statA.correct} câu (bị đẩy bao nhiêu làm bấy nhiêu)`,
  );
  assert(statA.blocked === 0 && statB.blocked === 0, 'không còn cơ chế tự triệt tiêu câu phạt');
  assert(statB.received === statA.sent && statA.received === statB.sent, 'câu phạt gửi đi = câu phạt đối thủ nhận');
  const lastState = [...a.inbox].reverse().find((m) => m.t === 'state') as Extract<ServerMsg, { t: 'state' }>;
  const liveB = lastState.players.find((p) => p.id === b.id)!;
  assert(liveB.remaining === 20 + liveB.debt - liveB.correct, `Bình còn ${liveB.remaining} câu (nợ ${liveB.debt})`);

  // Đấu lại rồi Bình thoát giữa trận
  const start2P = a.wait((m) => m.t === 'start');
  a.send({ t: 'ready', ready: true });
  b.send({ t: 'ready', ready: true });
  await start2P;
  assert(true, 'đấu lại trong cùng phòng');
  const end2P = a.wait((m) => m.t === 'end');
  b.ws.close();
  const end2 = (await end2P) as Extract<ServerMsg, { t: 'end' }>;
  assert(end2.winner === a.id && end2.reason === 'opponent_left', 'đối thủ thoát giữa trận thì người còn lại thắng');

  a.ws.close();
  console.log('\nTất cả đều ổn.');
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
