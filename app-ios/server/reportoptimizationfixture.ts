/** Synthetic only: shared corpus for parity and read-only regression checks. */
import {DatabaseSync} from 'node:sqlite';
import {initResearch} from './research';
import {initTraining} from './training';
import {initLibraryMeasure} from './libraryMeasure';
import {initVersusHistory} from './versusHistory';
import {initPairStudy,bindStudyDevice,enrollPair,startStudyMatch,inputStudyMatch,endStudyMatch} from './versusPairStudy';
import {APP_VERSION,ENGAGEMENT_VERSION} from '../src/engine/engagement';
import {TRACKING_VERSION} from '../src/engine/research';
import {LIBRARY_MEASURE} from '../src/engine/libraryMeasure';

export const fixtureBase=Date.parse('2026-10-01T09:00:00+07:00'),fixtureDay=86400000;
export const fixtureUntil=fixtureBase+10*fixtureDay,fixtureId=(n:number)=>n.toString(16).padStart(32,'0');
export function reportFixture(path=':memory:',flags:'none'|'visitor'|'account'|'mixed'='none',stopped=true){
 const db=new DatabaseSync(path);
 db.exec('CREATE TABLE events(visitor TEXT,user_id TEXT,type TEXT,mode TEXT,created INTEGER,device TEXT,ms INTEGER,score INTEGER,correct INTEGER,floor INTEGER,level INTEGER,wrong INTEGER)');
 initResearch(db);initVersusHistory(db);initPairStudy(db,fixtureBase-1);initTraining(db);initLibraryMeasure(db);
 db.exec('CREATE INDEX IF NOT EXISTS research_user_time ON research_events(user_id,occurred)');
 const event=db.prepare('INSERT INTO research_events VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)');
 const ownership=db.prepare('INSERT INTO versus_study_event_owners VALUES(?,?)');
 let serial=10000;
 const add=(visitor:string,user:string|null,session:string,play:string|null,type:string,mode:string|null,at:number,data:any,source:any={},device='mobile',owner?:string)=>{
  const id=fixtureId(serial++);
  event.run(id,visitor,user,session,play,type,mode,at,at+1000,TRACKING_VERSION,JSON.stringify(source),device,JSON.stringify(data));
  if(owner&&!user)ownership.run(id,owner);
  return id;
 };
 for(const [n,code] of ['fixture_a','fixture_b'].entries())db.prepare('INSERT INTO research_links(code,community,kind,message,campaign,post_url,created,destination,distributed_at) VALUES(?,?,?,?,?,?,?,?,?)').run(code,'Synthetic '+n,'test','fixture','fixture','',fixtureBase-1000,'menu',fixtureBase+fixtureDay);
 for(let i=0;i<12;i++){
  const visitor=fixtureId(i+1),user=i<2?'shared-account':i%3===0?'account-'+i:null,owner=user?'u:'+user:'g:fixture-'+i;
  if(i===2)db.prepare('INSERT INTO versus_aliases VALUES(?,?)').run(owner,'u:claimed');
  bindStudyDevice(db,owner,visitor,fixtureBase-1);
  const source:Record<string,string>={link:i%2?'fixture_a':'fixture_b',source:'fixture'};const device=i%2?'mobile':'desktop';
  const meta={schema:ENGAGEMENT_VERSION,app:i%2?APP_VERSION:'legacy-fixture',browser:i%3===0?'native':i%2?'safari':'chrome',auth:user?'account':'guest',layout:i%2?'phone':'calculator',entry:'manual'};
  const arrival=fixtureId(500+i);source.arrival=arrival;
  db.prepare('INSERT INTO research_arrivals VALUES(?,?,?)').run(arrival,source.link,fixtureBase);
  for(const [j,day] of [0,1,7,9,11].entries()){
   const at=fixtureBase+day*fixtureDay+i*100,session=fixtureId(100+i*10+j),play=fixtureId(1000+i*10+j),mode=['sprint','zen','blitz','versus','group'][(i+j)%5];
   const emit=(type:string,offset:number,data:any={},inPlay=true)=>add(visitor,user,session,inPlay?play:null,type,mode,at+offset,{...meta,...data},source,device,owner);
   emit('visit',0,{},false);emit('screen_view',1,{screen:'menu'},false);emit('mode_select',2,{},false);
   emit('start',10,{acceptedInputs:2,firstInputMs:100,activeMs:2000,inputActiveMs:1000,playTimeMeasure:'play-time-v1',previousPlay:j?fixtureId(1000+i*10+j-1):undefined});
   emit('play_ready',11);emit('first_input',110,{firstInputMs:100});emit('first_submit',210,{firstSubmitMs:200,questionNo:1});
   emit('heartbeat',400,{acceptedInputs:null,firstInputMs:null,activeMs:3000,ms:3000,questionNo:2,questions:[{n:1,ms:200,outcome:'correct',skill:'M4',level:2},{n:2,ms:400,outcome:'wrong',skill:'M4',level:2}]});
   if((i+j)%4!==0)emit((i+j)%4===1?'quit':'finish',900,{reason:(i+j)%2?'restart':'leave',acceptedInputs:0,ms:4000,activeMs:4000,inputActiveMs:2500,playTimeMeasure:'play-time-v1',resultValue:4000});
   if((i+j)%4>1){emit('result_view',910,{resultValue:4000});emit('result_action',920,{action:'retry'});}
   emit('session_end',1000,{},false);
   const visit=fixtureId(3000+i*10+j),attempt=fixtureId(4000+i*10+j);
   for(const [seq,action]of ['open','cards','select','first_input','checkpoint','exit'].entries()){
    add(visitor,user,session,null,'library_flow',mode,at+1100+seq,{...meta,library:{version:LIBRARY_MEASURE,visit,seq:seq+1,action,source:'menu',origin:'free',course:'S3',phase:'exam',cards:[{course:'S3',position:0}],elapsedMs:1000*seq,visibleMs:800*seq,activeMs:500*seq}},source,device,owner);
   }
   for(const [k,data]of [{action:'START'},{action:'SUBMIT',index:0,kind:'qualified',step:'one'},{action:'FINISH',terminal:true,passed:true,qualified:1,answered:1,planned:1,minimum:1}].entries()){
    db.prepare('INSERT INTO training_library_events VALUES(?,?,?,?,?,?,?)').run(fixtureId(5000+i*100+j*10+k),owner,visitor,visit,attempt,at+1101+k,JSON.stringify({version:LIBRARY_MEASURE,course:'S3',phase:'exam',goal:mode,origin:'free',contentVersion:'fixture',assessmentPolicy:'fixture',...data}));
   }
  }
 }
 // Both account and verified guest identity, repeated pair and stopped-study bounds.
 for(let i=2;i<12;i+=2){
  const ps=[i,i+1].map(n=>({owner:n%3===0?'u:account-'+n:'g:fixture-'+n,visitor:fixtureId(n+1),rules:'vs7'}));
  const a=enrollPair(db,ps,false,'room-'+i,fixtureBase+5000);
  for(const day of [0,1,7,9]){
   const id='match-'+i+'-'+day,at=fixtureBase+day*fixtureDay+6000;
   startStudyMatch(db,id,a.id,'room-'+i,at);inputStudyMatch(db,id,ps[0].owner);endStudyMatch(db,id,'finish',at+1000);
  }
 }
 if(stopped)db.prepare("INSERT OR REPLACE INTO versus_study_meta VALUES('stopped-at',?)").run(String(fixtureBase+8*fixtureDay));
 if(flags==='visitor'||flags==='mixed')db.prepare('INSERT INTO research_flags VALUES(?,1,?,?)').run(fixtureId(5),'synthetic test visitor',fixtureBase);
 if(flags==='account'||flags==='mixed')db.prepare('INSERT INTO research_flags VALUES(?,1,?,?)').run('shared-account','synthetic shared account',fixtureBase);
 // A disabled flag must never exclude its visitor.
 db.prepare('INSERT INTO research_flags VALUES(?,0,?,?)').run(fixtureId(12),'disabled flag',fixtureBase);
 return db;
}
