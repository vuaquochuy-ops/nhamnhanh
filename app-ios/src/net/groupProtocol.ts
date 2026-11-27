import type { GroupSession,GroupStanding } from '../engine/groupSession';
import type { Racer } from "../engine/group";
export type GroupClient =
  | { t: "g_identify"; token?:string; throne?:boolean; safetyTicket?:string }
  | { t: "g_resume"; code:string }
  | { t: "g_participate"; playing:boolean }
  | { t: "g_close"; sessionId:string; confirm:boolean }
  | { t: "g_reset"; sessionId:string; confirm:boolean }
  | { t: "g_create"; name: string; rules?: string }
  | { t: "g_join"; name: string; code: string; rules?: string }
  | { t: "g_ready"; ready: boolean }
  | { t: "g_answer"; value: string; questionId: number; seq?: number; startAt?: number; questionText?: string }
  | { t: "g_skip"; questionId: number; seq?: number; startAt?: number; questionText?: string }
  | { t: "g_leave" };
export interface GroupMember {
  moderationId?:string;
  id: string;
  name: string;
  ready: boolean;
  connected?:boolean;
  participating?:boolean;
  reconnectUntil?:number;
  throne?:boolean;
}
export interface GroupSnapshot {
  t: "g_state";
  rules: string;
  code: string;
  status: "lobby" | "playing" | "ended";
  startAt: number;
  now: number;
  members: GroupMember[];
  racers: Racer[];
  confirmedOrder?:string[];
  reason?: "finish" | "last_alive" | "time" | "all_dead" | "cancelled";
  session?:GroupSession;
  resetVotes?:string[];
  throne?:boolean;
  closeVotes?:string[];
  archives?:{id:string;rounds:number;createdAt:number;standings:GroupStanding[];closed?:import('../engine/groupSession').GroupSessionFinal}[];
}
export type GroupServer =
  | { t: "g_welcome"; id: string }
  | { t: "g_identity"; id:string; token:string }
  | { t: "g_left" }
  | { t: "g_error"; message: string; code?:"not_found"|"full"|"blocked" }
  | GroupSnapshot;
