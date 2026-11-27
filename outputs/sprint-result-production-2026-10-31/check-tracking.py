"""Read-only production display telemetry check; output aggregates only."""
from pathlib import Path
import collections,datetime,json,sqlite3,statistics
from zoneinfo import ZoneInfo
c=sqlite3.connect(Path('/private/tmp/nham-sprint-production-20261031/post-qa.sqlite').as_uri()+'?mode=ro',uri=True)
m=json.loads(c.execute('SELECT json FROM analytics_manifest').fetchone()[0]);assert m['version']=='analytics-v1'
assert {'type','mode','data','occurred','visitor','play'}<={r[1] for r in c.execute('PRAGMA table_info(research_events)')}
since=int(datetime.datetime.fromisoformat('2026-10-31T15:16:44+00:00').timestamp()*1000)
records=[(visitor,play,json.loads(data)) for visitor,play,data in c.execute("SELECT visitor,play,data FROM research_events WHERE type='result_view' AND mode='sprint' AND occurred>=? AND occurred<=? AND json_extract(data,'$.resultLayout')='sprint-v1'",(since,m['snapshotAt']))]
required=['resultLayout','positionKind','fieldSource','roastId','goalNear','shareUp','titleUp','insightMs','fieldTotal']
missing=collections.Counter(k for _,_,d in records for k in required if k not in d)
for _,_,d in records:
 assert d['app']=='2026-10-31-sprint-result' and d['masteryVersion']=='sprint-mastery-v3'
 assert isinstance(d['shareUp'],bool) and isinstance(d['titleUp'],bool)
 assert isinstance(d['insightMs'],(int,float)) and d['insightMs']>=0
 assert d['fieldSource'] in ['ticket','cache','bundle','none']
 if d['fieldSource']!='none':assert d['fieldAgeMs']>=0
 if d['positionKind']=='percent':assert 0<=d['behindPct']<=99 and 0<=d['abovePct']<=99
 if d['positionKind']=='count':assert 0<=d['faster']<=d['fieldTotal']
 assert not {'name','typed','answers'}&set(d)
assert records and not missing
values=[d['insightMs'] for _,_,d in records]
stamp=lambda ms:datetime.datetime.fromtimestamp(ms/1000,ZoneInfo('Asia/Ho_Chi_Minh')).isoformat()
out={'snapshotAtVN':stamp(m['snapshotAt']),'lastReceivedAtVN':stamp(m['lastReceivedAt']),'sinceVN':'2026-10-31T22:16:44+07:00','unit':'result_view events; devices are visitor IDs, not unique people','views':len(records),'devices':len({v for v,_,_ in records}),'plays':len({(v,p) for v,p,_ in records}),'positionKinds':dict(collections.Counter(d['positionKind'] for _,_,d in records)),'fieldSources':dict(collections.Counter(d['fieldSource'] for _,_,d in records)),'roastIds':dict(collections.Counter(d['roastId'] for _,_,d in records)),'insightMs':{'min':min(values),'median':statistics.median(values),'max':max(values)},'missingRequiredFields':dict(missing),'typeAndBoundsChecks':'PASS','testFlags':c.execute('SELECT COUNT(*) FROM research_flags WHERE is_test=1').fetchone()[0],'limits':['Includes one unflagged production QA run; not retention or causal evidence.','Insight calculation time is not full last-key-to-result render latency.']}
Path(__file__).with_name('production-tracking.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps(out,ensure_ascii=False))
