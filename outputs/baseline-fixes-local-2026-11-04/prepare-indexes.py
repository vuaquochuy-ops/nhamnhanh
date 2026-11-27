"""Build a private profiling copy with source-declared indexes; never modify snapshot."""
import sqlite3,re,sys,json,subprocess
from pathlib import Path
root=Path('/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh')
src=root/'work/sprint-result-20261031/server'
private=root/'work/private/baseline-fixes-20261104'
original=root/'work/private/tracking-production-20261103/after.sqlite';target=private/'indexed.sqlite'
with sqlite3.connect(original.as_uri()+'?mode=ro',uri=True) as c:
 manifest=json.loads(c.execute('select json from analytics_manifest').fetchone()[0])
 print(json.dumps({'manifest':{k:manifest[k] for k in ['version','snapshotAt','lastReceivedAt','missing']},'schema':{t:[r[1] for r in c.execute('pragma table_info('+t+')')] for t in ['research_events','research_flags','versus_study_event_owners']}}),flush=True)
if not target.exists():subprocess.run(['cp','-c',str(original),str(target)],check=True)
db=sqlite3.connect(target);tables={r[0] for r in db.execute("select name from sqlite_master where type='table'")}
created=[];skipped=[]
for path in sorted(src.glob('*.ts')):
 if 'test' in path.name.lower():continue
 text=path.read_text()
 for ddl in re.findall(r'CREATE TABLE(?: IF NOT EXISTS)?\s+[a-z_]+\s*\([^;]+;',text,re.I):
  match=re.match(r'CREATE TABLE(?: IF NOT EXISTS)?\s+([a-z_]+)',ddl,re.I);table=match.group(1)
  if table not in tables or '${' in ddl:continue
  shadow=sqlite3.connect(':memory:')
  try:
   shadow.execute(ddl)
   for index in shadow.execute('pragma index_list('+table+')').fetchall():
    if index[3] not in ('pk','u'):continue
    cols=[r[2] for r in shadow.execute('pragma index_info('+index[1]+')')]
    if not cols or None in cols:continue
    if not set(cols)<={r[1] for r in db.execute('pragma table_info('+table+')')}:continue
    name='profile_key_'+table+'_'+'_'.join(cols)
    db.execute('CREATE INDEX IF NOT EXISTS '+name+' ON '+table+'('+','.join(cols)+')');created.append(name)
  except sqlite3.Error:pass
  finally:shadow.close()
 for ddl in re.findall(r'CREATE (?:UNIQUE )?INDEX(?: IF NOT EXISTS)?\s+\w+\s+ON\s+\w+[^;]+;',text,re.I):
  m=re.match(r'CREATE (?:UNIQUE )?INDEX(?: IF NOT EXISTS)?\s+(\w+)\s+ON\s+(\w+)',ddl,re.I)
  if m.group(2) not in tables or '${' in ddl:continue
  try:db.execute(ddl);created.append(m.group(1))
  except sqlite3.Error:skipped.append(m.group(1))
db.commit();db.close()
print(json.dumps({'restoredIndexes':sorted(set(created)),'skippedIndexes':sorted(set(skipped))}),flush=True)
