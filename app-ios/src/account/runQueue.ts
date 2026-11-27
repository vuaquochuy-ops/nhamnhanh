import {observeTowerSave,type TowerSaveObserver} from './towerSaveMeasure';
import {sendQueuedRun} from './sendRun';
import type { RunResult } from '../engine/modes';
import type { RatingView } from '../engine/rating';
export type SaveStatus = 'account' | 'guest' | 'pending' | 'rejected' | 'local';
export interface SaveOutcome { mastery?:import('../engine/sprintMastery').MasteryResult; id?: string; status: SaveStatus; message: string; rating: RatingView | null; ranked: boolean }
export interface QueuedRun {
  id: string;
  userId: string | null;
  ticket: string | null;
  result: RunResult;
  status: 'pending' | 'guest' | 'rejected';
  reason?: string;
  ranked: boolean;
  created: number;
}
export interface QueueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<unknown>;
  removeItem(key: string): Promise<unknown>;
  getAllKeys(): Promise<readonly string[]>;
}
export interface RunReceipt { mastery?:import('../engine/sprintMastery').MasteryResult; status: 'account' | 'guest'; ranked: boolean; rating?: RatingView | null }
const PREFIX = 'pending-run:v2:';
/** Long tower runs fit far more comfortably in browser storage. Metadata can be
 * reconstructed by the referee; retain the exact question, input, timing and outcome.
 * The existing row format remains readable, including previously pending runs.
 */
function encodeRow(row: QueuedRun): string {
  if (row.result.mode !== 'zen' || row.result.rules !== 't4') return JSON.stringify(row);
  const towerLog = row.result.log.map(e => [e.q,e.typed,e.t,e.ms,e.timedOut?3:e.skipped?2:e.correct?0:1]);
  return JSON.stringify({...row,result:{...row.result,log:[]},towerLogEncoding:'t4-tuples-v1',towerLog});
}
function decodeRow(raw: string): QueuedRun {
  const row = JSON.parse(raw);
  if (row.towerLogEncoding === 't4-tuples-v1' && Array.isArray(row.towerLog)) {
    row.result.log = row.towerLog.map(([q,typed,t,ms,kind]:[string,number,number,number,number]) => ({q,typed,t,ms,correct:kind===0,skipped:kind===2,timedOut:kind===3}));
    delete row.towerLogEncoding; delete row.towerLog;
  }
  return row;
}
/** Một khóa mỗi ván: lưu ván mới không ghi đè nhật ký đang đồng bộ ở tab khác. */
export class RunQueue {
  private tail: Promise<unknown> = Promise.resolve();
  private flushTail: Promise<unknown> = Promise.resolve();
  private forgotten = new Set<string>();
  constructor(private storage: QueueStorage, private request: (path: string, body: unknown) => Promise<RunReceipt>,private observer?:TowerSaveObserver) {}
  private serial<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.tail.then(fn, fn); this.tail = next.catch(() => {}); return next;
  }
  private writeRow(row:QueuedRun) {
    return this.serial(async()=>{
      if(row.userId&&this.forgotten.has(row.userId))return;
      await this.storage.setItem(PREFIX+row.id,encodeRow(row));
    });
  }
  async list(): Promise<QueuedRun[]> {
    const keys = (await this.storage.getAllKeys()).filter(k => k.startsWith(PREFIX));
    const rows = await Promise.all(keys.map(async key => {
      try { return decodeRow((await this.storage.getItem(key)) ?? 'null') as QueuedRun | null; } catch { return null; }
    }));
    return rows.filter((r): r is QueuedRun => !!r && typeof r.id === 'string' && !!r.result).sort((a,b) => a.created - b.created);
  }
  async migrate() {
    return this.serial(async () => {
      const old = await this.storage.getItem('pending-account-runs:v1');
      const rows = JSON.parse(old ?? '[]') as { userId: string; ticket: string; result: RunResult }[];
      for (const row of rows) if (row.ticket && row.userId && row.result) {
        const key = PREFIX + row.ticket;
        if (!(await this.storage.getItem(key))) await this.storage.setItem(key, JSON.stringify({ ...row, id: row.ticket, status: 'pending', ranked: true, created: Date.now() }));
      }
      if (old) await this.storage.removeItem('pending-account-runs:v1');
      for (const row of await this.list()) if (row.status === 'rejected' && row.reason?.includes('usesSkillLadder is not defined')) {
        row.status = 'pending'; row.reason = undefined;
        await this.storage.setItem(PREFIX + row.id, encodeRow(row));
      }
    });
  }
  async put(row: QueuedRun) {
    return this.serial(async () => {
      if(row.userId&&this.forgotten.has(row.userId))return;
      const key = PREFIX + row.id;
      if (!(await this.storage.getItem(key))) {await this.storage.setItem(key, encodeRow(row));observeTowerSave(this.observer,row,{state:'queued',stage:'queue'});}
    });
  }
  async forgetOwner(userId:string){
    this.forgotten.add(userId);
    await this.serial(async()=>{for(const row of await this.list())if(row.userId===userId)await this.storage.removeItem(PREFIX+row.id);});
  }
  /** A guest run made before login belongs to that login, even if it has not
   * reached the server when the member signs out. Wait for any active upload. */
  async bindGuestRowsToOwner(userId:string){
    const bind=()=>this.serial(async()=>{
      for(const row of await this.list())if(row.userId===null){row.userId=userId;await this.storage.setItem(PREFIX+row.id,encodeRow(row));}
    });
    const next=this.flushTail.then(bind,bind);
    this.flushTail=next.catch(()=>{});
    await next;
  }
  async flush(userId: string | null, retryRejected = false) {
    // Gửi mạng có hàng đợi riêng: ván vừa xong phải ghi xuống máy ngay cả khi
    // một ván cũ đang chờ timeout. Chỉ tuần tự hóa các lần ghi, không giữ khóa qua HTTP.
    const flush = async () => {
      const receipts = new Map<string, RunReceipt>();
      if(userId&&this.forgotten.has(userId))return receipts;
      for (const row of await this.list()) {
        if(row.userId&&this.forgotten.has(row.userId))continue;
        if (row.userId !== null && row.userId !== userId) continue;
        if (row.status === 'rejected' && !retryRejected) continue;
        if (!userId && (row.status === 'guest' || !row.ticket)) continue;
        // Khi đăng nhập, ván khách chờ mạng được gắn người nhận trước khi gửi lại.
        if (userId && row.userId === null) { row.userId = userId; await this.writeRow(row); }
        if(row.userId&&this.forgotten.has(row.userId))continue;
        try {
          const receipt=await sendQueuedRun(this.request,row,this.observer);
          if(row.userId&&this.forgotten.has(row.userId))continue;
          if (receipt.status !== 'account' && receipt.status !== 'guest')
            throw new Error('Server đang cập nhật. Nhật ký sẽ gửi lại sau.');
          receipts.set(row.id, receipt);
          if (receipt.status === 'account') await this.serial(() => this.storage.removeItem(PREFIX + row.id));
          else { row.status = 'guest'; row.reason = undefined; await this.writeRow(row); }
        } catch (e) {
          if(row.userId&&this.forgotten.has(row.userId))continue;
          const error = e as { status?: number; message?: string };
          row.status = [400,403,409,410].includes(error.status ?? 0) ? 'rejected' : 'pending';
          row.reason = error.message ?? 'Chưa kết nối server.';
          await this.writeRow(row);
        }
      }
      return receipts;
    };
    const next = this.flushTail.then(flush, flush);
    this.flushTail = next.catch(() => {});
    return next;
  }
}
