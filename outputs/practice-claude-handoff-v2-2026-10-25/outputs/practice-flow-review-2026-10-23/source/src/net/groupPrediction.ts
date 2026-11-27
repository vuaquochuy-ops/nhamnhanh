import { Racer, raceAnswer, raceLoss } from '../engine/group';
export interface GroupInput { seq: number; questionId: number; at: number; questionText: string; value?: string }
/** Dự đoán trên máy, rồi ghép lại các thao tác chưa được chính mình xác nhận. */
export class GroupPrediction {
  racer: Racer | null = null;
  private pending: GroupInput[] = [];
  private sequence = 0;
  reset() { this.racer = null; this.pending = []; this.sequence = 0; }
  sync(server: Racer, final = false) {
    this.sequence = Math.max(this.sequence,server.inputSeq??0);
    this.pending = this.pending.filter(c => !final && c.seq > (server.inputSeq ?? 0));
    const p = { ...server, asked: server.asked ? [...server.asked] : undefined, pacing: { ...server.pacing }, history: { ...server.history, recent: [...server.history.recent] } };
    for (const c of this.pending) this.apply(p, c);
    this.racer = p;
    return p;
  }
  enqueue(value: string | undefined, at: number) {
    const p = this.racer!;
    const c: GroupInput = { seq: ++this.sequence, questionId: p.questionId, questionText: p.question.text, at, value };
    this.pending.push(c); this.apply(p, c);
    return c;
  }
  private apply(p: Racer, c: GroupInput) {
    if (c.questionId !== p.questionId || c.questionText !== p.question.text) return;
    const now = Math.max(c.at, p.questionAt);
    if (c.value === undefined) raceLoss(p, now, now >= p.questionAt + p.budget ? 'timeout' : 'skip', c.questionId);
    else raceAnswer(p, c.value, c.questionId, now);
  }
}
