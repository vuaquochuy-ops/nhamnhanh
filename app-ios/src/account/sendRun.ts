import {observeTowerSave,type TowerSaveObserver} from './towerSaveMeasure';
import { TOWER_CHUNK_SIZE, TOWER_RULES } from '../engine/tower';
import type { QueuedRun, RunReceipt } from './runQueue';

/** Sequential bounded requests; an interrupted upload can replay its accepted chunks.
 * Stable sequence digests on the server make retries and guest claiming idempotent.
 */
export async function sendQueuedRun(request: (path: string, body: unknown) => Promise<unknown>, row: Pick<QueuedRun, 'id' | 'ticket' | 'result'>,observer?:TowerSaveObserver): Promise<RunReceipt> {
  const r = row.result;
  if (r.mode !== 'zen' || r.rules !== TOWER_RULES)
    return request(row.ticket ? 'runs' : 'local-runs', row.ticket ? { ticket: row.ticket, result: r } : { id: row.id, result: r }) as Promise<RunReceipt>;
  let stage:'local'|'chunk'|'finish'=row.ticket?'chunk':'local';
  observeTowerSave(observer,row,{state:'attempt',stage});
  try{
  let ticket = row.ticket;
  if (!ticket) {
    const local = await request('tower-local-start', { id: row.id, seed: r.seed, durationMs: r.durationMs }) as { ticket?: string };
    if (typeof local.ticket !== 'string') throw new Error('Server chưa chuẩn bị được ván trên máy.');
    ticket = local.ticket;
  }
  stage='chunk';
  const count = Math.max(1, Math.ceil(r.log.length / TOWER_CHUNK_SIZE));
  for (let seq = 0; seq < count; seq++)
    await request('tower-chunk', { ticket, seq, log: r.log.slice(seq * TOWER_CHUNK_SIZE, (seq + 1) * TOWER_CHUNK_SIZE), ...(r.trainingQuestionTiming?{trainingQuestionTiming:r.trainingQuestionTiming.slice(seq*TOWER_CHUNK_SIZE,(seq+1)*TOWER_CHUNK_SIZE)}:{}) });
  stage='finish';
  const receipt=await request('tower-finish', { ticket, seq: count, durationMs: r.durationMs,play:r.telemetryPlay }) as RunReceipt;
  if(!receipt||!['account','guest'].includes(receipt.status))throw Error('Chưa có xác nhận lưu ván.');
  observeTowerSave(observer,row,{state:'confirmed',stage,ranked:receipt.ranked});return receipt;
  }catch(e){const code=Number((e as {status?:number})?.status)||0;observeTowerSave(observer,row,{state:[400,403,409,410].includes(code)?'rejected':'pending',stage,code});throw e;}
}
