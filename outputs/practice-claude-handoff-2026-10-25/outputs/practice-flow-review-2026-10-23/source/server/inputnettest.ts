import assert from 'node:assert/strict';
import { VERSUS_RULESET, GROUP_RULESET } from '../src/engine/modes';
import { WebSocket } from 'ws';
import { createRun, applyAnswer } from '../src/engine/run';
import { GroupPrediction } from '../src/net/groupPrediction';
const url = process.env.TEST_SERVER_URL ?? 'ws://localhost:3001';
const pause = (ms: number) => new Promise(r => setTimeout(r, ms));
class Bot {
  ws: WebSocket; inbox: any[] = []; id = ''; groupId = '';
  constructor() {
    this.ws = new WebSocket(url);
    this.ws.on('message', d => { const m = JSON.parse(String(d)); this.inbox.push(m); if (m.t === 'welcome') this.id = m.id; if (m.t === 'g_welcome') this.groupId = m.id; });
  }
  send(m: unknown) { this.ws.send(JSON.stringify(m)); }
  async wait(pred: (m: any) => boolean, ms = 8000) {
    const end = Date.now() + ms;
    while (Date.now() < end) { const m = this.inbox.find(pred); if (m) return m; await pause(5); }
    throw new Error('Hết giờ chờ tin nhắn');
  }
}
async function versus() {
  const a = new Bot(), b = new Bot();
  try {
    await Promise.all([a.wait(m => m.t === 'welcome'), b.wait(m => m.t === 'welcome')]);
    a.send({t:'hello',name:'A',rules:VERSUS_RULESET}); b.send({t:'hello',name:'B',rules:VERSUS_RULESET});
    a.send({t:'create'}); const room = await a.wait(m => m.t === 'room');
    b.send({t:'join',code:room.code}); await a.wait(m => m.t === 'room' && m.players.length === 2);
    a.send({t:'ready',ready:true}); b.send({t:'ready',ready:true});
    const start = await a.wait(m => m.t === 'start'); await pause(Math.max(0, start.matchId - Date.now()) + 10);
    const run = createRun(start.seed,'versus');
    const requests = [];
    for (let i = 0; i < 2; i++) {
      const m = {t:'answer',value:String(run.question.answer),questionId:i+1,questionText:run.question.text,seq:i+1,matchId:start.matchId};
      requests.push(m); a.send(m); applyAnswer(run,m.value,1);
    }
    await a.wait(m => m.t === 'answer_ack' && m.seq === 2 && m.accepted);
    await a.wait(m => m.t === 'state' && m.players.some((p:any) => p.id === a.id && p.correct === 2));
    a.send(requests[1]); await a.wait(m => m.t === 'answer_ack' && m.seq === 2 && !m.accepted);
    a.send({...requests[0],seq:3}); await a.wait(m => m.t === 'answer_ack' && m.seq === 3 && !m.accepted);
    a.send({t:'answer',seq:4,questionId:3,questionText:run.question.text,matchId:start.matchId,value:String(run.question.answer)});
    await a.wait(m => m.t === 'state' && m.players.some((p:any) => p.id === a.id && p.correct === 3 && p.combo === 3));
    applyAnswer(run,String(run.question.answer),1);
    const oldQ = run.question;
    a.send({t:'answer',seq:5,questionId:4,questionText:oldQ.text,matchId:start.matchId,value:String(oldQ.answer+1)});
    await a.wait(m => m.t === 'answer_ack' && m.seq === 5 && m.accepted);
    applyAnswer(run,String(oldQ.answer+1),1);
    a.send({t:'answer',seq:6,questionId:4,questionText:oldQ.text,matchId:start.matchId,value:String(oldQ.answer)});
    await a.wait(m => m.t === 'answer_ack' && m.seq === 6 && !m.accepted);
    a.send({t:'answer',seq:7,questionId:5,questionText:run.question.text,matchId:start.matchId,value:String(run.question.answer)});
    await a.wait(m => m.t === 'state' && m.players.some((p:any) => p.id === a.id && p.correct === 4 && p.combo === 1));
    console.log('✓ 1v1: hai đáp án gửi sát nhau đều được chấm; gửi trùng/câu cũ không phá combo');
  } finally { a.ws.close(); b.ws.close(); }
}
async function group() {
  const a = new Bot(), b = new Bot();
  try {
    await Promise.all([a.wait(m => m.t === 'g_welcome'), b.wait(m => m.t === 'g_welcome')]);
    a.send({t:'g_create',rules:GROUP_RULESET,name:'A'}); const room = await a.wait(m => m.t === 'g_state');
    b.send({t:'g_join',rules:GROUP_RULESET,name:'B',code:room.code}); await a.wait(m => m.t === 'g_state' && m.members.length === 2);
    a.send({t:'g_ready',ready:true}); b.send({t:'g_ready',ready:true});
    const start = await a.wait(m => m.t === 'g_state' && m.status === 'playing');
    await pause(Math.max(0, start.startAt - Date.now()) + 10);
    const model = new GroupPrediction(); model.sync(start.racers.find((p:any) => p.id === a.groupId));
    const requests = [];
    for (let i = 0; i < 2; i++) {
      const c = model.enqueue(String(model.racer!.question.answer),Date.now());
      const m = {t:'g_answer',value:c.value,seq:c.seq,questionId:c.questionId,questionText:c.questionText,startAt:start.startAt};
      requests.push(m); a.send(m);
    }
    const mine = (m:any) => m.racers?.find((p:any) => p.id === a.groupId);
    const ack = await a.wait(m => m.t === 'g_state' && mine(m)?.inputSeq === 2);
    assert.equal(mine(ack).correct,2); model.sync(mine(ack));
    a.send(requests[1]);
    a.send({...requests[0],seq:3});
    const stale = await a.wait(m => m.t === 'g_state' && mine(m)?.inputSeq === 3);
    assert.equal(mine(stale).hearts,3); assert.equal(mine(stale).correct,2);
    const p = mine(stale);
    a.send({t:'g_answer',seq:4,questionId:p.questionId,questionText:'Đề dự đoán khác',startAt:start.startAt,value:'0'});
    const mismatch = await a.wait(m => m.t === 'g_state' && mine(m)?.inputSeq === 4);
    assert.equal(mine(mismatch).hearts,3);
    const began = Date.now();
    const wrong = {t:'g_answer',seq:5,questionId:p.questionId,questionText:p.question.text,startAt:start.startAt,value:String(p.question.answer+1)};
    model.enqueue(wrong.value,Date.now());
    const predicted = structuredClone(model.racer!);
    a.send(wrong);
    const bad = await a.wait(m => m.t === 'g_state' && mine(m)?.inputSeq === 5);
    const next = mine(bad);
    assert.deepEqual(next.question,predicted.question);
    assert.deepEqual(next.pacing,predicted.pacing);
    assert.deepEqual(next.history,predicted.history);
    assert.equal(next.hearts,2); assert.equal(next.recoveryUntil,0); assert.notEqual(next.questionId,p.questionId);
    assert(Date.now() - began < 800,'Không đợi hồi phục 900 ms');
    a.send({...wrong,seq:6});
    const duplicate = await a.wait(m => m.t === 'g_state' && mine(m)?.inputSeq === 6);
    assert.equal(mine(duplicate).hearts,2);
    a.send({t:'g_answer',seq:7,questionId:next.questionId,questionText:next.question.text,startAt:start.startAt,value:String(next.question.answer)});
    const fast = await a.wait(m => m.t === 'g_state' && mine(m)?.inputSeq === 7);
    assert.equal(mine(fast).correct,3); assert.equal(mine(fast).hearts,2);
    console.log('✓ Đấu nhóm: nhập liên tiếp, bỏ đề cũ/khác; sai chuyển ngay và nhận đáp án mới ngay');
  } finally { a.ws.close(); b.ws.close(); }
}
async function main() { await versus(); await group(); }
main().catch(e => { console.error(e); process.exitCode = 1; });
