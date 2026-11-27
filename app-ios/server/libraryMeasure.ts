import type {DatabaseSync} from 'node:sqlite';
import {randomBytes} from 'node:crypto';
import {libraryId,LIBRARY_MEASURE} from '../src/engine/libraryMeasure';
import * as E from './practiceLibrary/engine.js';
import {libraryData,LIBRARY_CONTENT,LIBRARY_POLICY} from './trainingLibrary';

export function initLibraryMeasure(db:DatabaseSync){
 db.exec(`CREATE TABLE IF NOT EXISTS training_library_events(id TEXT PRIMARY KEY,owner TEXT NOT NULL,visitor TEXT,visit TEXT,attempt TEXT,created INTEGER NOT NULL,data TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS training_library_created ON training_library_events(created);
 CREATE INDEX IF NOT EXISTS training_library_owner ON training_library_events(owner,created);
 CREATE INDEX IF NOT EXISTS training_library_attempt ON training_library_events(attempt,created);`);
}
export function beforeLibraryMeasure(run:any){return run?{...run,state:run.state,mastered:!!run.state.completion?.[run.state.courseId]?.exam}:null;}
/** Called inside the existing command transaction. Replayed requests return before reaching here. */
export function recordLibraryMeasure(db:DatabaseSync,owner:string,c:any,before:any,run:any,now:number,requestId:string,ordinal:number){
 if(!run)return;
 const prev=before?.state,next=run.state,meta=c.measure;
 const visit=libraryId(meta?.visit)?meta.visit:null,visitor=libraryId(meta?.visitor)?meta.visitor:null;
 if(c.action==='OPEN'){delete run.measureVisit;delete run.measureVisitor;}
 // An old in-progress run has no measured start: never fabricate a new START for it.
 if(c.action==='START'||!run.measureAttempt&&(next.hasSession||prev?.hasSession))run.measureAttempt=randomBytes(16).toString('hex');
 const attempt=run.measureAttempt??null;
 const source=run.context?'guided':'free';
 const assessment=E.course(libraryData,next).assessment;
 const payload:any={version:LIBRARY_MEASURE,action:c.action,course:c.courseId,phase:next.phase,origin:source,contentVersion:LIBRARY_CONTENT,policyVersion:LIBRARY_POLICY,assessmentPolicy:assessment.policyVersion??'standard',
  resumed:c.action==='RESUME_RUN'&&!!next.hasSession,index:prev?.index??next.index,revision:run.revision,goal:run.context?.mode??null,scope:run.context?.scope??null,
  planned:next.phase==='learn'?1:E.course(libraryData,next)[next.phase==='practice'?'practiceIndices':'examIndices'].length,minimum:assessment.minQualified??null,thresholdPending:!!assessment.pending};
 if(c.action==='START'&&before?.measureAttempt&&prev?.hasSession)payload.replacedAttempt=before.measureAttempt;
 if(c.action==='SUBMIT'||c.action==='CHOOSE'||c.action==='CHOOSE_MULTIPLE'||c.action==='TIMEOUT'){
  const changed=prev&&(next.runId!==prev.runId||next.result!==prev.result||next.solved!==prev.solved||next.mistakes!==prev.mistakes||next.repairDone!==prev.repairDone||next.selected!==prev.selected||next.chosen?.length!==prev.chosen?.length);
  if(!changed)return;
  const outcome=next.result&&!prev?.result?next.result:null;
  payload.kind=outcome?.kind??(next.mistakes>(prev?.mistakes??0)||next.error?'wrong':next.repairDone&&!prev?.repairDone?'repaired':next.solved&&!prev?.solved?'solved':'step');
  if(prev&&prev.phase!=='exam'){const task=E.task(libraryData,prev);payload.step=task?.id;payload.role=task?.role;}
  payload.correct=outcome?!!outcome.correct:payload.kind!=='wrong';payload.qualified=!!outcome?.qualified;
  payload.elapsedMs=outcome?Math.round(outcome.elapsed):undefined;
  payload.assisted=!!next.assisted;payload.interrupted=!!next.interrupted;payload.mistakes=next.mistakes;payload.helps=next.helps;
  // Stable hash of the fact, without the expression/answer. Supports distinct-item counts.
  const q=E.question(libraryData,prev??next);payload.questionKey=q.factKey?hashFact(q.factKey):null;
 }
 const terminal=['learnDone','practiceDone','result'].includes(next.view)&&prev?.view==='run';
 if(terminal){
  const qualified=next.examRows?.filter((x:any)=>x.qualified).length??0;
  const passed=next.phase!=='exam'||!next.endedEarly&&!next.simulated&&!assessment.pending&&next.examRows.length===assessment.count&&qualified>=assessment.minQualified;
  Object.assign(payload,{terminal:true,passed,endedEarly:!!next.endedEarly,answered:next.phase==='exam'?next.examRows.length:next.phase==='learn'?1:next.rows.length,qualified,
   firstMaster:next.phase==='exam'&&passed&&!before?.mastered});
 }
 // No high-frequency BEGIN/NEXT bookkeeping unless it changes a measurable boundary.
 if(!terminal&&!['OPEN','START','RESUME_RUN','PREP','SUBMIT','CHOOSE','CHOOSE_MULTIPLE','TIMEOUT','PAUSE','HINT','MICRO','EXPAND','DIRECT','EXPLORE_MODEL','REPAIR'].includes(c.action))return;
 if(visit)run.measureVisit=visit;if(visitor)run.measureVisitor=visitor;
 db.prepare('INSERT OR IGNORE INTO training_library_events VALUES(?,?,?,?,?,?,?)').run(`${owner}:${requestId}:${ordinal}`,owner,visitor??run.measureVisitor??null,visit??run.measureVisit??null,attempt,now,JSON.stringify(payload));
}
import {createHash} from 'node:crypto';
const hashFact=(value:string)=>createHash('sha256').update(value).digest('hex').slice(0,16);
