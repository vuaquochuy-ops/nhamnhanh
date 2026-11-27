/** Presentation-only pause. Scoring/replay see the existing active game clock. */
export const SIX_SEVEN_MS = 1500;
export const SIX_SEVEN_REDUCED_MS = 900;
export interface SixSevenPort {
  duration(): number;
  show(duration: number, milestone: boolean, terminal?: boolean): void;
  cancel(): void;
}
export function isSixSeven(ok: boolean, answer: number): boolean { return ok && answer === 67; }
export class SixSevenClock {
  private pauseAt: number | null = null;
  private until = 0;
  private total = 0;
  private count = 0;
  private discarded = 0;
  private lastAt: number | null = null;
  trigger(now: number, duration: number, terminal = false) {
    this.settle(now);
    this.count++; this.lastAt = now;
    if (!terminal) { this.pauseAt = now; this.until = now + duration; }
    return now + duration;
  }
  locked(now: number) { return this.pauseAt !== null && now < this.until; }
  pending() { return this.pauseAt !== null; }
  deadline() { return this.until; }
  excluded(now: number) { return this.total + (this.pauseAt === null ? 0 : Math.max(0, Math.min(now, this.until) - this.pauseAt)); }
  settle(now: number) {
    if (this.pauseAt === null || now < this.until) return false;
    this.total += this.until - this.pauseAt; this.pauseAt = null;
    return true;
  }
  discard() { this.discarded++; }
  snapshot(now: number) {
    return { egg67: this.count, egg67Discarded: this.discarded, ...(this.lastAt === null ? {} : { egg67SinceMs: Math.max(0, now - this.lastAt) }) };
  }
}
