"""Read-only latest existing snapshot. Aggregate output only; visitor != person.
Run from hub: python3 outputs/platform-funnel-2026-11-18/analyze.py
"""
import collections as C
import datetime as dt
import json
import re
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
c = sqlite3.connect((ROOT/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0])
cutoff = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7))
day = lambda t: (t+7*3600000)//86400000
date = lambda d: str(dt.date(1970,1,1)+dt.timedelta(days=d))
today = day(cutoff)
bad = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
bad |= set(re.findall(r'\b[0-9a-f]{32}\b', (ROOT/'work/analytics/qa-test-identities.txt').read_text()))
bad_vis = set(bad)
V = {}
def person():
    return dict(first=None, native=False, web=False, accounts=set(), days=set(),
                opens=set(), types=C.Counter(), plays={}, hocdays=set(), first_seen=None)
# One streaming pass. Even non-game rows propagate QA-account exclusions.
q = """select visitor,user_id,type,occurred,play,
case when type in ('visit','start','first_input','finish','hoc_hanh_start','hoc_hanh_finish')
then json_extract(data,'$.browser') else null end
from research_events where received<=? and occurred<=?"""
for v,u,t,o,p,b in c.execute(q, (cutoff,cutoff)):
    if not v: continue
    if u in bad: bad_vis.add(v)
    z=V.setdefault(v,person())
    if u: z['accounts'].add(u)
    z['native'] |= b=='native'
    z['web'] |= b not in (None,'native')
    z['types'][t]+=1
    d=day(o); z['opens'].add(d)
    z['first_seen']=min(z['first_seen'] or o,o)
    if t=='hoc_hanh_start': z['hocdays'].add(d)
    if t=='first_input':
        z['first']=min(z['first'] or o,o); z['days'].add(d)
    if p and t in ('start','first_input','finish'):
        x=z['plays'].setdefault(p,dict(start=None,input=None,finish=None))
        k={'start':'start','first_input':'input','finish':'finish'}[t]
        x[k]=min(x[k] or o,o)

print('Streaming scan complete', flush=True)
excluded=sum(v in bad_vis for v in V)
V={v:z for v,z in V.items() if v not in bad_vis}
ratio=lambda a,n:dict(n=a,den=n,pct=round(100*a/n,2) if n else None)
def ret(zs,k,lo=None,hi=None):
    el=[z for z in zs if z['first'] is not None and day(z['first'])+k<today
        and (lo is None or day(z['first'])>=lo) and (hi is None or day(z['first'])<=hi)]
    return ratio(sum(day(z['first'])+k in z['days'] for z in el),len(el))
def summarize(zs):
    n=len(zs); ps=[z for z in zs if z['first'] is not None]
    def completed(z):
        return [x for x in z['plays'].values() if x['input'] is not None and x['finish'] is not None and x['finish']>=x['input']]
    fully=[z for z in ps if day(z['first'])<today]
    out=dict(seen=n,visit=sum(z['types']['visit']>0 for z in zs),
        started=sum(z['types']['start']>0 for z in zs),players=len(ps),
        accounts=len(set().union(*(z['accounts'] for z in zs))),
        funnel={
            'started':ratio(sum(z['types']['start']>0 for z in zs),n),
            'input':ratio(len(ps),n),
            'finished_ge1':ratio(sum(len(completed(z))>=1 for z in zs),n),
            'finished_ge2':ratio(sum(len(completed(z))>=2 for z in zs),n)},
        retention={f'D{k}':ret(zs,k) for k in (1,7)},
        day0={f'finished_ge{k}':ratio(sum(sum(day(x['finish'])==day(z['first']) for x in completed(z))>=k for z in fully),len(fully)) for k in (1,2,5)},
        cohorts=[],daily=[],
        hoc_only=sum(bool(z['hocdays']) and z['first'] is None for z in zs))
    for d in sorted({day(z['first']) for z in ps}):
        out['cohorts'].append(dict(day=date(d),new_players=sum(day(z['first'])==d for z in ps),
            D1=ret(zs,1,d,d),D7=ret(zs,7,d,d)))
    for d in range(today-14,today+1):
        out['daily'].append(dict(day=date(d),partial=d==today,opened=sum(d in z['opens'] for z in zs),
            players=sum(d in z['days'] for z in zs),new_opened=sum(day(z['first_seen'])==d for z in zs),
            new_players=sum(day(z['first'])==d for z in ps)))
    lo=day(int(dt.datetime(2026,11,7,tzinfo=VN).timestamp()*1000))
    out['retention_since_1107']={f'D{k}':ret(zs,k,lo) for k in (1,7)}
    out['retention_same_cohorts_1107_1109']={f'D{k}':ret(zs,k,lo,lo+2) for k in (1,7)}
    return out

out=dict(snapshot_vn=dt.datetime.fromtimestamp(cutoff/1000,VN).isoformat(),
    last_received_vn=dt.datetime.fromtimestamp(m['lastReceivedAt']/1000,VN).isoformat(),
    missing=m['missing'],qa_identities=len(bad),excluded_visitors=excluded,
    mixed_platform_visitors=sum(z['native'] and z['web'] for z in V.values()),
    no_browser_core_visitors=sum(not z['native'] and not z['web'] for z in V.values()))
for name,zs in [('app',[z for z in V.values() if z['native']]),('web',[z for z in V.values() if not z['native']])]:
    out[name]=summarize(zs)
app_accounts=set().union(*(z['accounts'] for z in V.values() if z['native']))
web_accounts=set().union(*(z['accounts'] for z in V.values() if not z['native']))
out['accounts_both_platforms']=len(app_accounts & web_accounts)
out['accounts_union']=len(app_accounts | web_accounts)
path=Path(__file__).with_name('aggregate.json')
path.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:({x:y for x,y in v.items() if x not in ('daily','cohorts')} if k in ('app','web') else v) for k,v in out.items()},ensure_ascii=False,indent=2))
