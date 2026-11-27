import type {RankedPoolRef} from '../engine/rankedPools';
import type {RankedCard,RankedResult} from '../engine/ranked';
import {type CombatPlayer, type CombatEvent, type VersusArm} from '../engine/versusCombat';
import {type VersusResult} from './versusHistoryProtocol';
/**
 * Giao thức giữa app và server. Cả hai bên cùng import file này
 * nên nếu đổi một tin nhắn, TypeScript sẽ báo lỗi ở cả hai phía.
 */

/** Mỗi người phải giải bấy nhiêu câu (cộng thêm số câu bị đối thủ đẩy sang) */
export const VERSUS_TARGET = 20;
export const SERVER_PORT = 3001;

// ---------- App -> Server ----------
export type ClientMsg =
  | { t: 'hello'; name: string; rules?: string; credential?: string; safetyTicket?:string; entryVersion?:1; resumeToken?:string }
  | { t: 'create'; requestId?:string }
  | { t: 'join'; code: string; joinVia?:'link'|'code' }
  | { t: 'ready'; ready: boolean }
  | { t: 'answer'; value: string; seq?: number; questionId?: number; matchId?: number; questionText?: string }
  | { t: 'skip'; seq?: number; questionId?: number; matchId?: number; questionText?: string }
  | { t:'ranked_queue';name?:string;device?:'mobile'|'desktop' }
  | { t:'ranked_cancel' }
  | { t:'ranked_rematch';resultId:string }
  | { t: 'leave' };

// ---------- Server -> App ----------
export interface RoomPair {total:number;since:number;wins:Record<string,number>;recent:Record<string,('win'|'loss'|'draw')[]>;last?:{winner:string|null;at:number}}
export type InviteError='not_found'|'full'|'same_owner'|'blocked'|'suspended'|'expired';
export interface LobbyPlayer {
  joinVia?:'link'|'code';
  moderationId?:string;
  id: string;
  name: string;
  ready: boolean;
  rankedTier?:number|null;
  connected?: boolean;
  wins: number;
}

export interface LivePlayer {
  id: string;
  correct: number;
  /** Số câu còn phải giải = mục tiêu + nợ − đã đúng */
  remaining: number;
  /** Số câu đang bị đối thủ đẩy sang */
  debt: number;
  combo: number;
  combat?: CombatPlayer;
  inputSeq?: number;
}

export interface FinalStat {
  moderationId?:string;
  id: string;
  name: string;
  correct: number;
  wrong: number;
  bestCombo: number;
  /** Số câu phạt đã đẩy sang đối thủ */
  sent: number;
  /** Số câu phạt bị đối thủ đẩy sang */
  received: number;
  /** Số câu phạt đã đỡ được (dùng combo của mình để triệt tiêu) */
  blocked: number;
  combat?: CombatPlayer;
  skipped?: number;
}

export type ServerMsg =
  | {t:'ranked_notice';message:string}
  | {t:'ranked_friendly';code:string}
  | {t:'ranked_queued';joined:number;lockUntil?:number}
  | {t:'ranked_found';bot:boolean;players:RankedCard[];difficulty:string;startsAt:number}
  | {t:'ranked_cancelled';message:string;lockUntil?:number}

  | { t: 'welcome'; id: string }
  | { t: 'hello_ack'; id: string; resumeToken: string; resumed: boolean; roomCode?: string; resumeRejected: boolean }
  | { t: 'room'; code: string; status: 'lobby' | 'playing'; players: LobbyPlayer[]; rules?:string; arm?:VersusArm; pair?:RoomPair }
  | { t: 'start'; pool?:RankedPoolRef; startLadder?:number; seed: number; target: number; matchId?: number; rules?: string; resultId?:string; arm?:VersusArm; experiment?:string }
  | { t: 'state'; players: LivePlayer[] }
  | { t:'combat'; eventId:number; events:CombatEvent[]; players:LivePlayer[] }
  | { t: 'answer_ack'; seq: number; accepted: boolean; questionId: number; matchId: number }
  /** amount: số câu gửi đi; cancelled: phần dùng để trả nợ của chính người gửi */
  | { t: 'attack'; from: string; amount: number; cancelled: number }
  | ({
      t: 'end'; ranked?:RankedResult;
      winner: string;
      rules?:string; arm?:VersusArm; experiment?:string;
      reason: 'finish' | 'opponent_left';
      durationMs: number;
      stats: FinalStat[];
    } & VersusResult)
  | { t: 'cancelled'; message: string; reason?:'server_update'|'question_pool_exhausted'|'account_deleted' }
  | { t: 'error'; message: string; code?:InviteError };
