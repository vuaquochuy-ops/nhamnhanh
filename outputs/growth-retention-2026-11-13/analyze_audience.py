"""Read-only (13/11/2026): does D1 on web depend on WHO arrives (source/post/burst size) or on the product?
Web persons (in-app handoff merged), first first_input 14/10..11/11. Aggregates only. Visitor != person.
Usage: python3 -I analyze_audience.py > aggregate_audience.json"""
import sqlite3, json, re, datetime as dt, collections, statistics
from pathlib import Path
R = Path(__file__).resolve().parents[2]
c = sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7)); D = lambda t: dt.datetime.fromtimestamp(t/1000, VN).date()
TODAY = D(cut); pct = lambda a, b: round(100*a/b, 1) if b else None
W0 = dt.date(2026, 10, 14); W1 = dt.date(2026, 11, 11)
qa = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b', (R/'work/analytics/qa-test-identities.txt').read_text()))
alias = {d: s for s, d in c.execute('select source_visitor,destination_visitor from escape_redemptions where redeemed is not null and redeemed>0')}
P = lambda v: alias.get(v, v)
first = {}; days = collections.defaultdict(set); bad = set(qa); native = set(); links = collections.defaultdict(list); fin = collections.defaultdict(list); hour = {}
q = "select visitor,user_id,type,occurred,mode,source,json_extract(data,'$.browser') from research_events where received<=? and occurred<=? and type in ('first_input','finish','game_visit','screen_view','mode_select')"
for v, u, t, o, mode, s, b in c.execute(q, (cut, cut)):
    if not v: continue
    if u in qa: bad.add(P(v)); bad.add(v)
    k = P(v)
    if b == 'native': native.add(k)
    if t == 'first_input':
        days[k].add(D(o))
        if k not in first or o < first[k]: first[k] = o
    if t == 'finish': fin[k].append((o, mode))
    if s and s != '{}':
        try: sj = json.loads(s)
        except Exception: sj = {}
        kk = sj.get('medium') or sj.get('link')
        if kk: links[k].append((o, kk))
cohort = [k for k in first if k not in bad and k not in native and W0 <= D(first[k]) <= W1 and (TODAY-D(first[k])).days >= 2]
def link(k):
    f = first[k]; ks = [x for o, x in links.get(k, []) if f-86400000 <= o <= f+86400000]
    if any('invite' in x for x in ks): return 'invite'
    if ks: return ks[0]
    return 'none'
def fam(l):
    if l == 'none': return 'none'
    if l == 'invite': return 'invite'
    if l.startswith('thread') or l in ('donham', 'trang', 'james', 'james1'): return 'threads-post'
    return 'other-link'
ret = lambda k: D(first[k])+dt.timedelta(days=1) in days[k]
n1 = lambda k: sum(D(o) == D(first[k]) for o, _ in fin[k])
def block(ks):
    d = [n1(k) for k in ks]
    r = dict(n=len(ks), D1=pct(sum(ret(k) for k in ks), len(ks)),
             one_and_done_le1_finish=pct(sum(x <= 1 for x in d), len(d)), ge4_finish=pct(sum(x >= 4 for x in d), len(d)),
             median_finishes_day1=statistics.median(d) if d else None)
    e = [k for k in ks if n1(k) >= 4]; l = [k for k in ks if n1(k) <= 1]; mid = [k for k in ks if 2 <= n1(k) <= 3]
    r['D1_if_le1'] = dict(n=len(l), pct=pct(sum(ret(k) for k in l), len(l)))
    r['D1_if_2_3'] = dict(n=len(mid), pct=pct(sum(ret(k) for k in mid), len(mid)))
    r['D1_if_ge4'] = dict(n=len(e), pct=pct(sum(ret(k) for k in e), len(e)))
    return r
out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000, VN).isoformat(), window=[str(W0), str(W1)], n=len(cohort))
g = collections.defaultdict(list)
for k in cohort: g[fam(link(k))].append(k)
out['by_family'] = {f: block(ks) for f, ks in sorted(g.items(), key=lambda kv: -len(kv[1]))}
pl = collections.defaultdict(list)
for k in cohort: pl[link(k)].append(k)
out['by_link_code_n>=40'] = {l: block(ks) for l, ks in sorted(pl.items(), key=lambda kv: -len(kv[1])) if len(ks) >= 40}
dc = collections.defaultdict(list)
for k in cohort: dc[str(D(first[k]))].append(k)
out['by_cohort_day'] = {d: dict(n=len(ks), D1=pct(sum(ret(k) for k in ks), len(ks)), threads_share=pct(sum(fam(link(k)) == 'threads-post' for k in ks), len(ks)),
                               ge4_finish=pct(sum(n1(k) >= 4 for k in ks), len(ks))) for d, ks in sorted(dc.items())}
# burst vs normal: split days by size
sizes = sorted(len(ks) for ks in dc.values()); med = statistics.median(sizes)
big = [k for ks in dc.values() if len(ks) >= 2*med for k in ks]; small = [k for ks in dc.values() if len(ks) < 2*med for k in ks]
out['burst_days_2x_median'] = dict(median_day_n=med, burst=block(big), normal=block(small))
# same depth, different source: is D1 equal given depth?
out['D1_given_depth_threads_vs_none'] = {s: {b: dict(n=len(x), pct=pct(sum(ret(k) for k in x), len(x)))
    for b, x in (('le1', [k for k in ks if n1(k) <= 1]), ('2_3', [k for k in ks if 2 <= n1(k) <= 3]), ('ge4', [k for k in ks if n1(k) >= 4]))}
    for s, ks in (('threads-post', g.get('threads-post', [])), ('none', g.get('none', [])))}
print(json.dumps(out, ensure_ascii=False, indent=1))
