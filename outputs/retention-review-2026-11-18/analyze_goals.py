"""Read-only: retention curve D1..Dk by platform and cohort group, stickiness (DAU/WAU), sessions & minutes per DAU.
Unit: visitor/device. Aggregates only. Run from hub: python3 -I outputs/retention-review-2026-11-18/analyze_goals.py"""
import collections as C, datetime as dt, json, re, sqlite3
from pathlib import Path
R = Path(__file__).resolve().parents[2]
c = sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7)); day = lambda t: (t+7*3600000)//86400000; TODAY = day(cut)
dd = lambda mo,d: day(int(dt.datetime(2026,mo,d,tzinfo=VN).timestamp()*1000))
qa = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa |= set(re.findall(r'\b[0-9a-f]{32}\b', (R/'work/analytics/qa-test-identities.txt').read_text()))
bad = set(); native = set(); first = {}; days = C.defaultdict(set)
T0 = int(dt.datetime(2026,11,14,tzinfo=VN).timestamp()*1000)
ts = C.defaultdict(list)   # (visitor, day) -> event times, 14/11..cut, all event types
for v,u,t,o,b in c.execute("select visitor,user_id,type,occurred,json_extract(data,'$.browser') from research_events where received<=? and occurred<=?", (cut,cut)):
    if not v: continue
    if u in qa: bad.add(v)
    if b == 'native': native.add(v)
    if t == 'first_input': days[v].add(day(o)); first[v] = min(first.get(v,o),o)
    if o >= T0: ts[(v,day(o))].append(o)
print('scan done', flush=True)
pct = lambda a,n: round(100*a/n,1) if n else None
def curve(vs, lo, hi):
    ks = [v for v in vs if lo <= day(first[v]) <= hi]
    out = dict(n=len(ks))
    for k in range(1, 15):
        el = [v for v in ks if day(first[v])+k < TODAY]
        if len(el) < 30: break
        out[f'D{k}'] = dict(pct=pct(sum(day(first[v])+k in days[v] for v in el), len(el)), n=len(el))
    # active days in first 7 days (incl. day 0) for cohorts with full window
    el = [v for v in ks if day(first[v])+7 < TODAY]
    if el: out['avg_active_days_d0_d6'] = round(sum(sum(day(first[v]) <= d <= day(first[v])+6 for d in days[v]) for v in el)/len(el), 2)
    return out
players = [v for v in first if v not in bad]
APP = [v for v in players if v in native]; WEB = [v for v in players if v not in native]
res = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000,VN).isoformat())
for name, vs in (('app', APP), ('web', WEB)):
    res[name] = dict(c0710=curve(vs, dd(11,7), dd(11,10)), c0713=curve(vs, dd(11,7), dd(11,13)), c14=curve(vs, dd(11,14), dd(11,14)), c15=curve(vs, dd(11,15), dd(11,15)), c1416=curve(vs, dd(11,14), dd(11,16)))
    S = set(vs); st = []
    for d in range(dd(11,14), TODAY):
        dau = sum(d in days[v] for v in vs)
        wau = sum(any(d-6 <= x <= d for x in days[v]) for v in vs)
        st.append(dict(day=str(dt.date(1970,1,1)+dt.timedelta(days=d))[5:], DAU=dau, WAU=wau, DAU_WAU=pct(dau,wau)))
    res[name]['stickiness'] = st
    # sessions (gap >= 30 min) and minutes per player-day, 15-17/11 (full days)
    sess = mins = pd = 0; mlist = []
    for (v,d), arr in ts.items():
        if v not in S or not (dd(11,15) <= d <= dd(11,17)) or d not in days[v]: continue
        arr.sort(); pd += 1; s = 1; span = 0; st0 = arr[0]; prev = arr[0]
        for o in arr[1:]:
            if o - prev >= 1800000: s += 1; span += prev - st0; st0 = o
            prev = o
        span += prev - st0; sess += s; mins += span/60000; mlist.append(span/60000)
    mlist.sort()
    res[name]['per_player_day_15_17'] = dict(player_days=pd, sessions=round(sess/pd,2) if pd else None, minutes_mean=round(mins/pd,1) if pd else None, minutes_median=round(mlist[len(mlist)//2],1) if mlist else None)
(Path(__file__).with_name('aggregate_goals.json')).write_text(json.dumps(res,ensure_ascii=False,indent=1)+'\n')
print(json.dumps(res,ensure_ascii=False,indent=1))
