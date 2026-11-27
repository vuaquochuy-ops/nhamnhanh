import type {DatabaseSync} from 'node:sqlite';
/** Sự thật từ server, mỗi ván chỉ một bản ghi; không suy ra từ số client gửi kết quả. */
export function groupSessionReport(db:DatabaseSync,since:number,until:number){
 const available=!!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='group_rounds'").get();
 const bouts=new Map<string,number>(),reasons:Record<string,number>={};
 let rounds=0,cancelled=0,participations=0,left=0,totalMs=0;
 if(available)for(const row of db.prepare('SELECT bout,result FROM group_rounds WHERE created>=? AND created<=?').iterate(since,until) as Iterable<{bout:string;result:string}>){
  const r=JSON.parse(row.result);reasons[r.reason]=(reasons[r.reason]??0)+1;
  if(r.reason==='cancelled'){cancelled++;continue;}
  rounds++;bouts.set(row.bout,(bouts.get(row.bout)??0)+1);participations+=r.players.length;left+=r.players.filter((p:any)=>p.left).length;totalMs+=Math.max(0,r.endedAt-r.startAt);
 }
 const finalizedBouts=db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='group_bouts'").get()?(db.prepare("SELECT count(*) n FROM group_bouts WHERE json_extract(summary,'$.closed.closedAt')>=? AND json_extract(summary,'$.closed.closedAt')<=?").get(since,until) as {n:number}).n:0;
 return {finalizedBouts,throneVersion:'group-throne-v1',version:'group-session-v1',available,scope:'server_all_rounds_in_period',rounds,cancelled,bouts:bouts.size,replayedBouts:[...bouts.values()].filter(n=>n>=2).length,participations,left,meanRoundMs:rounds?Math.round(totalMs/rounds):null,reasons};
}
