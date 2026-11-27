import type { RankedPoolRef } from '../engine/rankedPools';
import { VERSUS_RULESET } from '../engine/modes';
import { Run, applyAnswer, createRun, skipQuestion } from '../engine/run';
export interface VersusInput { seq: number; questionId: number; value?: string; questionText: string; ms: number; accepted?: boolean }
/** Nhập không đợi mạng; khi server từ chối, dựng lại từ các thao tác đã xác nhận. */
export class VersusPrediction {
  run: Run;
  questionId = 1;
  private sequence = 0;
  private commands: VersusInput[] = [];
  constructor(private seed: number, public matchId: number, private rules = VERSUS_RULESET, private startLadder = 1, private pool?:RankedPoolRef) { this.run = createRun(seed, 'versus',1,undefined,rules,startLadder,pool); }
  answer(value: string, ms: number) {
    const c: VersusInput = { seq: ++this.sequence, questionId: this.questionId, questionText: this.run.question.text, value, ms };
    this.commands.push(c);
    const outcome = applyAnswer(this.run, value, ms);
    this.questionId++;
    return { command: c, outcome };
  }
  skip() {
    const c: VersusInput = { seq: ++this.sequence, questionId: this.questionId, questionText: this.run.question.text, ms: 0 };
    this.commands.push(c); const outcome = skipQuestion(this.run); this.questionId++;
    return { command: c, outcome };
  }
  acknowledge(seq: number, accepted: boolean, matchId: number) {
    if (matchId !== this.matchId) return false;
    const c = this.commands.find(c => c.seq === seq);
    if (!c || c.accepted !== undefined) return false;
    c.accepted = accepted;
    if (accepted) return false;
    this.run = createRun(this.seed, 'versus',1,undefined,this.rules,this.startLadder,this.pool); this.questionId = 1;
    for (const c of this.commands) {
      if (c.accepted === false || (c.accepted === undefined && (c.questionId !== this.questionId || c.questionText !== this.run.question.text))) continue;
      if (c.value === undefined) { skipQuestion(this.run); this.questionId++; }
      else { applyAnswer(this.run, c.value, c.ms); this.questionId++; }
    }
    return true;
  }
}
