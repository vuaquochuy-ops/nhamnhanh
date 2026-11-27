"""Exact-day web D30 from the existing completed SQLite; no network calls."""
import collections as C
import datetime as dt
import json
from pathlib import Path
import re
import sqlite3

ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent
VN=dt.timezone(dt.timedelta(hours=7))
DAY=86400000
day=lambda t:(t+7*3600000)//DAY
date=lambda d:(dt.date(1970,1,1)+dt.timedelta(days=d)).isoformat()
stamp=lambda t:dt.datetime.fromtimestamp(t/1000,VN).isoformat()
with sqlite3.connect((ROOT/'work/analytics/latest.sqlite').as_uri()+'?mode=ro',uri=True) as db:
    m=json.loads(db.execute('select json from analytics_manifest').fetchone()[0])
    assert not m['missing']
    cutoff=m['snapshotAt'];today=day(cutoff)
    qa={r[0] for r in db.execute('select identity from research_flags where is_test=1')}
    qa |= set(re.findall(r'\b[0-9a-f]{32}\b',(ROOT/'work/analytics/qa-test-identities.txt').read_text()))
    bad=set(qa);people={}
    q="""select visitor,user_id,type,occurred,
      case when type in ('visit','start','first_input','finish','hoc_hanh_start','hoc_hanh_finish')
      then json_extract(data,'$.browser') else null end
      from research_events where occurred<=? and received<=?"""
    for v,u,typ,o,browser in db.execute(q,(cutoff,cutoff)):
        if not v:continue
        if u in qa:bad.add(v)
        p=people.setdefault(v,{'native':False,'web':False,'input':set(),'hoc':set()})
        p['native'] |= browser=='native'
        p['web'] |= browser not in (None,'native')
        if typ=='first_input':p['input'].add(day(o))
        elif typ=='hoc_hanh_start':p['hoc'].add(day(o))
    print('Read-only scan complete',flush=True)

excluded=sum(v in bad for v in people)
people={v:p for v,p in people.items() if v not in bad}
web=[p for p in people.values() if not p['native']]
rate=lambda n,d:{'returned':n,'eligible':d,'pct':round(n/d*100,3) if d else None}
def summarize(include_hoc):
    mature=[];cohorts=C.defaultdict(list);not_mature=0
    for p in web:
        days=p['input']|p['hoc'] if include_hoc else p['input']
        if not days:continue
        first=min(days)
        if first+30>=today:not_mature+=1;continue
        mature.append((first,days));cohorts[first].append(first+30 in days)
    rows=[{'cohort':date(d),'d30_date':date(d+30),**rate(sum(zs),len(zs))} for d,zs in sorted(cohorts.items())]
    result={'overall':rate(sum(first+30 in ds for first,ds in mature),len(mature)),
      'cohorts':rows,'notMaturePlayers':not_mature,
      'sameMatureCohorts':{f'D{k}':rate(sum(first+k in ds for first,ds in mature),len(mature)) for k in [1,7,10,30]}}
    assert sum(r['eligible'] for r in rows)==result['overall']['eligible']
    assert sum(r['returned'] for r in rows)==result['overall']['returned']
    assert all(r['d30_date']<date(today) for r in rows)
    return result

out={'snapshotAtVN':stamp(cutoff),'lastReceivedAtVN':stamp(m['lastReceivedAt']),'missing':m['missing'],
 'definition':'First play = first_input or hoc_hanh_start over full observed history; returned = same web visitor plays exactly VN date D0+30, and that date must be complete.',
 'unit':'visitor/device, not unique people; web->app retention is not linked',
 'eligibleThroughCohortVN':date(today-31),'eligibleThroughReturnDateVN':date(today-1),
 'qaIdentityCount':len(qa),'excludedObservedVisitors':excluded,
 'web':summarize(True),'historicalFirstInputOnly':summarize(False),
 'limitations':['Only existing completed snapshot is used; no pull/export started.','App migrations, reset IDs, browser switches and lost telemetry can make web return unobserved.','Only exact day 30 is measured; non-return on D30 is not permanent churn.','Some unflagged internal/test devices may remain.']}
(OUT/'aggregate.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(out,ensure_ascii=False,indent=2))
