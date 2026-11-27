import { DatabaseSync } from 'node:sqlite';
import { researchReport } from './research';
import { adminStats } from './stats';
import type { ReportJob } from './reportProcess';

process.once('message',(job:ReportJob)=>{
  let db:DatabaseSync|undefined;
  try {
    db=new DatabaseSync(process.env.REPORT_DB_PATH!,{readOnly:true});
    db.exec('PRAGMA busy_timeout=5000; BEGIN');
    // Cùng các hàm/mẫu số/bộ lọc cũ; transaction đọc giữ một snapshot nhất quán.
    const value=job.kind==='research'?researchReport(db,job.since,job.until,job.afterDistribution,job.filters):adminStats(db);
    db.exec('COMMIT');db.close();db=undefined;
    process.send?.({ok:true,value},()=>process.exit(0));
  } catch {
    try{db?.close();}catch{/* Tiến trình riêng luôn được dọn. */}
    process.send?.({ok:false},()=>process.exit(1));
  }
});
