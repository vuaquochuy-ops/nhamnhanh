import type {RunResult} from '../engine/modes';
export interface TowerSaveNote {state:'queued'|'attempt'|'confirmed'|'pending'|'rejected'|'local';stage:'queue'|'local'|'chunk'|'finish';code?:number;ranked?:boolean;}
export type TowerSaveObserver=(row:{result:RunResult},note:TowerSaveNote)=>void;
/** Measurement must never block durable storage, gameplay or retry. */
export function observeTowerSave(observer:TowerSaveObserver|undefined,row:{result:RunResult},note:TowerSaveNote){if(row.result.mode==='zen'&&row.result.rules==='t4'&&row.result.telemetryPlay)try{observer?.(row,note);}catch{}}
