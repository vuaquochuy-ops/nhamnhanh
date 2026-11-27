"""Read-only native installations observed and daily active gameplay.

Run from hub. Public output is aggregate only; no visitor/account identifiers.
Primary DAU = first_input or hoc_hanh_start on a VN calendar day.
The broader any-event opened count and historical first_input-only count remain
separate, so readers can see exactly which definition is being reported.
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
    manifest=json.loads(db.execute('select json from analytics_manifest').fetchone()[0])
    assert manifest['missing']==[]
    cutoff=manifest['snapshotAt'];today=day(cutoff)
    flags={r[0] for r in db.execute('select identity from research_flags where is_test=1')}
    qa=flags|set(re.findall(r'\b[0-9a-f]{32}\b',(ROOT/'work/analytics/qa-test-identities.txt').read_text()))
    excluded=set(qa)
    people={}
    # One streaming pass across all history; QA accounts exclude all history of
    # each associated visitor, not merely the row carrying the test account.
    sql="""select visitor,user_id,type,occurred,json_extract(data,'$.browser')
      from research_events where occurred<=? and received<=?"""
    for v,u,typ,o,browser in db.execute(sql,(cutoff,cutoff)):
        if not v:continue
        if u in qa:excluded.add(v)
        if v not in people:
            people[v]={'native':False,'web':False,'first_native':None,'native_accounts':set(),'opens':set(),'input':set(),'hoc':set(),'native_input':False}
        p=people[v];d=day(o)
        if browser=='native':
            p['native']=True
            p['first_native']=min(p['first_native'] or o,o)
            if u:p['native_accounts'].add(u)
            if typ=='first_input':p['native_input']=True
        elif browser:p['web']=True
        if d>=today-10:
            p['opens'].add(d)
            if typ=='first_input':p['input'].add(d)
            if typ=='hoc_hanh_start':p['hoc'].add(d)
    print('streaming scan complete',flush=True)

excluded_present=sum(v in excluded for v in people)
people={v:p for v,p in people.items() if v not in excluded}
app=[p for p in people.values() if p['native']]
web=[p for p in people.values() if not p['native']]

def daily(d):
    out={'date':date(d),'partial':d==today}
    for platform,ps in [('app',app),('web',web)]:
        out[platform+'_opened']=sum(d in p['opens'] for p in ps)
        out[platform+'_dau']=sum(d in p['input'] or d in p['hoc'] for p in ps)
        out[platform+'_first_input_only']=sum(d in p['input'] for p in ps)
        out[platform+'_hoc_only_increment']=sum(d in p['hoc'] and d not in p['input'] for p in ps)
    out['total_dau']=out['app_dau']+out['web_dau']
    out['total_opened']=out['app_opened']+out['web_opened']
    out['new_observed_app_installations']=sum(day(p['first_native'])==d for p in app)
    assert out['total_dau']<=out['total_opened']
    assert out['app_dau']==out['app_first_input_only']+out['app_hoc_only_increment']
    assert out['web_dau']==out['web_first_input_only']+out['web_hoc_only_increment']
    return out

rows=[daily(d) for d in range(today-10,today+1)]
new_by_day=C.Counter(date(day(p['first_native'])) for p in app)
assert sum(new_by_day.values())==len(app)
result={
    'snapshotAtVN':stamp(cutoff),'lastReceivedAtVN':stamp(manifest['lastReceivedAt']),
    'missing':manifest['missing'],'unit':'visitor/device/installation observed; not unique humans or package downloads',
    'downloadDefinition':'A native installation is observed when at least one research event declares data.browser=native; a download that never sends telemetry is unobserved.',
    'dauDefinition':'Unique visitor with first_input or hoc_hanh_start on a Vietnam calendar day. Any-event opened and first_input-only counts are separately exposed.',
    'platformDefinition':'A visitor with any native-tagged event in history is app; the remaining visitors are web, including those missing browser metadata.',
    'qaIdentities':len(qa),'researchFlagIdentities':len(flags),'excludedObservedVisitors':excluded_present,
    'mixedPlatformVisitors':sum(p['native'] and p['web'] for p in people.values()),
    'observedNativeInstallations':len(app),'observedNativeWithFirstInput':sum(p['native_input'] for p in app),
    'nativeAccountIds':len(set().union(*(p['native_accounts'] for p in app))),
    'newObservedNativeByVNDate':dict(sorted(new_by_day.items())),
    'last10DatesIncludingToday':rows[1:],
    'last10CompleteDates':rows[:-1],
    'limitations':['A person may have separate visitor IDs for web, app, reinstallations or resets.','TestFlight/internal devices may remain if not flagged; lack of a test flag is not proof of a real player.','Only events received before the snapshot are counted; the latest day is incomplete.','Học Hành tracking starts with its release; no earlier missing events are filled with zero.','DAU counts first input in a play rather than every subsequent answer; a play spanning midnight may not generate first_input on its second date.']}
(OUT/'aggregate.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:result[k] for k in ['snapshotAtVN','lastReceivedAtVN','observedNativeInstallations','observedNativeWithFirstInput','qaIdentities','excludedObservedVisitors','mixedPlatformVisitors','last10DatesIncludingToday']},ensure_ascii=False,indent=2))
