export interface TowerNeed {
 scopeKey:string;itemId:string|null;sourceSkill:string;targetSkill?:string;methodId?:string;profile:string;reasonKind:'heart_loss'|'speed';
 A:number;T:number|null;N:number;L:number;wrong:number;skipped:number;timedOut:number;errorRuns:number;
 M:number;slowCount:number;slowRuns:number;firstAttemptCount:number;replacementCount:number;lastProblemAt:number;
 benchmarkRefs:string[];evidenceRefs:{runId:string;questionIndex:number;prompt:string;outcome:string;ms:number|null;benchmarkMs:number|null}[];
 signal:'early'|'observed';
}
