"""D10 on the latest COMPLETED local snapshot. Never contacts the server.
VN exact-day retention; exclude a cohort until its whole D10 date ends.
Primary play = first_input or hoc_hanh_start, consistent with current DAU.
"""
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
    sql="""select visitor,user_id,type,occurred,
      case when type in ('visit','start','first_input','finish','hoc_hanh_start','hoc_hanh_finish')
      then json_extract(data,'$.browser') else null end
      from research_events where received<=? and occurred<=?"""
    for v,u,typ,o,browser in db.execute(sql,(cutoff,cutoff)):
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
def rate(n,d):return {'returned':n,'eligible':d,'pct':round(n/d*100,2) if d else None}
def summary(ps,include_hoc=True):
    cohorts=C.defaultdict(list)
    immature=C.Counter()
    for p in ps:
        days=p['input']|p['hoc'] if include_hoc else p['input']
        if not days:continue
        first=min(days)
        if first+10>=today:
            immature[date(first)]+=1;continue
        cohorts[first].append(first+10 in days)
    byday=[{'cohort':date(d),'d10_date':date(d+10),**rate(sum(zs),len(zs))} for d,zs in sorted(cohorts.items())]
    alln=sum(r['eligible'] for r in byday);allr=sum(r['returned'] for r in byday)
    # A recent mature slice avoids allowing much older web cohorts to dominate
    # comparison with native cohorts that first became large on 07/11.
    since=day(int(dt.datetime(2026,11,1,tzinfo=VN).timestamp()*1000))
    recent=[r for r in byday if r['cohort']>='2026-11-01']
    return {'overall':rate(allr,alln),'cohorts':byday,'november_01_07':rate(sum(r['returned'] for r in recent),sum(r['eligible'] for r in recent)),
            'not_mature_cohorts':dict(sorted(immature.items()))}

app=[p for p in people.values() if p['native']]
web=[p for p in people.values() if not p['native']]
out={'snapshotAtVN':stamp(cutoff),'lastReceivedAtVN':stamp(m['lastReceivedAt']),'missing':m['missing'],
     'definition':'First play = first_input or hoc_hanh_start in full observed history; return = same visitor plays on exactly VN date D0+10; D10 date must be completed.',
     'unit':'visitor/device, not unique human; app and web not linked',
     'eligibleThroughCohortVN':date(today-11),'eligibleThroughReturnDateVN':date(today-1),
     'qaIdentityCount':len(qa),'excludedObservedVisitors':excluded,'mixedPlatformVisitors':sum(p['native'] and p['web'] for p in people.values()),
     'app':summary(app),'web':summary(web),'historical_first_input_only':{'app':summary(app,False),'web':summary(web,False)},
     'maturityDatesForLargeNativeCohorts':{'2026-11-14':'2026-11-25T00:00:00+07:00','2026-11-15':'2026-11-26T00:00:00+07:00'}}
for label in ['app','web']:
    z=out[label]
    assert sum(r['eligible'] for r in z['cohorts'])==z['overall']['eligible']
    assert sum(r['returned'] for r in z['cohorts'])==z['overall']['returned']
    assert all(r['d10_date']<date(today) for r in z['cohorts'])
(OUT/'aggregate.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:out[k] for k in ['snapshotAtVN','lastReceivedAtVN','eligibleThroughCohortVN','app','web']},ensure_ascii=False,indent=2))
