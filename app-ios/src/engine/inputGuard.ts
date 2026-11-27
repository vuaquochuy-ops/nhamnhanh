/** Dấu của câu đang hiển thị lúc phát sinh thao tác; không chặn theo số hay thời gian chờ. */
import { inputDiagnostic } from './engagement';
export interface InputStamp { version: number; at?: number }
export const inputNow = () => typeof performance !== 'undefined' ? performance.now() : Date.now();
export function inputEventTime(at: number): number {
  return at > 1e12 && typeof performance !== 'undefined' ? at - performance.timeOrigin : at;
}
export class InputGuard {
  version = 0;
  private changedAt = 0;
  advance() { this.version++; this.changedAt = inputNow(); }
  accepts(stamp?: InputStamp) {
    const ok=!stamp || (stamp.version === this.version && (stamp.at === undefined || stamp.at >= this.changedAt));
    if(!ok)inputDiagnostic('staleInputs');
    return ok;
  }
}
/** Một con trỏ có thể rê ra/rê lại, nhưng chỉ nhập một lần trước khi được nhấc lên. */
export class TouchKeys {
  private active = new Set<number | string>();
  start(id: number | string) { if (this.active.has(id)) {inputDiagnostic('duplicatePointers');return false;} this.active.add(id); return true; }
  end(id: number | string) { this.active.delete(id); }
}

type TouchId = number | string;
interface NativeTouches {
  identifier: TouchId;
  changedTouches?: ReadonlyArray<{ identifier: TouchId }>;
  targetTouches?: ReadonlyArray<{ identifier: TouchId }>;
}
/** Fabric sends the same changedTouches to each affected target. Only accept this key's touches. */
export function nativeTouchStarts(event: NativeTouches): TouchId[] {
  if (!event.targetTouches) return [event.identifier];
  const changed = new Set((event.changedTouches ?? [event]).map(t => t.identifier));
  return event.targetTouches.filter(t => changed.has(t.identifier)).map(t => t.identifier);
}
export function nativeTouchEnds(event: NativeTouches): TouchId[] {
  return (event.changedTouches ?? [event]).map(t => t.identifier);
}
