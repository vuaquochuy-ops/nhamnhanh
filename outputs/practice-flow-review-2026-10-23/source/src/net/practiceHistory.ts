import type {ModeId} from '../engine/modes';
/** Old analytics describe observations, not independent questions or a mastery certificate. */
export interface HistorySuggestion {
 mode:ModeId;skill:string;n:number;correct:number;wrong:number;skipped:number;timedOut:number;unclassified:number;
 latest:number;source:'questions'|'summary'|'verified';
}
export interface PracticeHistory {version:1;account:string|null;knownModes:ModeId[];suggestions:HistorySuggestion[]}
export const emptyHistory=(account:string|null):PracticeHistory=>({version:1,account,knownModes:[],suggestions:[]});
