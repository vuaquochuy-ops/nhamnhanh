"""Read-only, aggregate PB distributions for offline result UI; no owner IDs exported."""
import sqlite3,json,math
from pathlib import Path
source=Path('/private/tmp/nham-solo-results-20261101.sqlite')
repo=Path(__file__).resolve().parents[2]/'work/sprint-result-20261031'
db=sqlite3.connect(source.as_uri()+'?mode=ro',uri=True)
manifest=json.loads(db.execute('SELECT json FROM analytics_manifest').fetchone()[0])
fields=[];summary=[]
for mode,rules in [('blitz','b8'),('zen','t4')]:
 rows=db.execute("""SELECT owner,MAX(best) FROM (
 SELECT 'u:'||user_id AS owner,MAX(score) AS best FROM runs WHERE mode=? AND rules=? AND ranked=1
 AND NOT EXISTS(SELECT 1 FROM research_flags f WHERE f.is_test=1 AND f.identity=runs.user_id) GROUP BY user_id
 UNION ALL
 SELECT 'g:'||owner AS owner,MAX(json_extract(result,'$.score')) AS best FROM guest_results WHERE mode=? AND rules=? AND ranked=1 AND claimed_user IS NULL AND result IS NOT NULL AND json_valid(result)
 AND json_type(result,'$.score') IN ('integer','real') AND json_extract(result,'$.score')>=0
 AND NOT EXISTS(SELECT 1 FROM research_flags f WHERE f.is_test=1 AND f.identity=guest_results.owner) GROUP BY owner
 ) GROUP BY owner""",(mode,rules,mode,rules)).fetchall()
 values=sorted(r[1] for r in rows);n=len(values)
 field={'mode':mode,'version':rules,'tier':0,'total':n,'at':manifest['snapshotAt']}
 # Always use quantiles for a shipped snapshot, including small populations: never ship a row-level owner list.
 if n:field['q']=[values[min(n-1,math.floor(i*(n-1)/200+.5))] for i in range(201)]
 else:field['exact']=[]
 fields.append(field)
 summary.append({'mode':mode,'rules':rules,'owners':n,'accounts':sum(r[0].startswith('u:') for r in rows),'unclaimedGuests':sum(r[0].startswith('g:') for r in rows)})
 # Cross-check against independent Python aggregation, including deduplication.
 expected={}
 tests={r[0] for r in db.execute('SELECT identity FROM research_flags WHERE is_test=1')}
 for user,score in db.execute('SELECT user_id,score FROM runs WHERE mode=? AND rules=? AND ranked=1',(mode,rules)):
  if user not in tests:expected['u:'+user]=max(expected.get('u:'+user,0),score)
 for owner,raw in db.execute('SELECT owner,result FROM guest_results WHERE mode=? AND rules=? AND ranked=1 AND claimed_user IS NULL',(mode,rules)):
  if owner in tests:continue
  score=json.loads(raw).get('score')
  if isinstance(score,(int,float)) and score>=0:expected['g:'+owner]=max(expected.get('g:'+owner,0),score)
 assert dict(rows)==expected
(repo/'src/engine/scoreFieldSnapshot.json').write_text(json.dumps(fields,separators=(',',':'))+'\n')
report={'snapshotAt':manifest['snapshotAt'],'lastReceivedAt':manifest['lastReceivedAt'],'testFlags':len(tests),'fields':summary,'parity':'PASS: SQL vs independent per-owner max','limits':['Owners are account IDs or guest browser IDs, not verified people.','No test flags exist in this snapshot; unflagged QA may be present.','Bundled quantiles have no identity list and cannot remove an offline player; live tickets exclude self.']}
(Path(__file__).parent/'snapshot-provenance.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False))
