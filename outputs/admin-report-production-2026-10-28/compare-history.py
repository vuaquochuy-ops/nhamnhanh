"""Compare immutable analytics rows across release; print aggregate counts only."""
import sqlite3,json,sys,time
from pathlib import Path
folder=Path(__file__).resolve().parents[2]/'work/private/admin-report-production-20261028'
before=folder/'before.sqlite';after=folder/'after.sqlite'
if not after.exists():raise SystemExit('After-release snapshot is required')
db=sqlite3.connect(before.as_uri()+'?mode=ro',uri=True);db.execute('ATTACH DATABASE ? AS newer',(after.as_uri()+'?mode=ro',));db.execute('PRAGMA query_only=ON')
rows=[]
# Compare complete records (including telemetry JSON), not just totals. Source events are append-only except explicit deletion/anonymization requests, which must be investigated if seen.
for table in ['research_events','events','runs','skill_stats','rating_history','tower_receipts','training_library_events','research_arrivals','group_rounds']:
 t=time.monotonic();columns=[r[1]for r in db.execute('PRAGMA main.table_info('+table+')')]
 names=','.join('"'+c+'"'for c in columns)
 missing=db.execute('SELECT COUNT(*) FROM (SELECT '+names+' FROM main.'+table+' EXCEPT SELECT '+names+' FROM newer.'+table+')').fetchone()[0]
 a=db.execute('SELECT COUNT(*) FROM main.'+table).fetchone()[0];b=db.execute('SELECT COUNT(*) FROM newer.'+table).fetchone()[0]
 row={'table':table,'beforeRows':a,'afterRows':b,'oldRecordsMissingOrChanged':missing,'seconds':round(time.monotonic()-t,2)};rows.append(row);print(json.dumps(row),flush=True)
summary={'allOldRecordsPreserved':all(r['oldRecordsMissingOrChanged']==0 for r in rows),'tables':rows,'scope':'Selected append-only analytics tables; mutable state/accounts are not certified by this comparison. Investigate explicit deletion/anonymization separately.'}
Path(__file__).with_name('history-preservation.json').write_text(json.dumps(summary,indent=2)+'\n')
if not summary['allOldRecordsPreserved']:raise SystemExit(1)
