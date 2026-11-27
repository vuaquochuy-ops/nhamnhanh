export type SprintBoardTier = 'all' | 1 | 2 | 3 | 4 | 5;
export interface SprintBoardLeader {id:string;name:string;username:string;moderationId?:string;tier?:number;value:number;plays:number;rank?:number}
export interface SprintModeBoard {
 rows:SprintBoardLeader[];total:number;rules:string;versions:{rules:string;current:boolean}[];tier:SprintBoardTier;counts:Record<string,number>;
 viewer:{id:string;currentTier:number;rankedTier:number;record:SprintBoardLeader|null}|null;
 me:{id:string;tier:number;value:number;plays:number;rank:number;next:null;goal:{bracket:number;value:number}|{tierUp:{tier:number;landingRank:number;passed:number}}|null;near:SprintBoardLeader[]}|null;
}
