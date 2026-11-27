// Synthetic browser QA only: never use a production/player database.
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=path.resolve(process.argv[2]),mode=process.argv[3];
if(!['630','240'].includes(mode))throw Error('Choose630 or240');
const E=await import(pathToFileURL(path.join(root,'src/training/library/engine.js')));
const data=JSON.parse(fs.readFileSync(path.join(root,'src/training/library/learning-library.json')));
const db=new DatabaseSync('/private/tmp/nham-practice-logic-fixes-staging-20261026.sqlite');
const rows=db.prepare('SELECT owner,state FROM training_owners').all();
if(rows.length!==1||!rows[0].owner.startsWith('g:'))throw Error('Expected one isolated QA guest');
const row=rows[0],owner=JSON.parse(row.state),record=owner.libraryV2.sessions.D6,c=data.courses.find(c=>c.id==='D6');
const qIndex=c.questions.findIndex(q=>q.prompt===(mode==='630'?'630 ÷ 21':'240 ÷ 15')),position=mode==='630'?0:2;
const order=c.questions.map((_,i)=>i).filter(i=>i!==qIndex).slice(0,9);order.splice(position,0,qIndex);
record.state={...E.initial('D6'),view:'prep',phase:'practice',index:position,hasSession:true,questionOrder:order,values:mode==='630'?{trial10:210,trial20:420,trial30:630}:{},completion:owner.libraryV2.completion};
record.revision++;record.beganAt=null;
db.prepare('UPDATE training_owners SET state=? WHERE owner=?').run(JSON.stringify(owner),row.owner);
db.close();console.log('Prepared synthetic QA case',mode);
