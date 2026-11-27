"""Pre-rollout baseline; reads the fresh snapshot only and writes aggregates, never IDs."""
import argparse
import collections
import datetime
import json
from pathlib import Path
import sqlite3
from zoneinfo import ZoneInfo

parser=argparse.ArgumentParser();parser.add_argument('--db',type=Path,required=True);parser.add_argument('--out',type=Path,required=True);args=parser.parse_args()
con=sqlite3.connect(args.db.resolve().as_uri()+'?mode=ro',uri=True)
manifest=json.loads(con.execute('SELECT json FROM analytics_manifest').fetchone()[0])
required={'visitor','user_id','play','mode','type','occurred','data','event'}
assert required <= {r[1] for r in con.execute('PRAGMA table_info(research_events)')}
assert {'identity','is_test'} <= {r[1] for r in con.execute('PRAGMA table_info(research_flags)')}
assert manifest['version']=='analytics-v1' and not {'research_events','research_flags'}&set(manifest.get('missing',[]))
cutoff=min(manifest['snapshotAt'],manifest['lastReceivedAt']);DAY=86400000
stamp=lambda ms:datetime.datetime.fromtimestamp(ms/1000,ZoneInfo('Asia/Ho_Chi_Minh')).isoformat()
excluded={r[0] for r in con.execute('SELECT DISTINCT e.visitor FROM research_flags f JOIN research_events e ON (f.identity=e.visitor OR f.identity=e.user_id) WHERE f.is_test=1')}
plays={}
for visitor,play,kind,at,data in con.execute("SELECT visitor,play,type,occurred,data FROM research_events WHERE mode='sprint' AND type IN ('start','first_input','finish') AND play IS NOT NULL AND occurred<=? ORDER BY occurred,event",(cutoff,)):
 if visitor in excluded:continue
 p=plays.setdefault((visitor,play),{'visitor':visitor,'play':play,'start':None,'input':None,'finish':None,'data':{}})
 if kind=='start' and p['start'] is None:p['start']=at;p['data']=json.loads(data or '{}')
 if kind=='first_input' and p['input'] is None:p['input']=at
 if kind=='finish' and p['finish'] is None:p['finish']=at
bydevice=collections.defaultdict(list)
for p in plays.values():
 if p['start'] is not None:bydevice[p['visitor']].append(p)
for arr in bydevice.values():arr.sort(key=lambda p:(p['start'],p['play']))
first=[arr[0] for arr in bydevice.values()]
v3=[p for p in first if p['data'].get('masteryVersion')=='sprint-mastery-v3' and p['data'].get('sprintTier')==1]
web=[p for p in v3 if p['data'].get('browser') in ['safari','chrome','firefox','edge','other']]
rate=lambda n,d:{'n':n,'den':d,'pct':round(n*100/d,2) if d else None}
def cohort(rows):
 completed=[p for p in rows if p['input'] is not None and p['finish'] is not None and p['start']<=p['input']<=p['finish']]
 result={'firstStartDevices':len(rows),'firstInputDevices':sum(p['input'] is not None for p in rows),'firstPlayCompletedDevices':len(completed),'repeatAfterFirstFinish':{}}
 for label,window in [('30m',30*60000),('24h',DAY)]:
  mature=[p for p in completed if p['finish']+window<=cutoff]
  started=sum(any(p['finish']<n['start']<=p['finish']+window for n in bydevice[p['visitor']]) for p in mature)
  inputted=sum(any(p['finish']<n['start']<=p['finish']+window and n['input'] is not None and n['start']<=n['input']<=p['finish']+window for n in bydevice[p['visitor']]) for p in mature)
  assert 0<=inputted<=started<=len(mature)
  result['repeatAfterFirstFinish'][label]={'nextSprintStarted':rate(started,len(mature)),'nextSprintInput':rate(inputted,len(mature)),'immatureExcluded':len(completed)-len(mature)}
 return result
summary={'snapshotAtVN':stamp(manifest['snapshotAt']),'lastReceivedAtVN':stamp(manifest['lastReceivedAt']),'observationCutoffVN':stamp(cutoff),'unit':'visitor device/browser installation, not a unique person/account','definition':'First-ever observed Sprint start per device across all versions; restrict that first play to mastery-v3 Tier 1 and known web browsers. First-play completion requires same-play client first_input + finish. Next Sprint start/input measured after that finish; exclude incomplete 30m/24h windows. No server-ticket completion join.','allHistoryWeb':cohort(web),'last7DaysFirstStartsWeb':cohort([p for p in web if p['start']>=cutoff-7*DAY]),'quality':{'testFlags':con.execute('SELECT COUNT(*) FROM research_flags WHERE is_test=1').fetchone()[0],'excludedDevices':len(excluded),'firstV3Tier1AllBrowsers':len(v3),'firstV3Tier1Browsers':dict(collections.Counter(p['data'].get('browser','unknown') for p in v3)),'masteryAttemptRows':manifest['counts']['sprint_mastery_attempts'],'preRolloutSprintV1Views':con.execute("SELECT COUNT(*) FROM research_events WHERE type='result_view' AND json_extract(data,'$.resultLayout')='sprint-v1'").fetchone()[0]},'limits':['Test flags may be incomplete; no flags does not prove all traffic is real.','Device may differ across account/browser/installations; no deduplication to people.','Not a causal experiment; native excluded and changes released at the same time must be listed.','The earlier 51% metric used a different denominator (two input plays after first start), so is not directly comparable.']}
args.out.write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n');print(json.dumps(summary,ensure_ascii=False))
