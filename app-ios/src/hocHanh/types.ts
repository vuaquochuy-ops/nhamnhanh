export interface Nac {id:string;order:number;name:string;example:string;promptLabel:string|null;parent:string;isNew:boolean;grade:number;poolEstimate:number|null;mocSource:string;mocCau:Record<string,number>}
export interface Level {no:number;grade:number;gradeLabel:string;stage:string;kind:string;title:string;name:string;nac?:string;example?:string;mocCau?:number;slots?:Record<string,number>;mocCauTheoNac?:Record<string,number>}
export interface Config {version:string;status:string;rules:string;nac:Nac[];levels:Level[]}
export interface Fact {factKey:string;text:string;answer:number;promptLabel?:string}
export interface PlayQuestion extends Fact {nacId:string;budgetMs:number}
export type EndReason='complete'|'quit'|'restart'|'hidden';
export interface Answer {nacId:string;factKey:string;typed:string|null;shownMs:number;answeredMs:number;action:'answer'|'skip'|'timeout'}
export interface Submission {ticketId:string;reason:EndReason;answers:Answer[]}
export interface Ticket {ticketId:string;seed:number;N:number;levelNo:number;configVersion:string;level:Level;issuedAt:number;attemptNo:number}
export interface ReplayRow extends PlayQuestion,Answer {outcome:'counted'|'late'|'wrong'|'skip'|'timeout';ms:number}
export interface Score {n:number;counted:number;wrong:number;skip:number;late:number;score:number;passed:boolean;required:number;durationMs:number;replay:ReplayRow[]}
export interface ProgressRow {level_no:number;best_score:number|null;best_T_ms:number|null;attempts:number;passes:number;first_pass_at:number|null;last_played_at:number;failStreak:number}
export interface Progress {gradeLabel?:string;levelTitle?:string;gradeDone?:number;gradeTotal?:number;unlocked:number;configVersion:string;levels:ProgressRow[]}
export interface Receipt extends Score {ticketId:string;levelNo:number;result:'pass'|'fail'|'quit'|'restart'|'hidden';finishedAt:number;progress:Progress;previousBest:number|null;awardGrade:number|null}
