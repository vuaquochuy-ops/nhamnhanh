import { COMBO_STEPS, FEEL_VERSION } from './feel';
/** Tổng hợp trong bộ nhớ, không ghi mạng/bộ nhớ mỗi câu hay thu nội dung đáp án. */
export class FeelMetrics {
  private seen = new Set<number>();
  private waitingAfterError: number | null = null;
  private data = { maxCombo: 0, breaks: 0, maxLostCombo: 0, errors: 0, firstErrorAt: -1, answeredAfterError: 0 };
  answer(ok: boolean, combo: number, previous: number, elapsed: number, responded = true) {
    const reached: number[] = [];
    if (this.waitingAfterError !== null) {
      if (responded && elapsed - this.waitingAfterError <= 10000) this.data.answeredAfterError++;
      this.waitingAfterError = null;
    }
    if (ok) {
      this.data.maxCombo = Math.max(this.data.maxCombo, combo);
      for (const step of COMBO_STEPS) if (combo >= step && !this.seen.has(step)) { this.seen.add(step); reached.push(step); }
    } else {
      this.data.errors++;
      if (this.data.firstErrorAt < 0) this.data.firstErrorAt = elapsed;
      if (previous >= 5) this.data.breaks++;
      this.data.maxLostCombo = Math.max(this.data.maxLostCombo, previous);
      this.waitingAfterError = elapsed;
    }
    return reached;
  }
  checkpoint(){return {seen:[...this.seen],waitingAfterError:this.waitingAfterError,data:{...this.data}};}
  restore(value:ReturnType<FeelMetrics['checkpoint']>){this.seen=new Set(value.seen);this.waitingAfterError=value.waitingAfterError;this.data={...value.data};}
  snapshot() { return { ...this.data, firstErrorAt: this.data.firstErrorAt < 0 ? undefined : this.data.firstErrorAt, feel: FEEL_VERSION }; }
}
/** Snapshot dự đoán và xác nhận cùng một câu không được phát thưởng hai lần. */
export class FeedbackGate {
  private seen = new Set<string>();
  accept(key: string) { if (this.seen.has(key)) return false; this.seen.add(key); if (this.seen.size > 256) this.seen.delete(this.seen.values().next().value!); return true; }
  reset() { this.seen.clear(); }
}
