import { fork, type ChildProcess } from 'node:child_process';
import type {ResearchSnapshot} from './reportCache';
import { resolve } from 'node:path';

export type ReportJob = { kind: 'research'|'research-cache'; since: number; until: number; afterDistribution: boolean; filters: Record<string,string> } | { kind: 'stats' };
type Failure = 'busy' | 'timeout' | 'memory' | 'failed' | 'closed';
const messages: Record<Failure,string> = {
  busy:'Hàng đợi báo cáo đang đầy. Hãy chờ rồi thử lại.',
  timeout:'Báo cáo tính quá lâu. Hãy thử lại sau.',
  memory:'Báo cáo vượt giới hạn bộ nhớ. Cần kiểm tra cấu hình máy chủ.',
  failed:'Không tạo được báo cáo. Cần kiểm tra nhật ký máy chủ.',
  closed:'Máy chủ báo cáo đang khởi động lại. Hãy thử lại sau.',
};
const unavailable = (reason:Failure) => Object.assign(new Error(messages[reason]+' Dữ liệu đã xem vẫn giữ.'), {status:503});
export function reportHeapMiB(value=process.env.REPORT_HEAP_MB):number {
  const n=Number(value);
  return value?.trim()&&Number.isInteger(n)&&n>=256&&n<=2048?n:768;
}
export const isReportMemoryError=(text:string)=>/heap out of memory|Reached heap limit|Ineffective mark-compacts near heap limit/i.test(text);

/** Giới hạn một báo cáo trong tiến trình riêng, không chặn đồng hồ/socket của game. */
export class ReportProcess {
  private active: ChildProcess | null = null;
  private pending = new Map<string,Promise<unknown>>();
  private tail: Promise<unknown> = Promise.resolve();
  private closed = false;
  constructor(private dbPath: string) {}
  run(job: ReportJob,publish?:(part:string,snapshot:ResearchSnapshot)=>void): Promise<unknown> {
    if (this.closed) return Promise.reject(unavailable('closed'));
    const key = JSON.stringify(job), same = this.pending.get(key);
    if (same) return same;
    if (this.pending.size >= 3) return Promise.reject(unavailable('busy'));
    const execute = () => new Promise<unknown>((resolveJob,reject) => {
      if (this.closed) { reject(unavailable('closed')); return; }
      const started=Date.now(),heapMiB=reportHeapMiB();
      const child = fork(new URL('./reportWorker.ts',import.meta.url), [], {
        execArgv:['--max-old-space-size='+heapMiB,'--import','tsx'],
        stdio:['ignore','ignore','pipe','ipc'],
        env:{...process.env, REPORT_DB_PATH:resolve(this.dbPath)},
      });
      this.active = child;
      let settled = false;
      const done = (error:Error|null,value?:unknown) => {
        if (settled) return; settled = true; clearTimeout(timeout);
        if (this.active===child) this.active=null;
        child.kill();
        if (error) reject(error); else resolveJob(value);
      };
      // Không ghi stderr/stack, đường dẫn DB, bộ lọc hoặc dữ liệu người chơi vào log.
      let memory=false,stderrTail='';
      child.stderr?.on('data',(chunk:Buffer)=>{const text=stderrTail+chunk.toString();memory ||= isReportMemoryError(text);stderrTail=text.slice(-128);});
      const fail=(reason:Failure,code?:number|null,signal?:NodeJS.Signals|null)=>{
        if(settled)return;
        console.error('[report]',JSON.stringify({kind:job.kind,reason,heapMiB,elapsedMs:Date.now()-started,code,signal}));
        done(unavailable(reason));
      };
      // Cache jobs are detached from HTTP and polled, with one bounded worker. Legacy
      // synchronous callers keep their existing deadline; increasing it alone is not a fix.
      const timeout=setTimeout(()=>fail('timeout'),job.kind==='research-cache'?600000:45000);
      child.once('error',()=>fail('failed'));
      child.once('close',(code,signal)=>fail(this.closed?'closed':memory?'memory':'failed',code,signal));
      child.on('message',(message:any)=>{
        if(message?.part){publish?.(message.part,message.snapshot);return;}
        if(message?.ok)done(null,message.value);else fail('failed');
      });
      child.send(job,error=>{if(error)fail('failed');});
    });
    const result=this.tail.then(execute,execute).finally(()=>this.pending.delete(key));
    this.tail=result.catch(()=>{});this.pending.set(key,result);return result;
  }
  close(){this.closed=true;this.active?.kill();}
}
