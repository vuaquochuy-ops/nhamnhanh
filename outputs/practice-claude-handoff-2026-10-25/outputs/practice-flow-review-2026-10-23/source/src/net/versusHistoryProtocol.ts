import type { VersusCause, VersusHeadline } from '../engine/versusResult';
export interface VersusHistoryRow {
  id:string; seq:number; created:number; names:[string,string]; winner:0|1|null;
  cause:VersusCause; durationMs:number; score:[number,number];
}
export interface VersusHistoryPage { rows:VersusHistoryRow[]; next:number|null; total:number; completed:number; }
export interface VersusHistory extends VersusHistoryPage {
  pairId:string; players:[{id:string;name:string;wins:number},{id:string;name:string;wins:number}];
  before:[number,number]; startedAt:number;
}
export interface VersusResult { resultId?:string; cause?:VersusCause; headline?:VersusHeadline; history?:VersusHistory; }
