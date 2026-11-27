import { api, type SprintBoardTier, type SprintModeBoard } from './api';
import { MASTERY_VERSION } from '../engine/sprintMastery';
const memory=new Map<string,SprintModeBoard>(),pending=new Map<string,Promise<SprintModeBoard>>();
const revisions=new Map<string,number>();
const key=(owner:string|null,tier:SprintBoardTier)=>`sprint-board:${MASTERY_VERSION}:${owner??'guest'}:${tier}`;
/** Synchronous, owner-scoped web cache: entering the temple never blanks a known rank. */
export function readSprintBoardNow(owner:string|null,tier:SprintBoardTier):SprintModeBoard|null {
 const k=key(owner,tier),cached=memory.get(k);if(cached)return cached;
 try{const raw=typeof window!=='undefined'?window.localStorage.getItem(k):null;if(!raw)return null;const b=JSON.parse(raw);
  if(b.rules!==MASTERY_VERSION||b.tier!==tier||!Array.isArray(b.rows)||!b.counts||!Number.isFinite(b.total)||(b.viewer?.id??null)!==owner)return null;
  memory.set(k,b);return b;
 }catch{return null;}
}
export function cacheSprintBoard(owner:string|null,board:SprintModeBoard) {
 const k=key(owner,board.tier);if(memory.size>36)memory.clear();memory.set(k,board);
 try{if(typeof window!=='undefined')window.localStorage.setItem(k,JSON.stringify(board));}catch{}
}
export function loadSprintBoard(owner:string|null,tier:SprintBoardTier,fresh=false):Promise<SprintModeBoard> {
 const k=key(owner,tier),old=pending.get(k);if(old&&!fresh)return old;
 const revision=(revisions.get(k)??0)+1;revisions.set(k,revision);
 const job=api<SprintModeBoard>(`leaderboard?mode=sprint&tier=${tier}`,undefined,{timeoutMs:5000}).then(board=>{
  if(board.rules!==MASTERY_VERSION||board.tier!==tier)throw Error('Bảng đang cập nhật. Bấm Làm mới sau một chút nhé.');
  if((board.viewer?.id??null)!==owner)throw Error('Phiên đã thay đổi. Hãy đăng nhập lại.');
  if(revisions.get(k)===revision)cacheSprintBoard(owner,board);return board;
 }).finally(()=>{if(revisions.get(k)===revision)pending.delete(k);});pending.set(k,job);return job;
}
