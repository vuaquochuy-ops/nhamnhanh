import { DatabaseSync } from 'node:sqlite';
import { assembleResearchReport, researchReportParts, researchReport } from './research';
import { adminStats } from './stats';
import type { ReportJob } from './reportProcess';

process.once('message',(job:ReportJob)=>{
  let db:DatabaseSync|undefined;
  try {
    db=new DatabaseSync(process.env.REPORT_DB_PATH!,{readOnly:true});
    db.exec('PRAGMA query_only=ON; PRAGMA busy_timeout=5000; BEGIN');
    db.prepare('SELECT count(*) FROM sqlite_master').get();
    const snapshotAt=Date.now();
    // Cùng các hàm/mẫu số/bộ lọc cũ; transaction đọc giữ một snapshot nhất quán.
    let value:unknown;
    if(job.kind==='research-cache'){
     const parts:Record<string,unknown>={},errors:Record<string,string>={};
     for(const {id,run} of researchReportParts(db,job.since,job.until,job.afterDistribution,job.filters)){
      try{
       const data=run();
       Object.assign(parts,data);
       process.send?.({part:id,snapshot:{value:data,snapshotAt,completedAt:Date.now(),through:job.until}});
      }catch(error){
       if(id==='overview')throw error;
       errors[id]='Chưa tải được nhóm này.';
      }
     }
     value={value:assembleResearchReport(parts),snapshotAt,completedAt:Date.now(),through:job.until,errors};
    }else value=job.kind==='stats'?adminStats(db):researchReport(db,job.since,job.until,job.afterDistribution,job.filters);
    db.exec('COMMIT');db.close();db=undefined;
    process.send?.({ok:true,value},()=>process.exit(0));
  } catch {
    try{db?.close();}catch{/* Tiến trình riêng luôn được dọn. */}
    process.send?.({ok:false},()=>process.exit(1));
  }
});
