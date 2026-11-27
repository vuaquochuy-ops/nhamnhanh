import {DatabaseSync} from 'node:sqlite';
import {writeFileSync} from 'node:fs';
import {initSprintMastery} from '../../../work/sprint-result-20261031/server/sprintMastery';
import {sprintTierLeaderboard as board,invalidateSprintLeaderboard} from '../../../work/sprint-result-20261031/server/sprintLeaderboard';
const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE users(id TEXT PRIMARY KEY,name TEXT,username TEXT UNIQUE)');initSprintMastery(db);
const user=db.prepare('INSERT INTO users VALUES(?,?,?)'),row=db.prepare("INSERT INTO sprint_mastery_attempts(ticket,owner,tier,version,issued,duration,status) VALUES(?,?,?,'sprint-mastery-v3',0,?,'finished')");let n=0;
for(let tier=1;tier<=5;tier++)for(let i=0;i<132;i++){let id=`qa-${tier}-${i}`;user.run(id,i===58?'Bạn kiểm thử':'Não thử '+i,id);row.run(String(++n),'u:'+id,tier,30000+i*550);}
const result:any={};for(const viewer of [null,'qa-1-58','qa-3-58','qa-5-0']){if(viewer)db.prepare('INSERT OR REPLACE INTO sprint_mastery_state VALUES(?,?,0)').run('u:'+viewer,Number(viewer.split('-')[1]));result[viewer??'guest']=Object.fromEntries((['all',1,2,3,4,5] as const).map(t=>[t,board(db,viewer,t)]));}
writeFileSync(new URL('./data.json',import.meta.url),JSON.stringify(result));db.close();
