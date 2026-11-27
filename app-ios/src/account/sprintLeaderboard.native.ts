import AsyncStorage from '@react-native-async-storage/async-storage';
import {api,type SprintBoardTier,type SprintModeBoard} from './api';
import {MASTERY_VERSION} from '../engine/sprintMastery';
const memory=new Map<string,SprintModeBoard>(),pending=new Map<string,Promise<SprintModeBoard>>(),revisions=new Map<string,number>();
const key=(owner:string|null,tier:SprintBoardTier)=>`sprint-board:${MASTERY_VERSION}:${owner??'guest'}:${tier}`;
const valid=(b:SprintModeBoard,owner:string|null,tier:SprintBoardTier)=>b?.rules===MASTERY_VERSION&&b.tier===tier&&Array.isArray(b.rows)&&!!b.counts&&Number.isFinite(b.total)&&(b.viewer?.id??null)===owner;
export function readSprintBoardNow(owner:string|null,tier:SprintBoardTier){return memory.get(key(owner,tier))??null;}
export function cacheSprintBoard(owner:string|null,board:SprintModeBoard){
 if(!valid(board,owner,board.tier))return;
 if(memory.size>36)memory.clear();const k=key(owner,board.tier);memory.set(k,board);
 void AsyncStorage.setItem(k,JSON.stringify(board)).catch(()=>{});
}
export function loadSprintBoard(owner:string|null,tier:SprintBoardTier,fresh=false):Promise<SprintModeBoard>{
 const k=key(owner,tier),old=pending.get(k);if(old&&!fresh)return old;
 const revision=(revisions.get(k)??0)+1;revisions.set(k,revision);
 const job=(async()=>{
  if(!memory.has(k))try{const cached=JSON.parse(await AsyncStorage.getItem(k)??'null');if(valid(cached,owner,tier)&&revisions.get(k)===revision)memory.set(k,cached);}catch{}
  const board=await api<SprintModeBoard>(`leaderboard?mode=sprint&tier=${tier}`,undefined,{timeoutMs:5000});
  if(!valid(board,owner,tier))throw Error('Bảng đang cập nhật. Bấm Làm mới sau một chút nhé.');
  if(revisions.get(k)===revision)cacheSprintBoard(owner,board);return board;
 })().catch(error=>{const cached=readSprintBoardNow(owner,tier);if(cached)return cached;throw error;}).finally(()=>{if(revisions.get(k)===revision)pending.delete(k);});
 pending.set(k,job);return job;
}
