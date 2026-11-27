import {connectionRequestId, previousConnectionFailure, recordConnection, type ConnectionDiagnostic} from './connectionDiagnostics';
import {getLanguage} from '../i18n/core';
import {Platform} from 'react-native';
import {serverUrl} from '../net/serverUrl';
import {type RatingView} from '../engine/rating';
export interface User {
  moderationId?:string;
  id: string;
  username: string;
  name: string;
}
export interface Best {
  mode: "sprint" | "blitz" | "zen";
  value: number;
  plays: number;
  rules?: string;
  ranked?: number;
}
export interface StartTicket { field?: import('../engine/sprintField').SprintField; mastery?: import('../engine/sprintMastery').SprintMasteryState; sprintTier?:number; masteryVersion?:string; id: string; seed: number; rules: string; ranked: boolean; userId: string | null }
export interface FeedbackContact { email: string | null; phone: string | null }
export interface RecoveryEmail {
  email: string | null; promptDue: boolean; mailReady: boolean;
}
export interface FairPlayCase {id:string;created:number;status:'locked'|'appealed'|'unlocked';reason:string;acknowledged:number|null;appealed:number;reply:string|null;appealStatus:string|null;appealReply:string|null}
export interface Profile {
  fairPlay?: {locked:boolean;cases:FairPlayCase[]};
  /** null = tài khoản chưa từng chọn (server 1.0.3); app dùng lựa chọn trên máy. */
  language?: import('../i18n/core').LanguageChoice | null;
  recovery?: RecoveryEmail;
  feedbackContact?: FeedbackContact | null;
  /** Mốc (ms) được đổi tên lại; null/thiếu = đổi được ngay. */
  nameChangeAvailableAt?: number | null;
  user: User | null;
  records: Best[];
  practiceRecords?: Best[];
  archivedRecords?: Best[];
  guestRuns?: number;
  claimed?: number;
  /** NQ hiện tại (khi đã đăng nhập và có ván chơi đơn xếp hạng đã lưu) */
  rating?: RatingView | null;
}
export interface Leader extends User {
  tier?: number;
  rank?: number;
  value: number;
  plays: number;
}
export interface ModeBoard {
  rows: Leader[]; total: number; rules: string;
  versions: { rules: string; current: boolean }[];
  me: { value: number; plays: number; rank: number; next: Pick<Leader, 'id' | 'name' | 'username' | 'value'> | null } | null;
}
export type { SprintBoardTier, SprintModeBoard } from '../engine/sprintLeaderboardTypes';
/** Bảng xếp hạng NQ (`leaderboard?mode=nq`): `rows[].value` là NQ, `plays` là số ván chơi đơn đã tính NQ */
export interface NqBoardInfo {
  total: number;
  /** số câu tối thiểu để được xếp */
  minQuestions: number;
  /** vị trí của người đang xem (nếu đã đăng nhập và có NQ) */
  me: { nq: number; n: number; provisional: boolean; rank: number | null } | null;
}
const fairPlayListeners=new Set<()=>void>();
let lastFairPlaySignal=0;
export function onFairPlayLockDetected(listener:()=>void){fairPlayListeners.add(listener);return()=>{fairPlayListeners.delete(listener);};}
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    public body?: Record<string, unknown>,
  ) {
    super(message);
  }
}
export class ApiRequestError extends Error {
  constructor(public code: 'API_TIMEOUT' | 'API_TRANSPORT' | 'API_RESPONSE', message: string) { super(message); }
}
export async function api<T>(path: string, data?: unknown, options?: { timeoutMs?: number; keepalive?: boolean; signal?: AbortSignal }): Promise<T> {
  const base = Platform.OS === "web" && typeof window !== "undefined" && window.location.protocol === "https:"
    ? "" : serverUrl().replace(/^ws/, "http");
  const diagnostic=path==='me'||path==='training'||path.startsWith('training?')?{id:connectionRequestId(),at:Date.now(),elapsedMs:0,phase:'headers' as ConnectionDiagnostic['phase'],outcome:'ok',status:undefined as number|undefined,serverTiming:undefined as string|undefined}:null;
  const previous=diagnostic?previousConnectionFailure():undefined;
  const abort = new AbortController();
  const cancelled = () => Object.assign(new Error('Request cancelled'), { name: 'AbortError' });
  if (options?.signal?.aborted) throw cancelled();
  let interrupt!: (error: Error) => void;
  const interruption = new Promise<never>((_, reject) => { interrupt = reject; });
  // Hết hạn phải kết thúc promise dù transport/parser không phản ứng với abort.
  const cancel = () => { interrupt(cancelled()); abort.abort(); };
  options?.signal?.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(() => {
    interrupt(new ApiRequestError('API_TIMEOUT', "Kết nối quá lâu. Hãy thử lại."));
    abort.abort();
  }, options?.timeoutMs ?? 15000);
  const request = async (): Promise<T> => {
    let response: Response;
    try {
      response = await fetch(`${base}/api/${path}`, {
        method: data === undefined ? "GET" : "POST", credentials: "include", keepalive: options?.keepalive,
        signal: abort.signal,
        headers: { "Accept-Language": getLanguage(), "Content-Type": "application/json", "X-Nham-Client": "1", "X-Nham-Tower-Rules": "t4", ...(diagnostic?{"X-Nham-Request-Id":diagnostic.id}:{}),...(previous?{"X-Nham-Previous-Request":previous}:{}) },
        body: data === undefined ? undefined : JSON.stringify(data),
      });
    } catch (e) {
      if (abort.signal.aborted) throw e;
      throw new ApiRequestError('API_TRANSPORT', "Chưa liên lạc được với máy chủ.");
    }
    if(diagnostic){diagnostic.phase='body';diagnostic.status=response.status;diagnostic.serverTiming=response.headers?.get('server-timing')??undefined;}
    let result;
    try { result = await response.json(); }
    catch (e) {
      if (abort.signal.aborted) throw e;
      if (!response.ok) throw new ApiError("Không thể kết nối server.", response.status);
      throw new ApiRequestError('API_RESPONSE', "Máy chủ trả về dữ liệu chưa hợp lệ.");
    }
    if(response.status===423&&result?.code==='FAIRPLAY_LOCKED'&&Date.now()-lastFairPlaySignal>2000){lastFairPlaySignal=Date.now();for(const listener of fairPlayListeners){try{listener();}catch{/* Notice refresh cannot mask the original rejection. */}}}
    if (!response.ok) throw new ApiError(result?.error || "Không thể kết nối server.", response.status, typeof result?.code==='string'?result.code:undefined, result&&typeof result==='object'?result:undefined);
    if(diagnostic)diagnostic.phase='complete';
    return result;
  };
  try { return await Promise.race([request(), interruption]); }
  catch(e){
    if(diagnostic){const err=e as {code?:string;status?:number;name?:string};diagnostic.outcome=err.name==='AbortError'?'cancelled':err.code??(err.status?`HTTP_${err.status}`:'API_TRANSPORT');
      if(e&&typeof e==='object')Object.assign(e,{requestId:diagnostic.id});}
    throw e;
  }
  finally { if(diagnostic){diagnostic.elapsedMs=Date.now()-diagnostic.at;recordConnection(diagnostic);}clearTimeout(timer); options?.signal?.removeEventListener('abort', cancel); }
}
