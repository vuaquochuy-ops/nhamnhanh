"""Read-only: web new-player D1 by arrival type (link code/destination vs no link vs invite), cohorts 07-16/11, in-app->Safari escape merged as one visitor.
Unit: visitor (merged by escape redemption). Aggregates only. Run from hub: python3 -I outputs/retention-review-2026-11-18/analyze_links.py"""
import collections as C, datetime as dt, json, re, sqlite3
from pathlib import Path
R = Path(__file__).resolve().parents[2]
c = sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7)); day = lambda t: (t+7*3600000)//86400000; TODAY = day(cut)
d0 = lambda y,mo,d: day(int(dt.datetime(y,mo,d,tzinfo=VN).timestamp()*1000))
qa = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa |= set(re.findall(r'\b[0-9a-f]{32}\b', (R/'work/analytics/qa-test-identities.txt').read_text()))
dest = {code: d for code, d in c.execute('select code,destination from research_links')}
alias = {d: s for s, d in c.execute('select source_visitor,destination_visitor from escape_redemptions where redeemed>0')}
P = lambda v: alias.get(v, v)
first = {}; days = C.defaultdict(set); bad = set(); native = set(); links = C.defaultdict(list); fin = C.defaultdict(list); modesel = C.defaultdict(list)
q = "select visitor,user_id,type,occurred,mode,source,json_extract(data,'$.browser') from research_events where received<=? and occurred<=? and type in ('first_input','finish','game_visit','screen_view','mode_select')"
for v,u,t,o,mode,s,b in c.execute(q,(cut,cut)):
    if not v: continue
    k = P(v)
    if u in qa: bad.add(k)
    if b == 'native': native.add(k)
    if t == 'first_input':
        days[k].add(day(o)); first[k] = min(first.get(k,o),o)
    elif t == 'finish': fin[k].append((o,mode))
    elif t == 'mode_select': modesel[k].append(o)
    if s and s != '{}':
        try: sj = json.loads(s)
        except Exception: sj = {}
        kk = sj.get('medium') or sj.get('link')
        if kk: links[k].append((o,kk))
def arrive(k):
    f = first[k]; ks = [x for o,x in links.get(k,[]) if f-86400000 <= o <= f+86400000]
    if any('invite' in x for x in ks): return 'invite'
    if not ks: return 'no_link'
    return 'link_menu' if dest.get(ks[0]) == 'menu' else 'link_direct_game'
pct = lambda a,n: round(100*a/n,1) if n else None
out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000,VN).isoformat())
for label,(lo,hi) in dict(before_07_13=(d0(2026,11,7),d0(2026,11,13)), after_14_16=(d0(2026,11,14),d0(2026,11,16))).items():
    ks = [k for k in first if k not in bad and k not in native and lo <= day(first[k]) <= hi and day(first[k])+1 < TODAY]
    g = C.defaultdict(list)
    for k in ks: g[arrive(k)].append(k)
    res = {}
    for a, kk in sorted(g.items(), key=lambda x: -len(x[1])):
        n1 = lambda k: sum(day(o)==day(first[k]) for o,_ in fin[k])
        res[a] = dict(n=len(kk), D1=pct(sum(day(first[k])+1 in days[k] for k in kk), len(kk)),
            le1_game_day0=pct(sum(n1(k)<=1 for k in kk), len(kk)),
            D1_if_ge4_games=pct(sum(day(first[k])+1 in days[k] for k in kk if n1(k)>=4), sum(n1(k)>=4 for k in kk)), n_ge4=sum(n1(k)>=4 for k in kk))
    out[label] = res
    # by link code (n>=60)
    bc = C.defaultdict(list)
    for k in ks:
        f = first[k]; x = [y for o,y in links.get(k,[]) if f-86400000 <= o <= f+86400000]
        if x and arrive(k) != 'invite': bc[x[0]].append(k)
    out[label+'_by_code_n>=60'] = {code: dict(n=len(kk), dest=dest.get(code), D1=pct(sum(day(first[k])+1 in days[k] for k in kk), len(kk))) for code,kk in sorted(bc.items(), key=lambda x:-len(x[1])) if len(kk)>=60}
(Path(__file__).with_name('aggregate_links.json')).write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n')
print(json.dumps(out,ensure_ascii=False,indent=1))
